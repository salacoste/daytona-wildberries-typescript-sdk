/**
 * Rate Limiting with Token Bucket Algorithm
 *
 * This module implements automatic rate limiting for Wildberries API endpoints using
 * the token bucket algorithm. Each endpoint can have independent rate limits configured
 * to prevent exceeding API quotas and avoid request throttling or bans.
 *
 * @module client/rate-limiter
 */

import { MAX_TIMER_DELAY_MS, RequestDeadlineError } from './request-timing';

/**
 * Configuration for rate limiting a specific endpoint.
 *
 * Rate limits follow the token bucket algorithm where:
 * - Each request consumes 1 token from the bucket
 * - Tokens refill at a steady rate based on the quota window and refill interval
 * - The bucket can hold up to `burstLimit` tokens maximum
 * - Requests wait in queue when no tokens are available
 *
 * @example
 * ```typescript
 * // Strict limit: 1 request every 10 seconds
 * const strictLimit: RateLimitConfig = {
 *   requestsPerMinute: 6,      // 60s / 10s = 6 requests/minute
 *   intervalSeconds: 10,       // At least 10s to replenish a spent token
 *   burstLimit: 1              // Cannot burst multiple requests
 * };
 *
 * // Burst-friendly: 20 requests/minute, can burst 10 initially
 * const burstLimit: RateLimitConfig = {
 *   requestsPerMinute: 20,
 *   burstLimit: 10             // Can send 10 rapid requests, then throttled
 * };
 *
 * // Simple rate limit: 5 requests/minute
 * const simpleLimit: RateLimitConfig = {
 *   requestsPerMinute: 5       // burstLimit defaults to 5
 * };
 * ```
 */
export interface RateLimitConfig {
  /**
   * Sustained request rate per minute. Used when there is no explicit `window`.
   *
   * This determines the token refill rate:
   * - refillRate = requestsPerMinute / 60000 (tokens per millisecond)
   *
   * @example 6 // Allows 6 requests per minute (1 request every 10 seconds)
   * @example 20 // Allows 20 requests per minute (1 request every 3 seconds)
   */
  requestsPerMinute: number;

  /**
   * Optional exact quota used to compute the sustained refill rate.
   * The bucket replenishes one token per `seconds / requests` seconds, subject
   * to `intervalSeconds`. The initial burst is governed by `burstLimit`.
   * @example { requests: 4, seconds: 3600 }
   * @defaultValue undefined (use `requestsPerMinute` over 60 seconds)
   */
  window?: {
    /** Positive number of requests per quota period. */
    requests: number;
    /** Positive length of the quota period in seconds. */
    seconds: number;
  };

  /**
   * Optional minimum time in seconds to replenish one spent token.
   *
   * The refill interval is the slower of this value and the configured quota rate.
   * Requests can still execute together while the bucket has enough tokens.
   *
   * @example 10 // Replenishes at most one spent token every 10 seconds
   * @defaultValue undefined (use only the quota rate)
   */
  intervalSeconds?: number;

  /**
   * Optional maximum number of tokens the bucket can hold (burst capacity).
   *
   * Allows sending multiple requests rapidly up to this limit before rate limiting kicks in.
   * @example 10 // Can send 10 rapid requests, then wait for the next token
   * @defaultValue Quota request count, with at least one token for a positive rate.
   */
  burstLimit?: number;

  /**
   * Optional penalty multiplier for 409 (Conflict) responses.
   *
   * When a request receives a 409 response, this many tokens are consumed from the bucket
   * instead of the default 1. This accounts for API-level penalties where conflict responses
   * count as multiple requests toward the rate limit.
   *
   * @example 10 // In-store pickup: one 409 counts as 10 requests
   * @example 10 // FBS/FBW: one 409 counts as 10 requests
   * @default undefined // No penalty (409 counts as 1 request like any other)
   */
  penaltyMultiplier?: number;
}

/**
 * Mapping of endpoint keys to their rate limit configurations.
 *
 * Each key represents a unique API endpoint or operation (e.g., 'products.create', 'orders.list').
 * Keys are arbitrary strings defined by the SDK module implementations.
 *
 * @example
 * ```typescript
 * const limits: EndpointLimits = {
 *   'products.create': {
 *     requestsPerMinute: 6,
 *     intervalSeconds: 10,
 *     burstLimit: 1
 *   },
 *   'products.list': {
 *     requestsPerMinute: 20,
 *     burstLimit: 20
 *   },
 *   'orders.updateStatus': {
 *     requestsPerMinute: 10
 *   }
 * };
 * ```
 */
export type EndpointLimits = Record<string, RateLimitConfig>;

interface PendingRequest {
  resolve: () => void;
  reject: (error: Error) => void;
  deadlineAt: number;
}

/**
 * Internal token bucket implementation for rate limiting.
 *
 * Implements the token bucket algorithm where:
 * 1. A bucket holds up to `capacity` tokens
 * 2. Tokens refill at a steady `refillRate` over time
 * 3. Each request consumes 1 token
 * 4. Requests queue when no tokens are available
 * 5. Queued requests are processed FIFO when tokens become available
 *
 * This class is used internally by RateLimiter and not exported.
 *
 * @internal
 * @see {@link https://en.wikipedia.org/wiki/Token_bucket Token Bucket Algorithm}
 */
class _TokenBucket {
  // Track time credit so integer refill intervals release at the exact
  // millisecond, even for rates such as four per hour.
  private balance: number;
  private readonly capacity: number;
  private readonly tokenCost: number;
  private readonly refills: boolean;

  /**
   * Timestamp (milliseconds since epoch) of the last token refill operation.
   * Used to calculate how many tokens to add based on elapsed time.
   */
  private lastRefill: number;

  /**
   * Queue of pending requests waiting for tokens to become available.
   * Requests are processed in FIFO order and may expire before admission.
   */
  private queue: PendingRequest[] = [];
  private cooldownUntil = 0;
  private releaseTimer?: ReturnType<typeof setTimeout>;

  /**
   * Creates a new token bucket with the specified rate limit configuration.
   *
   * @param config - Rate limit configuration for this bucket
   */
  constructor(config: RateLimitConfig) {
    const requests = config.window?.requests ?? config.requestsPerMinute;
    const seconds = config.window?.seconds ?? 60;
    const rateIntervalMs = requests > 0 ? (seconds * 1000) / requests : 0;
    const refillIntervalMs = Math.max(rateIntervalMs, (config.intervalSeconds ?? 0) * 1000);
    this.refills = refillIntervalMs > 0;
    this.tokenCost = refillIntervalMs || 1;
    const burst = config.burstLimit ?? (this.refills ? Math.max(1, requests) : requests);
    this.capacity = burst * this.tokenCost;
    this.balance = this.capacity;
    this.lastRefill = Date.now();
  }

  private refill(now = Date.now()): void {
    if (!this.refills || now <= this.lastRefill) return;
    this.balance = Math.min(this.capacity, this.balance + (now - this.lastRefill));
    this.lastRefill = now;
  }

  /**
   * Attempts to consume a token for a request.
   *
   * If tokens are available, consumes one immediately and resolves.
   * If no tokens are available, queues the request and returns a Promise
   * that will resolve when a token becomes available.
   *
   * Queued requests are processed in FIFO order.
   *
   * @returns Promise that resolves when a token has been consumed
   *
   * @example
   * ```typescript
   * const bucket = new TokenBucket({ requestsPerMinute: 6, burstLimit: 1 });
   *
   * // First request: immediate (token available)
   * await bucket.consume(); // Resolves immediately
   *
   * // Second request: queued (no tokens)
   * await bucket.consume(); // Waits ~10 seconds for token refill
   * ```
   */
  async consume(deadlineAt = Infinity): Promise<void> {
    const now = Date.now();
    if (deadlineAt <= now) throw new RequestDeadlineError();

    if (this.canConsume(now)) {
      this.balance -= this.tokenCost;
      return;
    }

    return new Promise<void>((resolve, reject) => {
      this.queue.push({ resolve, reject, deadlineAt });
      this.scheduleNextRelease();
    });
  }

  canConsume(now = Date.now()): boolean {
    this.refill(now);
    return this.queue.length === 0 && this.balance >= this.tokenCost && now >= this.cooldownUntil;
  }

  applyCooldown(delayMs: number): void {
    this.cooldownUntil = Math.max(this.cooldownUntil, Date.now() + delayMs);
    this.refill();
    this.scheduleNextRelease();
  }

  chargeExtraTokens(tokens: number): void {
    this.refill();
    // Keep any debt so a conflict counts in full even with a small burst.
    this.balance -= tokens * this.tokenCost;
    this.scheduleNextRelease();
  }

  private scheduleNextRelease(): void {
    if (this.releaseTimer !== undefined) clearTimeout(this.releaseTimer);
    if (this.queue.length === 0) return;

    const now = Date.now();
    const tokenDelay =
      this.balance >= this.tokenCost ? 0 : this.refills ? this.tokenCost - this.balance : Infinity;
    const releaseAt = Math.max(now + tokenDelay, this.cooldownUntil);
    const nextWakeAt = this.queue.reduce(
      (next, { deadlineAt }) => Math.min(next, deadlineAt),
      releaseAt
    );
    if (!Number.isFinite(nextWakeAt)) return;

    const delay = Math.min(MAX_TIMER_DELAY_MS, Math.max(0, Math.ceil(nextWakeAt - now)));
    this.releaseTimer = setTimeout(() => {
      this.releasePending();
    }, delay);
  }

  private releasePending(): void {
    const now = Date.now();
    this.releaseTimer = undefined;
    this.refill(now);

    this.queue = this.queue.filter(({ deadlineAt, reject }) => {
      if (deadlineAt > now) return true;
      reject(new RequestDeadlineError());
      return false;
    });

    if (now >= this.cooldownUntil) {
      while (this.balance >= this.tokenCost && this.queue.length > 0) {
        this.balance -= this.tokenCost;
        this.queue.shift()?.resolve();
      }
    }
    this.scheduleNextRelease();
  }

  /**
   * Get the current number of available tokens after refilling.
   *
   * This method triggers a refill and returns the current token count.
   * Useful for monitoring and debugging.
   *
   * @returns Current number of available tokens
   * @internal
   */
  getAvailableTokens(): number {
    this.refill();
    return Math.max(0, this.balance / this.tokenCost);
  }
}

/**
 * Rate limiter for API endpoints using the token bucket algorithm.
 *
 * Manages per-endpoint rate limiting to prevent exceeding API quotas.
 * Each endpoint key (e.g., 'products.create', 'orders.list') can have
 * independent rate limit configurations.
 *
 * Features:
 * - Automatic request queueing when rate limit reached
 * - FIFO queue processing
 * - Per-endpoint configuration
 * - Dynamic configuration updates
 * - Zero external dependencies (in-memory state)
 *
 * @example
 * ```typescript
 * import { RateLimiter } from './rate-limiter';
 *
 * // Create rate limiter with predefined limits
 * const limiter = new RateLimiter({
 *   'products.create': {
 *     requestsPerMinute: 6,
 *     intervalSeconds: 10,
 *     burstLimit: 1
 *   },
 *   'orders.list': {
 *     requestsPerMinute: 5
 *   }
 * });
 *
 * // Wait for rate limit slot before making request
 * await limiter.waitForSlot('products.create');
 * // Request proceeds when token available
 *
 * // Endpoints without configured limits are unlimited
 * await limiter.waitForSlot('general.ping'); // Returns immediately
 * ```
 *
 * @example
 * ```typescript
 * // Create empty rate limiter and configure dynamically
 * const limiter = new RateLimiter();
 *
 * // Add rate limit for specific endpoint
 * limiter.configure('products.update', {
 *   requestsPerMinute: 10,
 *   burstLimit: 5
 * });
 *
 * await limiter.waitForSlot('products.update');
 * ```
 */
export class RateLimiter {
  /**
   * Map of endpoint keys to their token buckets.
   * Buckets are created lazily when first accessed for an endpoint.
   */
  private readonly buckets = new Map<string, _TokenBucket>();

  /**
   * Rate limit configuration for each endpoint.
   * Keys are endpoint identifiers, values are rate limit configs.
   */
  private readonly config: EndpointLimits;

  /**
   * Creates a new RateLimiter instance.
   *
   * @param config - Optional initial rate limit configuration.
   *                 Can be empty and configured dynamically via configure().
   *                 Defaults to empty object (no limits).
   * @param aliases - Optional mapping from alternate keys to canonical quota keys.
   *
   * @example
   * ```typescript
   * // With predefined limits
   * const limiter = new RateLimiter({
   *   'api.operation': { requestsPerMinute: 10 }
   * });
   *
   * // Empty (configure later)
   * const limiter = new RateLimiter();
   * ```
   */
  constructor(
    config?: EndpointLimits,
    private readonly aliases?: ReadonlyMap<string, string>
  ) {
    this.config = { ...config };
  }

  /**
   * Waits for a rate limit slot to become available for the specified endpoint.
   *
   * This method should be called before making an API request to ensure
   * the request doesn't exceed the endpoint's rate limit.
   *
   * Behavior:
   * - If no rate limit is configured for the endpoint key, returns immediately (unlimited)
   * - If tokens are available, consumes one and returns immediately
   * - If no tokens available, queues the request and waits until a token is available
   * - Queued requests are processed in FIFO order
   *
   * @param key - Endpoint identifier (e.g., 'products.create', 'orders.list')
   * @param deadlineAt - Optional absolute deadline in Unix milliseconds
   * @returns Promise that resolves when a rate limit slot is available
   * @throws {NetworkError} If a configured bucket cannot admit the request before the deadline
   *
   * @example
   * ```typescript
   * const limiter = new RateLimiter({
   *   'products.create': { requestsPerMinute: 6, burstLimit: 1 }
   * });
   *
   * // First request: immediate (token available)
   * await limiter.waitForSlot('products.create');
   * console.log('Request 1 can proceed');
   *
   * // Second request: queued (no tokens, waits ~10 seconds)
   * await limiter.waitForSlot('products.create');
   * console.log('Request 2 can proceed');
   *
   * // Unlimited endpoint: always immediate
   * await limiter.waitForSlot('general.ping');
   * console.log('Unlimited request proceeds immediately');
   * ```
   *
   * @example
   * ```typescript
   * // Multiple concurrent requests are queued in FIFO order
   * const promises = [
   *   limiter.waitForSlot('api.operation'),
   *   limiter.waitForSlot('api.operation'),
   *   limiter.waitForSlot('api.operation')
   * ];
   *
   * // First request proceeds immediately (token available)
   * // Second and third queue and wait in order
   * await Promise.all(promises);
   * ```
   */
  async waitForSlot(key: string, deadlineAt?: number): Promise<void> {
    const bucket = this.getOrCreateBucket(key);
    if (!bucket) {
      return; // No rate limit configured for this endpoint
    }

    await bucket.consume(deadlineAt);
  }

  /**
   * Defer admission for callers sharing a configured rate limit bucket.
   * An existing cooldown can be extended by a new delay.
   *
   * @param key - Endpoint rate limit key
   * @param delayMs - Minimum wait in milliseconds from now
   */
  applyCooldown(key: string, delayMs: number): void {
    if (delayMs > 0) this.getOrCreateBucket(key)?.applyCooldown(delayMs);
  }

  /**
   * Charge the remaining quota weight of an HTTP 409 response.
   * The attempt already consumed one slot at admission.
   *
   * @param key - Endpoint rate limit key
   */
  applyConflictPenalty(key: string): void {
    const weight = this.getConfiguration(key)?.penaltyMultiplier ?? 1;
    if (weight > 1) this.getOrCreateBucket(key)?.chargeExtraTokens(weight - 1);
  }

  /**
   * Gets or creates a token bucket for the specified endpoint.
   *
   * Buckets are created lazily on first access and reused for subsequent requests.
   * If no rate limit is configured for the endpoint, returns null (unlimited).
   *
   * @param key - Endpoint identifier
   * @returns TokenBucket instance or null if unlimited
   * @private
   */
  private getOrCreateBucket(key: string): _TokenBucket | null {
    const canonicalKey = this.canonicalKey(key);
    const existing = this.buckets.get(canonicalKey);
    if (existing) return existing;

    const config = this.getConfiguration(canonicalKey);
    if (!config) {
      return null; // No rate limit for this endpoint
    }

    const bucket = new _TokenBucket(config);
    this.buckets.set(canonicalKey, bucket);
    return bucket;
  }

  private canonicalKey(key: string): string {
    return this.aliases?.get(key) ?? key;
  }

  /**
   * Dynamically configure or update rate limit for an endpoint.
   *
   * If a bucket already exists for this endpoint, it will be reset
   * with the new configuration. Existing queued requests will continue
   * with the old bucket until completed.
   *
   * @param key - Endpoint identifier
   * @param config - Rate limit configuration
   *
   * @example
   * ```typescript
   * const limiter = new RateLimiter();
   *
   * // Add rate limit for endpoint
   * limiter.configure('products.create', {
   *   requestsPerMinute: 6,
   *   intervalSeconds: 10,
   *   burstLimit: 1
   * });
   *
   * // Update existing rate limit
   * limiter.configure('products.create', {
   *   requestsPerMinute: 10  // Increase limit
   * });
   * ```
   */
  configure(key: string, config: RateLimitConfig): void {
    const canonicalKey = this.canonicalKey(key);
    this.config[canonicalKey] = config;
    // Reset bucket if it exists to apply new config
    this.buckets.delete(canonicalKey);
  }

  /**
   * Get the current rate limit configuration for an endpoint.
   *
   * @param key - Endpoint identifier
   * @returns Rate limit configuration or undefined if no limit configured
   *
   * @example
   * ```typescript
   * const config = limiter.getConfiguration('products.create');
   * if (config) {
   *   console.log(`Limit: ${config.requestsPerMinute} req/min`);
   * }
   * ```
   */
  getConfiguration(key: string): RateLimitConfig | undefined {
    const canonicalKey = this.canonicalKey(key);
    return Object.prototype.hasOwnProperty.call(this.config, canonicalKey)
      ? this.config[canonicalKey]
      : undefined;
  }

  /**
   * Check if a request can proceed immediately without queueing.
   *
   * This is a non-blocking check useful for monitoring or debugging.
   * Does NOT consume a token.
   *
   * @param key - Endpoint identifier
   * @returns true if request can proceed immediately, false if would queue
   *
   * @example
   * ```typescript
   * if (limiter.canProceed('products.create')) {
   *   console.log('Request will execute immediately');
   * } else {
   *   console.log('Request will be queued');
   * }
   *
   * // Still need to call waitForSlot before making request
   * await limiter.waitForSlot('products.create');
   * ```
   */
  canProceed(key: string): boolean {
    // Get or create bucket if configuration exists
    const bucket = this.getOrCreateBucket(key);
    if (!bucket) {
      return true; // No configuration = no limit
    }

    return bucket.canConsume();
  }

  /**
   * Get the number of tokens currently available for an endpoint.
   *
   * This is a monitoring/debugging method. The value can change rapidly
   * as tokens are consumed and refilled.
   *
   * @param key - Endpoint identifier
   * @returns Number of available tokens, or Infinity if unlimited
   *
   * @example
   * ```typescript
   * const remaining = limiter.getRemainingTokens('products.create');
   * console.log(`${remaining} requests can execute immediately`);
   * ```
   */
  getRemainingTokens(key: string): number {
    // Get or create bucket if configuration exists
    const bucket = this.getOrCreateBucket(key);
    if (!bucket) {
      return Infinity; // No configuration = unlimited
    }

    return bucket.getAvailableTokens();
  }

  /**
   * Reset rate limiting state for an endpoint or all endpoints.
   *
   * Clears token buckets and queued requests. Use with caution as
   * queued requests will never resolve (they'll hang indefinitely).
   *
   * This is primarily a testing utility.
   *
   * @param key - Optional endpoint identifier. If omitted, resets all endpoints.
   *
   * @example
   * ```typescript
   * // Reset specific endpoint
   * limiter.reset('products.create');
   *
   * // Reset all endpoints
   * limiter.reset();
   * ```
   */
  reset(key?: string): void {
    if (key) {
      this.buckets.delete(this.canonicalKey(key));
    } else {
      this.buckets.clear();
    }
  }
}

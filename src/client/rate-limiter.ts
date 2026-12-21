/**
 * Rate Limiting with Token Bucket Algorithm
 *
 * This module implements automatic rate limiting for Wildberries API endpoints using
 * the token bucket algorithm. Each endpoint can have independent rate limits configured
 * to prevent exceeding API quotas and avoid request throttling or bans.
 *
 * @module client/rate-limiter
 */

import type { SDKConfig } from '../config/sdk-config';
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
   * Optional penalty multiplier for the responses listed in {@link penaltyStatuses}.
   *
   * When a request receives such a response, this many tokens are consumed from the bucket
   * instead of the default 1. This accounts for API-level penalties where failed responses
   * count as multiple requests toward the rate limit.
   *
   * @example 10 // In-store pickup: one 409 counts as 10 requests
   * @example 10 // FBS supplies waybill status: one 4XX counts as 10 requests
   * @default undefined // No penalty (each response counts as 1 request like any other)
   */
  penaltyMultiplier?: number;

  /**
   * Optional HTTP status codes that {@link penaltyMultiplier} applies to.
   *
   * WB publishes the penalty per endpoint in two wordings: «one request with response
   * code 409 counts as 10 requests» and «one request with response code 4XX counts as
   * 10 requests». Each rate-limit config shipped with the SDK follows the wording WB
   * documents for that endpoint.
   *
   * - `'all4xx'` — every response from 400 to 499, inclusive, is charged
   * - an array of status codes — only the listed codes are charged
   *
   * @example 'all4xx' // FBS supplies waybill status: WB counts any 4XX as 10 requests
   * @example [409] // Same as the default
   * @defaultValue [409] // Only conflicts are charged
   */
  penaltyStatuses?: number[] | 'all4xx';
}

/**
 * Whether a response status is charged with `penaltyMultiplier`.
 * WB documents the penalty for 409 unless a key opts into a broader rule.
 */
function isPenalizedStatus(status: number, statuses: number[] | 'all4xx' = [409]): boolean {
  return statuses === 'all4xx' ? status >= 400 && status < 500 : statuses.includes(status);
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

/** A request that has waited in the queue longer than `queueWarningMs`. */
export interface QueueWarningEvent {
  /** Endpoint key passed to {@link RateLimiter.waitForSlot}, or absent for a globally limited request. */
  rateLimitKey?: string;
  /** Time already spent in the queue, in milliseconds. */
  queuedMs: number;
  /** Estimated time until the next slot, in milliseconds, when the bucket refills. */
  nextSlotInMs?: number;
}

/** Optional tuning for {@link RateLimiter}. */
export interface RateLimiterOptions {
  /**
   * Queue time after which {@link onQueueWarning} reports a still-waiting request.
   * Use a positive safe integer.
   * @defaultValue 60000
   */
  queueWarningMs?: number;
  /**
   * Listener called once per request that stays queued past `queueWarningMs`.
   * Without a listener, long waits are not reported and no warning timers are scheduled.
   */
  onQueueWarning?: (event: QueueWarningEvent) => void;
}

interface PendingRequest {
  key: string | undefined;
  bucket: _TokenBucket | null;
  resolve: () => void;
  reject: (error: Error) => void;
  deadlineAt: number;
  enqueuedAt: number;
  warned?: boolean;
}

/**
 * Internal token bucket implementation for rate limiting.
 *
 * Implements the token bucket algorithm where:
 * 1. A bucket holds up to its burst limit
 * 2. Tokens refill at a steady rate over time
 * 3. Each request consumes 1 token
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

  private cooldownUntil = 0;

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

  nextAvailableAt(now: number): number {
    this.refill(now);
    if (this.balance >= this.tokenCost) return Math.max(now, this.cooldownUntil);
    if (!this.refills || this.capacity < this.tokenCost) return Infinity;

    const tokenReadyAt = Math.max(now, this.lastRefill) + (this.tokenCost - this.balance);
    return Math.max(this.cooldownUntil, tokenReadyAt);
  }

  consume(): void {
    this.balance -= this.tokenCost;
  }

  applyCooldown(delayMs: number): void {
    this.cooldownUntil = Math.max(this.cooldownUntil, Date.now() + delayMs);
  }

  chargeExtraTokens(tokens: number): void {
    this.refill();
    // Keep any debt so a conflict counts in full even with a small burst.
    this.balance -= tokens * this.tokenCost;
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

interface RequestWindow {
  limit: number;
  periodMs: number;
}

function getRequestWindows(config?: SDKConfig['rateLimitConfig']): RequestWindow[] {
  const windows: RequestWindow[] = [];
  for (const [name, periodMs] of [
    ['requestsPerSecond', 1000],
    ['requestsPerMinute', 60_000],
  ] as const) {
    const limit = config?.[name];
    if (limit === undefined) continue;
    if (!Number.isSafeInteger(limit) || limit < 1) {
      throw new RangeError(`rateLimitConfig.${name} must be a positive safe integer`);
    }
    windows.push({ limit, periodMs });
  }
  return windows;
}

/** Each rolling window needs only the timestamps of its most recent limit attempts. */
class _GlobalBudget {
  private history: number[] = [];
  private readonly maxHistory: number;
  private readonly longestPeriodMs: number;

  constructor(private readonly windows: RequestWindow[]) {
    this.maxHistory = Math.max(...windows.map(({ limit }) => limit));
    this.longestPeriodMs = Math.max(...windows.map(({ periodMs }) => periodMs));
  }

  nextAvailableAt(now: number): number {
    let readyAt = now;
    for (const { limit, periodMs } of this.windows) {
      const index = this.history.length - limit;
      if (index >= 0) readyAt = Math.max(readyAt, this.history[index] + periodMs);
    }
    return readyAt;
  }

  consume(now: number): void {
    const previous = this.history[this.history.length - 1] ?? now;
    this.history.push(Math.max(previous, now));
    if (this.history.length > this.maxHistory * 2) {
      this.history = this.history.slice(-this.maxHistory);
    }
    // The count limit scales with the configured cap, so also drop timestamps
    // that are older than every window and can no longer defer admission.
    const cutoff = now - this.longestPeriodMs;
    if (this.history[0] <= cutoff) {
      // Timestamps are non-decreasing, so binary-search the first live entry.
      let low = 0;
      let high = this.history.length;
      while (low < high) {
        const middle = Math.floor((low + high) / 2);
        if (this.history[middle] <= cutoff) low = middle + 1;
        else high = middle;
      }
      this.history.splice(0, low);
    }
  }

  reset(): void {
    this.history = [];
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
 * - FIFO admission among eligible requests
 * - Immediate rejection of requests whose slot cannot arrive before their deadline
 * - Optional report for requests that stay queued for a long time
 * - Per-endpoint configuration
 * - Optional global rolling request caps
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
 * // With no global cap, endpoints without limits are unlimited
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

  private readonly globalBudget?: _GlobalBudget;
  private readonly queue = new Set<PendingRequest>();
  private releaseTimer?: ReturnType<typeof setTimeout>;
  private readonly queueWarningMs: number;
  private readonly onQueueWarning?: (event: QueueWarningEvent) => void;

  /**
   * Creates a new RateLimiter instance.
   *
   * @param config - Optional initial rate limit configuration.
   *                 Can be empty and configured dynamically via configure().
   *                 Defaults to empty object (no limits).
   * @param aliases - Optional mapping from alternate keys to canonical quota keys.
   * @param globalLimits - Optional rolling request caps shared by all endpoints.
   * @param options - Optional long-queue reporting, see {@link RateLimiterOptions}.
   *
   * @throws {RangeError} If `options.queueWarningMs` is not a positive safe integer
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
    private readonly aliases?: ReadonlyMap<string, string>,
    globalLimits?: SDKConfig['rateLimitConfig'],
    options?: RateLimiterOptions
  ) {
    this.config = { ...config };
    const windows = getRequestWindows(globalLimits);
    if (windows.length > 0) this.globalBudget = new _GlobalBudget(windows);
    const queueWarningMs = options?.queueWarningMs ?? 60_000;
    if (!Number.isSafeInteger(queueWarningMs) || queueWarningMs < 1) {
      throw new RangeError('options.queueWarningMs must be a positive safe integer');
    }
    this.queueWarningMs = queueWarningMs;
    this.onQueueWarning = options?.onQueueWarning;
  }

  /**
   * Waits for a rate limit slot to become available for the specified endpoint.
   *
   * This method should be called before making an API request to ensure
   * the request doesn't exceed the endpoint's rate limit.
   *
   * Behavior:
   * - Admission requires a slot in each applicable budget.
   * - Queued requests that can proceed are admitted in arrival order.
   * - A request whose earliest possible slot falls after `deadlineAt` is rejected
   *   at once instead of waiting for the deadline.
   *
   * @param key - Endpoint identifier, or undefined for a request subject only to global limits
   * @param deadlineAt - Optional absolute deadline in Unix milliseconds
   * @returns Promise that resolves when a rate limit slot is available
   * @throws {RequestDeadlineError} If no slot can become available before the deadline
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
  async waitForSlot(key: string | undefined, deadlineAt = Infinity): Promise<void> {
    const now = Date.now();
    if (deadlineAt <= now) throw new RequestDeadlineError();

    const bucket = key === undefined ? null : this.getOrCreateBucket(key);
    if (!bucket && !this.globalBudget) return;
    const readyAt = this.nextAvailableAt(bucket, now);
    if (this.queue.size === 0 && readyAt <= now) {
      this.consume(bucket, now);
      return;
    }
    // Requests ahead in the queue can only delay this one further, so waiting
    // until the deadline would end in the same rejection.
    if (readyAt > deadlineAt) throw new RequestDeadlineError();

    return new Promise<void>((resolve, reject) => {
      this.queue.add({ key, bucket, deadlineAt, enqueuedAt: now, resolve, reject });
      this.releasePending();
    });
  }

  private nextAvailableAt(bucket: _TokenBucket | null, now: number): number {
    return Math.max(
      bucket?.nextAvailableAt(now) ?? now,
      this.globalBudget?.nextAvailableAt(now) ?? now
    );
  }

  private consume(bucket: _TokenBucket | null, now: number): void {
    bucket?.consume();
    this.globalBudget?.consume(now);
  }

  private releasePending(): void {
    if (this.releaseTimer !== undefined) {
      clearTimeout(this.releaseTimer);
      this.releaseTimer = undefined;
    }

    const now = Date.now();
    let nextWakeAt = Infinity;
    for (const request of this.queue) {
      if (request.deadlineAt <= now) {
        this.queue.delete(request);
        request.reject(new RequestDeadlineError());
        continue;
      }

      const readyAt = this.nextAvailableAt(request.bucket, now);
      if (readyAt <= now) {
        // Reserve both budgets synchronously before handing the slot to Axios.
        this.consume(request.bucket, now);
        this.queue.delete(request);
        request.resolve();
        continue;
      }

      nextWakeAt = Math.min(nextWakeAt, readyAt, request.deadlineAt);
      if (this.onQueueWarning === undefined || request.warned) continue;
      const warnAt = request.enqueuedAt + this.queueWarningMs;
      if (warnAt <= now) {
        request.warned = true;
        this.onQueueWarning({
          ...(request.key !== undefined && { rateLimitKey: request.key }),
          queuedMs: now - request.enqueuedAt,
          ...(Number.isFinite(readyAt) && { nextSlotInMs: readyAt - now }),
        });
      } else {
        nextWakeAt = Math.min(nextWakeAt, warnAt);
      }
    }
    if (Number.isFinite(nextWakeAt)) {
      const delay = Math.min(MAX_TIMER_DELAY_MS, Math.ceil(nextWakeAt - now));
      this.releaseTimer = setTimeout(() => {
        this.releasePending();
      }, delay);
    }
  }

  /**
   * Defer admission for callers sharing a configured rate limit bucket.
   * An existing cooldown can be extended by a new delay.
   *
   * @param key - Endpoint rate limit key
   * @param delayMs - Minimum wait in milliseconds from now
   */
  applyCooldown(key: string, delayMs: number): void {
    if (delayMs > 0) {
      const bucket = this.getOrCreateBucket(key);
      if (bucket) {
        bucket.applyCooldown(delayMs);
        this.releasePending();
      }
    }
  }

  /**
   * Charge the remaining quota weight of a penalized HTTP response.
   * The attempt already consumed one slot at admission.
   *
   * `penaltyMultiplier` applies to HTTP 409 unless the key sets `penaltyStatuses`.
   * Keys without `penaltyMultiplier` are never charged extra.
   *
   * @param key - Endpoint rate limit key
   * @param status - HTTP status code of the response
   */
  applyConflictPenalty(key: string, status = 409): void {
    const config = this.getConfiguration(key);
    const weight = config?.penaltyMultiplier ?? 1;
    if (weight > 1 && isPenalizedStatus(status, config?.penaltyStatuses)) {
      this.getOrCreateBucket(key)?.chargeExtraTokens(weight - 1);
      this.releasePending();
    }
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
   * This is a conservative, non-blocking check for monitoring. Earlier
   * eligible requests may reserve available slots first.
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
    const bucket = this.getOrCreateBucket(key);
    const now = Date.now();
    if (this.nextAvailableAt(bucket, now) > now) return false;

    for (const request of this.queue) {
      if (request.bucket === bucket) return false;
      if (this.globalBudget && this.nextAvailableAt(request.bucket, now) <= now) return false;
    }
    return true;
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
   * Requests queued for a reset endpoint move to its fresh bucket, so they no
   * longer wait on the discarded refill, cooldown or conflict debt. They are
   * still admitted in arrival order and limited by the fresh capacity. When
   * called without a key, this also clears the shared global budget.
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
    const discarded = new Map<_TokenBucket, string>();
    if (key) {
      const canonicalKey = this.canonicalKey(key);
      const bucket = this.buckets.get(canonicalKey);
      if (bucket) discarded.set(bucket, canonicalKey);
      this.buckets.delete(canonicalKey);
    } else {
      for (const [bucketKey, bucket] of this.buckets) discarded.set(bucket, bucketKey);
      this.buckets.clear();
      this.globalBudget?.reset();
    }
    // Queued requests hold their bucket object and would never see the reset.
    for (const request of this.queue) {
      const bucketKey = request.bucket && discarded.get(request.bucket);
      if (bucketKey) request.bucket = this.getOrCreateBucket(bucketKey);
    }
    this.releasePending();
  }
}

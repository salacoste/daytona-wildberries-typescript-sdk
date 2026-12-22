/**
 * Configuration interfaces for the Wildberries API TypeScript SDK
 *
 * @packageDocumentation
 */

/**
 * Configuration options for initializing the Wildberries SDK
 *
 * This interface defines all configuration parameters accepted by the SDK,
 * including authentication credentials, network settings, and operational parameters.
 *
 * @example
 * ```typescript
 * const config: SDKConfig = {
 *   apiKey: 'your-wildberries-api-key',
 *   timeout: 30000,
 *   logLevel: 'debug'
 * };
 *
 * const sdk = new WildberriesSDK(config);
 * ```
 *
 * @example Advanced configuration with custom base URLs
 * ```typescript
 * const config: SDKConfig = {
 *   apiKey: process.env.WB_API_KEY || '',
 *   baseUrls: {
 *     products: 'https://test-content-api.wildberries.ru', // Testing override
 *   },
 *   timeout: 60000, // 60 seconds for report generation
 *   retryConfig: {
 *     maxRetries: 5,
 *     retryDelay: 2000,
 *     exponentialBackoff: true
 *   },
 *   rateLimitConfig: {
 *     requestsPerSecond: 10,
 *     requestsPerMinute: 100
 *   },
 *   logLevel: 'info'
 * };
 * ```
 */
export interface SDKConfig {
  /**
   * Wildberries API key for authentication
   *
   * This key is automatically injected as `Authorization: Bearer <apiKey>` header
   * on all API requests. Obtain your API key from the Wildberries seller portal.
   *
   * @see {@link https://dev.wildberries.ru/ Wildberries API Documentation}
   */
  apiKey: string;

  /**
   * Optional origin overrides per API category
   *
   * Applies to requests for the category's default API host, including when it
   * is shared by several modules. Use an absolute HTTP or HTTPS origin with an
   * optional port and trailing slash. Credentials, paths, queries, and fragments
   * are invalid and cause a TypeError during client construction.
   * See the Configuration Guide for category keys and aliases.
   *
   * @example
   * ```typescript
   * baseUrls: {
   *   products: 'https://test-content-api.wildberries.ru',
   *   orders: 'https://test-marketplace-api.wildberries.ru'
   * }
   * ```
   */
  baseUrls?: Partial<Record<string, string>>;

  /**
   * Timeout for each HTTP attempt in milliseconds
   *
   * @defaultValue 30000 (30 seconds)
   *
   * @remarks
   * Wildberries API can be slow for complex operations (e.g., report generation).
   * Consider increasing this timeout for long-running operations.
   */
  timeout?: number;

  /**
   * Optional overall request deadline, in milliseconds from when the SDK call starts.
   *
   * Covers rate limit admission, retry delays and HTTP attempts. A 429 is
   * returned immediately if its retry delay would reach the deadline.
   * Use a whole number from 0 to 2147483647. Zero disables the overall deadline.
   *
   * @defaultValue 0
   */
  requestDeadlineMs?: number;

  /**
   * Retry configuration for failed requests
   *
   * Controls automatic retry behavior for transient failures (network errors, 5xx, 429).
   * Will be used by RetryHandler in Story 1.5.
   *
   * @remarks
   * Authentication errors (401, 403) and validation errors (400, 422) are NOT retried.
   */
  retryConfig?: {
    /**
     * Maximum number of retry attempts
     * @defaultValue 3
     */
    maxRetries?: number;

    /**
     * Base delay between retries in milliseconds
     * @defaultValue 1000 (1 second)
     */
    retryDelay?: number;

    /**
     * Enable exponential backoff for retries
     *
     * When enabled, retry delay increases exponentially: delay * 2^attempt
     * @defaultValue true
     */
    exponentialBackoff?: boolean;

    /**
     * Retry dispatched writes after transient network failures, timeouts or 5xx.
     *
     * Repeating a write may apply it twice. Enable only when writes are safe to
     * repeat. HTTP 429 responses remain eligible for retry regardless of this setting.
     * A single request can override this value with `RequestOptions.retryWrites`.
     *
     * @defaultValue false
     */
    retryWrites?: boolean;
  };

  /**
   * Global rate limiting configuration
   *
   * Caps HTTP attempts across all endpoints of this SDK instance, including
   * retries and calls without an endpoint quota. Both supplied limits apply.
   *
   * @remarks
   * An attempt must satisfy both its endpoint quota and the global rolling
   * windows. An omitted field leaves that window uncapped.
   */
  rateLimitConfig?: {
    /**
     * Maximum attempts in any rolling one-second window. Use a positive safe integer.
     * @defaultValue undefined (no per-second cap)
     */
    requestsPerSecond?: number;

    /**
     * Maximum attempts in any rolling one-minute window. Use a positive safe integer.
     * @defaultValue undefined (no per-minute cap)
     */
    requestsPerMinute?: number;
  };

  /**
   * Logging verbosity level
   *
   * Controls the amount of debug information logged to console.
   *
   * - `debug`: Logs all requests, responses, and internal operations
   * - `info`: Logs high-level operations and successful requests
   * - `warn`: Logs warnings and recoverable errors (default)
   * - `error`: Logs only critical errors
   *
   * @defaultValue 'warn'
   *
   * @remarks
   * API keys and PII are automatically sanitized from logs at all levels.
   */
  logLevel?: 'debug' | 'info' | 'warn' | 'error';

  /**
   * Wildberries API token type, supplied by the caller.
   *
   * Different token types have different rate limits.
   * Personal and Service use their published quotas. Basic uses published
   * Basic quotas where available. Test uses the documented sandbox quotas and
   * the conservative Basic policy for other endpoints.
   *
   * - `'personal'` — For proprietary software, on-premise solutions. Full limits.
   * - `'service'` — For third-party SaaS services from WB Catalog. Full limits.
   * - `'basic'` — Auxiliary token. See `basicTokenHasSecret` for the secret-backed class.
   * - `'test'` — For testing. Reduced rate limits.
   *
   * @defaultValue 'personal'
   *
   * @see {@link https://dev.wildberries.ru/news/281 WB API Rate Limits by Token Type}
   */
  tokenType?: 'personal' | 'service' | 'basic' | 'test';

  /**
   * Select the published Basic-with-secret quotas for a Basic token.
   * Set this only for a secret-backed Basic token. This flag describes the
   * token class and takes effect only when `tokenType` is `'basic'`.
   * @defaultValue false (Basic without secret)
   */
  basicTokenHasSecret?: boolean;
}

/**
 * Per-request options that can override SDK defaults
 *
 * These options are passed to individual HTTP method calls to customize
 * behavior for specific requests.
 *
 * @example
 * ```typescript
 * const options: RequestOptions = {
 *   headers: {
 *     'X-Custom-Header': 'custom-value'
 *   },
 *   rateLimitKey: 'products.create' // For rate limiter identification
 * };
 *
 * await client.get<ProductResponse>(url, options);
 * ```
 *
 * @remarks
 * `RequestOptions` is the transport-level contract of `BaseClient`. The `sdk.<module>.<method>()`
 * calls of `WildberriesSDK` **do not accept or forward it**: every module method uses the
 * global `SDKConfig` values (timeout, `retryConfig.retryWrites`, headers) and sets
 * `rateLimitKey` / `operationKey` itself. Per-request overrides are therefore only available to
 * code that calls a {@link BaseClient} instance directly. To give one group of calls another
 * timeout, create a second `WildberriesSDK` with its own `SDKConfig.timeout`.
 */
export interface RequestOptions {
  /**
   * Custom HTTP headers to merge with defaults
   *
   * These headers are merged with the SDK's default headers
   * (Authorization, Content-Type, User-Agent).
   *
   * @example
   * ```typescript
   * headers: {
   *   'X-Request-ID': '123e4567-e89b-12d3-a456-426614174000',
   *   'Accept-Language': 'ru-RU'
   * }
   * ```
   */
  headers?: Record<string, string>;

  /**
   * URL query parameters
   *
   * Query parameters to append to the request URL.
   * These are automatically URL-encoded by axios.
   *
   * @example
   * ```typescript
   * params: {
   *   from: '2024-01-01',
   *   limit: 10,
   *   filter: 'active'
   * }
   * // Results in: ?from=2024-01-01&limit=10&filter=active
   * ```
   */
  params?: Record<string, unknown>;

  /**
   * Rate limit key for endpoint identification
   *
   * Used by RateLimiter (Story 1.4) to enforce per-endpoint rate limits.
   * Format: `moduleName.methodName` (e.g., 'products.create', 'orders.list')
   *
   * @remarks
   * This is automatically set by API module methods. Manual override is rare.
   */
  rateLimitKey?: string;

  /**
   * Operation metadata key used by the retry handler.
   *
   * When omitted, the client infers the operation effect from its HTTP method,
   * known paths and rate limit metadata.
   *
   * @example 'ordersDBS.createTestOrders'
   */
  operationKey?: string;

  /**
   * Per-request timeout in milliseconds
   *
   * Overrides the global `SDKConfig.timeout` for this single `BaseClient` call.
   * Useful for long-running operations (e.g., report generation, large data sync)
   * that need more time than the default 30-second timeout.
   *
   * Each retry attempt uses this timeout individually (not cumulative).
   *
   * @remarks
   * Honoured by `BaseClient` only. `sdk.<module>.<method>()` calls take no
   * `RequestOptions` argument, so this override cannot be reached through them — module
   * methods always use the global `SDKConfig.timeout`. For a slower group of calls use a
   * dedicated `WildberriesSDK` instance with a higher `timeout`.
   * @example
   * ```typescript
   * // 2-minute timeout for one direct BaseClient call
   * const client = new BaseClient({ apiKey });
   * await client.get<GetTasksResponse>(url, { timeout: 120000 });
   *
   * // Module methods: configure the timeout on the SDK instance instead
   * const slowSdk = new WildberriesSDK({ apiKey, timeout: 120000 });
   * await slowSdk.reports.getPaidStorageTaskStatus(taskId);
   * ```
   */
  timeout?: number;

  /**
   * Response type for special handling
   *
   * Specifies the expected response data type for Axios.
   * Used for downloading files as Blob (e.g., Excel reports).
   *
   * @example
   * ```typescript
   * responseType: 'blob' // For file downloads
   * ```
   */
  responseType?: 'json' | 'blob' | 'text' | 'arraybuffer' | 'document' | 'stream';

  /**
   * Retry dispatched writes after transient network failures, timeouts or 5xx for this request
   *
   * Overrides the global `retryConfig.retryWrites` for this single request. It has the
   * same meaning as the global setting and applies only to state-changing operations:
   *
   * - `true` repeats a write that already reached the server and then failed, even when
   *   `retryConfig.retryWrites` is disabled.
   * - `false` keeps such a write single-attempt, even when `retryConfig.retryWrites` is enabled.
   * - Omitted: the global `retryConfig.retryWrites` applies.
   *
   * HTTP 429 responses stay eligible for retry regardless of this value, and read-only
   * operations keep their normal retry behavior.
   *
   * Repeating a write may apply it twice. Set `true` only when the operation is safe to repeat.
   *
   * @example
   * ```typescript
   * // One idempotent write opts in although writes are not retried globally
   * await client.put(url, payload, { retryWrites: true });
   *
   * // One critical write stays single-attempt although writes are retried globally
   * await client.post(url, payload, { retryWrites: false });
   * ```
   */
  retryWrites?: boolean;
}

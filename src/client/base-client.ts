/**
 * BaseClient - Core HTTP infrastructure for Wildberries API SDK
 *
 * Provides centralized HTTP client with authentication, timeout configuration,
 * error transformation, and debug logging for all SDK modules.
 *
 * @packageDocumentation
 */

import axios, { type AxiosInstance, AxiosHeaders } from 'axios';
import type { SDKConfig, RequestOptions } from '../config';
import {
  WBAPIError,
  AuthenticationError,
  RateLimitError,
  ValidationError,
  NetworkError,
  BidOutOfRangeError,
  WarehouseStocksUpdateBlockError,
  parseBidOutOfRangeDetail,
} from '../errors';
import { RedirectError } from '../errors/network-error';
import { MetaValidationFailError } from '../errors/meta-validation-fail-error';
import { CustomsDeclarationIsRequiredError } from '../errors/customs-declaration-is-required-error';
import { withExactJsonIntegers } from './exact-json';
import { RateLimiter } from './rate-limiter';
import { RetryHandler } from './retry-handler';
import { getOperationEffect, type HttpMethod } from './operation-effect';
import {
  MAX_TIMER_DELAY_MS,
  startAttemptDeadline,
  parseRateLimitRetry,
  parseRetryAfter,
  RequestDeadlineError,
} from './request-timing';
import {
  credentialRedactor,
  decodeBinaryErrorBody,
  diagnosticResponse,
  diagnosticUrl,
  parseErrorBody,
} from './transport-diagnostics';
import { getTokenRateLimits, RATE_LIMIT_ALIASES } from '../config/rate-limits';

// Map default API hosts to config keys in order of precedence. Several modules
// share a host, while others call more than one API. The DBS sandbox has a fixed host.
const BASE_URL_CATEGORIES: Record<string, readonly string[]> = {
  'advert-api': ['promotion'],
  'advert-media-api': ['promotionMedia'],
  'buyer-chat-api': ['buyerChat'],
  'common-api': ['common', 'general'],
  'content-api': ['products'],
  'discounts-prices-api': ['prices'],
  'documents-api': ['documents'],
  'dp-calendar-api': ['promotionCalendar'],
  'feedbacks-api': ['feedbacks', 'communications'],
  'finance-api': ['finances'],
  'marketplace-api': ['marketplace', 'orders'],
  'returns-api': ['returns'],
  'seller-analytics-api': ['analytics'],
  'statistics-api': ['statistics', 'reports'],
  'supplies-api': ['supplies', 'ordersFBW'],
  'user-management-api': ['userManagement'],
};

function parseBaseUrl(category: string, value: string | undefined): string {
  // Validate the origin form before URL parsing, which normalizes inputs such
  // as extra slashes and dot segments.
  if (typeof value === 'string' && /^https?:\/\/[^/?#@\\\s]+\/?$/i.test(value)) {
    try {
      return new URL(value).origin;
    } catch {
      // Report the invalid config key without echoing its value.
    }
  }

  throw new TypeError(`Invalid baseUrls.${category}: expected an absolute HTTP or HTTPS origin`);
}

/**
 * Parsed fields from an RFC 7807 problem+json error response.
 *
 * @see {@link https://datatracker.ietf.org/doc/html/rfc7807}
 */
interface ProblemJsonFields {
  title?: string;
  detail?: string;
  code?: string;
  requestId?: string;
  origin?: string;
  status?: number;
  statusText?: string;
  timestamp?: string;
}

/**
 * Base HTTP client for all Wildberries API modules
 *
 * This class provides a unified HTTP interface with:
 * - Automatic authentication header injection
 * - Configurable timeouts
 * - Typed error transformation
 * - Debug logging with PII sanitization
 *
 * All API modules receive a BaseClient instance via dependency injection
 * to ensure consistent behavior across the SDK.
 *
 * JSON response integers outside the safe JavaScript number range are returned as exact
 * decimal strings. Safe integers remain numbers. For an integer-valued request field,
 * an already serialized JSON body can be passed to `post`, `put`, or `patch`.
 *
 * @example Basic usage
 * ```typescript
 * const config: SDKConfig = {
 *   apiKey: 'your-api-key',
 *   timeout: 30000,
 *   logLevel: 'debug'
 * };
 *
 * const client = new BaseClient(config);
 *
 * // Make GET request
 * const data = await client.get<ProductResponse>(
 *   'https://content-api.wildberries.ru/api/v1/products'
 * );
 * ```
 *
 * @example With custom headers
 * ```typescript
 * const data = await client.post<CreateProductResponse>(
 *   'https://content-api.wildberries.ru/api/v1/products',
 *   { brandName: 'MyBrand', title: 'Product Title' },
 *   { headers: { 'X-Request-ID': '123' } }
 * );
 * ```
 */
export class BaseClient {
  private axios: AxiosInstance;
  private apiKey: string;
  private logLevel: 'debug' | 'info' | 'warn' | 'error';
  private rateLimiter: RateLimiter;
  private retryHandler: RetryHandler;
  private readonly requestDeadlineMs: number;
  private readonly originOverrides = new Map<string, string>();

  /**
   * Creates a new BaseClient instance
   *
   * @param config - SDK configuration object
   *
   * @throws {Error} If apiKey is not provided or invalid
   * @throws {TypeError} If a baseUrls entry is not a valid HTTP or HTTPS origin
   *
   * @example
   * ```typescript
   * const client = new BaseClient({
   *   apiKey: process.env.WB_API_KEY || '',
   *   timeout: 60000,
   *   logLevel: 'info'
   * });
   * ```
   */
  constructor(config: SDKConfig) {
    this.apiKey = config.apiKey;
    this.logLevel = config.logLevel ?? 'warn';
    const deadlineMs = config.requestDeadlineMs ?? 0;
    if (!Number.isInteger(deadlineMs) || deadlineMs < 0 || deadlineMs > MAX_TIMER_DELAY_MS) {
      throw new RangeError('requestDeadlineMs must be an integer from 0 to 2147483647');
    }
    this.requestDeadlineMs = deadlineMs;

    // Entries set to undefined (e.g. an unset environment variable) mean "no override".
    const baseUrls = new Map(
      Object.entries(config.baseUrls ?? {})
        .filter(([, url]) => url !== undefined)
        .map(([category, url]) => [category, parseBaseUrl(category, url)])
    );
    for (const [host, categories] of Object.entries(BASE_URL_CATEGORIES)) {
      for (const category of categories) {
        const override = baseUrls.get(category);
        if (override !== undefined) {
          this.originOverrides.set(`https://${host}.wildberries.ru`, override);
          break;
        }
      }
    }

    // Initialize Axios instance with configuration
    this.axios = axios.create({
      timeout: config.timeout ?? 30000,
      // Node HTTP and Fetch both support suppressing redirects. XHR does not.
      adapter: ['http', 'fetch'],
      maxRedirects: 0,
      fetchOptions: { redirect: 'manual' },
      transformResponse: withExactJsonIntegers(axios.defaults.transformResponse),
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'WildberriesSDK/0.1.0',
      },
    });

    // Set up routing, authentication, and rejection of opaque redirects.
    this.setupInterceptors();

    this.rateLimiter = new RateLimiter(
      getTokenRateLimits(config),
      RATE_LIMIT_ALIASES,
      config.rateLimitConfig,
      {
        onQueueWarning: ({ rateLimitKey, queuedMs, nextSlotInMs }) => {
          this.log('warn', 'Request is waiting for a rate limit slot', {
            ...(rateLimitKey !== undefined && { rateLimitKey }),
            queuedMs,
            ...(nextSlotInMs !== undefined && { nextSlotInMs }),
          });
        },
      }
    );

    // Initialize retry handler with configuration and log level
    this.retryHandler = new RetryHandler(config.retryConfig, this.logLevel);
  }

  /**
   * Make a GET request
   *
   * Read-only operations retry transient failures. Known state-changing GET
   * operations only retry after 429 unless `retryConfig.retryWrites` or the
   * per-request `retryWrites` option is enabled.
   * Does NOT retry on authentication errors (401/403) or validation errors (400/422).
   *
   * @typeParam T - Expected response type
   * @param url - Full URL for the request
   * @param options - Optional request options
   * @returns Promise resolving to typed response data
   *
   * @throws {AuthenticationError} On 401/403 responses
   * @throws {RateLimitError} On 429 responses (after retries exhausted)
   * @throws {ValidationError} On 400/422 responses
   * @throws {NetworkError} On network failures or 5xx responses (after retries exhausted)
   *
   * @example
   * ```typescript
   * interface Product {
   *   id: string;
   *   name: string;
   * }
   *
   * const product = await client.get<Product>(
   *   'https://content-api.wildberries.ru/api/v1/products/123'
   * );
   * console.log(product.name);
   * ```
   */
  async get<T>(url: string, options?: RequestOptions): Promise<T> {
    return this.request<T>('GET', url, undefined, options);
  }

  /**
   * Make a POST request
   *
   * Writes retry after 429. Repeating a dispatched write after network or server
   * failure requires `retryConfig.retryWrites` or the per-request `retryWrites` option.
   * Does NOT retry on authentication errors (401/403) or validation errors (400/422).
   *
   * @typeParam T - Expected response type
   * @param url - Full URL for the request
   * @param data - Request body data
   * @param options - Optional request options
   * @returns Promise resolving to typed response data
   *
   * @throws {AuthenticationError} On 401/403 responses
   * @throws {RateLimitError} On 429 responses (after retries exhausted)
   * @throws {ValidationError} On 400/422 responses
   * @throws {NetworkError} On network failures or 5xx responses (after retries exhausted)
   *
   * @example
   * ```typescript
   * interface CreateProductRequest {
   *   brandName: string;
   *   title: string;
   * }
   *
   * interface CreateProductResponse {
   *   id: string;
   * }
   *
   * const result = await client.post<CreateProductResponse>(
   *   'https://content-api.wildberries.ru/api/v1/products',
   *   { brandName: 'MyBrand', title: 'New Product' }
   * );
   * ```
   */
  async post<T>(url: string, data?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>('POST', url, data, options);
  }

  /**
   * Make a PUT request
   *
   * Writes retry after 429. Repeating a dispatched write after network or server
   * failure requires `retryConfig.retryWrites` or the per-request `retryWrites` option.
   * Does NOT retry on authentication errors (401/403) or validation errors (400/422).
   *
   * @typeParam T - Expected response type
   * @param url - Full URL for the request
   * @param data - Request body data
   * @param options - Optional request options
   * @returns Promise resolving to typed response data
   *
   * @throws {AuthenticationError} On 401/403 responses
   * @throws {RateLimitError} On 429 responses (after retries exhausted)
   * @throws {ValidationError} On 400/422 responses
   * @throws {NetworkError} On network failures or 5xx responses (after retries exhausted)
   *
   * @example
   * ```typescript
   * const updated = await client.put<ProductResponse>(
   *   'https://content-api.wildberries.ru/api/v1/products/123',
   *   { title: 'Updated Title' }
   * );
   * ```
   */
  async put<T>(url: string, data?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>('PUT', url, data, options);
  }

  /**
   * Make a PATCH request
   *
   * Writes retry after 429. Repeating a dispatched write after network or server
   * failure requires `retryConfig.retryWrites` or the per-request `retryWrites` option.
   * Does NOT retry on authentication errors (401/403) or validation errors (400/422).
   *
   * @typeParam T - Expected response type
   * @param url - Full URL for the request
   * @param data - Request body data
   * @param options - Optional request options
   * @returns Promise resolving to typed response data
   *
   * @throws {AuthenticationError} On 401/403 responses
   * @throws {RateLimitError} On 429 responses (after retries exhausted)
   * @throws {ValidationError} On 400/422 responses
   * @throws {NetworkError} On network failures or 5xx responses (after retries exhausted)
   *
   * @example
   * ```typescript
   * const patched = await client.patch<ProductResponse>(
   *   'https://content-api.wildberries.ru/api/v1/products/123',
   *   { stock: 100 }
   * );
   * ```
   */
  async patch<T>(url: string, data?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>('PATCH', url, data, options);
  }

  /**
   * Make a DELETE request
   *
   * Writes retry after 429. Repeating a dispatched write after network or server
   * failure requires `retryConfig.retryWrites` or the per-request `retryWrites` option.
   * Does NOT retry on authentication errors (401/403) or validation errors (400/422).
   *
   * @typeParam T - Expected response type
   * @param url - Full URL for the request
   * @param data - Optional request body data (RFC 7231 allows DELETE with body)
   * @param options - Optional request options
   * @returns Promise resolving to typed response data
   *
   * @throws {AuthenticationError} On 401/403 responses
   * @throws {RateLimitError} On 429 responses (after retries exhausted)
   * @throws {ValidationError} On 400/422 responses
   * @throws {NetworkError} On network failures or 5xx responses (after retries exhausted)
   *
   * @example
   * ```typescript
   * // DELETE without body
   * await client.delete<void>(
   *   'https://content-api.wildberries.ru/api/v1/products/123'
   * );
   *
   * // DELETE with body (RFC 7231 allows this)
   * await client.delete<void>(
   *   'https://marketplace-api.wildberries.ru/api/v3/stocks/123',
   *   { skus: ['SKU123', 'SKU456'] }
   * );
   * ```
   */
  async delete<T>(url: string, data?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>('DELETE', url, data, options);
  }

  private request<T>(
    method: HttpMethod,
    url: string,
    data: unknown,
    options?: RequestOptions
  ): Promise<T> {
    const safeUrl = diagnosticUrl(url, credentialRedactor(this.apiKey, options?.headers));
    const rateLimitKey = options?.rateLimitKey;
    const deadlineAt = this.requestDeadlineMs ? Date.now() + this.requestDeadlineMs : undefined;
    return this.retryHandler.executeWithRetry(
      async () => {
        const deadline = startAttemptDeadline(deadlineAt);

        try {
          this.log('debug', `${method} request`, { url: safeUrl });
          const response = await this.axios.request<T>({
            method,
            url,
            data,
            headers: options?.headers,
            params: options?.params,
            signal: deadline?.signal,
            ...(method === 'GET' && { responseType: options?.responseType }),
            ...(options?.timeout !== undefined && { timeout: options.timeout }),
          });
          this.log('debug', `${method} response`, { url: safeUrl, status: response.status });
          return response.data;
        } catch (error) {
          if (deadline?.signal.aborted) throw new RequestDeadlineError();
          this.transformError(error, rateLimitKey);
        } finally {
          deadline?.dispose();
        }
      },
      `${method} ${safeUrl}`,
      {
        operationEffect: getOperationEffect(method, url, options),
        retryWrites: options?.retryWrites,
        deadlineAt,
        beforeAttempt: () => this.rateLimiter.waitForSlot(rateLimitKey, deadlineAt),
      }
    );
  }

  /**
   * Set up Axios interceptors for routing, authentication, and error body handling
   *
   * Automatically injects the Authorization header on all requests,
   * logs request details in debug mode, blocks opaque redirects and decodes
   * binary error bodies to text.
   *
   * @private
   */
  private setupInterceptors(): void {
    this.axios.interceptors.request.use((config) => {
      config.url = config.url?.replace(
        /^https:\/\/[^/?#]+/,
        (origin) => this.originOverrides.get(origin) ?? origin
      );

      // Inject authentication header
      config.headers.Authorization = `Bearer ${this.apiKey}`;

      // Request headers are intentionally omitted from diagnostics.
      if (this.logLevel === 'debug') {
        this.log('debug', 'HTTP Request Interceptor', {
          method: config.method?.toUpperCase(),
          url:
            config.url &&
            diagnosticUrl(config.url, credentialRedactor(this.apiKey, config.headers.toJSON(true))),
        });
      }

      return config;
    });

    this.axios.interceptors.response.use(
      (response) => {
        // Browsers hide the status and headers of a manual redirect.
        if (response.status === 0) {
          throw new RedirectError('HTTP redirect blocked (status unavailable)', false, 0);
        }
        return response;
      },
      async (error: unknown) => {
        // Binary responses (file downloads) carry their error payload as bytes.
        const { response } = axios.isAxiosError(error) ? error : { response: undefined };
        if (response && response.status >= 400) {
          response.data = await decodeBinaryErrorBody(response.data);
        }
        throw error;
      }
    );
  }

  /**
   * Transform Axios errors to typed SDK errors
   *
   * Maps HTTP status codes and network errors to appropriate error classes:
   * - 3xx → NetworkError (redirect blocked)
   * - 401/403 → AuthenticationError
   * - 429 → RateLimitError
   * - 400/422 → ValidationError
   * - 5xx → NetworkError
   * - Network failures → NetworkError
   * - 409 with body `code: 'CustomsDeclarationIsRequired'` → `CustomsDeclarationIsRequiredError`
   * - 409 with a `metaDetails` array → `MetaValidationFailError`
   * - All other 4xx (including **409**) → generic `WBAPIError` fallback
   *
   * **IMPORTANT — application-level error codes inside 200 OK bodies (since v3.10.2):**
   *
   * Several WB endpoints return HTTP 200 with an **application-level** error code
   * embedded in the response body (most notably `code: 409` with `detail: 'MetaValidationFail'`
   * for `ordersDBS.deliverBulk()` and `ordersFBW.deliverBulk()`). Because these arrive
   * as HTTP 200 the BaseClient does NOT throw — the body is returned to the caller intact.
   *
   * Consumers must inspect the per-order shape, not catch a thrown error. Canonical paths:
   * - `result.results[].errors[].code === 409`
   * - `result.results[].errors[].detail === 'MetaValidationFail'`
   * - `result.results[].errors[].metaDetails[]` (per-order SGTIN/IMEI/UIN validation status)
   *
   * Endpoint-level JSDoc on `deliverBulk()` and `checkMetaValidation()` documents this
   * pattern explicitly. Do NOT add `@throws` annotations referencing this 409 pattern
   * (it does not throw); use prose instead.
   *
   * If you change BaseClient to throw on HTTP 409, update every `deliverBulk()` JSDoc and
   * the corresponding error-path tests across `orders-dbs` and `orders-fbw` modules in lockstep.
   *
   * @param error - Error from Axios request
   * @param rateLimitKey - Limiter bucket for the request, if available
   * @throws Typed SDK error
   *
   * @private
   */
  private transformError(error: unknown, rateLimitKey?: string): never {
    if (error instanceof RedirectError) throw error;

    // Type guard for Axios errors
    if (!axios.isAxiosError(error)) {
      this.log('error', 'Unknown error occurred');
      throw new NetworkError('Unknown error occurred', false, 0);
    }

    const axiosError = error;
    const redact = credentialRedactor(
      this.apiKey,
      AxiosHeaders.from(axiosError.config?.headers).toJSON(true)
    );
    const { config, response } = axiosError;
    const readHeader = (name: string): unknown =>
      Object.entries(response?.headers ?? {}).find(([key]) => key.toLowerCase() === name)?.[1];
    const requestId = readHeader('x-request-id');
    const diagnostics = {
      method: config?.method && redact(config.method.toUpperCase()),
      url: config?.url && diagnosticUrl(config.url, redact),
      code: axiosError.code && redact(axiosError.code),
      status: response?.status,
      headers: typeof requestId === 'string' ? { 'x-request-id': redact(requestId) } : undefined,
    };

    // Axios errors retain request configuration and low-level transport objects.
    // Only attach a fresh Error containing the allowlisted diagnostic fields.
    const diagnosticCause = (message: string): Error =>
      Object.assign(new Error(message), diagnostics);

    if (!response) {
      const isTimeout = axiosError.code === 'ECONNABORTED' || axiosError.code === 'ETIMEDOUT';
      const message = isTimeout ? 'Request timed out' : 'Network error occurred';
      this.log(isTimeout ? 'warn' : 'error', message, diagnostics);
      throw new NetworkError(message, isTimeout, 0, diagnosticCause(message));
    }

    const status = response.status;
    this.log('warn', 'HTTP error response', diagnostics);

    if (status >= 300 && status < 400) {
      const message = `HTTP redirect blocked (status ${status.toString()})`;
      throw new RedirectError(message, false, status, diagnosticCause(message));
    }

    if (status >= 500) {
      const message = `Server error: ${status.toString()}`;
      throw new NetworkError(message, false, status, diagnosticCause(message));
    }

    // WB counts a failed response as several requests on some endpoints: 409 by default,
    // any 4XX where the rate-limit key follows that wording (task-275).
    if (rateLimitKey && status >= 400 && status < 500) {
      this.rateLimiter.applyConflictPenalty(rateLimitKey, status);
    }

    // Text and binary bodies are parsed when they hold JSON; an empty body is undefined.
    const responseData = diagnosticResponse(parseErrorBody(response.data), redact);

    // Detect RFC 7807 problem+json responses
    const contentTypeHeader = readHeader('content-type');
    const contentType = typeof contentTypeHeader === 'string' ? contentTypeHeader : '';
    const isProblemJson = contentType.includes('application/problem+json');

    // Extract RFC 7807 fields when available (problem+json or standard json with RFC 7807 shape)
    const pf = this.extractProblemJsonFields(responseData, isProblemJson);

    // Transform based on status code
    if (status === 401 || status === 403) {
      const message = pf.detail ?? pf.title ?? 'Authentication failed. Please verify your API key.';
      throw new AuthenticationError(
        message,
        status,
        responseData,
        pf.requestId,
        pf.origin,
        pf.timestamp
      );
    }

    if (status === 429) {
      // WB also reports the wait in X-Ratelimit-Retry (seconds), and does not always send
      // Retry-After. The standard header wins when both are present and valid.
      const serverDelay =
        parseRetryAfter(readHeader('retry-after')) ??
        parseRateLimitRetry(readHeader('x-ratelimit-retry'));
      if (rateLimitKey && serverDelay !== undefined) {
        this.rateLimiter.applyCooldown(rateLimitKey, serverDelay);
      }
      const retryAfter = serverDelay ?? 5000;
      const message =
        pf.detail ?? pf.title ?? `Rate limit exceeded. Retry after ${retryAfter.toString()}ms`;
      throw new RateLimitError(
        message,
        retryAfter,
        responseData,
        pf.requestId,
        pf.origin,
        pf.timestamp
      );
    }

    if (status === 409) {
      // WB FBS customs-declaration (ДТ) required — POST /api/v3/orders/stickers returns this
      // when at least one assembly order lacks a required DT number. Detected by an exact
      // match on the WB error code, so unrelated 409s (e.g. SupplyHasZeroOrders) fall through.
      if (
        responseData != null &&
        typeof responseData === 'object' &&
        (responseData as Record<string, unknown>).code === 'CustomsDeclarationIsRequired'
      ) {
        const body = responseData as Record<string, unknown>;
        const msg =
          typeof body.message === 'string'
            ? body.message
            : pf.detail ?? pf.title ?? 'Customs declaration is required';
        throw new CustomsDeclarationIsRequiredError(
          msg,
          'CustomsDeclarationIsRequired',
          responseData,
          pf.requestId,
          pf.origin,
          pf.timestamp
        );
      }

      // Check for marking-code validation failure: body must have a metaDetails array
      if (
        responseData != null &&
        typeof responseData === 'object' &&
        Array.isArray((responseData as Record<string, unknown>).metaDetails)
      ) {
        const body = responseData as Record<string, unknown>;
        const msg =
          typeof body.message === 'string'
            ? body.message
            : pf.detail ?? pf.title ?? 'Meta validation failed';
        const code = typeof body.code === 'string' ? body.code : 'Unknown';
        // metaDetails is confirmed as an array above; cast to the constructor parameter
        // type. MetaDetail shape is validated server-side by the WB API.
        type MetaDetailsParam = ConstructorParameters<typeof MetaValidationFailError>[2];
        const metaDetails = body.metaDetails as MetaDetailsParam;
        throw new MetaValidationFailError(
          msg,
          code,
          metaDetails,
          responseData,
          pf.requestId,
          pf.origin,
          pf.timestamp
        );
      }
      // Fall through to WBAPIError for 409s without metaDetails (e.g. SupplyHasZeroOrders)
    }

    if (status === 400 || status === 422) {
      // Detect WB advert bid-out-of-range 400: RFC 7807 body whose detail matches
      // 'wrong bid value: <X>; min: <Y>[; max: <Z>]'. The detail pattern is
      // bid-specific, so non-bid 400s fall through to the generic ValidationError.
      const detail = pf.detail;
      const bidRange = parseBidOutOfRangeDetail(detail);
      if (detail !== undefined && bidRange) {
        throw new BidOutOfRangeError(
          detail,
          { received: bidRange.received, min: bidRange.min, max: bidRange.max, field: 'bid' },
          responseData,
          pf.requestId
        );
      }

      const fieldErrors = this.extractFieldErrors(responseData);
      const message = pf.detail ?? pf.title ?? 'Validation failed';
      throw new ValidationError(message, fieldErrors, status, responseData, pf.requestId);
    }

    if (status === 406) {
      // WB WarehouseStocksUpdateBlock — warehouse is processing (maintenance); inventory cannot
      // be updated until the work completes. Transient — consumer should retry later.
      throw new WarehouseStocksUpdateBlockError(
        pf.detail ?? 'Warehouse is processing — inventory update temporarily unavailable',
        responseData,
        pf.requestId,
        pf.origin,
        pf.timestamp
      );
    }

    // Fallback for unexpected status codes
    throw new WBAPIError(
      `HTTP error ${status.toString()}`,
      status,
      responseData,
      pf.requestId,
      pf.origin,
      pf.timestamp
    );
  }

  /**
   * Extract RFC 7807 problem+json fields from response data.
   *
   * Handles both `application/problem+json` and `application/json` responses
   * that contain RFC 7807-shaped bodies (with title, detail, etc.).
   *
   * @param responseData - API response body
   * @param isProblemJson - Whether the Content-Type is application/problem+json
   * @returns Extracted problem fields with string-safe values
   *
   * @private
   */
  private extractProblemJsonFields(
    responseData: unknown,
    isProblemJson: boolean
  ): ProblemJsonFields {
    const empty: ProblemJsonFields = {};

    // Only attempt extraction if response looks like an object
    if (!responseData || typeof responseData !== 'object') {
      return empty;
    }

    const data = responseData as Record<string, unknown>;

    // For application/problem+json, always extract fields.
    // For application/json, only extract if the body has RFC 7807 shape (has 'title' or 'detail').
    const hasRfc7807Shape = typeof data.title === 'string' || typeof data.detail === 'string';

    if (!isProblemJson && !hasRfc7807Shape) {
      return empty;
    }

    return {
      title: typeof data.title === 'string' ? data.title : undefined,
      detail: typeof data.detail === 'string' ? data.detail : undefined,
      code: typeof data.code === 'string' ? data.code : undefined,
      requestId: typeof data.requestId === 'string' ? data.requestId : undefined,
      origin: typeof data.origin === 'string' ? data.origin : undefined,
      status: typeof data.status === 'number' ? data.status : undefined,
      statusText: typeof data.statusText === 'string' ? data.statusText : undefined,
      timestamp: typeof data.timestamp === 'string' ? data.timestamp : undefined,
    };
  }

  /**
   * Extract field-level validation errors from API response
   *
   * @param responseData - API response data
   * @returns Field errors map or undefined
   *
   * @private
   */
  private extractFieldErrors(responseData: unknown): Record<string, string> | undefined {
    // Parse API-specific error format
    if (
      responseData &&
      typeof responseData === 'object' &&
      'errors' in responseData &&
      responseData.errors &&
      typeof responseData.errors === 'object'
    ) {
      return responseData.errors as Record<string, string>;
    }
    return undefined;
  }

  /**
   * Log message with structured format and sanitization
   *
   * Only logs if message level meets or exceeds configured logLevel.
   * Callers supply only safe diagnostic fields.
   *
   * @param level - Log level
   * @param message - Log message
   * @param meta - Optional metadata
   *
   * @private
   */
  private log(level: 'debug' | 'info' | 'warn' | 'error', message: string, meta?: unknown): void {
    const levels = { debug: 0, info: 1, warn: 2, error: 3 };
    const currentLevel = levels[this.logLevel];
    const messageLevel = levels[level];

    if (messageLevel < currentLevel) return; // Skip if below threshold

    const logData = {
      timestamp: new Date().toISOString(),
      level,
      service: 'WildberriesSDK',
      message,
      meta,
    };

    const consoleMethods = {
      // eslint-disable-next-line no-console
      debug: console.debug,
      // eslint-disable-next-line no-console
      info: console.info,
      // eslint-disable-next-line no-console
      warn: console.warn,
      // eslint-disable-next-line no-console
      error: console.error,
    };

    consoleMethods[level](JSON.stringify(logData));
  }
}

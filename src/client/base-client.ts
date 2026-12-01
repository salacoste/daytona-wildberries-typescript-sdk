/**
 * BaseClient - Core HTTP infrastructure for Wildberries API SDK
 *
 * Provides centralized HTTP client with authentication, timeout configuration,
 * error transformation, and debug logging for all SDK modules.
 *
 * @packageDocumentation
 */

import axios, { type AxiosInstance, type AxiosError } from 'axios';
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
import { MetaValidationFailError } from '../errors/meta-validation-fail-error';
import { CustomsDeclarationIsRequiredError } from '../errors/customs-declaration-is-required-error';
import { withExactJsonIntegers } from './exact-json';
import { RateLimiter } from './rate-limiter';
import { RetryHandler } from './retry-handler';
import { ALL_RATE_LIMITS, applyBasicTokenMultipliers } from '../config/rate-limits';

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
      transformResponse: withExactJsonIntegers(axios.defaults.transformResponse),
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'WildberriesSDK/0.1.0',
      },
    });

    // Set up request interceptor for routing and authentication
    this.setupRequestInterceptor();

    // Initialize rate limiter with predefined limits, adjusted for token type
    const tokenType = config.tokenType ?? 'personal';
    const effectiveLimits =
      tokenType === 'basic' || tokenType === 'test'
        ? applyBasicTokenMultipliers(ALL_RATE_LIMITS)
        : ALL_RATE_LIMITS;
    this.rateLimiter = new RateLimiter(effectiveLimits);

    // Initialize retry handler with configuration and log level
    this.retryHandler = new RetryHandler(config.retryConfig, this.logLevel);
  }

  /**
   * Make a GET request with automatic retry on transient failures
   *
   * Automatically retries on network errors, 5xx server errors, and 429 rate limits.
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
    return this.retryHandler.executeWithRetry(async () => {
      // Apply rate limiting if rateLimitKey provided
      if (options?.rateLimitKey) {
        await this.rateLimiter.waitForSlot(options.rateLimitKey);
      }

      try {
        this.log('debug', 'GET request', { url });

        const response = await this.axios.get<T>(url, {
          headers: options?.headers,
          params: options?.params,
          responseType: options?.responseType,
          ...(options?.timeout !== undefined && { timeout: options.timeout }),
        });

        this.log('debug', 'GET response', {
          url,
          status: response.status,
        });

        return response.data;
      } catch (error) {
        this.transformError(error);
      }
    }, `GET ${url}`);
  }

  /**
   * Make a POST request with automatic retry on transient failures
   *
   * Automatically retries on network errors, 5xx server errors, and 429 rate limits.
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
    return this.retryHandler.executeWithRetry(
      async () => {
        // Apply rate limiting if rateLimitKey provided
        if (options?.rateLimitKey) {
          await this.rateLimiter.waitForSlot(options.rateLimitKey);
        }

        try {
          this.log('debug', 'POST request', { url });

          const response = await this.axios.post<T>(url, data, {
            headers: options?.headers,
            params: options?.params,
            ...(options?.timeout !== undefined && { timeout: options.timeout }),
          });

          this.log('debug', 'POST response', {
            url,
            status: response.status,
          });

          return response.data;
        } catch (error) {
          this.transformError(error);
        }
      },
      `POST ${url}`,
      { operationKey: options?.operationKey }
    );
  }

  /**
   * Make a PUT request with automatic retry on transient failures
   *
   * Automatically retries on network errors, 5xx server errors, and 429 rate limits.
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
    return this.retryHandler.executeWithRetry(async () => {
      // Apply rate limiting if rateLimitKey provided
      if (options?.rateLimitKey) {
        await this.rateLimiter.waitForSlot(options.rateLimitKey);
      }

      try {
        this.log('debug', 'PUT request', { url });

        const response = await this.axios.put<T>(url, data, {
          headers: options?.headers,
          params: options?.params,
          ...(options?.timeout !== undefined && { timeout: options.timeout }),
        });

        this.log('debug', 'PUT response', {
          url,
          status: response.status,
        });

        return response.data;
      } catch (error) {
        this.transformError(error);
      }
    }, `PUT ${url}`);
  }

  /**
   * Make a PATCH request with automatic retry on transient failures
   *
   * Automatically retries on network errors, 5xx server errors, and 429 rate limits.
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
    return this.retryHandler.executeWithRetry(async () => {
      // Apply rate limiting if rateLimitKey provided
      if (options?.rateLimitKey) {
        await this.rateLimiter.waitForSlot(options.rateLimitKey);
      }

      try {
        this.log('debug', 'PATCH request', { url });

        const response = await this.axios.patch<T>(url, data, {
          headers: options?.headers,
          params: options?.params,
          ...(options?.timeout !== undefined && { timeout: options.timeout }),
        });

        this.log('debug', 'PATCH response', {
          url,
          status: response.status,
        });

        return response.data;
      } catch (error) {
        this.transformError(error);
      }
    }, `PATCH ${url}`);
  }

  /**
   * Make a DELETE request with automatic retry on transient failures
   *
   * Automatically retries on network errors, 5xx server errors, and 429 rate limits.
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
    return this.retryHandler.executeWithRetry(async () => {
      // Apply rate limiting if rateLimitKey provided
      if (options?.rateLimitKey) {
        await this.rateLimiter.waitForSlot(options.rateLimitKey);
      }

      try {
        this.log('debug', 'DELETE request', { url, hasBody: !!data });

        const response = await this.axios.delete<T>(url, {
          headers: options?.headers,
          params: options?.params,
          data,
          ...(options?.timeout !== undefined && { timeout: options.timeout }),
        });

        this.log('debug', 'DELETE response', {
          url,
          status: response.status,
        });

        return response.data;
      } catch (error) {
        this.transformError(error);
      }
    }, `DELETE ${url}`);
  }

  /**
   * Set up Axios request interceptor for routing and authentication
   *
   * Automatically injects the Authorization header on all requests
   * and logs request details in debug mode.
   *
   * @private
   */
  private setupRequestInterceptor(): void {
    this.axios.interceptors.request.use((config) => {
      config.url = config.url?.replace(
        /^https:\/\/[^/?#]+/,
        (origin) => this.originOverrides.get(origin) ?? origin
      );

      // Inject authentication header
      config.headers.Authorization = `Bearer ${this.apiKey}`;

      // Debug logging with sanitized headers
      if (this.logLevel === 'debug') {
        this.log('debug', 'HTTP Request Interceptor', {
          method: config.method?.toUpperCase(),
          url: config.url,
          headers: this.sanitizeHeaders(config.headers),
        });
      }

      return config;
    });
  }

  /**
   * Transform Axios errors to typed SDK errors
   *
   * Maps HTTP status codes and network errors to appropriate error classes:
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
   * @throws Typed SDK error
   *
   * @private
   */
  private transformError(error: unknown): never {
    // Type guard for Axios errors
    if (!axios.isAxiosError(error)) {
      this.log('error', 'Unknown error occurred', { error });
      throw new NetworkError('Unknown error occurred', false, 0, error as Error);
    }

    const axiosError = error as AxiosError;

    // No response = network failure
    if (!axiosError.response) {
      const isTimeout = axiosError.code === 'ECONNABORTED' || axiosError.code === 'ETIMEDOUT';

      if (isTimeout) {
        const url = axiosError.config?.url ?? 'unknown';
        const timeoutMs = axiosError.config?.timeout ?? 'unknown';
        this.log('warn', `Request timed out: ${url} after ${String(timeoutMs)}ms`, {
          url,
          timeout: timeoutMs,
          code: axiosError.code,
        });
      } else {
        this.log('error', 'Network error', {
          code: axiosError.code,
          message: axiosError.message,
        });
      }

      throw new NetworkError(
        isTimeout ? 'Request timed out' : 'Network error occurred',
        isTimeout,
        0,
        axiosError
      );
    }

    const status = axiosError.response.status;
    const responseData = axiosError.response.data;

    this.log('warn', 'HTTP error response', {
      status,
      url: axiosError.config?.url,
    });

    // Detect RFC 7807 problem+json responses
    const contentTypeHeader: unknown = axiosError.response.headers['content-type'];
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
      const retryAfter = this.parseRetryAfter(
        axiosError.response.headers['retry-after'] as string | undefined
      );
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

    if (status >= 500) {
      throw new NetworkError(`Server error: ${status.toString()}`, false, status, axiosError);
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
   * Parse Retry-After header to milliseconds
   *
   * @param header - Retry-After header value (in seconds)
   * @returns Retry delay in milliseconds
   *
   * @private
   */
  private parseRetryAfter(header?: string): number {
    if (!header) return 5000; // Default 5 seconds
    const seconds = parseInt(header, 10);
    return isNaN(seconds) ? 5000 : seconds * 1000; // Convert to milliseconds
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
   * Automatically sanitizes sensitive information (API keys, PII).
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
      meta: this.sanitizeMeta(meta),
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

  /**
   * Sanitize metadata to remove sensitive information
   *
   * @param meta - Raw metadata object
   * @returns Sanitized metadata
   *
   * @private
   */
  private sanitizeMeta(meta: unknown): unknown {
    if (!meta) return undefined;

    try {
      // Deep clone to avoid modifying original
      const sanitized: unknown = JSON.parse(JSON.stringify(meta));

      // Sanitize Authorization headers with proper type guards
      if (
        sanitized &&
        typeof sanitized === 'object' &&
        'headers' in sanitized &&
        sanitized.headers &&
        typeof sanitized.headers === 'object'
      ) {
        const headers = sanitized.headers as Record<string, unknown>;
        if ('Authorization' in headers) {
          headers.Authorization = 'Bearer ***';
        }
      }

      return sanitized;
    } catch {
      return undefined;
    }
  }

  /**
   * Sanitize headers for logging
   *
   * @param headers - Request headers
   * @returns Sanitized headers
   *
   * @private
   */
  private sanitizeHeaders(headers: Record<string, string>): Record<string, string> {
    const sanitized = { ...headers };
    if (sanitized.Authorization) {
      sanitized.Authorization = 'Bearer ***';
    }
    return sanitized;
  }
}

[Wildberries API TypeScript SDK](../modules.md) / SDKConfig

# Interface: SDKConfig

Defined in: [config/sdk-config.ts:45](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L45)

Configuration options for initializing the Wildberries SDK

This interface defines all configuration parameters accepted by the SDK,
including authentication credentials, network settings, and operational parameters.

## Examples

```typescript
const config: SDKConfig = {
  apiKey: 'your-wildberries-api-key',
  timeout: 30000,
  logLevel: 'debug'
};

const sdk = new WildberriesSDK(config);
```

```typescript
const config: SDKConfig = {
  apiKey: process.env.WB_API_KEY || '',
  baseUrls: {
    products: 'https://test-content-api.wildberries.ru', // Testing override
  },
  timeout: 60000, // 60 seconds for report generation
  retryConfig: {
    maxRetries: 5,
    retryDelay: 2000,
    exponentialBackoff: true
  },
  rateLimitConfig: {
    requestsPerSecond: 10,
    requestsPerMinute: 100
  },
  logLevel: 'info'
};
```

## Properties

| Property | Type | Default value | Description | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| <a id="apikey"></a> `apiKey` | `string` | `undefined` | Wildberries API key for authentication This key is automatically injected as `Authorization: Bearer <apiKey>` header on all API requests. Obtain your API key from the Wildberries seller portal. **See** [Wildberries API Documentation](https://dev.wildberries.ru/) | [config/sdk-config.ts:54](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L54) |
| <a id="baseurls"></a> `baseUrls?` | `Partial`\<`Record`\<`string`, `string`\>\> | `undefined` | Optional origin overrides per API category Applies to requests for the category's default API host, including when it is shared by several modules. Use an absolute HTTP or HTTPS origin with an optional port and trailing slash. Credentials, paths, queries, and fragments are invalid and cause a TypeError during client construction. See the Configuration Guide for category keys and aliases. **Example** `baseUrls: { products: 'https://test-content-api.wildberries.ru', orders: 'https://test-marketplace-api.wildberries.ru' }` | [config/sdk-config.ts:73](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L73) |
| <a id="timeout"></a> `timeout?` | `number` | `30000 (30 seconds)` | Timeout for each HTTP attempt in milliseconds **Remarks** Wildberries API can be slow for complex operations (e.g., report generation). Consider increasing this timeout for long-running operations. | [config/sdk-config.ts:84](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L84) |
| <a id="requestdeadlinems"></a> `requestDeadlineMs?` | `number` | `0` | Optional overall request deadline, in milliseconds from when the SDK call starts. Covers rate limit admission, retry delays and HTTP attempts. A 429 is returned immediately if its retry delay would reach the deadline. Use a whole number from 0 to 2147483647. Zero disables the overall deadline. | [config/sdk-config.ts:95](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L95) |
| <a id="retryconfig"></a> `retryConfig?` | \{ `maxRetries?`: `number`; `retryDelay?`: `number`; `exponentialBackoff?`: `boolean`; `retryWrites?`: `boolean`; \} | `undefined` | Retry configuration for failed requests Controls automatic retry behavior for transient failures (network errors, 5xx, 429). Will be used by RetryHandler in Story 1.5. **Remarks** Authentication errors (401, 403) and validation errors (400, 422) are NOT retried. | [config/sdk-config.ts:106](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L106) |
| `retryConfig.maxRetries?` | `number` | `3` | Maximum number of retry attempts | [config/sdk-config.ts:111](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L111) |
| `retryConfig.retryDelay?` | `number` | `1000 (1 second)` | Base delay between retries in milliseconds | [config/sdk-config.ts:117](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L117) |
| `retryConfig.exponentialBackoff?` | `boolean` | `true` | Enable exponential backoff for retries When enabled, retry delay increases exponentially: delay * 2^attempt | [config/sdk-config.ts:125](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L125) |
| `retryConfig.retryWrites?` | `boolean` | `false` | Retry dispatched writes after transient network failures, timeouts or 5xx. Repeating a write may apply it twice. Enable only when writes are safe to repeat. HTTP 429 responses remain eligible for retry regardless of this setting. A single request can override this value with `RequestOptions.retryWrites`. | [config/sdk-config.ts:136](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L136) |
| <a id="ratelimitconfig"></a> `rateLimitConfig?` | \{ `requestsPerSecond?`: `number`; `requestsPerMinute?`: `number`; \} | `undefined` | Global rate limiting configuration Caps HTTP attempts across all endpoints of this SDK instance, including retries and calls without an endpoint quota. Both supplied limits apply. **Remarks** An attempt must satisfy both its endpoint quota and the global rolling windows. An omitted field leaves that window uncapped. | [config/sdk-config.ts:149](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L149) |
| `rateLimitConfig.requestsPerSecond?` | `number` | `undefined (no per-second cap)` | Maximum attempts in any rolling one-second window. Use a positive safe integer. | [config/sdk-config.ts:154](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L154) |
| `rateLimitConfig.requestsPerMinute?` | `number` | `undefined (no per-minute cap)` | Maximum attempts in any rolling one-minute window. Use a positive safe integer. | [config/sdk-config.ts:160](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L160) |
| <a id="loglevel"></a> `logLevel?` | `"debug"` \| `"info"` \| `"warn"` \| `"error"` | `'warn'` | Logging verbosity level Controls the amount of debug information logged to console. - `debug`: Logs all requests, responses, and internal operations - `info`: Logs high-level operations and successful requests - `warn`: Logs warnings and recoverable errors (default) - `error`: Logs only critical errors **Remarks** API keys and PII are automatically sanitized from logs at all levels. | [config/sdk-config.ts:178](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L178) |
| <a id="tokentype"></a> `tokenType?` | `"personal"` \| `"service"` \| `"basic"` \| `"test"` | `'personal'` | Wildberries API token type, supplied by the caller. Different token types have different rate limits. Personal and Service use their published quotas. Basic uses published Basic quotas where available. Test uses the documented sandbox quotas and the conservative Basic policy for other endpoints. - `'personal'` — For proprietary software, on-premise solutions. Full limits. - `'service'` — For third-party SaaS services from WB Catalog. Full limits. - `'basic'` — Auxiliary token. See `basicTokenHasSecret` for the secret-backed class. - `'test'` — For testing. Reduced rate limits. **See** [WB API Rate Limits by Token Type](https://dev.wildberries.ru/news/281) | [config/sdk-config.ts:197](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L197) |
| <a id="basictokenhassecret"></a> `basicTokenHasSecret?` | `boolean` | `false (Basic without secret)` | Select the published Basic-with-secret quotas for a Basic token. Set this only for a secret-backed Basic token. This flag describes the token class and takes effect only when `tokenType` is `'basic'`. | [config/sdk-config.ts:205](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L205) |

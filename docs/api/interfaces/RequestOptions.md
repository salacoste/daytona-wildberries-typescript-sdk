[Wildberries API TypeScript SDK](../modules.md) / RequestOptions

# Interface: RequestOptions

Defined in: [config/sdk-config.ts:234](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L234)

Per-request options that can override SDK defaults

These options are passed to individual HTTP method calls to customize
behavior for specific requests.

## Example

```typescript
const options: RequestOptions = {
  headers: {
    'X-Custom-Header': 'custom-value'
  },
  rateLimitKey: 'products.create' // For rate limiter identification
};

await client.get<ProductResponse>(url, options);
```

## Remarks

`RequestOptions` is the transport-level contract of `BaseClient`. The `sdk.<module>.<method>()`
calls of `WildberriesSDK` **do not accept or forward it**: every module method uses the
global `SDKConfig` values (timeout, `retryConfig.retryWrites`, headers) and sets
`rateLimitKey` / `operationKey` itself. Per-request overrides are therefore only available to
code that calls a [BaseClient](../classes/BaseClient.md) instance directly. To give one group of calls another
timeout, create a second `WildberriesSDK` with its own `SDKConfig.timeout`.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="headers"></a> `headers?` | `Record`\<`string`, `string`\> | Custom HTTP headers to merge with defaults These headers are merged with the SDK's default headers (Authorization, Content-Type, User-Agent). **Example** `headers: { 'X-Request-ID': '123e4567-e89b-12d3-a456-426614174000', 'Accept-Language': 'ru-RU' }` | [config/sdk-config.ts:249](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L249) |
| <a id="params"></a> `params?` | `Record`\<`string`, `unknown`\> | URL query parameters Query parameters to append to the request URL. These are automatically URL-encoded by axios. **Example** `params: { from: '2024-01-01', limit: 10, filter: 'active' } // Results in: ?from=2024-01-01&limit=10&filter=active` | [config/sdk-config.ts:267](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L267) |
| <a id="ratelimitkey"></a> `rateLimitKey?` | `string` | Rate limit key for endpoint identification Used by RateLimiter (Story 1.4) to enforce per-endpoint rate limits. Format: `moduleName.methodName` (e.g., 'products.create', 'orders.list') **Remarks** This is automatically set by API module methods. Manual override is rare. | [config/sdk-config.ts:278](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L278) |
| <a id="operationkey"></a> `operationKey?` | `string` | Operation metadata key used by the retry handler. When omitted, the client infers the operation effect from its HTTP method, known paths and rate limit metadata. **Example** `'ordersDBS.createTestOrders'` | [config/sdk-config.ts:288](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L288) |
| <a id="timeout"></a> `timeout?` | `number` | Per-request timeout in milliseconds Overrides the global `SDKConfig.timeout` for this single `BaseClient` call. Useful for long-running operations (e.g., report generation, large data sync) that need more time than the default 30-second timeout. Each retry attempt uses this timeout individually (not cumulative). **Remarks** Honoured by `BaseClient` only. `sdk.<module>.<method>()` calls take no `RequestOptions` argument, so this override cannot be reached through them — module methods always use the global `SDKConfig.timeout`. For a slower group of calls use a dedicated `WildberriesSDK` instance with a higher `timeout`. **Example** `// 2-minute timeout for one direct BaseClient call const client = new BaseClient({ apiKey }); await client.get<GetTasksResponse>(url, { timeout: 120000 }); // Module methods: configure the timeout on the SDK instance instead const slowSdk = new WildberriesSDK({ apiKey, timeout: 120000 }); await slowSdk.reports.getPaidStorageTaskStatus(taskId);` | [config/sdk-config.ts:315](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L315) |
| <a id="responsetype"></a> `responseType?` | `"json"` \| `"blob"` \| `"text"` \| `"arraybuffer"` \| `"document"` \| `"stream"` | Response type for special handling Specifies the expected response data type for Axios. Used for downloading files as Blob (e.g., Excel reports). **Example** `responseType: 'blob' // For file downloads` | [config/sdk-config.ts:328](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L328) |
| <a id="retrywrites"></a> `retryWrites?` | `boolean` | Retry dispatched writes after transient network failures, timeouts or 5xx for this request Overrides the global `retryConfig.retryWrites` for this single request. It has the same meaning as the global setting and applies only to state-changing operations: - `true` repeats a write that already reached the server and then failed, even when `retryConfig.retryWrites` is disabled. - `false` keeps such a write single-attempt, even when `retryConfig.retryWrites` is enabled. - Omitted: the global `retryConfig.retryWrites` applies. HTTP 429 responses stay eligible for retry regardless of this value, and read-only operations keep their normal retry behavior. Repeating a write may apply it twice. Set `true` only when the operation is safe to repeat. **Example** `// One idempotent write opts in although writes are not retried globally await client.put(url, payload, { retryWrites: true }); // One critical write stays single-attempt although writes are retried globally await client.post(url, payload, { retryWrites: false });` | [config/sdk-config.ts:355](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/config/sdk-config.ts#L355) |

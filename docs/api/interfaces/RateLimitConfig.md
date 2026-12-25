[Wildberries API TypeScript SDK](../modules.md) / RateLimitConfig

# Interface: RateLimitConfig

Defined in: [client/rate-limiter.ts:44](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L44)

Configuration for rate limiting a specific endpoint.

Rate limits follow the token bucket algorithm where:
- Each request consumes 1 token from the bucket
- Tokens refill at a steady rate based on the quota window and refill interval
- The bucket can hold up to `burstLimit` tokens maximum
- Requests wait in queue when no tokens are available

## Example

```typescript
// Strict limit: 1 request every 10 seconds
const strictLimit: RateLimitConfig = {
  requestsPerMinute: 6,      // 60s / 10s = 6 requests/minute
  intervalSeconds: 10,       // At least 10s to replenish a spent token
  burstLimit: 1              // Cannot burst multiple requests
};

// Burst-friendly: 20 requests/minute, can burst 10 initially
const burstLimit: RateLimitConfig = {
  requestsPerMinute: 20,
  burstLimit: 10             // Can send 10 rapid requests, then throttled
};

// Simple rate limit: 5 requests/minute
const simpleLimit: RateLimitConfig = {
  requestsPerMinute: 5       // burstLimit defaults to 5
};
```

## Properties

| Property | Type | Default value | Description | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| <a id="requestsperminute"></a> `requestsPerMinute` | `number` | `undefined` | Sustained request rate per minute. Used when there is no explicit `window`. This determines the token refill rate: - refillRate = requestsPerMinute / 60000 (tokens per millisecond) **Examples** `6 // Allows 6 requests per minute (1 request every 10 seconds)` `20 // Allows 20 requests per minute (1 request every 3 seconds)` | [client/rate-limiter.ts:54](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L54) |
| <a id="window"></a> `window?` | \{ `requests`: `number`; `seconds`: `number`; \} | undefined (use `requestsPerMinute` over 60 seconds) | Optional exact quota used to compute the sustained refill rate. The bucket replenishes one token per `seconds / requests` seconds, subject to `intervalSeconds`. The initial burst is governed by `burstLimit`. **Example** `{ requests: 4, seconds: 3600 }` | [client/rate-limiter.ts:63](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L63) |
| `window.requests` | `number` | `undefined` | Positive number of requests per quota period. | [client/rate-limiter.ts:65](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L65) |
| `window.seconds` | `number` | `undefined` | Positive length of the quota period in seconds. | [client/rate-limiter.ts:67](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L67) |
| <a id="intervalseconds"></a> `intervalSeconds?` | `number` | `undefined (use only the quota rate)` | Optional minimum time in seconds to replenish one spent token. The refill interval is the slower of this value and the configured quota rate. Requests can still execute together while the bucket has enough tokens. **Example** `10 // Replenishes at most one spent token every 10 seconds` | [client/rate-limiter.ts:79](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L79) |
| <a id="burstlimit"></a> `burstLimit?` | `number` | `Quota request count, with at least one token for a positive rate.` | Optional maximum number of tokens the bucket can hold (burst capacity). Allows sending multiple requests rapidly up to this limit before rate limiting kicks in. **Example** `10 // Can send 10 rapid requests, then wait for the next token` | [client/rate-limiter.ts:88](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L88) |
| <a id="penaltymultiplier"></a> `penaltyMultiplier?` | `number` | `undefined` | Optional penalty multiplier for the responses listed in [penaltyStatuses](#penaltystatuses). When a request receives such a response, this many tokens are consumed from the bucket instead of the default 1. This accounts for API-level penalties where failed responses count as multiple requests toward the rate limit. **Examples** `10 // In-store pickup: one 409 counts as 10 requests` `10 // FBS supplies waybill status: one 4XX counts as 10 requests` **Default** `undefined // No penalty (each response counts as 1 request like any other)` | [client/rate-limiter.ts:101](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L101) |
| <a id="penaltystatuses"></a> `penaltyStatuses?` | `number`[] \| `"all4xx"` | `[409] // Only conflicts are charged` | Optional HTTP status codes that [penaltyMultiplier](#penaltymultiplier) applies to. WB publishes the penalty per endpoint in two wordings: «one request with response code 409 counts as 10 requests» and «one request with response code 4XX counts as 10 requests». Each rate-limit config shipped with the SDK follows the wording WB documents for that endpoint. - `'all4xx'` — every response from 400 to 499, inclusive, is charged - an array of status codes — only the listed codes are charged **Examples** `'all4xx' // FBS supplies waybill status: WB counts any 4XX as 10 requests` `[409] // Same as the default` | [client/rate-limiter.ts:118](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L118) |

[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / RetryConfig

# Interface: RetryConfig

Defined in: [client/retry-handler.ts:49](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/retry-handler.ts#L49)

Configuration options for retry behavior

Controls how the RetryHandler responds to failures, including
maximum retry attempts, delay timing, and backoff strategy.

## Example

```typescript
// Default behavior (3 retries with exponential backoff)
const defaultConfig = {};

// Custom: More aggressive retries
const aggressive: RetryConfig = {
  maxRetries: 5,
  retryDelay: 500,
  exponentialBackoff: true
};

// Custom: Linear backoff (no exponential)
const linear: RetryConfig = {
  maxRetries: 3,
  retryDelay: 2000,
  exponentialBackoff: false
};
```

## Properties

| Property | Type | Default value | Description | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| <a id="maxretries"></a> `maxRetries?` | `number` | `undefined` | Maximum number of retry attempts after initial failure **Default** `3 Minimum: 0` **Example** `maxRetries: 3 // Initial attempt + 3 retries = 4 total attempts maxRetries: 0 // Disable retries completely` | [client/retry-handler.ts:61](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/retry-handler.ts#L61) |
| <a id="retrydelay"></a> `retryDelay?` | `number` | `undefined` | Initial delay in milliseconds before first retry With exponential backoff, subsequent delays are calculated as: `retryDelay * 2^attempt * jitter` **Default** `1000 (1 second) Minimum: 0` **Example** `retryDelay: 1000 // 1s, 2s, 4s, 8s with exponential backoff retryDelay: 500 // 500ms, 1s, 2s, 4s with exponential backoff` | [client/retry-handler.ts:77](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/retry-handler.ts#L77) |
| <a id="exponentialbackoff"></a> `exponentialBackoff?` | `boolean` | `undefined` | Whether to use exponential backoff for retry delays - `true`: Delays increase exponentially (1s, 2s, 4s, 8s...) - `false`: Delays remain constant (1s, 1s, 1s, 1s...) Exponential backoff gives APIs time to recover from overload and reduces load during incidents. **Default** `true` **Example** `exponentialBackoff: true // 1s → 2s → 4s → 8s exponentialBackoff: false // 1s → 1s → 1s → 1s` | [client/retry-handler.ts:95](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/retry-handler.ts#L95) |
| <a id="retrywrites"></a> `retryWrites?` | `boolean` | `false` | Retry dispatched writes after transient network failures, timeouts or 5xx. Enable only when repeating a write is safe. A 429 can be retried independently. | [client/retry-handler.ts:103](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/retry-handler.ts#L103) |

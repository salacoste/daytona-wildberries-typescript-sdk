[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / RateLimiter

# Class: RateLimiter

Defined in: [client/rate-limiter.ts:404](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L404)

Rate limiter for API endpoints using the token bucket algorithm.

Manages per-endpoint rate limiting to prevent exceeding API quotas.
Each endpoint key (e.g., 'products.create', 'orders.list') can have
independent rate limit configurations.

Features:
- Automatic request queueing when rate limit reached
- FIFO admission among eligible requests
- Immediate rejection of requests whose slot cannot arrive before their deadline
- Optional report for requests that stay queued for a long time
- Per-endpoint configuration
- Optional global rolling request caps
- Dynamic configuration updates
- Zero external dependencies (in-memory state)

## Examples

```typescript
import { RateLimiter } from './rate-limiter';

// Create rate limiter with predefined limits
const limiter = new RateLimiter({
  'products.create': {
    requestsPerMinute: 6,
    intervalSeconds: 10,
    burstLimit: 1
  },
  'orders.list': {
    requestsPerMinute: 5
  }
});

// Wait for rate limit slot before making request
await limiter.waitForSlot('products.create');
// Request proceeds when token available

// With no global cap, endpoints without limits are unlimited
await limiter.waitForSlot('general.ping'); // Returns immediately
```

```typescript
// Create empty rate limiter and configure dynamically
const limiter = new RateLimiter();

// Add rate limit for specific endpoint
limiter.configure('products.update', {
  requestsPerMinute: 10,
  burstLimit: 5
});

await limiter.waitForSlot('products.update');
```

## Constructors

### Constructor

```ts
new RateLimiter(
   config?: EndpointLimits, 
   aliases?: ReadonlyMap<string, string>, 
   globalLimits?: {
  requestsPerSecond?: number;
  requestsPerMinute?: number;
}, 
   options?: RateLimiterOptions): RateLimiter;
```

Defined in: [client/rate-limiter.ts:446](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L446)

Creates a new RateLimiter instance.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `config?` | [`EndpointLimits`](../../type-aliases/EndpointLimits.md) | Optional initial rate limit configuration. Can be empty and configured dynamically via configure(). Defaults to empty object (no limits). |
| `aliases?` | `ReadonlyMap`\<`string`, `string`\> | Optional mapping from alternate keys to canonical quota keys. |
| `globalLimits?` | \{ `requestsPerSecond?`: `number`; `requestsPerMinute?`: `number`; \} | Optional rolling request caps shared by all endpoints. |
| `globalLimits.requestsPerSecond?` | `number` | Maximum attempts in any rolling one-second window. Use a positive safe integer. |
| `globalLimits.requestsPerMinute?` | `number` | Maximum attempts in any rolling one-minute window. Use a positive safe integer. |
| `options?` | [`RateLimiterOptions`](../../interfaces/RateLimiterOptions.md) | Optional long-queue reporting, see [RateLimiterOptions](../../interfaces/RateLimiterOptions.md). |

#### Returns

`RateLimiter`

#### Throws

If `options.queueWarningMs` is not a positive safe integer

#### Example

```typescript
// With predefined limits
const limiter = new RateLimiter({
  'api.operation': { requestsPerMinute: 10 }
});

// Empty (configure later)
const limiter = new RateLimiter();
```

## Methods

### waitForSlot()

```ts
waitForSlot(key: string | undefined, deadlineAt: number): Promise<void>;
```

Defined in: [client/rate-limiter.ts:513](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L513)

Waits for a rate limit slot to become available for the specified endpoint.

This method should be called before making an API request to ensure
the request doesn't exceed the endpoint's rate limit.

Behavior:
- Admission requires a slot in each applicable budget.
- Queued requests that can proceed are admitted in arrival order.
- A request whose earliest possible slot falls after `deadlineAt` is rejected
  at once instead of waiting for the deadline.

#### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `key` | `string` \| `undefined` | `undefined` | Endpoint identifier, or undefined for a request subject only to global limits |
| `deadlineAt` | `number` | `Infinity` | Optional absolute deadline in Unix milliseconds |

#### Returns

`Promise`\<`void`\>

Promise that resolves when a rate limit slot is available

#### Throws

If no slot can become available before the deadline

#### Examples

```typescript
const limiter = new RateLimiter({
  'products.create': { requestsPerMinute: 6, burstLimit: 1 }
});

// First request: immediate (token available)
await limiter.waitForSlot('products.create');
console.log('Request 1 can proceed');

// Second request: queued (no tokens, waits ~10 seconds)
await limiter.waitForSlot('products.create');
console.log('Request 2 can proceed');

// Unlimited endpoint: always immediate
await limiter.waitForSlot('general.ping');
console.log('Unlimited request proceeds immediately');
```

```typescript
// Multiple concurrent requests are queued in FIFO order
const promises = [
  limiter.waitForSlot('api.operation'),
  limiter.waitForSlot('api.operation'),
  limiter.waitForSlot('api.operation')
];

// First request proceeds immediately (token available)
// Second and third queue and wait in order
await Promise.all(promises);
```

***

### applyCooldown()

```ts
applyCooldown(key: string, delayMs: number): void;
```

Defined in: [client/rate-limiter.ts:599](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L599)

Defer admission for callers sharing a configured rate limit bucket.
An existing cooldown can be extended by a new delay.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `string` | Endpoint rate limit key |
| `delayMs` | `number` | Minimum wait in milliseconds from now |

#### Returns

`void`

***

### applyConflictPenalty()

```ts
applyConflictPenalty(key: string, status: number): void;
```

Defined in: [client/rate-limiter.ts:619](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L619)

Charge the remaining quota weight of a penalized HTTP response.
The attempt already consumed one slot at admission.

`penaltyMultiplier` applies to HTTP 409 unless the key sets `penaltyStatuses`.
Keys without `penaltyMultiplier` are never charged extra.

#### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `key` | `string` | `undefined` | Endpoint rate limit key |
| `status` | `number` | `409` | HTTP status code of the response |

#### Returns

`void`

***

### configure()

```ts
configure(key: string, config: RateLimitConfig): void;
```

Defined in: [client/rate-limiter.ts:684](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L684)

Dynamically configure or update rate limit for an endpoint.

If a bucket already exists for this endpoint, it will be reset
with the new configuration. Existing queued requests will continue
with the old bucket until completed.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `string` | Endpoint identifier |
| `config` | [`RateLimitConfig`](../../interfaces/RateLimitConfig.md) | Rate limit configuration |

#### Returns

`void`

#### Example

```typescript
const limiter = new RateLimiter();

// Add rate limit for endpoint
limiter.configure('products.create', {
  requestsPerMinute: 6,
  intervalSeconds: 10,
  burstLimit: 1
});

// Update existing rate limit
limiter.configure('products.create', {
  requestsPerMinute: 10  // Increase limit
});
```

***

### getConfiguration()

```ts
getConfiguration(key: string): RateLimitConfig | undefined;
```

Defined in: [client/rate-limiter.ts:705](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L705)

Get the current rate limit configuration for an endpoint.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `string` | Endpoint identifier |

#### Returns

[`RateLimitConfig`](../../interfaces/RateLimitConfig.md) \| `undefined`

Rate limit configuration or undefined if no limit configured

#### Example

```typescript
const config = limiter.getConfiguration('products.create');
if (config) {
  console.log(`Limit: ${config.requestsPerMinute} req/min`);
}
```

***

### canProceed()

```ts
canProceed(key: string): boolean;
```

Defined in: [client/rate-limiter.ts:733](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L733)

Check if a request can proceed immediately without queueing.

This is a conservative, non-blocking check for monitoring. Earlier
eligible requests may reserve available slots first.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `string` | Endpoint identifier |

#### Returns

`boolean`

true if request can proceed immediately, false if would queue

#### Example

```typescript
if (limiter.canProceed('products.create')) {
  console.log('Request will execute immediately');
} else {
  console.log('Request will be queued');
}

// Still need to call waitForSlot before making request
await limiter.waitForSlot('products.create');
```

***

### getRemainingTokens()

```ts
getRemainingTokens(key: string): number;
```

Defined in: [client/rate-limiter.ts:760](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L760)

Get the number of tokens currently available for an endpoint.

This is a monitoring/debugging method. The value can change rapidly
as tokens are consumed and refilled.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key` | `string` | Endpoint identifier |

#### Returns

`number`

Number of available tokens, or Infinity if unlimited

#### Example

```typescript
const remaining = limiter.getRemainingTokens('products.create');
console.log(`${remaining} requests can execute immediately`);
```

***

### reset()

```ts
reset(key?: string): void;
```

Defined in: [client/rate-limiter.ts:791](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L791)

Reset rate limiting state for an endpoint or all endpoints.

Requests queued for a reset endpoint move to its fresh bucket, so they no
longer wait on the discarded refill, cooldown or conflict debt. They are
still admitted in arrival order and limited by the fresh capacity. When
called without a key, this also clears the shared global budget.

This is primarily a testing utility.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `key?` | `string` | Optional endpoint identifier. If omitted, resets all endpoints. |

#### Returns

`void`

#### Example

```typescript
// Reset specific endpoint
limiter.reset('products.create');

// Reset all endpoints
limiter.reset();
```

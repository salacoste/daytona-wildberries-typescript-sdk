[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / \_TokenBucket

# Class: \_TokenBucket

Defined in: [client/rate-limiter.ts:203](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L203)

**`Internal`**

Internal token bucket implementation for rate limiting.

Implements the token bucket algorithm where:
1. A bucket holds up to its burst limit
2. Tokens refill at a steady rate over time
3. Each request consumes 1 token

This class is used internally by RateLimiter and not exported.

## See

[Token Bucket Algorithm](https://en.wikipedia.org/wiki/Token_bucket)

## Constructors

### Constructor

```ts
new _TokenBucket(config: RateLimitConfig): _TokenBucket;
```

Defined in: [client/rate-limiter.ts:224](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L224)

Creates a new token bucket with the specified rate limit configuration.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `config` | [`RateLimitConfig`](../../interfaces/RateLimitConfig.md) | Rate limit configuration for this bucket |

#### Returns

`_TokenBucket`

## Methods

### nextAvailableAt()

```ts
nextAvailableAt(now: number): number;
```

Defined in: [client/rate-limiter.ts:243](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L243)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `now` | `number` |

#### Returns

`number`

***

### consume()

```ts
consume(): void;
```

Defined in: [client/rate-limiter.ts:252](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L252)

#### Returns

`void`

***

### applyCooldown()

```ts
applyCooldown(delayMs: number): void;
```

Defined in: [client/rate-limiter.ts:256](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L256)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `delayMs` | `number` |

#### Returns

`void`

***

### chargeExtraTokens()

```ts
chargeExtraTokens(tokens: number): void;
```

Defined in: [client/rate-limiter.ts:260](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L260)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `tokens` | `number` |

#### Returns

`void`

***

### getAvailableTokens()

```ts
getAvailableTokens(): number;
```

Defined in: [client/rate-limiter.ts:275](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L275)

**`Internal`**

Get the current number of available tokens after refilling.

This method triggers a refill and returns the current token count.
Useful for monitoring and debugging.

#### Returns

`number`

Current number of available tokens

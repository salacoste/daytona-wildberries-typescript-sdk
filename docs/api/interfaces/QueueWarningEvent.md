[Wildberries API TypeScript SDK](../modules.md) / QueueWarningEvent

# Interface: QueueWarningEvent

Defined in: [client/rate-limiter.ts:156](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L156)

A request that has waited in the queue longer than `queueWarningMs`.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="ratelimitkey"></a> `rateLimitKey?` | `string` | Endpoint key passed to [RateLimiter.waitForSlot](../-internal-/classes/RateLimiter.md#waitforslot), or absent for a globally limited request. | [client/rate-limiter.ts:158](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L158) |
| <a id="queuedms"></a> `queuedMs` | `number` | Time already spent in the queue, in milliseconds. | [client/rate-limiter.ts:160](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L160) |
| <a id="nextslotinms"></a> `nextSlotInMs?` | `number` | Estimated time until the next slot, in milliseconds, when the bucket refills. | [client/rate-limiter.ts:162](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L162) |

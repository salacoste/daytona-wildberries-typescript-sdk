[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PendingRequest

# Interface: PendingRequest

Defined in: [client/rate-limiter.ts:180](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L180)

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="key"></a> `key` | `string` \| `undefined` | [client/rate-limiter.ts:181](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L181) |
| <a id="bucket"></a> `bucket` | [`_TokenBucket`](../classes/TokenBucket.md) \| `null` | [client/rate-limiter.ts:182](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L182) |
| <a id="resolve"></a> `resolve` | () => `void` | [client/rate-limiter.ts:183](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L183) |
| <a id="reject"></a> `reject` | (`error`: `Error`) => `void` | [client/rate-limiter.ts:184](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L184) |
| <a id="deadlineat"></a> `deadlineAt` | `number` | [client/rate-limiter.ts:185](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L185) |
| <a id="enqueuedat"></a> `enqueuedAt` | `number` | [client/rate-limiter.ts:186](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L186) |
| <a id="warned"></a> `warned?` | `boolean` | [client/rate-limiter.ts:187](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/rate-limiter.ts#L187) |

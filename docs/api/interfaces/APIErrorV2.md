[Wildberries API TypeScript SDK](../modules.md) / APIErrorV2

# Interface: APIErrorV2

Defined in: [types/orders-fbs.types.ts:928](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L928)

WB v3 APIErrorV2 envelope -- the newer V2 error shape returned by some v3 endpoints
(e.g. 400/403 responses). Maps to swagger schema: v3.APIErrorV2.

Unlike the legacy [APIError](APIError.md) ({code,message,data}), this envelope surfaces
structured per-field errors via `errors[]` and a human-readable `title`/`detail`.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="title"></a> `title` | `string` | Error title (required) | [types/orders-fbs.types.ts:930](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L930) |
| <a id="detail"></a> `detail` | `string` | Error details (required) | [types/orders-fbs.types.ts:932](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L932) |
| <a id="errors"></a> `errors?` | `unknown`[] | Structured per-field errors (location/message/value) | [types/orders-fbs.types.ts:934](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L934) |
| <a id="origin"></a> `origin?` | `string` | WB internal service ID | [types/orders-fbs.types.ts:936](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L936) |
| <a id="requestid"></a> `requestId?` | `string` | Unique request ID | [types/orders-fbs.types.ts:938](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L938) |
| <a id="status"></a> `status?` | `number` | HTTP status code | [types/orders-fbs.types.ts:940](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L940) |
| <a id="code"></a> `code?` | `string` | Error code | [types/orders-fbs.types.ts:942](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L942) |

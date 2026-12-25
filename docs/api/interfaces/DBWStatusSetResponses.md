[Wildberries API TypeScript SDK](../modules.md) / DBWStatusSetResponses

# Interface: DBWStatusSetResponses

Defined in: [types/orders-fbw.types.ts:657](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L657)

Response from [OrdersFbwModule.confirmBulk](../classes/OrdersFbwModule.md#confirmbulk) and [OrdersFbwModule.cancelBulk](../classes/OrdersFbwModule.md#cancelbulk).
Mirrors WB schema `api.StatusSetResponses`.

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="requestid"></a> `requestId` | `string` | Unique request ID | [types/orders-fbw.types.ts:659](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L659) |
| <a id="results"></a> `results` | [`DBWStatusSetResult`](DBWStatusSetResult.md)[] | Result for every requested order — inspect `isError` / `errors` per item | [types/orders-fbw.types.ts:661](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L661) |

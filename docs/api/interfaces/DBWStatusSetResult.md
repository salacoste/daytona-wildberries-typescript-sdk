[Wildberries API TypeScript SDK](../modules.md) / DBWStatusSetResult

# Interface: DBWStatusSetResult

Defined in: [types/orders-fbw.types.ts:643](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L643)

Per-order result in a DBW confirm/cancel response.
Mirrors WB schema `api.StatusSetResponse`. A successful order comes back with
`isError: false`; check it per order — the promise resolves even when some orders fail.

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID | [types/orders-fbw.types.ts:645](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L645) |
| <a id="iserror"></a> `isError` | `boolean` | Whether the status change failed for this order | [types/orders-fbw.types.ts:647](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L647) |
| <a id="errors"></a> `errors?` | [`DBWBatchErrorResponse`](DBWBatchErrorResponse.md)[] | Error details (present when `isError` is `true`) | [types/orders-fbw.types.ts:649](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L649) |

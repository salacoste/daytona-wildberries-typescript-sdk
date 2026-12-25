[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / OrderStatusItem

# Interface: OrderStatusItem

Defined in: [types/orders-fbs.types.ts:309](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L309)

Individual order status entry

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="id"></a> `id?` | `number` | Order ID | [types/orders-fbs.types.ts:311](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L311) |
| <a id="supplierstatus"></a> `supplierStatus?` | [`OrderSupplierStatus`](../type-aliases/OrderSupplierStatus.md) | Supplier-side status | [types/orders-fbs.types.ts:313](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L313) |
| <a id="wbstatus"></a> `wbStatus?` | [`OrderWbStatus`](../type-aliases/OrderWbStatus.md) | Wildberries system status | [types/orders-fbs.types.ts:315](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L315) |
| <a id="iscancellable"></a> `isCancellable?` | `boolean` | Whether this assembly task can still be cancelled by the seller before being transferred to Wildberries. When `true`, you can call `sdk.ordersFBS.cancelOrder(orderId)` and it will succeed. Use this field as a pre-check to avoid unnecessary API calls and 4xx errors when the task is already past the cancellation window. **Since** 3.11.0 **See** [https://dev.wildberries.ru/docs/openapi/orders-fbs/#tag/Sborochnye-zadaniya-FBS/paths/~1api~1v3~1orders~1status/post](https://dev.wildberries.ru/docs/openapi/orders-fbs/#tag/Sborochnye-zadaniya-FBS/paths/~1api~1v3~1orders~1status/post) **Example** `for (const status of statuses) { if (status.isCancellable) { await sdk.ordersFBS.cancelOrder(status.id!); } }` | [types/orders-fbs.types.ts:335](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L335) |
| <a id="istransferable"></a> `isTransferable?` | `boolean` | Whether this assembly task can be moved from delivery (`complete`) back to assembly (`confirm`) via `transferSupplyOrders()`. `true` only when all conditions hold: the task is in `complete`; the target supply is not transferred to delivery; the task has not been moved back before. Use this field as a pre-check to avoid unnecessary API calls and 4xx errors. **Since** 4.8.0 **See** [https://dev.wildberries.ru/docs/openapi/orders-fbs#tag/fbsSupplies/operation/patchV3FbsSuppliesSupplyIdOrdersTransfer](https://dev.wildberries.ru/docs/openapi/orders-fbs#tag/fbsSupplies/operation/patchV3FbsSuppliesSupplyIdOrdersTransfer) **Example** `for (const status of statuses) { if (status.isTransferable) { await sdk.ordersFBS.transferSupplyOrders(fromSupplyId, { orderIds: [status.id!], newSupplyId: 'WB-GI-200', }); } }` | [types/orders-fbs.types.ts:358](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L358) |

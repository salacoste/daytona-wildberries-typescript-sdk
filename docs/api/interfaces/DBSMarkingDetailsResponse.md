[Wildberries API TypeScript SDK](../modules.md) / DBSMarkingDetailsResponse

# Interface: DBSMarkingDetailsResponse

Defined in: [types/orders-dbs.types.ts:274](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-dbs.types.ts#L274)

Response from [OrdersDbsModule.getMarkingDetails](../classes/OrdersDbsModule.md#getmarkingdetails) (POST .../meta/details).
WB reports a decision for each marking identifier, including pending checks.

## Since

7.1.0

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="requestid"></a> `requestId` | `string` | [types/orders-dbs.types.ts:275](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-dbs.types.ts#L275) |
| <a id="orders"></a> `orders` | \{ `orderId`: `number`; `isError`: `boolean`; `errors?`: \{ `code?`: `number`; `detail?`: `string`; \}[]; `metaDetails`: \{ `key`: `string`; `value`: `string` \| `null`; `decision`: `string`; \}[]; \}[] | [types/orders-dbs.types.ts:276](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-dbs.types.ts#L276) |

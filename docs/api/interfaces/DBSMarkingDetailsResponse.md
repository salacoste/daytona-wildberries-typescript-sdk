[Wildberries API TypeScript SDK](../modules.md) / DBSMarkingDetailsResponse

# Interface: DBSMarkingDetailsResponse

Defined in: [types/orders-dbs.types.ts:275](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L275)

Response from [OrdersDbsModule.getMarkingDetails](../classes/OrdersDbsModule.md#getmarkingdetails) (POST .../meta/details).
WB reports a decision for each marking identifier, including pending checks.

## Since

7.1.0

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="requestid"></a> `requestId` | `string` | [types/orders-dbs.types.ts:276](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L276) |
| <a id="orders"></a> `orders` | \{ `orderId`: `number`; `isError`: `boolean`; `errors?`: \{ `code?`: `number`; `detail?`: `string`; \}[]; `metaDetails`: \{ `key`: `string`; `value`: `string` \| `null`; `decision`: `string`; \}[]; \}[] | [types/orders-dbs.types.ts:277](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L277) |

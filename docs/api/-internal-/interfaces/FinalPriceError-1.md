[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / FinalPriceError

# Interface: FinalPriceError

Defined in: [types/orders-dbs.types.ts:766](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-dbs.types.ts#L766)

Per-order error from [OrdersDbsModule.getOrdersFinalPrice](../../classes/OrdersDbsModule.md#getordersfinalprice).
Known values: `404`/`NotFound`, `400`/`StatusMismatch`,
`422`/`PriceNotCalculated` (orders created before 23.07.2026).

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="code"></a> `code` | `number` | Error code: `404` (NotFound), `400` (StatusMismatch), `422` (PriceNotCalculated). | [types/orders-dbs.types.ts:768](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-dbs.types.ts#L768) |
| <a id="detail"></a> `detail` | `string` | Error description: `NotFound`, `StatusMismatch`, or `PriceNotCalculated`. | [types/orders-dbs.types.ts:770](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-dbs.types.ts#L770) |

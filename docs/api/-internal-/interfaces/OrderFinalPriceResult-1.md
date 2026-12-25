[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / OrderFinalPriceResult

# Interface: OrderFinalPriceResult

Defined in: [types/orders-dbs.types.ts:787](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-dbs.types.ts#L787)

Per-order result in the final-price response.

The DBS schema (`api.OrderFinalPriceResult` in `wildberries_api_doc/04-orders-dbs/_schemas.yaml`)
makes `data` optional and disallows `null`.

- If `isError` is true or `errors` is non-empty, the order failed even if `data` is absent.
- Only when a successful result omits `data`, use that order's `finalPrice`/
  `convertedFinalPrice` from `getNewOrders()` or `getOrders()`.
- `data: {}` means generation is pending. Retry later (up to about a minute).
- Treat a missing result or explicit `data: null` as incomplete.

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID. | [types/orders-dbs.types.ts:789](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-dbs.types.ts#L789) |
| <a id="data"></a> `data?` | [`FinalPriceData`](FinalPriceData-1.md) | Seller prices and buyer-payable sums (see [FinalPriceData](FinalPriceData-1.md)). | [types/orders-dbs.types.ts:791](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-dbs.types.ts#L791) |
| <a id="errors"></a> `errors?` | [`FinalPriceError`](FinalPriceError-1.md)[] | Error details (present when the order failed). | [types/orders-dbs.types.ts:793](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-dbs.types.ts#L793) |
| <a id="iserror"></a> `isError?` | `boolean` | Whether any errors occurred for this order. | [types/orders-dbs.types.ts:795](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-dbs.types.ts#L795) |

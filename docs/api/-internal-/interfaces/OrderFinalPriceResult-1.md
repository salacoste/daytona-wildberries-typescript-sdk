[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / OrderFinalPriceResult

# Interface: OrderFinalPriceResult

Defined in: [types/orders-dbs.types.ts:786](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L786)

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
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID. | [types/orders-dbs.types.ts:788](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L788) |
| <a id="data"></a> `data?` | [`FinalPriceData`](FinalPriceData-1.md) | Seller prices and buyer-payable sums (see [FinalPriceData](FinalPriceData-1.md)). | [types/orders-dbs.types.ts:790](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L790) |
| <a id="errors"></a> `errors?` | [`FinalPriceError`](FinalPriceError-1.md)[] | Error details (present when the order failed). | [types/orders-dbs.types.ts:792](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L792) |
| <a id="iserror"></a> `isError?` | `boolean` | Whether any errors occurred for this order. | [types/orders-dbs.types.ts:794](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L794) |

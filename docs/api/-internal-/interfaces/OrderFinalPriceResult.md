[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / OrderFinalPriceResult

# Interface: OrderFinalPriceResult

Defined in: [types/in-store-pickup.types.ts:496](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L496)

Per-order result in the final-price response.

- `data` is `{}` → data is still being generated, retry later (max ~1 minute).
- `data` is absent (`null`) → fall back to `finalPrice`/`convertedFinalPrice`
  from `getOrdersNew()`/`getClickCollectOrders()` responses for those order IDs.

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID. | [types/in-store-pickup.types.ts:498](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L498) |
| <a id="data"></a> `data?` | [`FinalPriceData`](FinalPriceData.md) | Seller prices and buyer-payable sums (see [FinalPriceData](FinalPriceData.md)). | [types/in-store-pickup.types.ts:500](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L500) |
| <a id="errors"></a> `errors?` | [`FinalPriceError`](FinalPriceError.md)[] | Error details (present when the order failed). | [types/in-store-pickup.types.ts:502](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L502) |
| <a id="iserror"></a> `isError?` | `boolean` | Whether any errors occurred for this order. | [types/in-store-pickup.types.ts:504](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L504) |

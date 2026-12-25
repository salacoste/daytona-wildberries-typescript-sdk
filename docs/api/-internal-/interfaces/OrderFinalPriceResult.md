[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / OrderFinalPriceResult

# Interface: OrderFinalPriceResult

Defined in: [types/in-store-pickup.types.ts:495](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L495)

Per-order result in the final-price response.

- `data` is `{}` → data is still being generated, retry later (max ~1 minute).
- `data` is absent (`null`) → fall back to `finalPrice`/`convertedFinalPrice`
  from `getOrdersNew()`/`getClickCollectOrders()` responses for those order IDs.

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID. | [types/in-store-pickup.types.ts:497](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L497) |
| <a id="data"></a> `data?` | [`FinalPriceData`](FinalPriceData.md) | Seller prices and buyer-payable sums (see [FinalPriceData](FinalPriceData.md)). | [types/in-store-pickup.types.ts:499](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L499) |
| <a id="errors"></a> `errors?` | [`FinalPriceError`](FinalPriceError.md)[] | Error details (present when the order failed). | [types/in-store-pickup.types.ts:501](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L501) |
| <a id="iserror"></a> `isError?` | `boolean` | Whether any errors occurred for this order. | [types/in-store-pickup.types.ts:503](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L503) |

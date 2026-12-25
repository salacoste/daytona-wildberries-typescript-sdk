[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / StatusSetResponse

# Interface: StatusSetResponse

Defined in: [types/in-store-pickup.types.ts:297](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L297)

Per-order result in a batch status-change response.

## Extended by

- [`PickupPrepareResult`](PickupPrepareResult.md)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID. | [types/in-store-pickup.types.ts:299](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L299) |
| <a id="iserror"></a> `isError` | `boolean` | Whether an error occurred for this order. | [types/in-store-pickup.types.ts:301](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L301) |
| <a id="errors"></a> `errors?` | [`BatchError`](BatchError.md)[] | Error details (present when `isError` is true). | [types/in-store-pickup.types.ts:303](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L303) |

[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PickupPrepareResult

# Interface: PickupPrepareResult

Defined in: [types/in-store-pickup.types.ts:321](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L321)

## Since

7.1.0

## Extends

- [`StatusSetResponse`](StatusSetResponse.md)

## Properties

| Property | Type | Description | Overrides | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ |
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID. | - | [`StatusSetResponse`](StatusSetResponse.md).[`orderId`](StatusSetResponse.md#orderid) | [types/in-store-pickup.types.ts:299](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L299) |
| <a id="iserror"></a> `isError` | `boolean` | Whether an error occurred for this order. | - | [`StatusSetResponse`](StatusSetResponse.md).[`isError`](StatusSetResponse.md#iserror) | [types/in-store-pickup.types.ts:301](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L301) |
| <a id="errors"></a> `errors?` | [`PickupPrepareError`](PickupPrepareError.md)[] | Error details (present when `isError` is true). | [`StatusSetResponse`](StatusSetResponse.md).[`errors`](StatusSetResponse.md#errors) | - | [types/in-store-pickup.types.ts:322](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L322) |

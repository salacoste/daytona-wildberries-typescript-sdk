[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PickupPrepareResult

# Interface: PickupPrepareResult

Defined in: [types/in-store-pickup.types.ts:322](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L322)

## Since

7.1.0

## Extends

- [`StatusSetResponse`](StatusSetResponse.md)

## Properties

| Property | Type | Description | Overrides | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ |
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID. | - | [`StatusSetResponse`](StatusSetResponse.md).[`orderId`](StatusSetResponse.md#orderid) | [types/in-store-pickup.types.ts:300](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L300) |
| <a id="iserror"></a> `isError` | `boolean` | Whether an error occurred for this order. | - | [`StatusSetResponse`](StatusSetResponse.md).[`isError`](StatusSetResponse.md#iserror) | [types/in-store-pickup.types.ts:302](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L302) |
| <a id="errors"></a> `errors?` | [`PickupPrepareError`](PickupPrepareError.md)[] | Error details (present when `isError` is true). | [`StatusSetResponse`](StatusSetResponse.md).[`errors`](StatusSetResponse.md#errors) | - | [types/in-store-pickup.types.ts:323](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L323) |

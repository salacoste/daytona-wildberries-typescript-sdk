[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PickupOrderStatusBulk

# Interface: PickupOrderStatusBulk

Defined in: [types/in-store-pickup.types.ts:336](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L336)

Per-order status in the batch status-info response.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID. | [types/in-store-pickup.types.ts:338](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L338) |
| <a id="supplierstatus"></a> `supplierStatus?` | `string` | Status set by the seller. | [types/in-store-pickup.types.ts:340](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L340) |
| <a id="wbstatus"></a> `wbStatus?` | `string` | Status set by the WB system. | [types/in-store-pickup.types.ts:342](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L342) |
| <a id="errors"></a> `errors?` | [`BatchError`](BatchError.md)[] | Error details (present when the order was not found). | [types/in-store-pickup.types.ts:344](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L344) |

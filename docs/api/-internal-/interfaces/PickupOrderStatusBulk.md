[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PickupOrderStatusBulk

# Interface: PickupOrderStatusBulk

Defined in: [types/in-store-pickup.types.ts:335](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L335)

Per-order status in the batch status-info response.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID. | [types/in-store-pickup.types.ts:337](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L337) |
| <a id="supplierstatus"></a> `supplierStatus?` | `string` | Status set by the seller. | [types/in-store-pickup.types.ts:339](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L339) |
| <a id="wbstatus"></a> `wbStatus?` | `string` | Status set by the WB system. | [types/in-store-pickup.types.ts:341](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L341) |
| <a id="errors"></a> `errors?` | [`BatchError`](BatchError.md)[] | Error details (present when the order was not found). | [types/in-store-pickup.types.ts:343](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L343) |

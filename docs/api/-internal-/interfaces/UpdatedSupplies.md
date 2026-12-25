[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / UpdatedSupplies

# Interface: UpdatedSupplies

Defined in: [types/orders-fbs.types.ts:1370](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1370)

Per-supply processing result.
Maps to swagger schema: UpdatedSupplies

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="supplyid"></a> `supplyId` | `string` | Supply ID | [types/orders-fbs.types.ts:1372](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1372) |
| <a id="success"></a> `success?` | `boolean` | Whether the request was processed successfully for this supply. Can only be `true` | [types/orders-fbs.types.ts:1374](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1374) |
| <a id="error"></a> `error?` | [`SupplyShippingMethodError`](SupplyShippingMethodError.md) | Error details when the request failed for this supply | [types/orders-fbs.types.ts:1376](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1376) |

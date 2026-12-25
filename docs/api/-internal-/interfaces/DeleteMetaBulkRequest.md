[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / DeleteMetaBulkRequest

# Interface: DeleteMetaBulkRequest

Defined in: [types/in-store-pickup.types.ts:388](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L388)

Request body for [InStorePickupModule.deleteMetaBulk](../../classes/InStorePickupModule.md#deletemetabulk).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="key"></a> `key` | [`PickupMetadataKey`](../type-aliases/PickupMetadataKey.md) | Label identifier type to delete (only one per request). | [types/in-store-pickup.types.ts:390](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L390) |
| <a id="ordersids"></a> `ordersIds` | `number`[] | Assembly order IDs (max 1000). | [types/in-store-pickup.types.ts:392](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L392) |

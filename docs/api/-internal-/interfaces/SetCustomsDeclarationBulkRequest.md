[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SetCustomsDeclarationBulkRequest

# Interface: SetCustomsDeclarationBulkRequest

Defined in: [types/in-store-pickup.types.ts:250](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L250)

Request body for [InStorePickupModule.setCustomsDeclarationBulk](../../classes/InStorePickupModule.md#setcustomsdeclarationbulk).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orders"></a> `orders` | [`PickupCustomsDeclarationItem`](PickupCustomsDeclarationItem.md)[] | Orders with customs declarations + origin country codes (max 1000). | [types/in-store-pickup.types.ts:252](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L252) |

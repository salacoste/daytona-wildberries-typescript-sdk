[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SetCustomsDeclarationBulkRequest

# Interface: SetCustomsDeclarationBulkRequest

Defined in: [types/in-store-pickup.types.ts:249](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L249)

Request body for [InStorePickupModule.setCustomsDeclarationBulk](../../classes/InStorePickupModule.md#setcustomsdeclarationbulk).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orders"></a> `orders` | [`PickupCustomsDeclarationItem`](PickupCustomsDeclarationItem.md)[] | Orders with customs declarations + origin country codes (max 1000). | [types/in-store-pickup.types.ts:251](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L251) |

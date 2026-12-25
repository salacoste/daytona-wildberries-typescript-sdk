[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SetUinBulkRequest

# Interface: SetUinBulkRequest

Defined in: [types/in-store-pickup.types.ts:411](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L411)

Request body for [InStorePickupModule.setUinBulk](../../classes/InStorePickupModule.md#setuinbulk).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orders"></a> `orders` | \{ `orderId`: `number`; `uin`: `string`; \}[] | Orders with UIN values (max 1000). | [types/in-store-pickup.types.ts:413](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L413) |

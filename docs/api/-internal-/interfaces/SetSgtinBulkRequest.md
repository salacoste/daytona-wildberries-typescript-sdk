[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SetSgtinBulkRequest

# Interface: SetSgtinBulkRequest

Defined in: [types/in-store-pickup.types.ts:405](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L405)

Request body for [InStorePickupModule.setSgtinBulk](../../classes/InStorePickupModule.md#setsgtinbulk).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orders"></a> `orders` | \{ `orderId`: `number`; `sgtins`: `string`[]; \}[] | Orders with SGTIN (Data Matrix) codes (max 1000). | [types/in-store-pickup.types.ts:407](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L407) |

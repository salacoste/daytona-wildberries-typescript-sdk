[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SetSgtinBulkRequest

# Interface: SetSgtinBulkRequest

Defined in: [types/in-store-pickup.types.ts:404](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L404)

Request body for [InStorePickupModule.setSgtinBulk](../../classes/InStorePickupModule.md#setsgtinbulk).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orders"></a> `orders` | \{ `orderId`: `number`; `sgtins`: `string`[]; \}[] | Orders with SGTIN (Data Matrix) codes (max 1000). | [types/in-store-pickup.types.ts:406](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L406) |

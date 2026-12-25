[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SetUinBulkRequest

# Interface: SetUinBulkRequest

Defined in: [types/in-store-pickup.types.ts:410](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L410)

Request body for [InStorePickupModule.setUinBulk](../../classes/InStorePickupModule.md#setuinbulk).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orders"></a> `orders` | \{ `orderId`: `number`; `uin`: `string`; \}[] | Orders with UIN values (max 1000). | [types/in-store-pickup.types.ts:412](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L412) |

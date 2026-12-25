[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SetImeiBulkRequest

# Interface: SetImeiBulkRequest

Defined in: [types/in-store-pickup.types.ts:417](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L417)

Request body for [InStorePickupModule.setImeiBulk](../../classes/InStorePickupModule.md#setimeibulk).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orders"></a> `orders` | \{ `orderId`: `number`; `imei`: `string`; \}[] | Orders with IMEI values (max 1000). | [types/in-store-pickup.types.ts:419](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L419) |

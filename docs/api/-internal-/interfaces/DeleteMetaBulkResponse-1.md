[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / DeleteMetaBulkResponse

# Interface: DeleteMetaBulkResponse

Defined in: [types/orders-dbs.types.ts:558](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L558)

Legacy 7.x deleteMetaBulk declaration. See [DBSBulkMetaWireResponse](../../interfaces/DBSBulkMetaWireResponse.md)
for the WB body. The SDK does not synthesize orders or success flags.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orders"></a> `orders` | \{ `orderId`: `number`; `success`: `boolean`; `error?`: `string`; \}[] | Results for each order | [types/orders-dbs.types.ts:560](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L560) |

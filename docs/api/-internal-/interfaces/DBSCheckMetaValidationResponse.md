[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / DBSCheckMetaValidationResponse

# Interface: DBSCheckMetaValidationResponse

Defined in: [types/orders-dbs.types.ts:266](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L266)

Historical 7.x declaration for [OrdersDbsModule.checkMetaValidation](../../classes/OrdersDbsModule.md#checkmetavalidation).
WB returns the raw body with orders[].metaDetails. Accessing top-level
metaDetails is unsafe even when TypeScript accepts it.

## Since

3.16.0

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="metadetails"></a> `metaDetails` | [`MetaValidationDetail`](../../interfaces/MetaValidationDetail.md)[] | [types/orders-dbs.types.ts:267](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L267) |

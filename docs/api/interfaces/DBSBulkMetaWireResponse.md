[Wildberries API TypeScript SDK](../modules.md) / DBSBulkMetaWireResponse

# Interface: DBSBulkMetaWireResponse

Defined in: [types/orders-dbs.types.ts:545](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L545)

WB api.StatusSetResponses for deleteMetaBulk and all five bulk marking setters.
Check each requested order ID for an explicit isError === false before proceeding.
The 7.x methods forward this body unchanged despite their legacy declarations.

## Since

7.1.0

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="requestid"></a> `requestId` | `string` | [types/orders-dbs.types.ts:546](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L546) |
| <a id="results"></a> `results` | \{ `orderId`: `number`; `isError`: `boolean`; `errors?`: \{ `code`: `number`; `detail`: `string`; \}[]; \}[] | [types/orders-dbs.types.ts:547](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L547) |

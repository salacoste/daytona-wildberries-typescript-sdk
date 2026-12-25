[Wildberries API TypeScript SDK](../modules.md) / CardListFilter

# Interface: CardListFilter

Defined in: [types/products.types.ts:1767](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1767)

Card filter of [ProductsModule.getCardsList](../classes/ProductsModule.md#getcardslist) (`settings.filter`).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="withphoto"></a> `withPhoto?` | `number` | Photo filter. Schema changes 2026-06-16: - `-1` — all cards (unchanged) - `0` or missing — all cards (was "no photo only" until 2026-06-16) - `1` — only with photo (unchanged) - `2` — only without photo (NEW; replaces legacy `0` semantic) Use [WITH\_PHOTO\_FILTER](../variables/WITH_PHOTO_FILTER.md) for self-documenting code that survives the schema change. | [types/products.types.ts:1777](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1777) |
| <a id="textsearch"></a> `textSearch?` | `string` | Search by seller's article, WB article (nmID) or barcode | [types/products.types.ts:1779](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1779) |
| <a id="tagids"></a> `tagIDs?` | `number`[] | Search by tag IDs | [types/products.types.ts:1781](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1781) |
| <a id="allowedcategoriesonly"></a> `allowedCategoriesOnly?` | `boolean` | Whether to return only cards of categories allowed for the seller | [types/products.types.ts:1783](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1783) |
| <a id="objectids"></a> `objectIDs?` | `number`[] | Search by subject IDs | [types/products.types.ts:1785](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1785) |
| <a id="brands"></a> `brands?` | `string`[] | Search by brands | [types/products.types.ts:1787](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1787) |
| <a id="imtid"></a> `imtID?` | `number` | Search by the ID of merged cards (imtID) | [types/products.types.ts:1789](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1789) |

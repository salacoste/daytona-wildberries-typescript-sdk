[Wildberries API TypeScript SDK](../modules.md) / CardListRequestCursor

# Interface: CardListRequestCursor

Defined in: [types/products.types.ts:1798](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1798)

Pagination cursor of [ProductsModule.getCardsList](../classes/ProductsModule.md#getcardslist) (`settings.cursor`).
`limit` must be 1..100.

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="limit"></a> `limit?` | `number` | Page size (default 10, max 100 — WB rejects values above 100) | [types/products.types.ts:1800](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1800) |
| <a id="updatedat"></a> `updatedAt?` | `string` | Date and time of the last card of the previous page (`cursor.updatedAt`) | [types/products.types.ts:1802](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1802) |
| <a id="nmid"></a> `nmID?` | `number` | WB article to request the next page from | [types/products.types.ts:1804](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1804) |

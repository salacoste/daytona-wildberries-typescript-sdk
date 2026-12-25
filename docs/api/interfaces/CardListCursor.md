[Wildberries API TypeScript SDK](../modules.md) / CardListCursor

# Interface: CardListCursor

Defined in: [types/products.types.ts:1741](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1741)

Pagination cursor returned by [ProductsModule.getCardsList](../classes/ProductsModule.md#getcardslist).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="updatedat"></a> `updatedAt?` | `string` | Date and time to request the next page from (`settings.cursor.updatedAt`) | [types/products.types.ts:1743](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1743) |
| <a id="nmid"></a> `nmID?` | `number` | WB article to request the next page from (`settings.cursor.nmID`) | [types/products.types.ts:1745](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1745) |
| <a id="total"></a> `total?` | `number` | Number of cards in this response | [types/products.types.ts:1747](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1747) |

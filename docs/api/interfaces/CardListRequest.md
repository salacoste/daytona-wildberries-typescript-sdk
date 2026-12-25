[Wildberries API TypeScript SDK](../modules.md) / CardListRequest

# Interface: CardListRequest

Defined in: [types/products.types.ts:1812](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1812)

Request body of [ProductsModule.getCardsList](../classes/ProductsModule.md#getcardslist).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="settings"></a> `settings?` | \{ `sort?`: \{ `ascending?`: `boolean`; \}; `filter?`: [`CardListFilter`](CardListFilter.md); `cursor?`: [`CardListRequestCursor`](CardListRequestCursor.md); \} | - | [types/products.types.ts:1813](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1813) |
| `settings.sort?` | \{ `ascending?`: `boolean`; \} | Sort by `updatedAt` (`false` — descending by default, `true` — ascending) | [types/products.types.ts:1815](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1815) |
| `settings.sort.ascending?` | `boolean` | - | [types/products.types.ts:1815](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1815) |
| `settings.filter?` | [`CardListFilter`](CardListFilter.md) | Card filter — see [CardListFilter](CardListFilter.md) | [types/products.types.ts:1817](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1817) |
| `settings.cursor?` | [`CardListRequestCursor`](CardListRequestCursor.md) | Pagination cursor — see [CardListRequestCursor](CardListRequestCursor.md) | [types/products.types.ts:1819](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1819) |

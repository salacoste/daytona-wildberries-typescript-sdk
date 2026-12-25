[Wildberries API TypeScript SDK](../modules.md) / CardUpdateItem

# Interface: CardUpdateItem

Defined in: [types/products.types.ts:1829](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1829)

One product card to update, an element of [ProductsModule.createCardsUpdate](../classes/ProductsModule.md#createcardsupdate).
The card is fully overwritten, so all parameters must be sent including unchanged ones.

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmID` | `number` | Article ID of the card to update | [types/products.types.ts:1831](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1831) |
| <a id="vendorcode"></a> `vendorCode` | `string` | Seller's article | [types/products.types.ts:1833](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1833) |
| <a id="brand"></a> `brand?` | `string` | Brand | [types/products.types.ts:1835](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1835) |
| <a id="title"></a> `title?` | `string` | Title | [types/products.types.ts:1837](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1837) |
| <a id="gtin"></a> `gtin?` | `string` | Additional GTIN. WB accepts a value previously used in `skus` of one of the seller's listings. Values in `skus` must remain unique across listings and sizes. The pinned contract marks the field as RF-seller-only. These account-wide rules are enforced by WB, not by the SDK. | [types/products.types.ts:1844](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1844) |
| <a id="description"></a> `description?` | `string` | Description | [types/products.types.ts:1846](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1846) |
| <a id="dimensions"></a> `dimensions?` | [`CardDimensions`](CardDimensions.md) | Dimensions | [types/products.types.ts:1848](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1848) |
| <a id="characteristics"></a> `characteristics?` | [`CardCharacteristicInput`](../-internal-/interfaces/CardCharacteristicInput.md)[] | Characteristics with values | [types/products.types.ts:1850](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1850) |
| <a id="sizes"></a> `sizes` | [`CardSize`](CardSize.md)[] | Sizes with barcodes | [types/products.types.ts:1852](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1852) |
| <a id="kizmarked"></a> `kizMarked?` | `boolean` | Confirmed mandatory marking code (Честный ЗНАК) applied to product. Default: false. **Since** v3.6.2 | [types/products.types.ts:1854](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1854) |
| <a id="documents"></a> `documents?` | [`CardUpdateDocumentsRequest`](CardUpdateDocumentsRequest.md) | Card documents (WB news 2026-09). Update overwrites the card — pass ALL documents, including unchanged ones (reuse their `id` from `getCardsList()`). **Since** 4.3.0 | [types/products.types.ts:1861](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1861) |

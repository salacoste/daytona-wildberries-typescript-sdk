[Wildberries API TypeScript SDK](../modules.md) / CardUploadVariant

# Interface: CardUploadVariant

Defined in: [types/products.types.ts:1876](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1876)

One card (variant) to create, an element of [CardUploadGroup.variants](CardUploadGroup.md#variants).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="brand"></a> `brand?` | `string` | Brand | [types/products.types.ts:1878](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1878) |
| <a id="title"></a> `title?` | `string` | Title | [types/products.types.ts:1880](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1880) |
| <a id="gtin"></a> `gtin?` | `string` | Additional GTIN. WB accepts a value previously used in `skus` of one of the seller's listings. Values in `skus` must remain unique across listings and sizes. The pinned contract marks the field as RF-seller-only. These account-wide rules are enforced by WB, not by the SDK. | [types/products.types.ts:1887](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1887) |
| <a id="description"></a> `description?` | `string` | Description | [types/products.types.ts:1889](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1889) |
| <a id="vendorcode"></a> `vendorCode` | `string` | Seller's article | [types/products.types.ts:1891](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1891) |
| <a id="wholesale"></a> `wholesale?` | \{ `enabled?`: `boolean`; `quantum?`: `number`; \} | Wholesale terms | [types/products.types.ts:1893](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1893) |
| `wholesale.enabled?` | `boolean` | - | [types/products.types.ts:1893](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1893) |
| `wholesale.quantum?` | `number` | - | [types/products.types.ts:1893](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1893) |
| <a id="dimensions"></a> `dimensions?` | [`CardDimensions`](CardDimensions.md) | Dimensions | [types/products.types.ts:1895](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1895) |
| <a id="sizes"></a> `sizes?` | [`CardUploadSize`](CardUploadSize.md)[] | Sizes being created | [types/products.types.ts:1897](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1897) |
| <a id="characteristics"></a> `characteristics?` | [`CardCharacteristicInput`](../-internal-/interfaces/CardCharacteristicInput.md)[] | Characteristics with values | [types/products.types.ts:1899](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1899) |
| <a id="kizmarked"></a> `kizMarked?` | `boolean` | Confirmed mandatory marking code (Честный ЗНАК) applied to product. Default: false. **Since** v3.6.2 | [types/products.types.ts:1901](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1901) |
| <a id="documents"></a> `documents?` | [`CardDocumentsRequest`](CardDocumentsRequest.md) | Card documents (WB news 2026-09). Prefer this over passing documents via `characteristics` — see [CardDocumentsRequest](CardDocumentsRequest.md). **Since** 4.3.0 | [types/products.types.ts:1908](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1908) |

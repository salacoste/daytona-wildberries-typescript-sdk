[Wildberries API TypeScript SDK](../modules.md) / CardListItem

# Interface: CardListItem

Defined in: [types/products.types.ts:1684](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1684)

One product card, as returned by [ProductsModule.getCardsList](../classes/ProductsModule.md#getcardslist).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmID?` | `number` | Article ID (nmID) | [types/products.types.ts:1686](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1686) |
| <a id="imtid"></a> `imtID?` | `number` | Parent card ID (imtID) | [types/products.types.ts:1688](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1688) |
| <a id="nmuuid"></a> `nmUUID?` | `string` | Card UUID | [types/products.types.ts:1690](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1690) |
| <a id="subjectid"></a> `subjectID?` | `number` | Subject ID | [types/products.types.ts:1692](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1692) |
| <a id="subjectname"></a> `subjectName?` | `string` | Subject name | [types/products.types.ts:1694](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1694) |
| <a id="vendorcode"></a> `vendorCode?` | `string` | Seller's article | [types/products.types.ts:1696](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1696) |
| <a id="brand"></a> `brand?` | `string` | Brand | [types/products.types.ts:1698](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1698) |
| <a id="title"></a> `title?` | `string` | Title | [types/products.types.ts:1700](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1700) |
| <a id="gtin"></a> `gtin?` | `string` | Additional GTIN for RF sellers, returned only when populated. | [types/products.types.ts:1702](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1702) |
| <a id="description"></a> `description?` | `string` | Description | [types/products.types.ts:1704](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1704) |
| <a id="needkiz"></a> `needKiz?` | `boolean` | Whether the mandatory marking code (Честный ЗНАК) is required | [types/products.types.ts:1706](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1706) |
| <a id="kizmarked"></a> `kizMarked?` | `boolean` | Confirmed mandatory marking code (Честный ЗНАК) applied to product **Since** v3.6.2 | [types/products.types.ts:1708](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1708) |
| <a id="photos"></a> `photos?` | [`CardPhoto`](CardPhoto.md)[] | Card photos | [types/products.types.ts:1710](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1710) |
| <a id="video"></a> `video?` | `string` | Video URL | [types/products.types.ts:1712](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1712) |
| <a id="wholesale"></a> `wholesale?` | \{ `enabled?`: `boolean`; `quantum?`: `number`; \} | Wholesale terms | [types/products.types.ts:1714](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1714) |
| `wholesale.enabled?` | `boolean` | - | [types/products.types.ts:1714](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1714) |
| `wholesale.quantum?` | `number` | - | [types/products.types.ts:1714](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1714) |
| <a id="dimensions"></a> `dimensions?` | [`CardListDimensions`](CardListDimensions.md) | Dimensions | [types/products.types.ts:1716](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1716) |
| <a id="characteristics"></a> `characteristics?` | [`CardCharacteristicOutput`](../-internal-/interfaces/CardCharacteristicOutput.md)[] | Characteristics with names | [types/products.types.ts:1718](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1718) |
| <a id="sizes"></a> `sizes?` | [`CardSize`](CardSize.md)[] | Sizes with barcodes | [types/products.types.ts:1720](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1720) |
| <a id="tags"></a> `tags?` | [`CardListTag`](CardListTag.md)[] | Tags | [types/products.types.ts:1722](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1722) |
| <a id="documents"></a> `documents?` | [`CardDocumentsResponse`](CardDocumentsResponse.md) | Card documents with validation verdicts (WB news 2026-09). Documents passed earlier via `characteristics` are auto-duplicated here by WB. **Since** 4.3.0 | [types/products.types.ts:1729](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1729) |
| <a id="createdat"></a> `createdAt?` | `string` | Creation date | [types/products.types.ts:1731](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1731) |
| <a id="updatedat"></a> `updatedAt?` | `string` | Last update date | [types/products.types.ts:1733](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1733) |

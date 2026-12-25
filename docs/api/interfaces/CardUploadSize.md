[Wildberries API TypeScript SDK](../modules.md) / CardUploadSize

# Interface: CardUploadSize

Defined in: [types/products.types.ts:1654](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1654)

Size row of a card being created: no `chrtID` yet, WB price per size is allowed.
Used by [ProductsModule.createCardsUpload](../classes/ProductsModule.md#createcardsupload).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="techsize"></a> `techSize?` | `string` | Size label (`techSize` in the card) | [types/products.types.ts:1656](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1656) |
| <a id="wbsize"></a> `wbSize?` | `string` | WB size (`wbSize`) | [types/products.types.ts:1658](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1658) |
| <a id="price"></a> `price?` | `number` | Price, before discounts | [types/products.types.ts:1660](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1660) |
| <a id="skus"></a> `skus?` | `string`[] | Barcodes of the size | [types/products.types.ts:1662](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1662) |

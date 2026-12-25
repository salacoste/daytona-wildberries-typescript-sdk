[Wildberries API TypeScript SDK](../modules.md) / CardSize

# Interface: CardSize

Defined in: [types/products.types.ts:1637](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1637)

Size (variant) row of a card: a `chrtID`-identified size with its barcodes.
Used by [ProductsModule.getCardsList](../classes/ProductsModule.md#getcardslist) and [ProductsModule.createCardsUpdate](../classes/ProductsModule.md#createcardsupdate).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="chrtid"></a> `chrtID?` | `number` | Size ID | [types/products.types.ts:1639](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1639) |
| <a id="techsize"></a> `techSize?` | `string` | Size label (`techSize` in the card) | [types/products.types.ts:1641](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1641) |
| <a id="wbsize"></a> `wbSize?` | `string` | WB size (`wbSize`) | [types/products.types.ts:1643](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1643) |
| <a id="skus"></a> `skus?` | `string`[] | Barcodes of the size | [types/products.types.ts:1645](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1645) |

[Wildberries API TypeScript SDK](../modules.md) / CardUploadGroup

# Interface: CardUploadGroup

Defined in: [types/products.types.ts:1917](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1917)

A group of cards sharing one subject: one merged card (imtID) of up to 30 cards.
Element of [ProductsModule.createCardsUpload](../classes/ProductsModule.md#createcardsupload).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="subjectid"></a> `subjectID` | `number` | Subject ID | [types/products.types.ts:1919](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1919) |
| <a id="variants"></a> `variants` | [`CardUploadVariant`](CardUploadVariant.md)[] | Cards of the group (max 30) | [types/products.types.ts:1921](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1921) |

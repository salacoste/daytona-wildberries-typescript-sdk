[Wildberries API TypeScript SDK](../modules.md) / CardUploadGroup

# Interface: CardUploadGroup

Defined in: [types/products.types.ts:1917](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1917)

A group of cards sharing one subject: one merged card (imtID) of up to 30 cards.
Element of [ProductsModule.createCardsUpload](../classes/ProductsModule.md#createcardsupload).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="subjectid"></a> `subjectID` | `number` | Subject ID | [types/products.types.ts:1919](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1919) |
| <a id="variants"></a> `variants` | [`CardUploadVariant`](CardUploadVariant.md)[] | Cards of the group (max 30) | [types/products.types.ts:1921](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1921) |

[Wildberries API TypeScript SDK](../modules.md) / MediaUploadTaskData

# Interface: MediaUploadTaskData

Defined in: [types/products.types.ts:1519](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1519)

Data of a media upload task — returned by [ProductsModule.createMediaFile](../classes/ProductsModule.md#createmediafile) and
[ProductsModule.createMediaSave](../classes/ProductsModule.md#createmediasave).

WB places the uploaded files asynchronously: the `200` response of an upload only
confirms that the task was accepted. Pass `taskId` to
[ProductsModule.getMediaUploadStatus](../classes/ProductsModule.md#getmediauploadstatus) to learn when the files are actually in the
listing.

WB news 2026-12-21 (#items) — media upload status checking for product cards.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="taskid"></a> `taskId` | `string` | Unique ID of the media upload task (UUID). | [types/products.types.ts:1521](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1521) |

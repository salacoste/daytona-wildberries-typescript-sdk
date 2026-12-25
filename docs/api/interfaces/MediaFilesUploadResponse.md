[Wildberries API TypeScript SDK](../modules.md) / MediaFilesUploadResponse

# Interface: MediaFilesUploadResponse

Defined in: [types/products.types.ts:1536](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1536)

Response from [ProductsModule.createMediaFile](../classes/ProductsModule.md#createmediafile) and
[ProductsModule.createMediaSave](../classes/ProductsModule.md#createmediasave).

Standard WB content-api envelope: `error` flag + `errorText` for failure modes,
`data.taskId` for the accepted upload task. Poll
[ProductsModule.getMediaUploadStatus](../classes/ProductsModule.md#getmediauploadstatus) with that `taskId` until
`status === 'success'`.

WB news 2026-12-21 (#items): `data` used to be an empty object and now carries the
task ID (`components.responses.MediaFilesUpload` in the WB spec).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="data"></a> `data` | [`MediaUploadTaskData`](MediaUploadTaskData.md) | Accepted upload task. `taskId` is required per the WB spec. | [types/products.types.ts:1538](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1538) |
| <a id="error"></a> `error?` | `boolean` | Error flag | [types/products.types.ts:1540](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1540) |
| <a id="errortext"></a> `errorText?` | `string` | Error description | [types/products.types.ts:1542](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1542) |
| <a id="additionalerrors"></a> `additionalErrors?` | `Record`\<`string`, `string`\> \| `null` | Additional errors | [types/products.types.ts:1544](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1544) |

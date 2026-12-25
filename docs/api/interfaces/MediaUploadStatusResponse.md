[Wildberries API TypeScript SDK](../modules.md) / MediaUploadStatusResponse

# Interface: MediaUploadStatusResponse

Defined in: [types/products.types.ts:1575](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1575)

Response from [ProductsModule.getMediaUploadStatus](../classes/ProductsModule.md#getmediauploadstatus).

All four fields are required in the WB spec (`errorText` / `additionalErrors` are empty
/ `null` on success).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="data"></a> `data` | [`MediaUploadStatusData`](MediaUploadStatusData.md) | Status payload | [types/products.types.ts:1577](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1577) |
| <a id="error"></a> `error` | `boolean` | Error flag | [types/products.types.ts:1579](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1579) |
| <a id="errortext"></a> `errorText` | `string` | Error description | [types/products.types.ts:1581](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1581) |
| <a id="additionalerrors"></a> `additionalErrors` | `string` \| `null` | Additional errors (`null` when none) | [types/products.types.ts:1583](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/products.types.ts#L1583) |

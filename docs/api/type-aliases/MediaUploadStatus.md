[Wildberries API TypeScript SDK](../modules.md) / MediaUploadStatus

# Type Alias: MediaUploadStatus

```ts
type MediaUploadStatus = "success";
```

Defined in: [types/products.types.ts:1556](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1556)

Status of a media upload task, as returned by
`GET /api/content/v3/media/{taskId}/status`.

The enum contains `'success'` only: WB answers `200` with `"status": "success"` once
the **last** media file of the task is placed in the listing. Until then the method
answers `404` `RequestedEntityNotFound` (see
[ProductsModule.getMediaUploadStatus](../classes/ProductsModule.md#getmediauploadstatus)) — keep polling.

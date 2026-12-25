[Wildberries API TypeScript SDK](../modules.md) / PromotionUploadResponseData

# Interface: PromotionUploadResponseData

Defined in: [types/promotion.types.ts:2188](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2188)

Данные ответа на добавление товаров в акцию — содержимое поля `data`
в [PromotionUploadResponse](PromotionUploadResponse.md).

Изменено в task-293: поля стали необязательными, как в схеме WB `UploadSuccessResponse`
(до этого тип не использовался ни одним методом SDK).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="alreadyexists"></a> `alreadyExists?` | `boolean` | Загрузка с такими данными уже существует | [types/promotion.types.ts:2190](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2190) |
| <a id="uploadid"></a> `uploadID?` | `number` | ID загрузки. Состояние загрузки проверяется методами раздела «Цены и скидки»: `sdk.products.getHistoryTasks({ uploadID })` | [types/promotion.types.ts:2195](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2195) |

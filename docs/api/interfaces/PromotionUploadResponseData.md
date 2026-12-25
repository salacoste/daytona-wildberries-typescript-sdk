[Wildberries API TypeScript SDK](../modules.md) / PromotionUploadResponseData

# Interface: PromotionUploadResponseData

Defined in: [types/promotion.types.ts:2186](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2186)

Данные ответа на добавление товаров в акцию — содержимое поля `data`
в [PromotionUploadResponse](PromotionUploadResponse.md).

Изменено в task-293: поля стали необязательными, как в схеме WB `UploadSuccessResponse`
(до этого тип не использовался ни одним методом SDK).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="alreadyexists"></a> `alreadyExists?` | `boolean` | Загрузка с такими данными уже существует | [types/promotion.types.ts:2188](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2188) |
| <a id="uploadid"></a> `uploadID?` | `number` | ID загрузки. Состояние загрузки проверяется методами раздела «Цены и скидки»: `sdk.products.getHistoryTasks({ uploadID })` | [types/promotion.types.ts:2193](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2193) |

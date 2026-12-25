[Wildberries API TypeScript SDK](../modules.md) / PromotionsListResponse

# Interface: PromotionsListResponse

Defined in: [types/promotion.types.ts:2028](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2028)

Ответ `GET /api/v1/calendar/promotions` (ответ WB `PromotionsSuccessResponse`) — список акций
([PromotionModule.getCalendarPromotions](../classes/PromotionModule.md#getcalendarpromotions)).

Список лежит в `data.promotions`. В схеме WB нет списка `required`, поэтому `data`
необязательно — как в [PromotionUploadResponse](PromotionUploadResponse.md).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="data"></a> `data?` | [`PromotionsListResponseData`](PromotionsListResponseData.md) | Данные ответа | [types/promotion.types.ts:2030](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2030) |

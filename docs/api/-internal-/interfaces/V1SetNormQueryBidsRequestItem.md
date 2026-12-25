[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V1SetNormQueryBidsRequestItem

# Interface: V1SetNormQueryBidsRequestItem

Defined in: [types/promotion.types.ts:2640](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2640)

Элемент запроса на установку ставки для поискового кластера (V1, валюта кабинета).

## Since

4.0.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:2642](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2642) |
| <a id="nmid"></a> `nmId` | `number` | Артикул WB | [types/promotion.types.ts:2644](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2644) |
| <a id="normquery"></a> `normQuery` | `string` | Поисковый кластер — группа похожих поисковых запросов | [types/promotion.types.ts:2646](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2646) |
| <a id="bidminorunits"></a> `bidMinorUnits` | `number` | Ставка в минорных единицах валюты — 0.01 базовой единицы [валюты кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). Допустимый шаг ставки возвращается методом GET /api/advert/v1/config. | [types/promotion.types.ts:2652](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2652) |

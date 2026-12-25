[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V1SetNormQueryBidsRequestItem

# Interface: V1SetNormQueryBidsRequestItem

Defined in: [types/promotion.types.ts:2642](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2642)

Элемент запроса на установку ставки для поискового кластера (V1, валюта кабинета).

## Since

4.0.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:2644](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2644) |
| <a id="nmid"></a> `nmId` | `number` | Артикул WB | [types/promotion.types.ts:2646](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2646) |
| <a id="normquery"></a> `normQuery` | `string` | Поисковый кластер — группа похожих поисковых запросов | [types/promotion.types.ts:2648](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2648) |
| <a id="bidminorunits"></a> `bidMinorUnits` | `number` | Ставка в минорных единицах валюты — 0.01 базовой единицы [валюты кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). Допустимый шаг ставки возвращается методом GET /api/advert/v1/config. | [types/promotion.types.ts:2654](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2654) |

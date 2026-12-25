[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V1GetNormQueryStatsRequest

# Interface: V1GetNormQueryStatsRequest

Defined in: [types/promotion.types.ts:1130](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1130)

Запрос ежедневной статистики по поисковым кластерам (v1)

POST /adv/v1/normquery/stats — возвращает статистику (просмотры, клики,
добавления в корзину, заказы, CTR, CPC, CPM и т.д.) по поисковым кластерам
за указанный период с детализацией по дням. Применимо для кампаний с моделью
оплаты `cpm` (за показы) и `cpc` (за клики).

V1-преемник метода [V0GetNormQueryStatsRequest](V0GetNormQueryStatsRequest.md) (`/adv/v0/normquery/stats`).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="from"></a> `from` | `string` | Дата начала периода (YYYY-MM-DD) | [types/promotion.types.ts:1132](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1132) |
| <a id="to"></a> `to` | `string` | Дата окончания периода (YYYY-MM-DD) | [types/promotion.types.ts:1134](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1134) |
| <a id="items"></a> `items` | [`V1GetNormQueryStatsRequestItem`](V1GetNormQueryStatsRequestItem.md)[] | Массив элементов запроса (макс. 100) | [types/promotion.types.ts:1136](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1136) |

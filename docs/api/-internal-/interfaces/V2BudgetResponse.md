[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V2BudgetResponse

# Interface: V2BudgetResponse

Defined in: [types/promotion.types.ts:3173](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3173)

Ответ метода POST /api/advert/v2/budget — бюджеты кампаний.

Бюджет возвращается только для кампаний в статусах `4` (готова к запуску),
`9` (активна) и `11` (на паузе). Если по запрошенной кампании нет данных
(не тот статус или кампания не принадлежит продавцу), соответствующий
элемент массива — `null`.

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="adverts"></a> `adverts` | ([`V2BudgetAdvert`](V2BudgetAdvert.md) \| `null`)[] | Данные кампаний; элементы могут быть `null` | [types/promotion.types.ts:3175](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3175) |

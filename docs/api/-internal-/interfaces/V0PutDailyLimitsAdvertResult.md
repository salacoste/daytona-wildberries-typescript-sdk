[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0PutDailyLimitsAdvertResult

# Interface: V0PutDailyLimitsAdvertResult

Defined in: [types/promotion.types.ts:3639](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3639)

Элемент ответа метода PUT /api/advert/v0/daily-limits — результат
установки дневного лимита одной кампании.

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:3641](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3641) |
| <a id="belowminlimit"></a> `belowMinLimit` | `boolean` | Установленный дневной лимит ниже рекомендованного минимума по текущим ставкам (`requiredLimit`): - `true` — да - `false` — нет | [types/promotion.types.ts:3648](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3648) |
| <a id="requiredlimit"></a> `requiredLimit` | `number` | Рекомендуемый минимальный дневной лимит по текущим ставкам кампании, в минорных единицах валюты — 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). При меньшем лимите бюджет может расходоваться неравномерно и возможны ошибки в кампании. | [types/promotion.types.ts:3656](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3656) |

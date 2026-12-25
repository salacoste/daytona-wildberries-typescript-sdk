[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0PutDailyLimitsAdvertResult

# Interface: V0PutDailyLimitsAdvertResult

Defined in: [types/promotion.types.ts:3633](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3633)

Элемент ответа метода PUT /api/advert/v0/daily-limits — результат
установки дневного лимита одной кампании.

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:3635](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3635) |
| <a id="belowminlimit"></a> `belowMinLimit` | `boolean` | Установленный дневной лимит ниже рекомендованного минимума по текущим ставкам (`requiredLimit`): - `true` — да - `false` — нет | [types/promotion.types.ts:3642](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3642) |
| <a id="requiredlimit"></a> `requiredLimit` | `number` | Рекомендуемый минимальный дневной лимит по текущим ставкам кампании, в минорных единицах валюты — 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). При меньшем лимите бюджет может расходоваться неравномерно и возможны ошибки в кампании. | [types/promotion.types.ts:3650](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3650) |

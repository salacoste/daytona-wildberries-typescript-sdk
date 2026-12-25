[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0DailyLimitAdvert

# Interface: V0DailyLimitAdvert

Defined in: [types/promotion.types.ts:3434](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3434)

Элемент ответа метода GET /api/advert/v0/daily-limits — настройки
дневного лимита одной CPC-кампании.

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:3436](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3436) |
| <a id="enabled"></a> `enabled` | `boolean` | Включён ли дневной лимит: - `true` — включён - `false` — выключен | [types/promotion.types.ts:3442](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3442) |
| <a id="dailylimit"></a> `dailyLimit` | `number` | Сумма дневного лимита в минорных единицах валюты — 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). | [types/promotion.types.ts:3447](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3447) |
| <a id="spenttoday"></a> `spentToday` | `number` | Потрачено сегодня в минорных единицах валюты — 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). | [types/promotion.types.ts:3452](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3452) |
| <a id="currency"></a> `currency` | `string` | Код валюты (ISO 4217, напр. 'RUB') | [types/promotion.types.ts:3454](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3454) |
| <a id="carryoverenabled"></a> `carryOverEnabled` | `boolean` | Перенос остатка дневного лимита на следующий день. Если лимит не израсходован за сутки, остаток добавляется к лимиту следующего дня; расходы на продвижение при этом не увеличиваются: - `true` — перенос включён - `false` — перенос выключен | [types/promotion.types.ts:3462](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3462) |
| <a id="valid"></a> `valid` | `boolean` | Достаточен ли текущий дневной лимит для ставок кампании: - `true` — да - `false` — нет, рекомендуется повысить лимит, иначе бюджет кампании может расходоваться неравномерно | [types/promotion.types.ts:3469](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3469) |
| <a id="requiredlimit"></a> `requiredLimit` | `number` | Рекомендуемый минимальный дневной лимит по текущим ставкам кампании, в минорных единицах валюты — 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). | [types/promotion.types.ts:3475](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3475) |

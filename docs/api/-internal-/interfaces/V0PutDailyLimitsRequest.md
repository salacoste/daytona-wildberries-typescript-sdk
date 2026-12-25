[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0PutDailyLimitsRequest

# Interface: V0PutDailyLimitsRequest

Defined in: [types/promotion.types.ts:3497](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3497)

Запрос метода PUT /api/advert/v0/daily-limits — включение, обновление
или отключение дневного лимита бюджета CPC-кампаний.

Поля `dailyLimit` и `carryOverEnabled` обязательны при `enabled: true`.

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertids"></a> `advertIds` | `number`[] | ID кампаний. От 1 до 100 элементов, каждый >= 1 | [types/promotion.types.ts:3499](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3499) |
| <a id="enabled"></a> `enabled` | `boolean` | Включить лимит: - `true` — да - `false` — нет (выключить) | [types/promotion.types.ts:3505](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3505) |
| <a id="dailylimit"></a> `dailyLimit?` | `number` | Сумма дневного лимита в минорных единицах валюты — 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). Обязателен при `enabled: true`. Минимально допустимая сумма возвращается полем `minDailyLimit` метода [V2GetConfigResponse](V2GetConfigResponse.md) (GET /api/advert/v1/config). | [types/promotion.types.ts:3513](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3513) |
| <a id="carryoverenabled"></a> `carryOverEnabled?` | `boolean` | Переносить неиспользованный остаток лимита на следующий день: - `true` — да - `false` — нет Обязателен при `enabled: true`. | [types/promotion.types.ts:3521](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3521) |

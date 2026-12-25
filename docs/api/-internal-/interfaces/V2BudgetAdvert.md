[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V2BudgetAdvert

# Interface: V2BudgetAdvert

Defined in: [types/promotion.types.ts:3148](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3148)

Элемент ответа метода POST /api/advert/v2/budget — бюджет одной кампании.

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:3150](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3150) |
| <a id="currency"></a> `currency` | `string` | Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB'). | [types/promotion.types.ts:3154](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3154) |
| <a id="total"></a> `total` | `number` | Бюджет кампании в БАЗОВЫХ единицах валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) — НЕ в минорных (не в копейках). | [types/promotion.types.ts:3160](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3160) |

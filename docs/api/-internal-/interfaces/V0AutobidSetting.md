[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0AutobidSetting

# Interface: V0AutobidSetting

Defined in: [types/promotion.types.ts:3545](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3545)

Настройка автобиддера одной кампании и одного артикула — элемент ответа
метода GET /api/advert/v0/autobid.

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:3547](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3547) |
| <a id="nmid"></a> `nmId` | `number` | Артикул WB | [types/promotion.types.ts:3549](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3549) |
| <a id="enabled"></a> `enabled` | `boolean` | Автобиддер включён для связки кампания + артикул: - `true` — да - `false` — нет | [types/promotion.types.ts:3555](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3555) |
| <a id="maxbid"></a> `maxBid` | `number` | Максимальная ставка за клик в минорных единицах валюты — 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). Должна быть кратна шагу ставки (`cpcStep`) и не превышать `cpcMaxBid` — оба значения возвращаются методом GET /api/advert/v1/config. | [types/promotion.types.ts:3562](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3562) |
| <a id="currency"></a> `currency` | `string` | Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB') | [types/promotion.types.ts:3564](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3564) |
| <a id="positionrange"></a> `positionRange?` | [`V0AutobidPositionRange`](V0AutobidPositionRange.md) | Диапазон поисковых позиций, который поддерживает автобиддер | [types/promotion.types.ts:3566](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3566) |

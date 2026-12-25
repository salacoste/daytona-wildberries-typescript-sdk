[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0AutobidSetting

# Interface: V0AutobidSetting

Defined in: [types/promotion.types.ts:3539](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3539)

Настройка автобиддера одной кампании и одного артикула — элемент ответа
метода GET /api/advert/v0/autobid.

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:3541](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3541) |
| <a id="nmid"></a> `nmId` | `number` | Артикул WB | [types/promotion.types.ts:3543](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3543) |
| <a id="enabled"></a> `enabled` | `boolean` | Автобиддер включён для связки кампания + артикул: - `true` — да - `false` — нет | [types/promotion.types.ts:3549](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3549) |
| <a id="maxbid"></a> `maxBid` | `number` | Максимальная ставка за клик в минорных единицах валюты — 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). Должна быть кратна шагу ставки (`cpcStep`) и не превышать `cpcMaxBid` — оба значения возвращаются методом GET /api/advert/v1/config. | [types/promotion.types.ts:3556](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3556) |
| <a id="currency"></a> `currency` | `string` | Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB') | [types/promotion.types.ts:3558](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3558) |
| <a id="positionrange"></a> `positionRange?` | [`V0AutobidPositionRange`](V0AutobidPositionRange.md) | Диапазон поисковых позиций, который поддерживает автобиддер | [types/promotion.types.ts:3560](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3560) |

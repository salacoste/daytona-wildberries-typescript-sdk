[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0PutAutobidSetting

# Interface: V0PutAutobidSetting

Defined in: [types/promotion.types.ts:3588](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3588)

Настройка автобиддера — элемент запроса метода PUT /api/advert/v0/autobid.

При `enabled: true` поля `positionRange` и `maxBid` обязательны.
При `enabled: false` текущие настройки сохраняются — автобиддер можно
будет включить повторно.

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmId` | `number` | Артикул WB | [types/promotion.types.ts:3590](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3590) |
| <a id="enabled"></a> `enabled` | `boolean` | Включить автобиддер для артикула: - `true` — включить (обязательны `positionRange` и `maxBid`) - `false` — выключить, сохранив текущие настройки для повторного включения | [types/promotion.types.ts:3596](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3596) |
| <a id="positionrange"></a> `positionRange?` | [`V0AutobidPositionRange`](V0AutobidPositionRange.md) | Диапазон поисковых позиций, который поддерживает автобиддер. Допустимые диапазоны: `1–2`, `3–10`, `11–34`. Обязателен при `enabled: true`. | [types/promotion.types.ts:3603](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3603) |
| <a id="maxbid"></a> `maxBid?` | `number` | Максимальная ставка за клик в минорных единицах валюты — 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). Обязателен при `enabled: true`; должен быть кратным шагу ставки `cpcStep` и не превышать `cpcMaxBid` метода GET /api/advert/v1/config ([V2GetConfigResponse](V2GetConfigResponse.md)). Минимальная ставка — ответ метода POST /api/advert/v1/bids/min (`{@link PromotionModule.getBidsMinV2}`) с `type: 'search'`. См. метод `PromotionModule.getBidsMinV2`. | [types/promotion.types.ts:3615](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3615) |

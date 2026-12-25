[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V2GetConfigResponse

# Interface: V2GetConfigResponse

Defined in: [types/promotion.types.ts:2581](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2581)

Ответ метода GET /api/advert/v1/config — конфигурация кабинета продвижения.

Возвращает валюту, код валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances)
и допустимые шаги ставок для метода POST /api/advert/v1/normquery/bids.

## Since

4.0.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="currency"></a> `currency` | `string` | Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB'). | [types/promotion.types.ts:2585](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2585) |
| <a id="currencycode"></a> `currencyCode` | `number` | Код валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (напр. 860 для UZS). | [types/promotion.types.ts:2590](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2590) |
| <a id="cpmstep"></a> `cpmStep` | `number` | Шаг ставки в минорных единицах валюты — 0.01 базовой единицы валюты кабинета — для CPM-кампаний (за показы). | [types/promotion.types.ts:2595](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2595) |
| <a id="cpcstep"></a> `cpcStep` | `number` | Шаг ставки в минорных единицах валюты — 0.01 базовой единицы валюты кабинета — для CPC-кампаний (за клики). | [types/promotion.types.ts:2600](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2600) |
| <a id="mintopup"></a> `minTopUp` | `number` | Минимальная сумма пополнения бюджета кампании в минорных единицах валюты — 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). Например, при `minTopUp: 10000` и `currency: 'UZS'` минимальное пополнение — 100 сум. **Since** 4.4.0 | [types/promotion.types.ts:2608](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2608) |
| <a id="mindailylimit"></a> `minDailyLimit` | `number` | Минимально допустимая сумма дневного лимита независимо от ставок кампании, в минорных единицах валюты — 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). Используется методом PUT /api/advert/v0/daily-limits ([V0PutDailyLimitsRequest](V0PutDailyLimitsRequest.md)). **Since** 4.4.0 | [types/promotion.types.ts:2617](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2617) |
| <a id="cpcmaxbid"></a> `cpcMaxBid?` | `number` | Максимально допустимая ставка за клик (CPC) в минорных единицах валюты — 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). Верхняя граница для `maxBid` автобиддера ([V0PutAutobidSetting](V0PutAutobidSetting.md)) — поле необязательное в ответе WB. **Since** 7.1.0 | [types/promotion.types.ts:2626](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2626) |
| <a id="cpmmaxbid"></a> `cpmMaxBid?` | `number` | Максимально допустимая ставка за показ (CPM) в минорных единицах валюты — 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances). Поле необязательное в ответе WB. **Since** 7.1.0 | [types/promotion.types.ts:2634](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2634) |

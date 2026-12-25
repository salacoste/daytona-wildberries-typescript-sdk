[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0PositionsRange

# Interface: V0PositionsRange

Defined in: [types/promotion.types.ts:3718](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3718)

Распределение показов и кликов по одному диапазону поисковых позиций —
элемент массива `ranges` ответа метода GET /api/advert/v0/positions.

Процентные поля (`clicksShare`, `ctr`, `viewsShare`) приходят числами (double).
Поля показов (`views`, `viewsShare`, `viewsNoBoost`) публикуются только
для CPM-кампаний (оплата за показы), поэтому в типе они необязательные.

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="range"></a> `range` | [`V0PositionsRangeBucket`](../type-aliases/V0PositionsRangeBucket.md) | Диапазон поисковых позиций | [types/promotion.types.ts:3720](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3720) |
| <a id="views"></a> `views?` | `number` | Количество показов в диапазоне с бустом (только для CPM-кампаний) | [types/promotion.types.ts:3722](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3722) |
| <a id="viewsshare"></a> `viewsShare?` | `number` | Доля показов диапазона от всех показов листинга за день, % (только для CPM-кампаний) | [types/promotion.types.ts:3727](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3727) |
| <a id="viewsnoboost"></a> `viewsNoBoost?` | `number` | Количество показов в диапазоне без буста (только для CPM-кампаний) | [types/promotion.types.ts:3729](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3729) |
| <a id="clicks"></a> `clicks` | `number` | Количество кликов в диапазоне | [types/promotion.types.ts:3731](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3731) |
| <a id="clicksshare"></a> `clicksShare` | `number` | Доля кликов диапазона от всех кликов листинга за день, % | [types/promotion.types.ts:3733](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3733) |
| <a id="ctr"></a> `ctr` | `number` | CTR — отношение кликов к показам, % | [types/promotion.types.ts:3735](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3735) |

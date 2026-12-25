[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0PositionsRange

# Interface: V0PositionsRange

Defined in: [types/promotion.types.ts:3724](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3724)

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
| <a id="range"></a> `range` | [`V0PositionsRangeBucket`](../type-aliases/V0PositionsRangeBucket.md) | Диапазон поисковых позиций | [types/promotion.types.ts:3726](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3726) |
| <a id="views"></a> `views?` | `number` | Количество показов в диапазоне с бустом (только для CPM-кампаний) | [types/promotion.types.ts:3728](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3728) |
| <a id="viewsshare"></a> `viewsShare?` | `number` | Доля показов диапазона от всех показов листинга за день, % (только для CPM-кампаний) | [types/promotion.types.ts:3733](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3733) |
| <a id="viewsnoboost"></a> `viewsNoBoost?` | `number` | Количество показов в диапазоне без буста (только для CPM-кампаний) | [types/promotion.types.ts:3735](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3735) |
| <a id="clicks"></a> `clicks` | `number` | Количество кликов в диапазоне | [types/promotion.types.ts:3737](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3737) |
| <a id="clicksshare"></a> `clicksShare` | `number` | Доля кликов диапазона от всех кликов листинга за день, % | [types/promotion.types.ts:3739](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3739) |
| <a id="ctr"></a> `ctr` | `number` | CTR — отношение кликов к показам, % | [types/promotion.types.ts:3741](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3741) |

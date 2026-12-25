[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V4FullStatsRow

# Interface: V4FullStatsRow

Defined in: [types/promotion.types.ts:759](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L759)

Строка статистики V4 fullstats: кампания × артикул × дата × размещение × тип конверсии.

В отличие от [FullStatsItem](FullStatsItem.md) ответ плоский (без вложенных `days`), а денежные
поля (`sum`, `cpc`, `sumPrice`) приходят числами в валюте `currency` — не строками,
как в статистике WB Медиа ([MediaCampaignStats](MediaCampaignStats.md)).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:761](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L761) |
| <a id="nmid"></a> `nmId` | `number` | ID артикула | [types/promotion.types.ts:763](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L763) |
| <a id="date"></a> `date` | `string` | Дата, `YYYY-MM-DD` | [types/promotion.types.ts:765](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L765) |
| <a id="placement"></a> `placement` | [`V4FullStatsPlacement`](../type-aliases/V4FullStatsPlacement.md) | Размещение: `search` или `recommendation` | [types/promotion.types.ts:767](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L767) |
| <a id="conversiontype"></a> `conversionType` | [`V4FullStatsConversionType`](../type-aliases/V4FullStatsConversionType.md) | Тип конверсии: `direct`, `multicard` или `associated` | [types/promotion.types.ts:769](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L769) |
| <a id="currency"></a> `currency` | `string` | Валюта кабинета продавца (ISO 4217, напр. `'RUB'`) | [types/promotion.types.ts:771](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L771) |
| <a id="views"></a> `views` | `number` | Количество просмотров. `0` для `multicard` / `associated`, если показ был засчитан на другом товаре. | [types/promotion.types.ts:776](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L776) |
| <a id="clicks"></a> `clicks` | `number` | Количество кликов. Заполняется только для `conversionType = 'direct'` | [types/promotion.types.ts:778](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L778) |
| <a id="ctr"></a> `ctr` | `number` | CTR (click-through rate) | [types/promotion.types.ts:780](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L780) |
| <a id="cpc"></a> `cpc` | `number` | Средняя стоимость клика в валюте `currency` | [types/promotion.types.ts:782](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L782) |
| <a id="sum"></a> `sum` | `number` | Затраты в валюте `currency`. Заполняется только для `conversionType = 'direct'` | [types/promotion.types.ts:784](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L784) |
| <a id="atbs"></a> `atbs` | `number` | Количество добавлений товаров в корзину | [types/promotion.types.ts:786](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L786) |
| <a id="orders"></a> `orders` | `number` | Количество заказов | [types/promotion.types.ts:788](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L788) |
| <a id="cr"></a> `cr` | `number` | CR (conversion rate) | [types/promotion.types.ts:790](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L790) |
| <a id="shks"></a> `shks` | `number` | Количество заказанных товаров, шт. | [types/promotion.types.ts:792](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L792) |
| <a id="sumprice"></a> `sumPrice` | `number` | Сумма заказов в валюте `currency` | [types/promotion.types.ts:794](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L794) |
| <a id="canceled"></a> `canceled` | `number` | Отмены, шт. | [types/promotion.types.ts:796](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L796) |
| <a id="avgpos"></a> `avgPos?` | `number` | Средняя позиция. Присутствует только при `placement = 'search'` и `conversionType = 'direct'`. | [types/promotion.types.ts:801](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L801) |

[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V1GetNormQueryStatsResponseItemStat

# Interface: V1GetNormQueryStatsResponseItemStat

Defined in: [types/promotion.types.ts:1182](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1182)

Статистика по конкретному поисковому кластеру (v1)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="normquery"></a> `normQuery?` | `string` | Поисковый кластер | [types/promotion.types.ts:1184](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1184) |
| <a id="atbs"></a> `atbs?` | `number` | Количество добавлений товаров в корзину | [types/promotion.types.ts:1186](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1186) |
| <a id="avgpos"></a> `avgPos?` | `number` | Средняя позиция товара на страницах поисковой выдачи | [types/promotion.types.ts:1188](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1188) |
| <a id="clicks"></a> `clicks?` | `number` | Количество кликов | [types/promotion.types.ts:1190](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1190) |
| <a id="cpc"></a> `cpc?` | `number` | Стоимость одного клика, в базовых единицах валюты кабинета продавца | [types/promotion.types.ts:1192](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1192) |
| <a id="cpm"></a> `cpm?` | `number` | Средняя стоимость за тысячу показов, в базовых единицах валюты кабинета продавца (null для cpc-кампаний) | [types/promotion.types.ts:1194](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1194) |
| <a id="ctr"></a> `ctr?` | `number` | Кликабельность — отношение числа кликов к количеству показов, % (null для cpc-кампаний) | [types/promotion.types.ts:1196](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1196) |
| <a id="orders"></a> `orders?` | `number` | Количество заказов | [types/promotion.types.ts:1198](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1198) |
| <a id="shks"></a> `shks?` | `number` | Количество заказанных товаров, шт. | [types/promotion.types.ts:1200](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1200) |
| <a id="spend"></a> `spend?` | `number` | Затраты на продвижение товара в конкретном поисковом кластере кампании | [types/promotion.types.ts:1202](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1202) |
| <a id="views"></a> `views?` | `number` | Количество просмотров (null для cpc-кампаний) | [types/promotion.types.ts:1204](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1204) |

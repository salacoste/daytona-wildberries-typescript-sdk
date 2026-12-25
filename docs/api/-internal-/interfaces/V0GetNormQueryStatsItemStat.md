[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0GetNormQueryStatsItemStat

# Interface: V0GetNormQueryStatsItemStat

Defined in: [types/promotion.types.ts:1018](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1018)

Статистика по конкретному поисковому кластеру

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="norm_query"></a> `norm_query?` | `string` | Поисковый кластер | [types/promotion.types.ts:1020](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1020) |
| <a id="views"></a> `views?` | `number` | Количество просмотров (отсутствует для cpc-кампаний) | [types/promotion.types.ts:1022](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1022) |
| <a id="clicks"></a> `clicks?` | `number` | Количество кликов | [types/promotion.types.ts:1024](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1024) |
| <a id="atbs"></a> `atbs?` | `number` | Количество добавлений товаров в корзину | [types/promotion.types.ts:1026](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1026) |
| <a id="orders"></a> `orders?` | `number` | Количество заказов | [types/promotion.types.ts:1028](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1028) |
| <a id="ctr"></a> `ctr?` | `number` | Кликабельность — отношение числа кликов к количеству показов, % (отсутствует для cpc-кампаний) | [types/promotion.types.ts:1030](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1030) |
| <a id="cpc"></a> `cpc?` | `number` | Стоимость одного клика, ₽ | [types/promotion.types.ts:1032](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1032) |
| <a id="cpm"></a> `cpm?` | `number` | Средняя стоимость за тысячу показов, ₽ (отсутствует для cpc-кампаний) | [types/promotion.types.ts:1034](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1034) |
| <a id="avg_pos"></a> `avg_pos?` | `number` | Средняя позиция товара на страницах поисковой выдачи | [types/promotion.types.ts:1036](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1036) |
| <a id="shks"></a> `shks?` | `number` | Количество заказанных товаров, шт. | [types/promotion.types.ts:1038](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1038) |
| <a id="spend"></a> `spend?` | `number` | Затраты на продвижение товара в конкретном поисковом кластере кампании | [types/promotion.types.ts:1040](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1040) |
| <a id="currency"></a> `currency?` | `string` | Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB'). **Since** 4.0.0 | [types/promotion.types.ts:1045](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1045) |

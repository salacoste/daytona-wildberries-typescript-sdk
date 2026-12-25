[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / StatsBlok2

# Interface: StatsBlok2

Defined in: [types/promotion.types.ts:450](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L450)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="item_id"></a> `item_id?` | `number` | ID баннера | [types/promotion.types.ts:452](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L452) |
| <a id="item_name"></a> `item_name?` | `string` | Бренд | [types/promotion.types.ts:454](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L454) |
| <a id="category_name"></a> `category_name?` | `string` | Название категории | [types/promotion.types.ts:456](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L456) |
| <a id="advert_type"></a> `advert_type?` | `number` | Тип медиакампании: - `1` — размещение по дням - `2` — размещение по просмотрам | [types/promotion.types.ts:458](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L458) |
| <a id="place"></a> `place?` | `number` | Место на странице | [types/promotion.types.ts:460](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L460) |
| <a id="views"></a> `views?` | `number` | Количество просмотров | [types/promotion.types.ts:462](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L462) |
| <a id="clicks"></a> `clicks?` | `number` | Количество кликов | [types/promotion.types.ts:464](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L464) |
| <a id="cr"></a> `cr?` | `number` | CR(conversion rate) — это отношение количества заказов к общему количеству посещений медиакампании | [types/promotion.types.ts:466](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L466) |
| <a id="ctr"></a> `ctr?` | `number` | CTR (click-through rate) — показатель кликабельности, отношение числа кликов к количеству показов в рамках медиакампании | [types/promotion.types.ts:468](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L468) |
| <a id="date_from"></a> `date_from?` | `string` | Время начала размещения | [types/promotion.types.ts:470](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L470) |
| <a id="date_to"></a> `date_to?` | `string` | Время завершения размещения | [types/promotion.types.ts:472](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L472) |
| <a id="subject_name"></a> `subject_name?` | `string` | Родительская категория предмета | [types/promotion.types.ts:474](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L474) |
| <a id="atbs"></a> `atbs?` | `number` | Количество добавлений товаров в корзину | [types/promotion.types.ts:476](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L476) |
| <a id="orders"></a> `orders?` | `number` | Количество заказов | [types/promotion.types.ts:478](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L478) |
| <a id="price"></a> `price?` | `number` | Стоимость размещения | [types/promotion.types.ts:480](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L480) |
| <a id="cpc"></a> `cpc?` | `number` | (cost per click) — цена клика по продвигаемому товару | [types/promotion.types.ts:482](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L482) |
| <a id="status"></a> `status?` | `number` | Статус медиакампании | [types/promotion.types.ts:484](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L484) |
| <a id="daily_stats"></a> `daily_stats?` | [`DailyStats2`](../type-aliases/DailyStats2.md) | - | [types/promotion.types.ts:485](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L485) |
| <a id="expenses"></a> `expenses?` | `number` | Стоимость размещения баннера | [types/promotion.types.ts:487](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L487) |
| <a id="cr1"></a> `cr1?` | `number` | Отношение количества добавлений в корзину к количеству кликов | [types/promotion.types.ts:489](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L489) |
| <a id="cr2"></a> `cr2?` | `number` | Отношение количества заказов к количеству добавлений в корзину | [types/promotion.types.ts:491](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L491) |

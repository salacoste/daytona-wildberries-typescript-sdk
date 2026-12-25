[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / StatsBlok1

# Interface: StatsBlok1

Defined in: [types/promotion.types.ts:384](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L384)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="item_id"></a> `item_id?` | `number` | ID баннера | [types/promotion.types.ts:386](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L386) |
| <a id="item_name"></a> `item_name?` | `string` | Бренд | [types/promotion.types.ts:388](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L388) |
| <a id="category_name"></a> `category_name?` | `string` | Название категории | [types/promotion.types.ts:390](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L390) |
| <a id="advert_type"></a> `advert_type?` | `number` | Тип медиакампании: - `1` — размещение по дням - `2` — размещение по просмотрам | [types/promotion.types.ts:392](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L392) |
| <a id="place"></a> `place?` | `number` | Место на странице | [types/promotion.types.ts:394](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L394) |
| <a id="views"></a> `views?` | `number` | Количество просмотров | [types/promotion.types.ts:396](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L396) |
| <a id="clicks"></a> `clicks?` | `number` | Количество кликов | [types/promotion.types.ts:398](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L398) |
| <a id="cr"></a> `cr?` | `number` | CR(conversion rate) — это отношение количества заказов к общему количеству посещений медиакампании | [types/promotion.types.ts:400](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L400) |
| <a id="ctr"></a> `ctr?` | `number` | CTR (click-through rate) — показатель кликабельности, отношение числа кликов к количеству показов в рамках медиакампании | [types/promotion.types.ts:402](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L402) |
| <a id="date_from"></a> `date_from?` | `string` | Время начала размещения | [types/promotion.types.ts:404](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L404) |
| <a id="date_to"></a> `date_to?` | `string` | Время завершения размещения | [types/promotion.types.ts:406](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L406) |
| <a id="subject_name"></a> `subject_name?` | `string` | Родительская категория предмета | [types/promotion.types.ts:408](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L408) |
| <a id="atbs"></a> `atbs?` | `number` | Количество добавлений товаров в корзину | [types/promotion.types.ts:410](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L410) |
| <a id="orders"></a> `orders?` | `number` | Количество заказов | [types/promotion.types.ts:412](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L412) |
| <a id="price"></a> `price?` | `number` | Стоимость размещения | [types/promotion.types.ts:414](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L414) |
| <a id="cpc"></a> `cpc?` | `number` | (cost per click) — цена клика по продвигаемому товару | [types/promotion.types.ts:416](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L416) |
| <a id="status"></a> `status?` | `number` | Статус медиакампании | [types/promotion.types.ts:418](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L418) |
| <a id="daily_stats"></a> `daily_stats?` | [`DailyStats1`](../type-aliases/DailyStats1.md) | - | [types/promotion.types.ts:419](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L419) |
| <a id="expenses"></a> `expenses?` | `number` | Стоимость размещения баннера | [types/promotion.types.ts:421](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L421) |
| <a id="cr1"></a> `cr1?` | `number` | Отношение количества добавлений в корзину к количеству кликов | [types/promotion.types.ts:423](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L423) |
| <a id="cr2"></a> `cr2?` | `number` | Отношение количества заказов к количеству добавлений в корзину | [types/promotion.types.ts:425](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L425) |

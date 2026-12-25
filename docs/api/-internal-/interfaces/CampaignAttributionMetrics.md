[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / CampaignAttributionMetrics

# Interface: CampaignAttributionMetrics

Defined in: [types/promotion.types.ts:1749](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1749)

Метрики атрибуции для кампаний — как [AttributionMetrics](AttributionMetrics.md) плюс ДРР.

## Extends

- [`AttributionMetrics`](AttributionMetrics.md)

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| <a id="orders"></a> `orders` | `number` | Количество заказов | [`AttributionMetrics`](AttributionMetrics.md).[`orders`](AttributionMetrics.md#orders) | [types/promotion.types.ts:1731](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1731) |
| <a id="atbs"></a> `atbs` | `number` | Корзины (добавления в корзину) | [`AttributionMetrics`](AttributionMetrics.md).[`atbs`](AttributionMetrics.md#atbs) | [types/promotion.types.ts:1733](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1733) |
| <a id="drr"></a> `drr` | `number` | ДРР (доля рекламных расходов), % | - | [types/promotion.types.ts:1751](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1751) |

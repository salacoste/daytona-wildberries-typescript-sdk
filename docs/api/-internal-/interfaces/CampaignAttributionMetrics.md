[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / CampaignAttributionMetrics

# Interface: CampaignAttributionMetrics

Defined in: [types/promotion.types.ts:1747](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1747)

Метрики атрибуции для кампаний — как [AttributionMetrics](AttributionMetrics.md) плюс ДРР.

## Extends

- [`AttributionMetrics`](AttributionMetrics.md)

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| <a id="orders"></a> `orders` | `number` | Количество заказов | [`AttributionMetrics`](AttributionMetrics.md).[`orders`](AttributionMetrics.md#orders) | [types/promotion.types.ts:1729](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1729) |
| <a id="atbs"></a> `atbs` | `number` | Корзины (добавления в корзину) | [`AttributionMetrics`](AttributionMetrics.md).[`atbs`](AttributionMetrics.md#atbs) | [types/promotion.types.ts:1731](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1731) |
| <a id="drr"></a> `drr` | `number` | ДРР (доля рекламных расходов), % | - | [types/promotion.types.ts:1749](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1749) |

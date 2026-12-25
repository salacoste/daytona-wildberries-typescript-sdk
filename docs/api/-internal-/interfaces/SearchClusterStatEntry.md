[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SearchClusterStatEntry

# Interface: SearchClusterStatEntry

Defined in: [types/promotion.types.ts:2892](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2892)

Statistics entry for a single search cluster

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="norm_query"></a> `norm_query` | `string` | Search cluster (normalized query) | [types/promotion.types.ts:2894](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2894) |
| <a id="views"></a> `views` | `number` | Number of views | [types/promotion.types.ts:2896](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2896) |
| <a id="clicks"></a> `clicks` | `number` | Number of clicks | [types/promotion.types.ts:2898](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2898) |
| <a id="atbs"></a> `atbs` | `number` | Number of add-to-basket actions | [types/promotion.types.ts:2900](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2900) |
| <a id="orders"></a> `orders` | `number` | Number of orders | [types/promotion.types.ts:2902](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2902) |
| <a id="ctr"></a> `ctr` | `number` | Click-through rate (%) | [types/promotion.types.ts:2904](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2904) |
| <a id="cpc"></a> `cpc` | `number` | Cost per click (RUB) | [types/promotion.types.ts:2906](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2906) |
| <a id="cpm"></a> `cpm` | `number` | Cost per mille - cost per 1000 impressions (RUB) | [types/promotion.types.ts:2908](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2908) |
| <a id="avg_pos"></a> `avg_pos` | `number` | Average position on search results page | [types/promotion.types.ts:2910](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2910) |
| <a id="shks"></a> `shks?` | `number` | Количество заказанных товаров, шт. | [types/promotion.types.ts:2912](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2912) |
| <a id="spend"></a> `spend?` | `number` | Затраты на продвижение товара в поисковом кластере, ₽ | [types/promotion.types.ts:2914](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2914) |
| <a id="currency"></a> `currency?` | `string` | Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB'). | [types/promotion.types.ts:2918](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2918) |

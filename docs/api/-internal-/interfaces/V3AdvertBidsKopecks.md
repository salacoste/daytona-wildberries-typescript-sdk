[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V3AdvertBidsKopecks

# Interface: V3AdvertBidsKopecks

Defined in: [types/promotion.types.ts:1583](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1583)

Ставка товара в V3 — по одному элементу на место размещения.
В V2 ставки задавались объектом `bids_kopecks { search, recommendations }`.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="type"></a> `type` | [`V3Placements`](../type-aliases/V3Placements.md) | Место размещения, к которому относится ставка | [types/promotion.types.ts:1585](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1585) |
| <a id="value"></a> `value` | `number` | Ставка в минорных единицах валюты кабинета продавца — 0,01 базовой единицы (например, 250 = 2.50 RUB). | [types/promotion.types.ts:1590](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1590) |

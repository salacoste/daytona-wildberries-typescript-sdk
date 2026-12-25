[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V3AdvertBidsKopecks

# Interface: V3AdvertBidsKopecks

Defined in: [types/promotion.types.ts:1581](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1581)

Ставка товара в V3 — по одному элементу на место размещения.
В V2 ставки задавались объектом `bids_kopecks { search, recommendations }`.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="type"></a> `type` | [`V3Placements`](../type-aliases/V3Placements.md) | Место размещения, к которому относится ставка | [types/promotion.types.ts:1583](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1583) |
| <a id="value"></a> `value` | `number` | Ставка в минорных единицах валюты кабинета продавца — 0,01 базовой единицы (например, 250 = 2.50 RUB). | [types/promotion.types.ts:1588](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1588) |

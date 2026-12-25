[Wildberries API TypeScript SDK](../modules.md) / V1GetNormQueryStatsWireResponse

# Interface: V1GetNormQueryStatsWireResponse

Defined in: [types/promotion.types.ts:1213](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1213)

Схема ответа WB для POST /adv/v1/normquery/stats.
Для CPC значения views, ctr и cpm могут быть null.

## Since

7.1.0

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="items"></a> `items` | \{ `advertId`: `number`; `nmId`: `number`; `dailyStats?`: \{ `date`: `string`; `stat?`: \{ `normQuery`: `string`; `views?`: `number` \| `null`; `clicks`: `number`; `atbs`: `number`; `orders`: `number`; `ctr?`: `number` \| `null`; `cpc`: `number`; `cpm?`: `number` \| `null`; `avgPos`: `number`; `shks`: `number`; `spend`: `number`; \}; \}[]; \}[] | [types/promotion.types.ts:1214](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1214) |

[Wildberries API TypeScript SDK](../modules.md) / V1GetNormQueryStatsWireResponse

# Interface: V1GetNormQueryStatsWireResponse

Defined in: [types/promotion.types.ts:1211](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1211)

Схема ответа WB для POST /adv/v1/normquery/stats.
Для CPC значения views, ctr и cpm могут быть null.

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="items"></a> `items` | \{ `advertId`: `number`; `nmId`: `number`; `dailyStats?`: \{ `date`: `string`; `stat?`: \{ `normQuery`: `string`; `views?`: `number` \| `null`; `clicks`: `number`; `atbs`: `number`; `orders`: `number`; `ctr?`: `number` \| `null`; `cpc`: `number`; `cpm?`: `number` \| `null`; `avgPos`: `number`; `shks`: `number`; `spend`: `number`; \}; \}[]; \}[] | [types/promotion.types.ts:1212](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1212) |

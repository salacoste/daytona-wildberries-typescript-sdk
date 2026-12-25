[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V1GetNormQueryStatsResponseItem

# Interface: V1GetNormQueryStatsResponseItem

Defined in: [types/promotion.types.ts:1160](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1160)

Элемент ответа с ежедневной статистикой

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:1162](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1162) |
| <a id="nmid"></a> `nmId` | `number` | Артикул WB | [types/promotion.types.ts:1164](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1164) |
| <a id="dailystats"></a> `dailyStats` | [`V1GetNormQueryStatsResponseItemDailyStat`](V1GetNormQueryStatsResponseItemDailyStat.md)[] | Детализация статистики по дням | [types/promotion.types.ts:1166](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1166) |

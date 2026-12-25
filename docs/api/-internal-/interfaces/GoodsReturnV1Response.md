[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / GoodsReturnV1Response

# Interface: GoodsReturnV1Response

Defined in: [types/reports.types.ts:817](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L817)

Response for getAnalyticsV1GoodsReturn

## See

task-212 - WB news 2026-09-24 (#16)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="count"></a> `count` | `number` | Total number of returns for the requested period (across all pages) | [types/reports.types.ts:819](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L819) |
| <a id="report"></a> `report` | [`GoodsReturnV1Item`](GoodsReturnV1Item.md)[] | Report items (one page, `limit` items max) | [types/reports.types.ts:821](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L821) |

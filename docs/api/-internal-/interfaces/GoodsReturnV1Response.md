[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / GoodsReturnV1Response

# Interface: GoodsReturnV1Response

Defined in: [types/reports.types.ts:852](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L852)

Response for getAnalyticsV1GoodsReturn

## See

task-212 - WB news 2026-09-24 (#16)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="count"></a> `count` | `number` | Total number of returns for the requested period (across all pages) | [types/reports.types.ts:854](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L854) |
| <a id="report"></a> `report` | [`GoodsReturnV1Item`](GoodsReturnV1Item.md)[] | Report items (one page, `limit` items max) | [types/reports.types.ts:856](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L856) |

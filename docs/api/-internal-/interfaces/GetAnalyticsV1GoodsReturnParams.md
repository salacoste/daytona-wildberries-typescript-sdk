[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / GetAnalyticsV1GoodsReturnParams

# Interface: GetAnalyticsV1GoodsReturnParams

Defined in: [types/reports.types.ts:713](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L713)

Query parameters for getAnalyticsV1GoodsReturn

## See

task-212 - WB news 2026-09-24 (#16): new version of the goods-return report

## Indexable

```ts
[key: string]: string | number | undefined
```

Index signature for Record<string, unknown> compatibility

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="datefrom"></a> `dateFrom` | `string` | Beginning date of the reporting period (YYYY-MM-DD); the dateFrom→dateTo window must be ≤ 31 days | [types/reports.types.ts:717](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L717) |
| <a id="dateto"></a> `dateTo` | `string` | End date of the reporting period (YYYY-MM-DD); must be greater than dateFrom | [types/reports.types.ts:719](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L719) |
| <a id="status"></a> `status` | [`GoodsReturnStatus`](../type-aliases/GoodsReturnStatus.md) | Return status filter: `active` or `archive` (replaces the old `isStatusActive` field) | [types/reports.types.ts:721](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L721) |
| <a id="limit"></a> `limit` | `number` | Number of returns in the response (0–1000) | [types/reports.types.ts:723](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L723) |
| <a id="offset"></a> `offset` | `number` | How many results to skip (pagination offset) | [types/reports.types.ts:725](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L725) |
| <a id="locale"></a> `locale?` | [`GoodsReturnLocale`](../type-aliases/GoodsReturnLocale.md) | Response language. Defaults to `"ru"` when omitted. Localizes `returnType`, `returnStatus`, `subjectName` and `repaymentMethod` in the report items. Exception — `dstOfficeAddress`: addresses of pick-up points outside Russia (non-RF) are returned in English for ANY locale except `"ru"`; addresses of RF pick-up points are always returned in Russian. **Default** `'ru'` **See** task-265 - WB news 2026-12-21 (#reports) | [types/reports.types.ts:739](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L739) |

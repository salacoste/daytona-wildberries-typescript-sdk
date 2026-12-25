[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / GetAnalyticsV1GoodsReturnParams

# Interface: GetAnalyticsV1GoodsReturnParams

Defined in: [types/reports.types.ts:748](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L748)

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
| <a id="datefrom"></a> `dateFrom` | `string` | Beginning date of the reporting period (YYYY-MM-DD); the dateFrom→dateTo window must be ≤ 31 days | [types/reports.types.ts:752](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L752) |
| <a id="dateto"></a> `dateTo` | `string` | End date of the reporting period (YYYY-MM-DD); must be greater than dateFrom | [types/reports.types.ts:754](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L754) |
| <a id="status"></a> `status` | [`GoodsReturnStatus`](../type-aliases/GoodsReturnStatus.md) | Return status filter: `active` or `archive` (replaces the old `isStatusActive` field) | [types/reports.types.ts:756](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L756) |
| <a id="limit"></a> `limit` | `number` | Number of returns in the response (0–1000) | [types/reports.types.ts:758](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L758) |
| <a id="offset"></a> `offset` | `number` | How many results to skip (pagination offset) | [types/reports.types.ts:760](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L760) |
| <a id="locale"></a> `locale?` | [`GoodsReturnLocale`](../type-aliases/GoodsReturnLocale.md) | Response language. Defaults to `"ru"` when omitted. Localizes `returnType`, `returnStatus`, `subjectName` and `repaymentMethod` in the report items. Exception — `dstOfficeAddress`: addresses of pick-up points outside Russia (non-RF) are returned in English for ANY locale except `"ru"`; addresses of RF pick-up points are always returned in Russian. **Default** `'ru'` **See** task-265 - WB news 2026-12-21 (#reports) | [types/reports.types.ts:774](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L774) |

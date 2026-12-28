# Migration Guide — v9.0.0

9.0.0 is a **major release**. It removes SDK methods whose Wildberries endpoints
are disabled, and it drops type declarations that WB never returns. Each section
names the 8.x API, why it changed, and the replacement.

**Upgrading**: every removed symbol below produces a **TypeScript compile error**
at the call site. Request quotas and transport are unchanged unless a section
says otherwise.

## DBW bulk marking results

`sdk.ordersFBW.deleteMetaBulk()` and `setSgtinBulk()` return
`Promise<DBWBulkMetaWireResponse>`. WB answers both with `api.StatusSetResponses`
(04-orders-dbw.yaml): a `requestId` and one `results[]` row per order with
`orderId`, `isError` and optional `errors[]` (`code`, `detail`).

| Method on `sdk.ordersFBW` | 8.x return declaration | 9.x return declaration |
| --- | --- | --- |
| `deleteMetaBulk` | `Promise<DBWDeleteMetaBulkResponse>` | `Promise<DBWBulkMetaWireResponse>` |
| `setSgtinBulk` | `Promise<DBWSetMetaBulkResponse>` | `Promise<DBWBulkMetaWireResponse>` |

The SDK already forwarded the WB body unchanged in 8.x, so runtime behavior is
the same. `DBWDeleteMetaBulkResponse` and `DBWSetMetaBulkResponse` (deprecated
in 8.1.0) are removed. Code that reads `orders[].success`, `orders[].error` or
top-level `errors` fails strict compilation; read `results[].isError` and the
per-row `errors` instead, and change mocks to `{ requestId, results }`.

```typescript
// 8.x
const legacy = (await sdk.ordersFBW.setSgtinBulk(request)) as unknown as DBWBulkMetaWireResponse;

// 9.x
const ids = [7, 8];
const result = await sdk.ordersFBW.setSgtinBulk({
  orders: ids.map(orderId => ({ orderId, sgtins: ['0104600000000000215ABCDEF'] })),
});
const failed = ids.filter(id => {
  const rows = result.results.filter(row => row.orderId === id);
  return rows.length !== 1 || rows[0].isError || rows[0].errors?.length;
});
if (failed.length) throw new Error(`Reconcile orders ${failed.join(', ')}`);
```

## Disabled item-rating and shadowed-products reports

WB disabled both endpoints after the 2026-07-30 shutdown, and 8.1.1 made the
methods warn once per process. 9.0.0 removes them, their rate limits and the
types only they used.

| Removed in 9.0.0 | WB endpoint | Use instead |
| --- | --- | --- |
| `sdk.analytics.getItemRating()` | `POST /api/analytics/v1/item-rating` | `sdk.analytics.getItemRatingV2()` |
| `sdk.reports.getBannedProductsShadowed()` | `GET /api/v1/analytics/banned-products/shadowed` | `sdk.analytics.getItemRatingV2({ onlyShadowedNms: true, ... })`; read `data.items[].isShadowed` |

Removed types:

- from `/analytics`: `ItemRatingRequest`, `ItemRatingResponse`,
  `ItemRatingResponseWrapper`, `ItemRatingFloatMetric`,
  `DistributionFeedbackRating`, `TableItemBaseCommon`,
  `DistributionTableIndicators`, `DistributionTableItem`;
- from `/reports`: `BannedProductsShadowedResponse`, `BannedProductShadowedItem`.

The v2 request renames `isNotIncludeNMsWithoutSales` to
`isNotIncludeNmsWithoutSales`, and the rows move from `data.cards` to
`data.items`. The [Item Rating v1 → v2 guide](./migration-item-rating-v2.md)
has before-and-after examples.

```typescript
const hidden = await sdk.analytics.getItemRatingV2({
  currentPeriod: { start: '2026-07-01', end: '2026-07-18' },
  onlyShadowedNms: true,
  orderBy: { field: 'feedbackCount', mode: 'desc' },
  offset: 0,
});
for (const item of hidden.data.items) console.log(item.nmId, item.isShadowed);
```

## Disabled promotion campaign list and statistics

7.1.0 deprecated these methods, and WB disables their endpoints before 9.0.0 ships.
9.0.0 removes them, their rate limits and the types only they used.

| Removed in 9.0.0 | WB endpoint (disabled) | Use instead |
| --- | --- | --- |
| `sdk.promotion.getAdvertsV2()` | `GET /api/advert/v2/adverts` (2027-01-10) | `sdk.promotion.getAdvertsV3()` |
| `sdk.promotion.getAdvFullstats()` | `GET /adv/v3/fullstats` (2027-02-08) | `sdk.promotion.getAdvV4Fullstats()` |
| `Type100Module.getAdvFullstats()` | `GET /adv/v3/fullstats` (2027-02-08) | `sdk.promotion.getAdvV4Fullstats()` |
| `sdk.promotion.createAdvStat()` | `POST /adv/v1/stats` (2027-02-15) | `getMediaCampaignsStats()`, `getMediaGroupsStats()`, `getMediaCreativesStats()` |

Removed root exports: `GetAdvertsV2Params`, `GetAdvertsV2Response`,
`GetAdvFullstatsParams`, `ResponseFullStats`. Removed from `/promotion`:
`AdvertV2`, `NmSettingV2`, `BidsKopecks`, `AdvertSettings`, `AdvertTimestamps`,
`AdvertPlacements`, `Stat`, `StatDate`, `StatInterval`, `RequestWithCampaignID`,
`RequestWithDate`, `RequestWithInterval`, `StatsBlok1`, `StatsBlok2`,
`DailyStats1`, `DailyStats2`, `Stats1`, `Stats2`. The rate-limit keys
`promotion.advertsV2`, `promotion.advFullstats`, `promotion.postAdvStats` and
`1_0_0.advFullstats` are gone; the operation metadata keys stay.

`FullStatsItem` and `DaysV3Item` remain, so `computeROAS()` still accepts v3
statistics you saved before the upgrade.

**Campaign list.** `getAdvertsV3()` is paginated: pass `next` from each response
until it is an empty string. `ids` becomes `advertIds`, `payment_type` becomes
`paymentType`, response fields are camelCase (`adverts[].advertId`), statuses
`-1` and `8` are gone, and `nm_settings[].bids_kopecks` becomes `nms[].bids[]`
with one `{ type, value }` entry per placement.

```typescript
const adverts = [];
let next = '';
do {
  const page = await sdk.promotion.getAdvertsV3({ statuses: '9,11', next, limit: 50 });
  adverts.push(...page.adverts);
  next = page.next;
} while (next !== '');
```

**Campaign statistics.** `getAdvV4Fullstats()` takes `advertIds` as an array of
1–50 IDs and a period of at most 31 days. It returns flat `rows` (campaign ×
product × date × `placement` × `conversionType`) instead of nested `days[]`;
`sum_price` becomes `sumPrice`.

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [1234567],
  beginDate: '2026-12-01',
  endDate: '2026-12-21',
});
const spend = rows.reduce((total, row) => total + row.sum, 0);
```

**Media statistics.** The three `getMedia*Stats()` methods take a period
(`dateFrom`, `dateTo`) and optional IDs in the body, and page with `next`:

```typescript
const request = { dateFrom: '2026-12-01', dateTo: '2026-12-21', campaignIds: [1234567] };
let cursor = '';
do {
  const page = await sdk.promotion.getMediaCampaignsStats(request, { next: cursor, limit: 50 });
  for (const row of page.data) console.log(row.campaignId, row.sum, row.currency);
  cursor = page.next;
} while (cursor !== '');
```

## Legacy DBS bulk marking types

Since 8.0.0, `sdk.ordersDBS.deleteMetaBulk()` and the five bulk marking setters
(`setSgtinBulk`, `setUinBulk`, `setImeiBulk`, `setGtinBulk`,
`setCustomsDeclarationBulk`) return `Promise<DBSBulkMetaWireResponse>`. 9.0.0
deletes the 7.x declarations they replaced, which WB never returned:
`DeleteMetaBulkResponse`, `SetMetaBulkResponse` and their item types
`BulkMetaResultItem` and `BulkMetaError` from `src/types/orders-dbs.types.ts`.

The package root never exported these four types, and the `exports` map blocks
deep imports, so code that installs the package from npm is unaffected. Code
that compiles against the SDK sources must switch to the root export
`DBSBulkMetaWireResponse` and read `results[].isError`. The pickup module's own
`DeleteMetaBulkResponse` and `SetMetaBulkResponse` in
`src/types/in-store-pickup.types.ts` are separate types and are unchanged.

## Removed user name fields

WB has not returned `firstName`, `secondName` or `patronymic` in
`GET /api/v1/users` since 2026-12-21 (WB ID integration) and announced no
replacement. 7.1.0 and 8.x kept them as optional, deprecated `UserInfo`
properties that were always `undefined`. 9.0.0 removes them from the root export
`UserInfo` (returned by `sdk.userManagement.getUsers()`) and from the duplicate
`UserInfo` returned by `sdk.general.getUsers()`. Reading `user.firstName` now
fails strict compilation, and object literals typed as `UserInfo` that set the
fields fail the excess-property check.

Identify users by `id` and display `position`, `phone`, `email` or `role`:

```typescript
const { users } = await sdk.userManagement.getUsers();
for (const user of users) {
  console.log(user.id, user.position, user.email);
}
```

## Removed agencyVat sales-report field

WB stopped returning `agencyVat` (the tax agent VAT withholding as a **percent**,
Kyrgyzstan sellers only) from the detailed sales report on 2027-02-02. 8.2.0
deprecated `SalesReportDetailedItem.agencyVat` and added `agencyVatAmount`;
9.0.0 removes `agencyVat`. `'agencyVat'` also leaves `SalesReportDetailedField`.

**Who is affected**: code that reads `row.agencyVat` or passes `'agencyVat'` in
`fields` to `sdk.finances.getSalesReportsDetailed()` or
`getSalesReportsDetailedByReportId()`. In practice, Kyrgyzstan sellers who did
not migrate during 8.2.0.

**What you see**: two compile errors. Reading `row.agencyVat` fails with
"Property 'agencyVat' does not exist", and `fields: ['agencyVat']` fails with
"Type '"agencyVat"' is not assignable to type 'SalesReportDetailedField'".
Nothing fails at runtime, because WB no longer returns the field. The field was
`undefined` in every row after 2027-02-02.

**Migration**: read `agencyVatAmount`. It is the withheld **amount** as string
money, not a percent, so this is not a rename. Drop any percent × base
calculation and read the amount directly with `parseMoneyAmount()`:

```typescript
import { parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

// Before (8.x)
const before = await sdk.finances.getSalesReportsDetailed({
  dateFrom: '2027-01-01',
  dateTo: '2027-01-07',
  fields: ['rrdId', 'agencyVat'],
});
const vatPercent = before[0].agencyVat; // a percent

// After (9.x)
const after = await sdk.finances.getSalesReportsDetailed({
  dateFrom: '2027-01-01',
  dateTo: '2027-01-07',
  fields: ['rrdId', 'agencyVatAmount'],
});
// An amount; absent when agency VAT does not apply to the seller or report.
const vatAmount = parseMoneyAmount(after[0].agencyVatAmount);
```

`parseMoneyAmount(undefined)` returns `0`, the same as `'0'`. Check
`row.agencyVatAmount !== undefined` when "not applicable" and "zero withheld"
must differ.

## Unused rate limit entries

Six root-exported rate limit tables kept 39 entries for methods the SDK removed
in 3.0.0. No SDK method uses them. 9.0.0 deletes them, so reading one returns
`undefined`. The tables are typed `Record<string, RateLimitConfig>`, so code
that reads them still compiles.

| Table | Removed entries |
|-------|-----------------|
| `promotionRateLimits` | 17, for example `promotion.advStart`, `promotion.patchAdvBids`, `promotion.postAdvFullstats` |
| `ordersDbsRateLimits` | 9: the single-order `orders-dbs.getStatuses`, `confirm`, `deliver`, `receive`, `reject`, `cancel`, and `orders-dbs.getMeta`, `deleteMeta`, `setMeta` |
| `communicationsRateLimits` | 6: `communications.supplierValuations`, `postFeedbacksActions` and the four template keys |
| `ordersFbsRateLimits` | 3: `orders-fbs.ordersMeta`, `suppliesOrders`, `patchSuppliesOrders` |
| `reportsRateLimits` | 3: `reports.supplierIncomes`, `analyticsWarehouseMeasurements`, `analyticsIncorrectAttachments` |
| `ordersFbwRateLimits` | 1: `orders-fbw.acceptanceCoefficients` |

The current methods keep their own entries, for example
`orders-dbs.confirmBulk`, `reports.warehouseMeasurementsV2` and
`promotion.advV4Fullstats`. If your own HTTP client paced requests with a
removed entry, copy its 8.x value into your own config. The full list is in the
[CHANGELOG](../../CHANGELOG.md).

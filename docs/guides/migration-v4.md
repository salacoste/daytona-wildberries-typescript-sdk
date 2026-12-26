# Migration Guide — v4.0.0

v4.0.0 is a **major release** that removes deprecated API surface. Almost all of it was
already rejected or dropped by Wildberries (dead endpoints, sunset fields); removing it
gives compile-time fail-fast and clears dead code. The v3.12.0 changelog pre-announced the
stocks `sku`/`skus` removal for v4.0.0; the rest rides along so we ship one major bump
instead of several.

**Upgrading**: every removed symbol below now produces a **TypeScript compile error**
pointing at the replacement. Fix each call site (usually a one-line rename or field swap).

## Removed methods

| Module | Removed method | Replacement |
|---|---|---|
| finances | `getSupplierReportDetailByPeriod` | `getSalesReportsList` / `getSalesReportsDetailed` / `getSalesReportsDetailedByReportId` (v1 sales-reports; see `migration-finance-reports-v5-to-v1`) |
| orders-dbs | `getMetaBulk` | `checkMetaValidation` (POST `…/meta/details` — returns marking values and decisions by order) |
| general | `getJamSubscriptionStatus` | `getJamSubscription` (direct `GET /api/common/v1/subscriptions`) |
| promotion | `updateBidsV2` | `updateBids` (kopeck-based) |
| promotion | `createAutoSetExcluded`, `createAutoUpdatenm`, `getAuctionAdverts`, `getPromotionAdverts`, `getStatsKeywords`, `updateAuctionBid` | v0/v1 advert API (WB-disabled 2026-02-02). Use the v2 methods, e.g. `getAdvertsV2` (itself removed in 9.0.0 — use `getAdvertsV3`) |
| in-store-pickup | `updateOrdersConfirm` / `Prepare` / `Receive` / `Reject` / `Cancel`, `createOrdersStatus`, `getOrdersMeta`, `deleteOrdersMeta`, `updateMetaSgtin` / `Uin` / `Imei` / `Gtin` (12 single-order shims) | the batch methods: `confirmBulk` / `prepareBulk` / `receiveBulk` / `rejectBulk` / `cancelBulk`, `getStatusesBulk`, `getMetaBulk`, `deleteMetaBulk`, `setSgtinBulk` / `setUinBulk` / `setImeiBulk` / `setGtinBulk` |

> Note: `in-store-pickup.getMetaBulk` is **kept** — it is the live batch-API method (the
> replacement), not the deprecated orders-dbs one of the same name.

**DBS marking reads (7.1.0).** The v4 replacement above is deprecated in 7.x.
Its historical TypeScript declaration cannot guarantee top-level `metaDetails`.
Both reads pass through the raw WB response. In 7.x,
use `getMarkingDetails({ orders: ids })` (added in 7.1.0). In 8.x use the strictly typed
`checkMetaValidation({ orders: ids })`. Both accept the same request object
for 1–1000 IDs. The SDK sends `ordersIds`. Replace reads of the old top-level
`metaDetails[].status` with a loop over `response.orders`. Check each `orderId`,
`isError` and optional `errors`, then inspect `order.metaDetails[]` for `key`,
nullable `value` and the original WB `decision` string. Decisions such as
`pending` and `required` need separate handling. See the [DBS migration guide](/guides/migration-dbs-legacy-to-bulk).

## Removed types & fields

| Where | Removed | Replacement |
|---|---|---|
| products `StockItem` / `StocksRequest` / `UpdateStockRequest` | `sku`, `skus` (stocks identifiers) | `chrtId` / `chrtIds` (size IDs) — see dedicated section below |
| finances | `DetailReportItem` | `SalesReportDetailedItem` (v1; camelCase + `string` money — use `parseMoneyAmount()`) |
| communications `Chat` / `Event` | `clientID` | (WB-removed Feb 2 — no replacement) |
| communications `GoodCard` | `date` | `addTime` / `addTimestamp` on the enclosing message/event |
| communications `GoodCard` | `needRefund` | the `/api/v1/claims` endpoint |
| communications `GoodCard` | `statusID` | (WB-removed Feb 10 — no replacement) |
| general | `JamSubscriptionStatus`, `JamSubscriptionTier`, `GetJamSubscriptionStatusParams` | `JamSubscriptionDetails` (from `getJamSubscription`) |
| promotion | `GetAdverts` family, `V0KeywordsStatistics*` | v2 types (`AdvertV2` / `GetAdvertsV2Response`, etc.; removed in 9.0.0 — use the `getAdvertsV3()` response types) |
| in-store-pickup | `ApiGTINRequest`, `ApiIMEIRequest`, `ApiOrderStatus(es)`, `ApiOrdersMeta`, `ApiBaseMeta`, `ApiSGTINsRequest`, `ApiUINRequest` | the `…Bulk` request types |
| orders-fbs `OrderMetaResponse` / `OrderMetaItem` / `OrderMetaAPI` | `.meta` (`Meta` interface) | `.metaDetails` (`MetaDetail[]` — `{key, value, decision}`) |

## Removed config (internal)

- `DEFAULT_RATE_LIMITS` (legacy alias — use `ALL_RATE_LIMITS`).
- `analytics.postNmReportDetail` / `DetailHistory` / `GroupedHistory` rate-limit keys (v2
  wrappers removed back in v3.0.0; the live `postNmReportDownloads` / `DownloadsRetry` stay).
- `reports.analyticsCharacteristicsChange` rate-limit key (endpoint removed from swagger).

## Other changes

- **`updateStock(warehouseId, data)`** — `data` is now **required** (was optional in v3.x).
- The runtime `console.warn` migration nudges and the internal `sanitize*` helpers for
  stocks are gone (nothing left to detect/strip — `sku`/`skus` no longer exist).
- Card-size barcodes (`sizes[].skus` on `createCard`/media methods) are **unrelated** and
  still supported — only the *stocks* `sku`/`skus` identifiers were removed.

---

## Stocks: `sku` / `skus` → `chrtId` / `chrtIds` (detail)

Wildberries fully rejects the `sku` / `skus` identifiers on the stocks endpoints since
**2026-05-20 13:00 MSK** (HTTP 400). v4.0.0 removes them from the types entirely.

### Before (v3.x — deprecated, already 400-ing at runtime)

```typescript
await sdk.products.getStocks(warehouseId, { skus: ['1234567890123'] });
await sdk.products.updateStock(warehouseId, { stocks: [{ sku: '1234567890123', amount: 100 }] });
```

### After (v4.0.0)

```typescript
await sdk.products.getStocks(warehouseId, { chrtIds: [12345678] });
await sdk.products.updateStock(warehouseId, { stocks: [{ chrtId: 12345678, amount: 100 }] });
```

### Where do I get `chrtId` / `chrtIds`?

`chrtId` is the **size ID** returned by `POST /content/v2/get/cards/list`
(`sizes[].chrtID` — note WB uses uppercase `D` there; the SDK stocks property is lowercase
`chrtId`/`chrtIds`, same numeric value).

```typescript
const cards = await sdk.products.getCardsList({ ... });
const chrtId = cards.cards[0].sizes[0].chrtID; // → use in stocks calls
```

## Looking ahead: v5

- **ordersFBS `getShippingPoints()`** — **REMOVED in v7.0.0.** WB disabled
  `GET /api/marketplace/v3/fbs/shipping-points` on **2026-11-20**
  ([release note](https://dev.wildberries.ru/en/release-notes?id=585)). Migrate to `getSupplyShippingPoints(supplyId, params)`
  (`GET /api/marketplace/v3/fbs/supplies/{supplyId}/shipping-points`): points
  available for the specified supply, `officeType` comma-list instead of the
  `cargoType` filter, and a per-point `available` flag (false when a pickup point
  is overloaded on the planned date).

- **reports `getAnalyticsGoodsReturn()`** — **REMOVED in v5.0.0.** WB disabled
  `GET /api/v1/analytics/goods-return` on **2026-10-26**
  ([release note](https://dev.wildberries.ru/en/release-notes?id=577)).
  Migrate to `getAnalyticsV1GoodsReturn()`
  (`GET /api/analytics/v1/item-returns`): `status=active|archive` filter instead of the
  `isStatusActive` field, `limit`/`offset` pagination, `count` total for the period
  (window ≤ 31 days); field renames `barcode`→`sku`, `status`→`returnStatus`,
  `reason`→`returnReason`.
- **promotion `getAdvBudget()`** — **REMOVED in v7.0.0.** WB disabled
  `GET /adv/v1/budget` on **2026-11-16**
  ([release note](https://dev.wildberries.ru/en/release-notes?id=582)).
  Migrate to `postV2Budget()` (`POST /api/advert/v2/budget`), which
  returns budget balances for 1–50 campaigns per request (`total` in base currency units,
  balances only for campaign statuses 4/9/11).

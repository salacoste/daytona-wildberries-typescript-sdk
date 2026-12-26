# Promotion Module

The **Promotion** module manages advertising campaigns, bid management, budget operations, keyword statistics, search cluster targeting, and calendar promotions on the Wildberries marketplace.

---

## Overview

| Property | Value |
|----------|-------|
| **Module Name** | `promotion` |
| **SDK Namespace** | `sdk.promotion.*` |
| **Base URLs** | `https://advert-api.wildberries.ru`, `https://advert-media-api.wildberries.ru`, `https://dp-calendar-api.wildberries.ru`, `https://api.wildberries.ru` |
| **Source Swagger** | `wildberries_api_doc/08-promotion/` |
| **Swagger Endpoints** | 50+ (34 active + 16 deprecated) |
| **Implemented Methods** | 56 (53 active + 3 deprecated: `getAdvertsV2`, `createAdvStat`, `getAdvFullstats`) |
| **Total Types** | 101+ TypeScript interfaces/types |
| **Authentication** | API Key (Header) |

### What's New (7.1.0)

- **Named types for six methods; `getCalendarPromotions()` is typed**: `getAdvBalance()`, `createBudgetDeposit()`, `getAdvUpd()`, `getAdvPayments()`, `getBidsMinV2()` and `getCalendarPromotions()` no longer declare their request / response shapes inline. The 7.x shapes have names: `AdvBalanceResponse` (`AdvBalanceCashback`), `BudgetDepositRequest`, `BudgetDepositParams`, `GetAdvUpdParams`, `AdvUpdItem`, `GetAdvPaymentsParams`, `AdvPaymentItem`, `BidsMinRequest`, `BidsMinResponse` (`BidsMinItem`, `BidsMinPlacementBid`), `GetCalendarPromotionsParams`. `getCalendarPromotions()` returns `PromotionsListResponse` (`{ data?: { promotions: PromotionItem[] } }`); on 7.0.0 it returns `Promise<unknown>`. These names, `PromotionsListResponseData`, `PromotionItem` and the `createPromotionsUpload(data)` / `uploadPromotionProducts(data)` types (`PromotionSupplierTaskRequest`, `PromotionSupplierTaskRequestData`, `PromotionUploadResponse`, `PromotionUploadResponseData`) can be imported from the package root. The parameter type of the deprecated `createAdvStat()` also accepts the array of mixed `{ id, dates }` / `{ id, interval }` / `{ id }` items that WB documents; on 7.0.0 it rejects `dates` and `interval` inside the array. Ships in 7.1.0; no runtime change. [Usage](#calendar-promotions)
- **`createPromotionsUpload(data)` requires a request body in 8.x**: the method sends the WB envelope `{ data: { promotionID, uploadNow?, nomenclatures } }` (`PromotionSupplierTaskRequest`) unchanged to `POST /api/v1/calendar/promotions/upload` and returns `PromotionUploadResponse` (`{ data?: { alreadyExists?, uploadID? } }`). In 7.x, including 7.1.0, the deprecated method keeps the zero-argument 7.0.0 signature, so a call without arguments is a compile error in 8.x. `uploadPromotionProducts(data)` from 7.1.0 stays available with the same body, quota and response. This is a **WRITE that changes prices**. Not applicable to auto-promotions. [Usage](#calendar-promotions)
- **`computeROAS()` accepts v4 rows**: the ROAS helper takes the flat `V4FullStatsRow[]` of `getAdvV4Fullstats()` in addition to the v3 `FullStatsItem` / `DaysV3Item[]`. Rows are folded per `date`; spend is the Σ `sum` of the `direct` rows, revenue the Σ `sumPrice` of every row. Filter the rows to one campaign before passing them. [ROAS over v4 rows](#roas-over-v4-rows-computeroas)
- **NEW `getAdvV4Fullstats()`**: `GET /api/advert/v4/fullstats` — campaign statistics in a **flat format**: one row per campaign × item × date × placement (`search` / `recommendation`) × conversion type (`direct` / `multicard` / `associated`). Query: `{ advertIds: number[] (1–50), beginDate, endDate }`, max period 31 days. Money fields (`sum`, `cpc`, `sumPrice`) are **numbers**. This is the migration target for `getAdvFullstats()` (v3) — v3 is **deprecated**, WB disables it on **2027-02-08**. New types, exported from the package root since task-418: `GetV4FullStatsParams`, `V4FullStatsResponse`, `V4FullStatsRow`, `V4FullStatsPlacement`, `V4FullStatsConversionType`. [Usage](#campaign-statistics-v4-getadvv4fullstats) · [Migration from v3](#migrating-from-getadvfullstats-v3-to-getadvv4fullstats)
- **NEW WB Media statistics**: `getMediaCampaignsStats()`, `getMediaGroupsStats()`, `getMediaCreativesStats()` — `POST /advert/v1/media/{campaigns|groups|creatives}/stats`. Request body `{ dateFrom, dateTo, campaignIds?, groupIds? / creativeIds? }`, paginated response `{ data, next }`. Money fields (`sum`, `cpc`, `cpm`) are **strings**. New types: `MediaStatsParams`, `MediaStatsBaseRequest`, `MediaCampaignsStatsRequest`, `MediaGroupsStatsRequest`, `MediaCreativesStatsRequest`, `MediaCampaignsStatsResponse`, `MediaGroupsStatsResponse`, `MediaCreativesStatsResponse`, `MediaCampaignStats`, `MediaGroupStats`, `MediaCreativeStats`, `CampaignAttribution`, `CampaignAttributionMetrics`, `Attribution`, `AttributionMetrics`, `VideoStats`, `MediaStatsPaymentType`, `MediaCampaignType`. See [WB Media Statistics](#wb-media-statistics-getmedia-stats).
- **`createAdvStat()` deprecated**: WB disables `POST /adv/v1/stats` on **2027-02-15**. The method still works and logs a once-per-process deprecation warning. Removal is queued for the first major release after that date. [Migration table](#migrating-from-createadvstat-to-getmedia-stats).
- **NEW `getAutobidSettings()` / `manageAutobidder()`**: `GET` / `PUT /api/advert/v0/autobid` — **autobidder** for CPC campaigns (WB news 2026-12-21). The autobidder maintains a search position range (`1–2`, `3–10` or `11–34`) for an item without exceeding a maximum bid per click (`maxBid`, **minor currency units**). `manageAutobidder()` is a **bidding WRITE** — it moves real money. For campaigns in statuses `4` / `9` / `11` only; Personal / Service / Base-with-secret tokens only. New types: `V0AutobidPositionRange`, `V0AutobidSetting`, `V0GetAutobidResponse`, `V0PutAutobidRequest`, `V0PutAutobidSetting`. `getV1Config()` additionally returns the optional `cpcMaxBid` / `cpmMaxBid` fields. [Usage](#cpc-campaign-autobidder)
- **NEW `getV0Positions()`**: `GET /api/advert/v0/positions` — positions in search results (WB news 2026-12-21, `#promotion`): one row per campaign × item × date with the **median position with boost** (`posMedian`), **without boost** (`posNoboostMedian`), their difference (`posMedianDiff = posNoboostMedian - posMedian`) and the view distribution across fixed position ranges (`ranges`: `1-2` | `3-10` | `11-34` | `35-50` | `51-100` | `101-300` | `301+`). Query: `{ advertIds: number[] (max 50), nmIds?: number[], beginDate, endDate }`. The `views` / `viewsShare` / `viewsNoBoost` fields of a range are returned for **CPM campaigns only**. **Personal / Service tokens only** — Base tokens (with or without secret) get `403`. New types: `GetV0PositionsParams`, `V0PositionsResponse`, `V0PositionsRow`, `V0PositionsRange`, `V0PositionsRangeBucket`. [Usage](#search-positions-getv0positions)
- **NEW `getAdvertsV3()`**: `GET /api/advert/v3/adverts` — campaign list with camelCase fields and `limit`/`next` pagination. New types: `GetV3AdvertsParams`, `V3GetAdverts`, `V3GetAdvertsResponse`, `V3AdvertSettings`, `V3AdvertNm`, `V3AdvertRestrictions`, `V3AdvertStatus`, `V3Placements`, `V3AdvertBidsKopecks`.
- **`getAdvertsV2()` deprecated**: WB disables `GET /api/advert/v2/adverts` on **2027-01-10**. The method still works and logs a once-per-process deprecation warning. Removal is a separate task after the deadline.

### What's New (v3.8.0)

- **`warnOnce()` for deprecation warnings**: Introduced the shared `warnOnce()` utility (exported from the SDK) so deprecation warnings fire once per process. (Note: the v0/v1 advert methods that used this in v3.8.0 — `createAutoSetExcluded()`, `createAutoUpdatenm()`, `getPromotionAdverts()`, `getAuctionAdverts()` — were **removed in v4.0.0**. `warnOnce()`/`resetDeprecationWarnings()` remain available for other deprecation paths and tests.)

### What's New (v3.4.0 - March 2026)

- **`getAdvertsV2()` return type changed**: Now returns `GetAdvertsV2Response` (was `GetAdverts`). Includes `bid_type` (auto/manual), `bids_kopecks` per product, and data sync timing notes.
- **NEW `getBidsRecommendations()`**: Get recommended bids for product cards and search clusters. CPM: optional `reachMin`/`reachMedium`/`reachMax` per norm query plus optional `base` card-level bids. Since WB news 2026-09 also returns CPC recommendations — `levels` with bids per listing position range (1-2 / 3-10 / 11-34), discriminated by `paymentType`.
- **NormQuery/stats CPC support**: `getSearchClusterStats()` and `getNormqueryStats()` now support CPC campaigns. For CPC campaigns, `views`, `ctr`, and `cpm` fields are absent from the response.
- **6 new types**: `GetBidsRecommendationsParams`, `ReachBid`, `NormQueryBidRecommendation`, `BaseBidRecommendation`, `BidsRecommendationsResponse`, `GetAdvertsV2Response`

### What's New (February 2026)

- **Unified Bid API (V1)**: New `updateBids()` method with kopecks-based bidding replacing v0 endpoint
- **Campaign Products Management**: New `updateCampaignProducts()` for adding/removing products from Type 9 campaigns
- **Minus Phrases API**: New `getMinusPhrases()` and `setMinusPhrases()` methods with clear naming
- **Search Cluster Statistics**: New `getSearchClusterStats()` method for CPM campaign analytics
- **Campaign Creation & Lifecycle**: Methods for campaign creation, product selection, and state control
- **V2 API Replacements**: Methods replacing the deprecated v0/v1 endpoints with improved functionality
- **Deprecated v0/v1 methods removed**: The legacy endpoints were removed in v4.0.0 (WB disabled them February 2, 2026). See `docs/guides/migration-v4.md`.
- **Migration Guide**: See [Type 8 to Type 9 Migration Guide](/guides/migration-type8-to-type9) for detailed migration instructions

---

## Quick Start

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Get campaigns info (V3 API - recommended; getAdvertsV2() is deprecated, WB disables it 2027-01-10)
const page = await sdk.promotion.getAdvertsV3({
  statuses: '9,11',
  paymentType: 'cpm'
});
for (const advert of page.adverts) {
  console.log(advert.advertId, advert.status, advert.settings.name);
}
// page.next === '' means every campaign was returned; otherwise pass it as `next` to load the next page

// Get account balance
const balance = await sdk.promotion.getAdvBalance();

// Get full campaign statistics (v3 — deprecated, WB disables it on 2027-02-08)
const stats = await sdk.promotion.getAdvFullstats({
  ids: '12345,23456',
  beginDate: '2025-01-01',
  endDate: '2025-01-31'
});

// Flat campaign statistics (V4) — use this instead of the deprecated getAdvFullstats()
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [12345, 23456],
  beginDate: '2025-01-01',
  endDate: '2025-01-31'
});

// Positions in search results: median position with / without boost (Personal / Service tokens only)
const { rows: positions } = await sdk.promotion.getV0Positions({
  advertIds: [12345, 23456],
  beginDate: '2025-01-01',
  endDate: '2025-01-31'
});

// NEW: Get bid recommendations for a product in a CPM campaign
const reco = await sdk.promotion.getBidsRecommendations({
  advertId: 29081652,
  nmId: 148190095,
});
if (reco.paymentType === 'cpm') {
  for (const nq of reco.normQueries) {
    console.log(nq.normQuery, nq.reachMin?.bidKopecks ?? 'N/A',
      nq.reachMedium?.bidKopecks ?? 'N/A', nq.reachMax?.bidKopecks ?? 'N/A');
  }
}

// Get search cluster statistics (supports CPM and CPC)
const clusterStats = await sdk.promotion.getNormqueryStats({
  from: '2025-01-01',
  to: '2025-01-07',
  items: [{ advert_id: 12345, nm_id: 98765432 }]
});

// Set bids for search clusters
await sdk.promotion.setNormqueryBids({
  bids: [{
    advert_id: 12345,
    nm_id: 98765432,
    norm_query: 'search phrase',
    bid: 1000
  }]
});
```

---

## Methods Reference

### Campaign Management (6 methods)

| Method | HTTP | Endpoint | Description | Status |
|--------|------|----------|-------------|--------|
| `getAdvDelete()` | GET | `/adv/v0/delete` | Delete campaigns in "ready to launch" status | Active |
| `createAdvRename()` | POST | `/adv/v0/rename` | Rename a campaign | Active |
| `getAdvStop()` | GET | `/adv/v0/stop` | Complete campaigns | Active |
| `updateAuctionPlacement()` | PUT | `/adv/v0/auction/placements` | Change placement locations | Active |
| `updateAuctionNm()` | PATCH | `/adv/v0/auction/nms` | Add/remove product cards in campaigns | Active |
| `updateCampaignProducts()` | PATCH | `/adv/v0/auction/nms` | **NEW**: Add/remove products (cleaner API) | Active |

::: tip updateCampaignProducts vs updateAuctionNm
Both methods use the same endpoint. `updateCampaignProducts()` provides a cleaner interface:
- Uses `add_nms` and `delete_nms` arrays instead of nested `nms.add/delete`
- Returns structured `CampaignProductsResult` objects
- Only works with Type 9 campaigns
:::

### Bidding (2 methods)

| Method | HTTP | Endpoint | Description | Status |
|--------|------|----------|-------------|--------|
| `updateBids()` | PATCH | `/api/advert/v1/bids` | Change bids in kopecks (recommended) | Active |
| `getBidsRecommendations()` | GET | `/api/advert/v0/bids/recommendations` | Get recommended bids. CPM (optional `base` and required `normQueries`) and since 2026-09 CPC (`levels` per position range) — discriminated by `paymentType` | Active |

> **Removed in v4.0.0** — `updateAuctionBid()` (`PATCH /adv/v0/auction/bids`) was deleted (WB disabled the v0 auction API 2026-02-02). Use `updateBids()` (kopeck-based) for type 9 campaign bids. See `docs/guides/migration-v4.md`.

::: tip Bid Units
The new `updateBids()` method uses **kopecks** (100 kopecks = 1 RUB) for bid values via `bid_kopecks` field.
Example: `bid_kopecks: 250` = 2.50 RUB
:::

### Search Clusters / NormQuery (9 methods) - NEW

These methods enable advanced search cluster targeting for CPM campaigns. The SDK provides both original NormQuery naming and clearer alternative names.

| Method | Alternative Name | HTTP | Endpoint | Description |
|--------|-----------------|------|----------|-------------|
| `getSearchClusterStats()` | `getNormqueryStats()` | POST | `/adv/v0/normquery/stats` | Get search cluster statistics for date range |
| `getNormqueryBids()` | - | POST | `/adv/v0/normquery/get-bids` | Get list of search cluster bids |
| `setNormqueryBids()` | - | POST | `/adv/v0/normquery/bids` | Set bids for search clusters |
| `deleteNormqueryBids()` | - | DELETE | `/adv/v0/normquery/bids` | Remove bids from search clusters |
| `getMinusPhrases()` | `getNormqueryMinus()` | POST | `/adv/v0/normquery/get-minus` | Get minus-phrases for campaigns |
| `setMinusPhrases()` | `setNormqueryMinus()` | POST | `/adv/v0/normquery/set-minus` | Set/remove minus-phrases |

::: tip NormQuery API and CPC Support
Search Clusters (NormQuery) stats methods now support both **CPM** and **CPC** campaigns.
For CPC campaigns, the `views`, `ctr`, and `cpm` fields are absent from the response.
Bidding and minus-phrase methods still require CPM campaigns with manual bidding.
:::

::: warning Empty Array Behavior
Calling `setMinusPhrases()` or `setNormqueryMinus()` with an **empty `norm_queries` array will DELETE ALL minus-phrases** from the campaign!
:::

### V2 API Replacements (3 methods) - NEW

These methods replace deprecated endpoints with improved functionality.

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getAdvertsV3()` | GET | `/api/advert/v3/adverts` | Get campaigns info (V3). Returns `V3GetAdvertsResponse` — camelCase fields and `limit`/`next` pagination. Replaces `getAdvertsV2()`. |
| `getAdvertsV2()` | GET | `/api/advert/v2/adverts` | **Deprecated** — WB disables the endpoint on **2027-01-10**. Returns `GetAdvertsV2Response` with `bid_type` and `bids_kopecks`. |
| `getBidsMinV2()` | POST | `/api/advert/v1/bids/min` | Get minimum bids in kopecks (replaces v0) |
| `updateBids()` | PATCH | `/api/advert/v1/bids` | Update bids in kopecks (replaces v0) |

::: info Campaign Data Sync (getAdvertsV3 / getAdvertsV2)
Data is synchronized with the database every 3 minutes. Campaign statuses update every minute. Campaign bids update every 30 seconds.
:::

::: warning getAdvertsV2() is deprecated
Wildberries disables `GET /api/advert/v2/adverts` on **2027-01-10** ([release-notes id 597](https://dev.wildberries.ru/en/release-notes?id=597)). Calling `getAdvertsV2()` logs a once-per-process deprecation warning. Migrate to [`getAdvertsV3()`](#getadvertsV3-get-campaigns-info-v3) — see the [migration mapping](#migrating-from-getadvertsV2-to-getadvertsV3).
:::

### Budget & Finance (5 methods)

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getAdvBalance()` | GET | `/adv/v1/balance` | Get account balance and bonus accruals |
| `postV2Budget()` | POST | `/api/advert/v2/budget` | Get budget balances for multiple campaigns (1–50 IDs) in one request. `total` is in **base** currency units |
| `createBudgetDeposit()` | POST | `/adv/v1/budget/deposit` | Replenish campaign budget |
| `getAdvUpd()` | GET | `/adv/v1/upd` | Get actual campaign spending history |
| `getAdvPayments()` | GET | `/adv/v1/payments` | Get account replenishment history |

In 8.x, `getAdvPayments()` declares `Promise<AdvPaymentsResponse>`. The root
type export covers both an array on HTTP 200 (including `[]`) and `''` on
a bodyless HTTP 204 in Node.js. Check `Array.isArray(body)` before using
array methods. See the [payment history migration examples](../guides/sdk-type-migration-next-major.md#promotion-payment-history).

### CPC Campaign Daily Limits (2 methods)

| Method | HTTP | Endpoint | Description | Rate Limit |
|--------|------|----------|-------------|------------|
| `getV0DailyLimits(advertIds)` | GET | `/api/advert/v0/daily-limits` | Get current daily limit settings for CPC campaigns (up to 100 IDs in one request) | 5 req/min |
| `putV0DailyLimits(data)` | PUT | `/api/advert/v0/daily-limits` | Enable, update, or disable the daily budget limit (1–100 campaign IDs) | 5 req/min |

::: warning putV0DailyLimits() is a WRITE method
It changes the real campaign daily limits and can affect live campaign spend —
never invoke it against a production cabinet without explicit user approval.
:::

::: info Daily limit amounts are in MINOR currency units
`dailyLimit`, `spentToday`, and `requiredLimit` are in minor units — 0.01 of the
base currency of the seller account (e.g. kopecks for RUB) — **not** in base units.
The minimum allowed `dailyLimit` regardless of bids comes from `getV1Config()`
(see the `minDailyLimit` field below). When `enabled: true`, both `dailyLimit`
and `carryOverEnabled` are required. If the limit you set is below the
per-campaign recommended minimum (`requiredLimit` in the PUT response, flagged by
`belowMinLimit: true`), the budget may be spent unevenly and campaign errors are
possible.
:::

::: info getV1Config() response extended (task-186)
`GET /api/advert/v1/config` now also returns two required fields:

- **`minDailyLimit`** — minimum allowed daily limit amount regardless of campaign
  bids (minor currency units)
- **`minTopUp`** — minimum campaign budget top-up amount (minor currency units;
  e.g. `minTopUp: 10000` with `currency: 'UZS'` means 100 Uzbek sums)
:::

### CPC Campaign Autobidder (2 methods) - NEW

| Method | HTTP | Endpoint | Description | Rate Limit |
|--------|------|----------|-------------|------------|
| `getAutobidSettings(advertIds)` | GET | `/api/advert/v0/autobid` | Get current autobidder settings (max bid per click + position range) for up to 100 campaign IDs | 5 req/s |
| `manageAutobidder(data)` | PUT | `/api/advert/v0/autobid` | Enable, update or disable the autobidder for the items of one campaign (1+ settings) | 1 req/s |

::: warning manageAutobidder() is a bidding WRITE method
The autobidder changes the bids of live campaigns on its own and spends the real
campaign budget up to `maxBid` per click — never invoke it against a production
cabinet without explicit user approval. It is registered as a non-readonly
operation, so the SDK does not retry it on transient failures.
:::

::: info Autobidder rules
- **Tokens**: Personal, Service and Base-with-secret only — a Base token
  without a secret gets `403`.
- **Prerequisite**: WB enables the autobidder per seller on the portal — until it
  is activated for the account, both methods answer with `403` (problem+json).
- **Campaign status**: `PUT` works for campaigns in statuses `4` (ready to
  launch), `9` (active) and `11` (paused) only.
- **Units**: `maxBid` is in **minor currency units** — 0.01 of the seller
  account base currency (e.g. kopecks for RUB).
- **`enabled: true`** requires both `positionRange` and `maxBid`:
  - allowed ranges: `{ from: 1, to: 2 }`, `{ from: 3, to: 10 }`,
    `{ from: 11, to: 34 }`;
  - `maxBid` must be a multiple of the bid step and not above the maximum —
    take both from `getV1Config()` (`cpcStep`, `cpcMaxBid`); the minimum bid is
    returned by `getBidsMinV2()` with `type: 'search'`.
- **`enabled: false`** saves the current settings, so the autobidder can be
  enabled again later without re-sending them.
- `advertIds` in `GET` is a **single comma-separated string**
  (`'123456789,9876543231'`), max 100 IDs — not an array.
- `400` on `PUT` is a `StandardizedBatchError` body: `InvalidPositionRange`,
  `InvalidRequestBody`, `InvalidNmId0`, `InvalidMaxBid`, `AdvertNotFound1`,
  `InvalidAdvertId`.
:::

::: info getV1Config() response extended (task-264)
`GET /api/advert/v1/config` can also return two **optional** fields — both in
minor currency units:

- **`cpcMaxBid`** — maximum allowed bid per click (CPC); upper bound for the
  autobidder `maxBid` of `manageAutobidder()`
- **`cpmMaxBid`** — maximum allowed bid per impression (CPM)

Both are optional in the WB spec, so treat `undefined` as "not published" and do
not derive an autobidder ceiling from it without a fallback.
:::

### Unified Bid Methods (removed)

> **Removed in v4.0.0** — `createAutoSetExcluded()` (`POST /adv/v1/auto/set-excluded`) and `createAutoUpdatenm()` (`POST /adv/v1/auto/updatenm`) were deleted (WB disabled the v0/v1 advert API 2026-02-02). Use `setMinusPhrases()` / `setNormqueryMinus()` (minus phrases) and `updateCampaignProducts()` / `updateAuctionNm()` (product cards) instead. See `docs/guides/migration-v4.md`.

### Media Campaigns (3 methods)

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getAdvCount()` | GET | `/adv/v1/count` | Get media campaign count by status |
| `getAdvAdverts()` | GET | `/adv/v1/adverts` | Get all media campaigns |
| `getAdvAdvert()` | GET | `/adv/v1/advert` | Get WB Media campaign info |

### Statistics (4 methods)

| Method | HTTP | Endpoint | Description | Status |
|--------|------|----------|-------------|--------|
| `getAdvFullstats()` | GET | `/adv/v3/fullstats` | Get full statistics for all campaign types (nested `days` / `boosterStats`). **Deprecated** — WB disables the endpoint on **2027-02-08**; use `getAdvV4Fullstats()` | Deprecated |
| `getAdvV4Fullstats()` | GET | `/api/advert/v4/fullstats` | Get campaign statistics in the flat format (V4). Returns `V4FullStatsResponse` — one row per campaign × item × date × placement × conversion type | Active |
| `getV0Positions()` | GET | `/api/advert/v0/positions` | Get positions in search results: median position with / without boost and the view distribution across fixed position ranges. Returns `V0PositionsResponse` — one row per campaign × item × date. Personal / Service tokens only | Active |
| `createAdvStat()` | POST | `/adv/v1/stats` | Get WB Media campaign statistics. **Deprecated** — WB disables the endpoint on **2027-02-15**; use the `getMedia*Stats()` methods | Deprecated |

::: warning createAdvStat() is deprecated
Wildberries disables `POST /adv/v1/stats` on **2027-02-15**. Calling `createAdvStat()` logs a once-per-process deprecation warning. Migrate to [`getMediaCampaignsStats()`](#wb-media-statistics-getmedia-stats), `getMediaGroupsStats()` or `getMediaCreativesStats()`.
:::

::: warning getAdvFullstats() is deprecated
Wildberries disables `GET /adv/v3/fullstats` on **2027-02-08**. Calling `getAdvFullstats()` logs a once-per-process deprecation warning. Migrate to `getAdvV4Fullstats()` (`GET /api/advert/v4/fullstats`) — see [Usage](#campaign-statistics-v4-getadvv4fullstats) and the [v3 → v4 migration table](#migrating-from-getadvfullstats-v3-to-getadvv4fullstats).
:::

> **Removed in v4.0.0** — `getStatsKeywords()` (`GET /adv/v0/stats/keywords`) was deleted (WB disabled the v0 advert API 2026-02-02). Use `getAdvFullstats()` for keyword/campaign statistics — it is itself deprecated (WB disables it on 2027-02-08), so new code should start with `getAdvV4Fullstats()`. See `docs/guides/migration-v4.md`.

### WB Media Statistics (3 methods) - NEW

New WB Media statistics API. Replaces `createAdvStat()` (`POST /adv/v1/stats`), which WB disables on **2027-02-15**. All three are `POST` with a JSON body and paginated output `{ data, next }`.

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getMediaCampaignsStats()` | POST | `/advert/v1/media/campaigns/stats` | Statistics by campaign. Returns `MediaCampaignsStatsResponse` |
| `getMediaGroupsStats()` | POST | `/advert/v1/media/groups/stats` | Statistics by group. Returns `MediaGroupsStatsResponse` |
| `getMediaCreativesStats()` | POST | `/advert/v1/media/creatives/stats` | Statistics by creative. Returns `MediaCreativesStatsResponse` |

::: warning Money fields are strings
`sum`, `cpc` and `cpm` are **strings** in the seller account currency (for example `'5000.00'`), unlike the numeric money fields of `getAdvFullstats()`. Parse them with `Number()` or a decimal library before doing arithmetic.
:::

### Calendar Promotions (5 methods) {#calendar-promotions-4-methods}
| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getCalendarPromotions()` | GET | `/api/v1/calendar/promotions` | Get WB promotions list with dates |
| `getPromotionsDetails()` | GET | `/api/v1/calendar/promotions/details` | Get promotion details by ID |
| `getPromotionsNomenclatures()` | GET | `/api/v1/calendar/promotions/nomenclatures` | Get eligible products for promotion |
| `createPromotionsUpload(data)` | POST | `/api/v1/calendar/promotions/upload` | Add products to a promotion. Requires `PromotionSupplierTaskRequest` and returns `Promise<PromotionUploadResponse>`. Deprecated and zero-argument in 7.x |
| `uploadPromotionProducts(data)` | POST | `/api/v1/calendar/promotions/upload` | Same body and response as `createPromotionsUpload(data)`. Added in 7.1.0 |

### Campaign Creation & Lifecycle (6 methods)

| Method | HTTP | Endpoint | Description | Rate Limit |
|--------|------|----------|-------------|------------|
| `getCampaignCount()` | GET | `/adv/v1/promotion/count` | Get campaign counts by type/status | 300 req/min |
| `createCampaign(data)` | POST | `/adv/v2/seacat/save-ad` | Create campaign with manual/single bid | 5 req/min |
| `getSupplierSubjects(params?)` | GET | `/adv/v1/supplier/subjects` | Get product subjects for campaigns | 5 req/min |
| `getSupplierNms(subjectIds)` | POST | `/adv/v2/supplier/nms` | Get product cards for campaigns | 5 req/min |
| `startCampaign(id)` | GET | `/adv/v0/start` | Start/resume campaign | 300 req/min |
| `pauseCampaign(id)` | GET | `/adv/v0/pause` | Pause active campaign | 300 req/min |

::: warning Deprecated Endpoint
`/adv/v1/auto/getnmtoadd` is deprecated and will be removed February 2, 2026. It is intentionally not implemented.
:::

---

## Removed Methods (v4.0.0)

The SDK removed 7 promotion methods in **v4.0.0**, including the deprecated `updateBidsV2()` alias. See `docs/guides/migration-v4.md`.

For campaign listings, `getAdvertsV3()` ships in 7.1.0. On 7.0.0, use `getAdvertsV2()` until WB disables the endpoint on 2027-01-10.

| Removed Method | Replacement |
|----------------|-------------|
| `getPromotionAdverts()` | `getAdvertsV3()` |
| `getAuctionAdverts()` | `getAdvertsV3()` |
| `updateAuctionBid()` | `updateBids()` (kopeck-based) |
| `updateBidsV2()` | `updateBids()` |
| `getStatsKeywords()` | `getAdvFullstats()` (itself deprecated since WB disables it on 2027-02-08 — use `getAdvV4Fullstats()`) |
| `createAutoSetExcluded()` | `setMinusPhrases()` / `setNormqueryMinus()` |
| `createAutoUpdatenm()` | `updateCampaignProducts()` / `updateAuctionNm()` |

---

## Not Yet Implemented

All endpoints from the Swagger specification are now implemented. Only deprecated endpoints remain intentionally unimplemented:

### Deprecated in Swagger (Not Implemented)

These endpoints are deprecated in the Swagger spec and intentionally not implemented:

- `/adv/v1/promotion/adverts` (POST) - Use `getAdvertsV3()` instead
- `/adv/v0/auction/adverts` (GET) - Use `getAdvertsV3()` instead
- `/adv/v0/config` (GET) - Configuration endpoint deprecated
- `/adv/v0/bids/min` (POST) - Use `getBidsMinV2()` instead
- `/adv/v0/bids` (PATCH) - Use `updateBids()` instead
- `/adv/v1/search/set-plus` (GET/POST) - Removed January 15, 2025
- `/adv/v1/search/set-excluded` (POST) - Use `setNormqueryMinus()` instead
- `/adv/v2/fullstats` (POST) - Use `getAdvFullstats()` instead (deprecated — WB disables it on 2027-02-08; use `getAdvV4Fullstats()`)
- `/adv/v2/auto/stat-words` (GET) - Use `getAdvFullstats()` instead (deprecated — WB disables it on 2027-02-08; use `getAdvV4Fullstats()`)
- `/adv/v1/stat/words` (GET) - Use `getAdvFullstats()` instead (deprecated — WB disables it on 2027-02-08; use `getAdvV4Fullstats()`)

---

## Rate Limits

| Tier | Operations | Limit | Interval |
|------|-----------|-------|----------|
| T1 Ultra-High | Media campaigns (count, list, info, `createAdvStat()`) | 600 req/min | 100ms |
| T1a Low | WB Media statistics (`getMedia*Stats()`) | 10 req/min | 6s (burst 10) |
| T2 Very High | Campaign list, management, bid changes | 300 req/min | 200ms |
| T3 High | Budget queries, keyword stats | 240 req/min | 250ms |
| T4 Medium | Negative phrases (search) | 120 req/min | 500ms |
| T5 Moderate | Calendar promotions | 100 req/min | 600ms |
| T6 Low | Balance, placements, spending history | 60 req/min | 1s |
| T7 Very Low | Minimum bids | 20 req/min | 3s |
| T8 Minimal | Fixed/negative phrases, NormQuery | 10 req/min | 600ms |
| T9 Extremely Low | Campaign creation, bid recommendations | 5 req/min | 12s |
| T10 Single | Config, full statistics (`getAdvFullstats()`, `getAdvV4Fullstats()`) | 1-3 req/min | 20-60s |

### NormQuery / Search Clusters Rate Limits

| Method | Alternative Name | Limit | Interval | Burst |
|--------|-----------------|-------|----------|-------|
| `getSearchClusterStats()` | `getNormqueryStats()` | 10 req/min | 6s | 20 |
| `getNormqueryBids()` | - | 300 req/min | 200ms | 10 |
| `setNormqueryBids()` | - | 120 req/min | 500ms | 4 |
| `deleteNormqueryBids()` | - | 300 req/min | 200ms | 10 |
| `getMinusPhrases()` | `getNormqueryMinus()` | 300 req/min | 200ms | 10 |
| `setMinusPhrases()` | `setNormqueryMinus()` | 300 req/min | 200ms | 10 |

### V1 API Rate Limits (NEW)

| Method | Limit | Interval | Burst |
|--------|-------|----------|-------|
| `updateBids()` | 300 req/min | 200ms | 5 |
| `updateCampaignProducts()` | 60 req/min | 1s | 1 |
| `getBidsRecommendations()` | 5 req/min | 12s | 5 |

### Campaign Full Statistics Rate Limits

Quota per seller account, identical for v3 and v4 full statistics.

| Method | Personal / Service / Base-with-secret | Interval | Burst | Base token class (no secret) |
|--------|---------------------------------------|----------|-------|------------------------------|
| `getAdvFullstats()` (deprecated, disabled by WB on 2027-02-08) | 3 req/min | 20s | 1 | 1 req/hour |
| `getAdvV4Fullstats()` | 3 req/min | 20s | 1 | 1 req/hour |

With a burst of 1 the limiter spaces consecutive calls ~20 s apart for Personal / Service tokens.

### Autobidder Rate Limits

Quota per seller account, same for Personal / Service / Base-with-secret tokens.
WB publishes no row for the Base token class without a secret — that token is
not allowed for these methods at all.

| Method | Limit | Interval | Burst |
|--------|-------|----------|-------|
| `getAutobidSettings()` | 300 req/min (5 req/s) | 200ms | 1 |
| `manageAutobidder()` | 60 req/min (1 req/s) | 1s | 1 |

With a burst of 1 the limiter never sends two autobidder writes back to back:
the second `manageAutobidder()` call waits a full second.

### Search Positions Rate Limits

Quota per seller account. **Personal / Service tokens only** — WB publishes no
row for either Base token class, and those tokens are not allowed for the method (`403`).

| Method | Limit | Interval | Burst |
|--------|-------|----------|-------|
| `getV0Positions()` | 10 req/min | 6s | 1 |

With a burst of 1 the limiter spaces consecutive `getV0Positions()` calls 6 s apart.

---

## Usage Examples

### getBidsRecommendations() - Get Bid Recommendations (NEW in v3.4.0)

Returns card and search cluster bids for CPM campaigns or position range bids for CPC campaigns.

**Endpoint:** `GET /api/advert/v0/bids/recommendations`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| advertId | number | Yes | Campaign ID |
| nmId | number | Yes | WB article ID (must belong to the campaign) |

**Response types:**

| Type | Description |
|------|-------------|
| `BidsRecommendationsResponse` | Legacy 7.x input accepted by the bid range helpers |
| `V0BidsRecommendationsWireResponse` | 8.x result with required `paymentType` and either `normQueries` (CPM) or `levels` (CPC) |

**Rate Limit:** 5 requests/minute (12-second interval)

::: info Incomplete recommendations
WB can omit any CPM reach object and any individual bid amount in either model.
In 8.x, `getBidsRecommendations()` returns `Promise<V0BidsRecommendationsWireResponse>`.
Check `paymentType` before reading the model-specific array. Use `??` to preserve zero.
The range helpers skip incomplete CPM pairs and return no range for CPC.
See the [bid recommendations migration guide](/guides/sdk-type-migration-next-major#promotion-bid-recommendations).
:::

::: info Data Sync
Data is synchronized with the database every 3 minutes.
:::

```typescript
const reco = await sdk.promotion.getBidsRecommendations({
  advertId: 29081652,
  nmId: 148190095,
});

if (reco.paymentType === 'cpm') {
  console.log('Competitive', reco.base?.competitiveBid?.bidKopecks ?? 'N/A');
  console.log('Leaders', reco.base?.leadersBid?.bidKopecks ?? 'N/A');
  console.log('Top 2', reco.base?.top2?.bidKopecks ?? 'N/A');
  for (const nq of reco.normQueries) {
    console.log(nq.normQuery, nq.reachMin?.bidKopecks ?? 'N/A',
      nq.reachMedium?.bidKopecks ?? 'N/A', nq.reachMax?.bidKopecks ?? 'N/A');
  }
} else if (reco.paymentType === 'cpc') {
  for (const level of reco.levels) {
    console.log('1-2', level.range1To2.bidKopecks ?? 'N/A');
    console.log('3-10', level.range3To10.bidKopecks ?? 'N/A');
    console.log('11-34', level.range11To34.bidKopecks ?? 'N/A');
  }
}
```

---

### getAdvertsV3() - Get Campaigns Info (V3)

Returns campaign information by IDs, statuses and payment type. Replaces `getAdvertsV2()` (WB disables the V2 endpoint on **2027-01-10**).

**Endpoint:** `GET /api/advert/v3/adverts`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| advertIds | string | No | Campaign IDs, comma-separated. **Cannot be combined with other parameters** — the API answers 400 (`ConflictingModes`) |
| statuses | string | No | Status codes: `4` (ready), `7` (finished), `9` (active), `11` (paused). `-1` and `8` are gone |
| paymentType | 'cpm' \| 'cpc' | No | Payment type filter (was `payment_type`) |
| next | string | No | Pagination cursor from the previous response. `''` (default) starts from the beginning |
| limit | number | No | Campaigns per response, 1–50 (default 50) |

**Response — `V3GetAdvertsResponse`:**

| Field | Type | Description |
|-------|------|-------------|
| adverts | `V3GetAdverts[]` | One page of campaigns |
| adverts[].advertId | number | Campaign ID (was `id`) |
| adverts[].status | `4 \| 7 \| 9 \| 11` | Campaign status |
| adverts[].timestamps | `Timestamps` | `created` / `updated` / `started` / `deleted` |
| adverts[].settings.paymentType | `'cpm' \| 'cpc'` | Payment type |
| adverts[].settings.name | string | Campaign name |
| adverts[].settings.placements | (`'search'` \| `'recommendations'` \| `'combined'`)[] | Placements. `combined` = search + recommendations with a standard bid. Array in V3; an object in V2 |
| adverts[].nms | `V3AdvertNm[]` | Products of the campaign (was `nm_settings`): `nmId`, `subject { id, name }`, `bids` |
| adverts[].nms[].bids | `{ type: V3Placements; value: number }[]` | One bid per placement. `value` is in minor currency units — 0.01 of the seller account base unit |
| adverts[].currency | string | Seller account currency (ISO 4217) |
| adverts[].restrictions.canChangeNms | boolean | Whether the product list can be changed |
| next | string | Cursor of the next page. **`''` — all campaigns received** |

**Rate Limit:** 5 requests/second (200ms interval, burst 5) for Personal / Service / Base-with-secret tokens. The **Base token class** (without a secret) gets only **1 request per hour** — the SDK applies that quota automatically for `tokenType: 'basic'` without `basicTokenHasSecret`.

::: details Pagination — read every page
```typescript
async function getAllCampaigns(sdk: WildberriesSDK) {
  const campaigns = [];
  let next = '';
  do {
    const page = await sdk.promotion.getAdvertsV3({ next, limit: 50 });
    campaigns.push(...page.adverts);
    next = page.next;
  } while (next !== '');
  return campaigns;
}
```
:::

::: warning Errors
`400` examples documented by WB: `ConflictingModes` (`advertIds` combined with other parameters), `InvalidStatus`, `InvalidId`.
:::

```typescript
const page = await sdk.promotion.getAdvertsV3({
  statuses: '9,11',
  paymentType: 'cpm',
  limit: 50,
});

for (const advert of page.adverts) {
  console.log(`Campaign ${advert.advertId}: status=${advert.status}, name=${advert.settings.name}`);
  for (const nm of advert.nms) {
    for (const bid of nm.bids) {
      console.log(`  nmId=${nm.nmId} ${bid.type}=${bid.value} kop`);
    }
  }
}

if (page.next !== '') {
  // More campaigns exist — pass page.next to the next call
}
```

---

### Migrating from getAdvertsV2() to getAdvertsV3()

| getAdvertsV2() | getAdvertsV3() | Notes |
|----------------|----------------|-------|
| `ids: string` | `advertIds: string` | Comma-separated IDs. Pass `advertIds` alone in V3 to avoid HTTP 400 (`ConflictingModes`). |
| `payment_type` | `paymentType` | Query parameters are camelCase |
| `statuses` incl. `-1`, `8` | `statuses` = `4`, `7`, `9`, `11` only | Deleted (`-1`) and cancelled (`8`) campaigns are no longer returned |
| `adverts[].id` | `adverts[].advertId` | Response fields are camelCase |
| `adverts[].settings.payment_type` | `adverts[].settings.paymentType` | |
| `adverts[].settings.placements` (`{ search: boolean, recommendations: boolean }`) | `adverts[].settings.placements[]` | Array of `'search'`, `'recommendations'`, `'combined'` |
| `adverts[].nm_settings[].nm_id` | `adverts[].nms[].nmId` | |
| `adverts[].nm_settings[].bids_kopecks.search` / `.recommendations` | `adverts[].nms[].bids[]` | Array of `{ type: 'search' \| 'recommendations' \| 'combined', value }`, `value` in minor units |
| `adverts[].bid_type` | — | Not part of the V3 contract |
| no pagination — one call returns everything | `limit` (1–50) + `next` | Loop until `next === ''` |
| — | `currency`, `restrictions.canChangeNms` | New fields |

```typescript
// Before (deprecated)
const old = await sdk.promotion.getAdvertsV2({ statuses: '9', payment_type: 'cpm' });
const id = old.adverts[0].id;

// After
let next = '';
do {
  const page = await sdk.promotion.getAdvertsV3({ statuses: '9', paymentType: 'cpm', next });
  for (const advert of page.adverts) {
    const newId = advert.advertId;
  }
  next = page.next;
} while (next !== '');
```

---

### getAdvertsV2() - Get Campaigns Info (Updated in v3.4.0) — Deprecated

::: warning Deprecated — WB disables this endpoint on 2027-01-10
Use [`getAdvertsV3()`](#getadvertsV3-get-campaigns-info-v3). The method keeps working until the deadline and logs a once-per-process deprecation warning.
:::

Returns campaign information with improved typing. Now returns `GetAdvertsV2Response` (was `GetAdverts`).

**Endpoint:** `GET /api/advert/v2/adverts`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| ids | string | No | Campaign IDs, comma-separated (max 50) |
| statuses | string | No | Status codes: -1 (deleted), 4 (ready), 7 (finished), 8 (cancelled), 9 (active), 11 (paused) |
| payment_type | 'cpm' \| 'cpc' | No | Payment type filter |

**Response includes:**
- `bid_type`: `'auto'` or `'manual'` per campaign
- `bids_kopecks`: bid values in kopecks per product and placement
- `nm_settings`: product-level configuration

**Rate Limit:** 5 requests/second (200ms interval)

::: info Data Sync Timing
- Campaign data syncs every **3 minutes**
- Campaign statuses update every **1 minute**
- Campaign bids update every **30 seconds**
:::

```typescript
const campaigns = await sdk.promotion.getAdvertsV2({
  ids: '12345,23456',
  statuses: '9,11',
  payment_type: 'cpm',
});

for (const advert of campaigns.adverts) {
  console.log(`Campaign ${advert.id}: bid_type=${advert.bid_type}, status=${advert.status}`);
  for (const nm of advert.nm_settings) {
    console.log(`  nmId=${nm.nm_id} search=${nm.bids_kopecks.search} reco=${nm.bids_kopecks.recommendations}`);
  }
}
```

---

### Campaign Statistics (V4): getAdvV4Fullstats()

Statistics for campaigns of any type in a **flat format**: one row per campaign × item × date × placement × conversion type. Endpoint: `GET /api/advert/v4/fullstats` (`advert-api` host). This is the replacement for `getAdvFullstats()` (`GET /adv/v3/fullstats`), which WB disables on **2027-02-08**.

**Query parameters** (all required):

| Parameter | Type | Description |
|-----------|------|-------------|
| advertIds | number[] | Campaign IDs, 1–50 items. Serialized comma-separated (`advertIds=1,2,3`) |
| beginDate | string | Period start, `YYYY-MM-DD` |
| endDate | string | Period end, `YYYY-MM-DD`. Max period per request is 31 days — not validated client-side; split longer ranges |

For campaigns in statuses `7` (finished), `9` (active) and `11` (paused).

**Response:** `V4FullStatsResponse { rows: V4FullStatsRow[] }`

| Field | Type | Description |
|-------|------|-------------|
| rows[].advertId | number | Campaign ID |
| rows[].nmId | number | Item ID |
| rows[].date | string | Date, `YYYY-MM-DD` |
| rows[].placement | `'search'` \| `'recommendation'` | Placement |
| rows[].conversionType | `'direct'` \| `'multicard'` \| `'associated'` | Conversion type |
| rows[].currency | string | Seller account currency (ISO 4217), for example `RUB` |
| rows[].views | number | Impressions. `0` for `multicard` / `associated` rows when the impression was counted on another item |
| rows[].clicks | number | Clicks. Populated for `direct` rows only |
| rows[].ctr | number | CTR |
| rows[].cpc | **number** | Cost per click in `currency` |
| rows[].sum | **number** | Spend in `currency`. Populated for `direct` rows only |
| rows[].atbs | number | Add-to-cart count |
| rows[].orders | number | Orders |
| rows[].cr | number | Conversion rate |
| rows[].shks | number | Ordered items, pcs |
| rows[].sumPrice | **number** | Order value in `currency` |
| rows[].canceled | number | Cancellations, pcs |
| rows[].avgPos | number? | Average position. Present for `placement = 'search'` **and** `conversionType = 'direct'` rows only |

**Errors:** `400` returns a `StandardizedBatchError` body (`title`, `detail`, `request_id`, `origin`, `status`) surfaced as `ValidationError`; `401` / `403` as `AuthenticationError`; `429` as `RateLimitError`.

**Rate Limit:** 3 requests/minute (20s interval, burst 1) per seller account for Personal / Service / Base-with-secret tokens; **1 request/hour** for the Base token class (no secret).

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [12345, 23456],
  beginDate: '2026-12-01',
  endDate: '2026-12-21', // max 31 days per request
});

for (const row of rows) {
  // Money fields are numbers here (strings only in the WB Media stats API)
  console.log(
    `${row.date} advert=${row.advertId} nm=${row.nmId} ${row.placement}/${row.conversionType}: ` +
      `views=${row.views} clicks=${row.clicks} orders=${row.orders} ` +
      `spend=${row.sum} ${row.currency}` +
      (row.avgPos !== undefined ? ` avgPos=${row.avgPos}` : '')
  );
}

// Longer ranges: split into <= 31-day windows (the SDK does not validate the period).
// Consecutive calls are paced by the rate limiter (~20 s apart: 3 req/min, burst 1).
const DAY_MS = 86_400_000;
function* dateWindows(begin: string, end: string, maxDays = 31): Generator<{ beginDate: string; endDate: string }> {
  const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  let cursor = Date.parse(begin);
  const last = Date.parse(end);
  while (cursor <= last) {
    const windowEnd = Math.min(cursor + (maxDays - 1) * DAY_MS, last);
    yield { beginDate: iso(cursor), endDate: iso(windowEnd) };
    cursor = windowEnd + DAY_MS;
  }
}

for (const { beginDate, endDate } of dateWindows('2026-09-01', '2026-12-21')) {
  const { rows } = await sdk.promotion.getAdvV4Fullstats({ advertIds: [12345], beginDate, endDate });
  // process rows...
}
```

---

### Migrating from getAdvFullstats() (v3) to getAdvV4Fullstats()

::: warning Deadline: 2027-02-08
Wildberries disables `GET /adv/v3/fullstats` on **2027-02-08**. `getAdvFullstats()` is `@deprecated`: it keeps working until then and logs a once-per-process `console.warn` (suppress in tests with `resetDeprecationWarnings()`). After that date every call fails. The method is removed from the SDK in the next major release after the deadline.
:::

| getAdvFullstats() (v3) | getAdvV4Fullstats() (v4) | Notes |
|------------------------|--------------------------|-------|
| `GET /adv/v3/fullstats` | `GET /api/advert/v4/fullstats` | Same `advert-api` host |
| `ids: string` — comma-separated, up to 50 | `advertIds: number[]` — 1–50 items | Pass an array; the SDK joins it |
| `beginDate`, `endDate` | `beginDate`, `endDate` | Unchanged; max 31 days per request |
| campaign array: `advertId`, `views`, `clicks`, `ctr`, `cpc`, `sum`, `atbs`, `orders`, `cr`, `shks`, `sum_price`, `canceled` | flat `rows[]` with `advertId` + the same metrics + `nmId`, `date`, `placement`, `conversionType` | One v3 campaign maps to many v4 rows |
| `days[]` / `boosterStats[]` — nested per-day and per-item breakdowns | flat `date` and `nmId` fields on every row | Filter / group rows client-side |
| `currency?` | `currency` | Now required on every row |
| `sum_price` | `sumPrice` | camelCase |
| — | `placement`: `search` / `recommendation` | New split by placement |
| — | `conversionType`: `direct` / `multicard` / `associated` | New split by conversion type; `clicks` and `sum` are populated for `direct` only |
| — | `avgPos?` | Only for `search` + `direct` rows |

The deadline does not affect request quotas: `advertIds` and `ids` both take at most 50 campaigns and both methods allow a 31-day period, so one v3 call maps to one v4 call. The response is not a drop-in: one v3 campaign becomes many v4 rows, so aggregate them to the level you need. `clicks` and `sum` are populated on `direct` rows only:

```typescript
// Before (v3) — nested
const stats = await sdk.promotion.getAdvFullstats({
  ids: '12345,23456',
  beginDate: '2026-12-01',
  endDate: '2026-12-21',
});

// After (v4) — flat
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [12345, 23456],
  beginDate: '2026-12-01',
  endDate: '2026-12-21',
});

// Spend per campaign (direct rows carry the spend)
const spendByAdvert = new Map<number, number>();
for (const row of rows) {
  if (row.conversionType !== 'direct') continue;
  spendByAdvert.set(row.advertId, (spendByAdvert.get(row.advertId) ?? 0) + row.sum);
}
```

::: details Per-day per-campaign totals (the old `days[]` view)
```typescript
const byAdvertAndDay = new Map<string, { views: number; clicks: number; sum: number }>();
for (const row of rows) {
  if (row.conversionType !== 'direct') continue;
  const key = `${row.advertId}|${row.date}`;
  const acc = byAdvertAndDay.get(key) ?? { views: 0, clicks: 0, sum: 0 };
  acc.views += row.views;
  acc.clicks += row.clicks;
  acc.sum += row.sum;
  byAdvertAndDay.set(key, acc);
}
```
:::

#### ROAS over v4 rows: computeROAS()

`computeROAS()` accepts both shapes: the v3 `FullStatsItem` / `DaysV3Item[]` (kept until `getAdvFullstats()` is removed) and the flat v4 `V4FullStatsRow[]` returned by `getAdvV4Fullstats()`. Pass the rows of **one** campaign — the helper sums every row it is given, so filter `rows` by `advertId` (and by `nmId` for a per-item figure) first.

The flat rows are folded into one day per `date` before the rolling window is applied:

| ROAS input | v3 (`days[]`) | v4 (`rows[]`) |
|------------|---------------|---------------|
| Spend | `sum` | Σ `sum` of the `direct` rows — WB populates `sum` on `conversionType = 'direct'` only |
| Revenue | `sum_price` | Σ `sumPrice` of every row (all placements and conversion types) |
| A day | one `DaysV3Item` | all rows that share a `date` |

`excludeLastDays` / `windowDays` and `daysUsed` count the dates present in the data, not calendar days. Both shapes produce the same result for the same per-day totals.

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [12345, 23456],
  beginDate: '2026-12-01',
  endDate: '2026-12-21',
});

// ROAS of one campaign (default: exclude the freshest day, where revenue is still undercounted)
const { roas, revenue, spend } = computeROAS(rows.filter((row) => row.advertId === 12345));
```

---

### WB Media Statistics: getMedia*Stats()

Statistics for WB Media campaigns (banners, video, brand shelf and other media formats) by campaign, by group or by creative over a date range. Replaces `createAdvStat()` (`POST /adv/v1/stats`), which WB disables on **2027-02-15**.

**Endpoints:** `POST /advert/v1/media/campaigns/stats`, `POST /advert/v1/media/groups/stats`, `POST /advert/v1/media/creatives/stats`

**Query parameters** (shared by all three):

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| next | string | No | Cursor from the previous response, up to 512 characters. `''` (default) starts from the beginning. Pass it back unchanged |
| limit | number | No | Rows per response, 1–50 (default 20) |

**Request body** (required, `YYYY-MM-DD` dates, both inclusive):

| Field | Type | Required | Methods | Description |
|-------|------|----------|---------|-------------|
| dateFrom | string | **Yes** | all | Period start |
| dateTo | string | **Yes** | all | Period end |
| campaignIds | number[] | No | all | Campaign IDs, 1–100 items |
| groupIds | number[] | No | `getMediaGroupsStats()` | Group IDs, 1–100 items |
| creativeIds | number[] | No | `getMediaCreativesStats()` | Creative IDs, 1–100 items |

When paginating, send the **same body** (`dateFrom`, `dateTo`, IDs) and the same `limit` in every request of the series; only `next` changes.

**Response:** `{ data: T[]; next: string }`. `next === ''` means all rows were received.

| Field | Type | Levels | Description |
|-------|------|---------|-------------|
| data[].campaignId | number | all | Campaign ID |
| data[].groupId | number | groups, creatives | Group ID |
| data[].creativeId | number | creatives | Creative ID |
| data[].views | number | all | Impressions. Populated for `cpm` campaigns only |
| data[].clicks | number | all | Clicks |
| data[].ctr | number | all | CTR, % |
| data[].reach | number | all | Reach |
| data[].attribution | `CampaignAttribution` \| `Attribution` | all | `postClick` and `postView` metrics |
| data[].attribution.postClick / postView | `CampaignAttributionMetrics` \| `AttributionMetrics` | all | `orders`, `atbs`; campaigns also get `drr` (%) |
| data[].video | `VideoStats?` | campaigns (`video` type only), groups, creatives | `videoStarted`, `vp25`, `vp50`, `vp75`, `vp100`, `completionRate` (`vp100 / videoStarted`, `0` when there are no starts) |
| data[].sum | **string** | campaigns | Spend for the period in `currency` |
| data[].currency | string | campaigns | Seller account currency (ISO 4217), for example `RUB` |
| data[].cpc | **string** | campaigns | Cost per click |
| data[].cpm | **string?** | campaigns | Cost per 1000 impressions. `cpm` campaigns only |
| data[].paymentType | `'cpm' \| 'cpc'` | campaigns | Payment type |
| data[].campaignType | `'video' \| 'banner' \| 'context_banner' \| 'push' \| 'brand_shelf' \| 'pvz_banner' \| 'product_banner'` | campaigns | Media campaign type |
| next | string | all | Cursor of the next page. **`''` — all data received** |

**Rate Limit:** 10 requests/minute (6s interval, burst 10) for each of the three methods.

::: details Pagination — read every page
```typescript
async function getAllMediaCampaignStats(sdk: WildberriesSDK) {
  const rows = [];
  const request = { dateFrom: '2026-12-01', dateTo: '2026-12-21' };
  let next = '';
  do {
    const page = await sdk.promotion.getMediaCampaignsStats(request, { next, limit: 50 });
    rows.push(...page.data);
    next = page.next;
  } while (next !== '');
  return rows;
}
```
:::

```typescript
// By campaign
const campaigns = await sdk.promotion.getMediaCampaignsStats(
  { dateFrom: '2026-12-01', dateTo: '2026-12-21', campaignIds: [1234567] },
  { limit: 50 }
);
for (const row of campaigns.data) {
  // Money fields are strings — convert before arithmetic
  const spend = Number(row.sum);
  console.log(
    `${row.campaignId} ${row.campaignType}/${row.paymentType}: ` +
      `views=${row.views} clicks=${row.clicks} ctr=${row.ctr}% ` +
      `orders=${row.attribution.postClick.orders} drr=${row.attribution.postClick.drr}% ` +
      `spend=${spend} ${row.currency}`
  );
}

// By group and by creative — same shape, no money fields, attribution without drr
const groups = await sdk.promotion.getMediaGroupsStats(
  { dateFrom: '2026-12-01', dateTo: '2026-12-21', groupIds: [987654] },
  { limit: 50 }
);
for (const row of groups.data) {
  console.log(row.groupId, row.campaignId, row.attribution.postClick.orders);
}

const creatives = await sdk.promotion.getMediaCreativesStats(
  { dateFrom: '2026-12-01', dateTo: '2026-12-21', creativeIds: [555] },
  { limit: 50 }
);
for (const row of creatives.data) {
  console.log(row.creativeId, row.groupId, row.video?.completionRate);
}
```

---

### Migrating from createAdvStat() to getMedia*Stats()

::: warning Deprecated — WB disables `POST /adv/v1/stats` on 2027-02-15
`createAdvStat()` keeps working until the deadline and logs a once-per-process deprecation warning. Its removal is queued for the first major release after the deadline. Use [`getMedia*Stats()`](#wb-media-statistics-getmedia-stats) instead.
:::

| createAdvStat() | getMedia*Stats() | Notes |
|-----------------|------------------|-------|
| `POST /adv/v1/stats` with an **array** body | `POST /advert/v1/media/{level}/stats` with an **object** body | Choose the level: campaigns, groups or creatives |
| `[{ id, dates: [...] }]` / `[{ id, interval: { begin, end } }]` | `{ dateFrom, dateTo }` | One closed date range per call, both dates inclusive |
| one array item per campaign (up to 100 items) | `campaignIds: number[]` (1–100) | IDs move into the body |
| — | `groupIds` / `creativeIds` (1–100) | New breakdown levels: by group and by creative |
| whole result in one response | `limit` (1–50) + `next` | Loop until `next === ''`; keep the same body and `limit` |
| `Stat` / `StatDate` / `StatInterval` unions | `MediaCampaignsStatsResponse` / `MediaGroupsStatsResponse` / `MediaCreativesStatsResponse` | `{ data, next }` |
| `stats[].sum` and other money fields as numbers | `sum`, `cpc`, `cpm` as **strings** | Convert with `Number()` or a decimal library |
| `stats[].atbs`, `stats[].orders`, `stats[].clicks` flat on the stats block | `attribution.postClick` / `attribution.postView` with `orders`, `atbs` | Metrics are split by click and by view; campaigns also carry `drr` |
| — | `paymentType`, `campaignType`, `reach`, `video` | New fields |

```typescript
// Before (deprecated)
const old = await sdk.promotion.createAdvStat([{ id: 1234567, dates: ['2026-12-20', '2026-12-21'] }]);

// After
const request = { dateFrom: '2026-12-20', dateTo: '2026-12-21', campaignIds: [1234567] };
let next = '';
do {
  const page = await sdk.promotion.getMediaCampaignsStats(request, { next, limit: 50 });
  for (const row of page.data) {
    const spend = Number(row.sum);
  }
  next = page.next;
} while (next !== '');
```

---

### updateBids() - Update Bids in Kopecks (NEW)

Updates bids for product cards in campaigns with unified or manual bidding.

**Endpoint:** `PATCH /api/advert/v1/bids`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| bids | UpdateBidsCampaign[] | Yes | Array of campaigns with bid updates (max 50) |
| bids[].advert_id | number | Yes | Campaign ID |
| bids[].nm_bids | NmBid[] | Yes | Array of product bids (max 100 per campaign) |
| bids[].nm_bids[].nm_id | number | Yes | WB Article ID |
| bids[].nm_bids[].bid_kopecks | number | Yes | Bid in kopecks (100 kop = 1 RUB) |
| bids[].nm_bids[].placement | string | Yes | "search", "recommendations", or "combined" |

**Rate Limit:** 300 requests/minute (5 req/sec, 200ms interval)

```typescript
// Update bids using the new V1 API with kopecks
const result = await sdk.promotion.updateBids({
  bids: [{
    advert_id: 12345,
    nm_bids: [{
      nm_id: 98765432,
      bid_kopecks: 1500,  // 15.00 RUB
      placement: 'search'
    }, {
      nm_id: 87654321,
      bid_kopecks: 250,   // 2.50 RUB
      placement: 'recommendations'
    }]
  }]
});

console.log('Updated bids:', result.bids);
```

---

### updateCampaignProducts() - Manage Campaign Products (NEW)

Adds and removes product cards from Type 9 campaigns.

**Endpoint:** `PATCH /adv/v0/auction/nms`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| campaigns | CampaignProductsUpdate[] | Yes | Array of campaigns to update (max 20) |
| campaigns[].advert_id | number | Yes | Campaign ID |
| campaigns[].add_nms | number[] | No | Product IDs to add (max 50) |
| campaigns[].delete_nms | number[] | No | Product IDs to remove |

**Rate Limit:** 60 requests/minute (1 req/sec)

```typescript
// Add and remove products from a Type 9 campaign
const result = await sdk.promotion.updateCampaignProducts({
  campaigns: [{
    advert_id: 12345,
    add_nms: [111222333, 444555666],    // Products to add
    delete_nms: [777888999]              // Products to remove
  }]
});

console.log('Added:', result.nms[0].nms.added);
console.log('Deleted:', result.nms[0].nms.deleted);
```

---

### getMinusPhrases() - Get Minus Phrases (NEW)

Returns the list of minus phrases for campaigns by campaign ID and WB article.

**Endpoint:** `POST /adv/v0/normquery/get-minus`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| items | GetMinusPhrasesRequestItem[] | Yes | Array of campaign/product pairs (max 100) |
| items[].advert_id | number | Yes | Campaign ID |
| items[].nm_id | number | Yes | WB Article ID (use 0 for Type 8 campaign-wide) |

**Rate Limit:** 300 requests/minute (5 req/sec, 200ms interval)

```typescript
// Get current minus phrases for a campaign
const result = await sdk.promotion.getMinusPhrases({
  items: [{ advert_id: 123456, nm_id: 789012 }]
});

for (const item of result.items) {
  console.log(`Campaign ${item.advert_id}, Product ${item.nm_id}:`);
  console.log('  Minus phrases:', item.norm_queries || []);
}
```

---

### setMinusPhrases() - Set Minus Phrases (NEW)

Sets minus phrases for campaigns with manual bidding and CPM payment type.

**Endpoint:** `POST /adv/v0/normquery/set-minus`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| advert_id | number | Yes | Campaign ID |
| nm_id | number | Yes | WB Article ID (use 0 for Type 8 campaign-wide) |
| norm_queries | string[] | Yes | Minus phrases (max 1000). **Empty array DELETES ALL!** |

**Rate Limit:** 300 requests/minute (5 req/sec, 200ms interval)

::: danger Empty Array Warning
Sending an **empty `norm_queries` array will DELETE ALL minus phrases** from the campaign! This is by design in the Wildberries API.
:::

```typescript
// Set new minus phrases (replaces existing)
await sdk.promotion.setMinusPhrases({
  advert_id: 123456,
  nm_id: 789012,
  norm_queries: ['unwanted phrase 1', 'competitor brand', 'irrelevant term']
});

// WARNING: This DELETES ALL minus phrases!
await sdk.promotion.setMinusPhrases({
  advert_id: 123456,
  nm_id: 789012,
  norm_queries: []  // Danger: removes everything!
});
```

---

### getSearchClusterStats() - Search Cluster Statistics (NEW)

Returns statistics for search clusters over a date range. Supports both **CPM** and **CPC** campaigns.

**Endpoint:** `POST /adv/v0/normquery/stats`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| from | string | Yes | Start date (YYYY-MM-DD) |
| to | string | Yes | End date (YYYY-MM-DD) |
| items | GetSearchClusterStatsRequestItem[] | Yes | Campaign/product pairs (max 100) |
| items[].advert_id | number | Yes | Campaign ID |
| items[].nm_id | number | Yes | WB Article ID (use 0 for Type 8 aggregate) |

**Response fields per cluster (`V0GetNormQueryStatsItemStat`):**

| Field | Type | CPM | CPC | Description |
|-------|------|-----|-----|-------------|
| `norm_query` | string | Yes | Yes | Search cluster text |
| `views` | number | Yes | **absent** | Number of impressions |
| `clicks` | number | Yes | Yes | Number of clicks |
| `atbs` | number | Yes | Yes | Add-to-basket count |
| `orders` | number | Yes | Yes | Order count |
| `ctr` | number | Yes | **absent** | Click-through rate, % |
| `cpc` | number | Yes | Yes | Cost per click, RUB |
| `cpm` | number | Yes | **absent** | Cost per 1000 impressions, RUB |
| `avg_pos` | number | Yes | Yes | Average search position |

**Rate Limit:** 10 requests/minute (6 second interval)

```typescript
// Get search cluster statistics for CPM campaigns
const stats = await sdk.promotion.getSearchClusterStats({
  from: '2026-02-01',
  to: '2026-02-09',
  items: [{ advert_id: 123456, nm_id: 789012 }]
});

for (const item of stats.stats) {
  console.log(`Campaign ${item.advert_id}, Product ${item.nm_id}:`);
  for (const cluster of item.stats) {
    console.log(`  Cluster: "${cluster.norm_query}"`);
    console.log(`    Clicks: ${cluster.clicks}, CPC: ${cluster.cpc} RUB`);
    // For CPM campaigns only:
    if (cluster.views !== undefined) {
      console.log(`    Views: ${cluster.views}, CTR: ${cluster.ctr}%, CPM: ${cluster.cpm} RUB`);
    }
    console.log(`    Orders: ${cluster.orders}, Sum: ${cluster.sum} kop`);
  }
}
```

---

### Search Cluster Targeting (Legacy Naming)

```typescript
// Get statistics for search clusters (legacy method name)
const stats = await sdk.promotion.getNormqueryStats({
  from: '2025-01-01',
  to: '2025-01-07',
  items: [{ advert_id: 12345, nm_id: 98765432 }]
});

for (const stat of stats.stats) {
  console.log(`Cluster: ${stat.norm_query}`);
  console.log(`Clicks: ${stat.clicks}, CPC: ${stat.cpc}`);
  // views/ctr/cpm only present for CPM campaigns
}

// Set custom bids for high-performing clusters
await sdk.promotion.setNormqueryBids({
  bids: [
    {
      advert_id: 12345,
      nm_id: 98765432,
      norm_query: 'high performing phrase',
      bid: 1500  // in kopecks
    }
  ]
});

// Add minus-phrases to exclude unwanted traffic (legacy method name)
await sdk.promotion.setNormqueryMinus({
  advert_id: 12345,
  nm_id: 98765432,
  norm_queries: ['irrelevant phrase 1', 'irrelevant phrase 2']
});
```

### Campaign Management with V3 / V2 API

```typescript
// Get campaigns using V3 API (recommended; V2 is deprecated — WB disables it 2027-01-10)
const page = await sdk.promotion.getAdvertsV3({
  statuses: '9,11',  // active and paused
  paymentType: 'cpm'
});

// Deprecated — only until 2027-01-10:
// const campaigns = await sdk.promotion.getAdvertsV2({ ids: '12345,23456', statuses: '9,11', payment_type: 'cpm' });

// Get minimum bids in kopecks
const minBids = await sdk.promotion.getBidsMinV2({
  advert_id: 12345,
  nm_ids: [98765432, 87654321],
  payment_type: 'cpm',
  placement_types: ['combined', 'search', 'recommendation']
});

// Update bids in kopecks
await sdk.promotion.updateBids({
  bids: [{
    advert_id: 12345,
    nm_bids: [{
      nm_id: 98765432,
      bid_kopecks: 250,
      placement: 'recommendations'
    }]
  }]
});
```

### Budget Management

```typescript
// Check account balance
const balance = await sdk.promotion.getAdvBalance();
console.log(`Account: ${balance.balance} RUB`);
console.log(`Net balance: ${balance.net} RUB`);
console.log(`Bonus: ${balance.bonus} RUB`);

// Check campaign budgets (V2 — up to 50 campaigns in one request)
const budgets = await sdk.promotion.postV2Budget({ advertIds: [12345, 67890] });
for (const advert of budgets.adverts) {
  if (advert) console.log(`Campaign ${advert.advertId}: ${advert.total} ${advert.currency}`);
}

// Deposit to campaign budget
await sdk.promotion.createBudgetDeposit(
  { sum: 5000, type: 1 },
  { id: 12345 }
);
```

### CPC Campaign Daily Limits

```typescript
// Read current daily limit settings (amounts in MINOR currency units, e.g. kopecks)
const limits = await sdk.promotion.getV0DailyLimits([12345, 67890]);
for (const advert of limits.adverts) {
  console.log(`Campaign ${advert.advertId}: limit ${advert.dailyLimit}, spent today ${advert.spentToday} ${advert.currency}`);
  if (!advert.valid) {
    console.warn(`  Limit below recommended minimum: ${advert.requiredLimit}`);
  }
}

// Minimum allowed daily limit comes from getV1Config()
const config = await sdk.promotion.getV1Config();
console.log(`minDailyLimit: ${config.minDailyLimit}, minTopUp: ${config.minTopUp}`);

// WRITE method — changes real campaign limits, use with care
const result = await sdk.promotion.putV0DailyLimits({
  advertIds: [12345, 67890],
  enabled: true,
  dailyLimit: 100000,
  carryOverEnabled: true
});
for (const advert of result.adverts) {
  if (advert.belowMinLimit) {
    console.warn(`Campaign ${advert.advertId} limit below minimum: ${advert.requiredLimit}`);
  }
}
```

### CPC Campaign Autobidder

```typescript
// Read current autobidder settings (maxBid in MINOR currency units, e.g. kopecks).
// advertIds is ONE comma-separated string, max 100 IDs.
const { settings } = await sdk.promotion.getAutobidSettings('123456789,9876543231');
for (const setting of settings) {
  console.log(
    `${setting.advertId}/${setting.nmId}: enabled=${setting.enabled}, ` +
      `maxBid=${setting.maxBid} ${setting.currency}, range=${JSON.stringify(setting.positionRange)}`
  );
}

// Bidding WRITE — the autobidder moves real money. Validate before sending:
const config = await sdk.promotion.getV1Config(); // cpcStep, cpcMaxBid?
const maxBid = 350; // must be a multiple of config.cpcStep and <= config.cpcMaxBid
await sdk.promotion.manageAutobidder({
  advertId: 123456789, // campaign in status 4, 9 or 11
  settings: [
    { nmId: 9876543231, enabled: true, positionRange: { from: 3, to: 10 }, maxBid },
    { nmId: 5555555, enabled: false } // keeps current settings for a later restart
  ]
});

// GET /api/advert/v1/config also carries the optional bid ceilings (minor units)
if (config.cpcMaxBid !== undefined) {
  console.log(`Max CPC bid: ${config.cpcMaxBid}, max CPM bid: ${config.cpmMaxBid}`);
}
```

### Search Positions: getV0Positions()

Positions of the items in search results for a period: the median position **with boost** (`posMedian`) and **without boost** (`posNoboostMedian`), plus how the impressions are distributed over fixed position ranges. Endpoint: `GET /api/advert/v0/positions` (`advert-api` host). One row per campaign × item × date.

**Query parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| advertIds | number[] | yes | Campaign IDs, max 50 items. Serialized comma-separated (`advertIds=1,2,3`) |
| nmIds | number[] | no | Item IDs filter. Serialized comma-separated (`nmIds=1,2,3`); omitted from the query when not passed |
| beginDate | string | yes | Period start, `YYYY-MM-DD` |
| endDate | string | yes | Period end, `YYYY-MM-DD` |

**Response:** `V0PositionsResponse { rows: V0PositionsRow[] }`

| Field | Type | Description |
|-------|------|-------------|
| rows[].advertId | number | Campaign ID |
| rows[].nmId | number | Item ID |
| rows[].date | string | Date, `YYYY-MM-DD` |
| rows[].posMedian | number | Median position **with** boost |
| rows[].posNoboostMedian | number | Median position **without** boost |
| rows[].posMedianDiff | number | `posNoboostMedian - posMedian` — how much lower the item sits without the boost |
| rows[].ranges | V0PositionsRange[] | Distribution over the fixed position ranges |
| rows[].ranges[].range | `'1-2'` \| `'3-10'` \| `'11-34'` \| `'35-50'` \| `'51-100'` \| `'101-300'` \| `'301+'` | Position range |
| rows[].ranges[].clicks | number | Clicks in the range |
| rows[].ranges[].clicksShare | number | Share of range clicks of all listing clicks for the day, % |
| rows[].ranges[].ctr | number | Click-through rate — the ratio of clicks to displays, % |
| rows[].ranges[].views | number? | Number of views in the range **with boost**. **CPM campaigns only** |
| rows[].ranges[].viewsShare | number? | Share of range views of all listing views for the day, %. **CPM campaigns only** |
| rows[].ranges[].viewsNoBoost | number? | Number of views in the range **without boost**. **CPM campaigns only** |

**Tokens:** Personal / Service only. A Base token (with or without secret) gets `403` as an `AuthenticationError`.

**Errors:** `400` returns a `StandardizedBatchError` body (`title`, `detail`, `request_id`, `origin`, `status`) surfaced as `ValidationError`; `401` / `403` as `AuthenticationError`; `429` as `RateLimitError`.

**Rate Limit:** 10 requests/minute (6s interval, burst 1) per seller account.

```typescript
const { rows } = await sdk.promotion.getV0Positions({
  advertIds: [1234567], // max 50 IDs
  beginDate: '2026-12-01',
  endDate: '2026-12-07',
});

for (const row of rows) {
  console.log(
    `${row.date} advert=${row.advertId} nm=${row.nmId}: ` +
      `median with boost=${row.posMedian}, without boost=${row.posNoboostMedian} (+${row.posMedianDiff})`
  );
  for (const range of row.ranges) {
    // views / viewsShare / viewsNoBoost are present for CPM campaigns only
    const views = range.views !== undefined ? ` views=${range.views}` : '';
    console.log(`  positions ${range.range}: clicks=${range.clicks} ctr=${range.ctr}%${views}`);
  }
}

// Optional item filter — up to 50 campaigns per call; consecutive calls are paced 6 s apart
const byItem = await sdk.promotion.getV0Positions({
  advertIds: [1234567, 2345678],
  nmIds: [9876543231],
  beginDate: '2026-12-01',
  endDate: '2026-12-07',
});
```

### Calendar Promotions

```typescript
// Get upcoming promotions
const promos = await sdk.promotion.getCalendarPromotions({
  startDateTime: '2025-01-01T00:00:00Z',
  endDateTime: '2025-03-31T23:59:59Z',
  allPromo: true,
  limit: 100
});

// getPromotionsDetails accepts arrays in 7.1.0.
// In 7.0.0, promotionIDs is string-only. Pass { promotionIDs: '12345' }.
const details = await sdk.promotion.getPromotionsDetails({
  promotionIDs: [12345, 23456]
});

// Get eligible products for a promotion
const products = await sdk.promotion.getPromotionsNomenclatures({
  promotionID: 12345,
  inAction: false,
  limit: 100
});

// Add products to the promotion (request body: 7.1.0)
const upload = await sdk.promotion.uploadPromotionProducts({
  data: {
    promotionID: 12345,
    uploadNow: true,                               // true = set the discount now, false = at promotion start
    nomenclatures: [75632091, 31322455, 642080796] // WB article numbers, 1–1000 unique values
  }
});

// Check the upload status with the Prices and Discounts methods
const uploadID = upload.data?.uploadID;
if (uploadID !== undefined) {
  const status = await sdk.products.getHistoryTasks({ uploadID });
  console.log(upload.data?.alreadyExists, status.data?.status);
}
```

::: warning createPromotionsUpload(data) — changes prices
In 8.x, `createPromotionsUpload(data)` requires the request body. `uploadPromotionProducts(data)` (added in 7.1.0) takes the same body and returns the same response. In 7.x, the deprecated `createPromotionsUpload(): Promise<unknown>` kept the 7.0.0 zero-argument signature and sent an empty POST, which adds no products.

Both methods share the calendar quota. By default, the SDK does not retry a dispatched write after a 5xx response or network failure. Set `retryConfig.retryWrites` to `true` only if repeating the write is safe. HTTP 429 remains retryable regardless of this setting.

The call applies the promotion discount to real products and is not applicable to auto-promotions (`type: 'auto'`). `uploadNow` is optional in the WB schema and its default is not documented — pass it explicitly. The SDK throws `TypeError` if the body or its `data` field is missing. WB checks the field values and can return 400/422. Upload status: `sdk.products.getHistoryTasks({ uploadID })` (processed upload) or `sdk.products.getBufferTasks({ uploadID })` (upload still in processing — discounts that apply only when the promotion starts).
:::

### Campaign Creation & Lifecycle

```typescript
// Get campaign counts grouped by type and status
const counts = await sdk.promotion.getCampaignCount();
console.log(`Total campaigns: ${counts.all}`);
if (counts.adverts) {
  for (const group of counts.adverts) {
    console.log(`Type ${group.type}: ${group.count} campaigns`);
  }
}

// Get available product subjects for campaigns
const subjects = await sdk.promotion.getSupplierSubjects();
if (subjects) {
  for (const subject of subjects) {
    console.log(`${subject.id}: ${subject.name} (${subject.count} products)`);
  }
}

// Get product cards for specific subjects
const products = await sdk.promotion.getSupplierNms([123, 456]);
for (const product of products) {
  console.log(`NM: ${product.nm}, Name: ${product.name}`);
}

// Create a new CPM campaign
const campaignId = await sdk.promotion.createCampaign({
  name: 'Summer Sale Campaign',
  nms: [12345678, 87654321],
  bid_type: 'manual',
  payment_type: 'cpm',
  placement_types: ['search', 'recommendations']
});
console.log(`Created campaign: ${campaignId}`);

// Control campaign state
await sdk.promotion.startCampaign(campaignId);   // Start/resume
await sdk.promotion.pauseCampaign(campaignId);   // Pause
```

---

## Related Resources

### Guides

- [Promotion Getting Started](/guides/promotion-getting-started) - Quick start guide for the Promotion module
- [Promotion Module Guide](/guides/promotion-advertising) - Comprehensive advertising guide
- [Advertising Campaigns](/guides/advertising-campaigns) - Campaign creation and management
- [Advertising Statistics Guide](/guides/advertising-statistics-guide) - Statistics and analytics for advertising
- [Advertising Best Practices](/guides/best-practices-advertising) - Optimization and best practices
- [Migration Guide: v2.4 Promotion Deprecation](/guides/migration-v2.4-promotion-deprecation) - Migrating from deprecated endpoints

### API Reference

- [PromotionModule Class](/api/classes/PromotionModule) - TypeDoc generated reference
- [Wildberries Advertising API](https://dev.wildberries.ru/openapi/work-with-advertising-campaigns) - Official API documentation

### Related Modules

- [Analytics Module](/modules/analytics) - Sales analytics and statistics
- [Finances Module](/modules/finances) - Budget and payment tracking

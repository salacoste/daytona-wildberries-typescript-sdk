# Wildberries TypeScript SDK — Project Status Summary

**As of:** 2026-12-28
**SDK Version:** 8.3.0
**Status:** 🟢 Production Ready
**Source of truth:** `package.json`, `src/index.ts`, `CHANGELOG.md`, `backlog/tasks/`

---

## Executive Summary

The Wildberries TypeScript SDK is a mature, production-ready library providing
type-safe access to the Wildberries marketplace API. It is shipped as the npm
package **`daytona-wildberries-typescript-sdk`** (dual ESM/CJS, Node ≥ 20).

| Metric | Value |
|--------|-------|
| **Current release** | 8.3.0 (2026-12-28) |
| **Public modules** | 14 (`sdk.*` properties) |
| **Public module methods** | 318 |
| **Test suite** | 4,351 tests across 133 test files (default Vitest config) |
| **Work tracking** | Backlog.md (`backlog/tasks/`) |
| **OpenAPI source specs** | 14 files in `wildberries_api_doc/` (read-only) |
| **Build** | Vite (dual ESM/CJS) + `vite-plugin-dts` |
| **Docs site** | VitePress + TypeDoc, bilingual EN/RU (GitHub Pages) |

> Numbers above are verifiable from the files listed under "Source of truth."
> Legacy "quality score", "endpoints covered", and "bundle size" metrics that
> appeared in earlier versions of this document were not reproducible from CI
> output and have been removed rather than restated.

---

## How Work Is Tracked (read this first)

Current and future work is tracked in **Backlog.md** under `backlog/tasks/`.
New work, including follow-ups for dated Wildberries endpoint removals, is
added as new Backlog.md tasks.

The older **Epic 1–13 / Story** tracker that lives in `docs/stories/` and
`docs/epics/` is **historical**. It documents how the SDK was originally built
(Infrastructure, Products & Orders, Extended Modules, Promotion Testing, DBS
Module, Analytics v3 migration, etc.) and is preserved for reference, but it is
**superseded by Backlog.md** as the active source of truth. Do not infer
current status from epic percentages — they reflect a past planning cycle, not
present reality.

### Historical tracker links

If a link in **Related Documents** or **Related Documentation** fails, use
these destinations. The two Epic 10 references point to resources
outside the published docs site.

- **Epic 10, OpenAPI specifications** (`../wildberries_api_doc/README.md`).
  The specification directory has no README. Browse the [OpenAPI YAML files](https://github.com/salacoste/daytona-wildberries-typescript-sdk/tree/main/wildberries_api_doc)
  at the repository root.
- **Epic 10, SDK architecture** (`../docs/architecture.md`).
  The archived link repeats `docs/`. The [architecture document](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/main/docs/architecture.md)
  describes SDK 4.1.0.
- **Story 8.2, delivery method** (`/api/interfaces/DetailReportItem`).
  SDK 4.0.0 removed `DetailReportItem`. See the [v5 to v1 migration guide](./guides/migration-finance-reports-v5-to-v1.md)
  and use [SalesReportDetailedItem.deliveryMethod](./api/-internal-/interfaces/SalesReportDetailedItem.md#deliverymethod)
  for the old `delivery_method` field.
- **Story 8.3, campaign statistics** (`/docs/guides/campaign-statistics.md`).
  The [advertising statistics guide](./guides/advertising-statistics-guide.md)
  covers `getAdvV4Fullstats()` (since 7.1.0). SDK 9.0.0 removed the v3
  `getAdvFullstats()` it replaces.

The offline check counts each distinct URL once per source file. Of 77
historical references, **35 have missing targets**. The four above are
navigation links. The other **31** are examples in the templates below.

| Source     | Missing | Example context                                                             |
| ---------- | ------: | --------------------------------------------------------------------------- |
| Epic 6 PRD |       1 | Markdown syntax placeholder `./file.md`                                     |
| Story 2.9  |       7 | Examples and project README templates                                       |
| Story 2.10 |      16 | Product guide and README templates for modules, examples and reference docs |
| Story 4.7  |       7 | README template for examples, API docs and contributing                     |

---

## Module Implementation Status

All 14 public SDK modules are implemented and exposed on the `WildberriesSDK`
class (verified in `src/index.ts`). Public-method counts are the public
methods of each module class as seen by the TypeScript checker on
`WildberriesSDK` (the same surface `npm run validate:doc-calls` uses).

| # | `sdk.*` property | Module class | Domain | Methods |
|---|------------------|--------------|--------|---------|
| 1 | `sdk.general` | GeneralModule | common-api | 11 |
| 2 | `sdk.products` | ProductsModule | content-api | 55 |
| 3 | `sdk.ordersFBS` | OrdersFbsModule | marketplace-api | 45 |
| 4 | `sdk.ordersFBW` | OrdersFbwModule | supplies-api / marketplace-api | 21 |
| 5 | `sdk.ordersDBS` | OrdersDbsModule | marketplace-api | 23 |
| 6 | `sdk.finances` | FinancesModule | finance-api / statistics-api | 11 |
| 7 | `sdk.analytics` | AnalyticsModule | seller-analytics-api | 20 |
| 8 | `sdk.communications` | CommunicationsModule | common-api | 25 |
| 9 | `sdk.reports` | ReportsModule | statistics-api | 23 |
| 10 | `sdk.promotion` | PromotionModule | advert-api / advert-media-api | 53 |
| 11 | `sdk.tariffs` | TariffsModule | — | 5 |
| 12 | `sdk.inStorePickup` | InStorePickupModule | click & collect | 19 |
| 13 | `sdk.userManagement` | UserManagementModule | common-api | 4 |
| 14 | `sdk.returns` | ReturnsModule | aggregator (since v3.10.0) | 3 |

**Total: 318 public methods across the 14 modules.**

**Supplemental (not a public `sdk.*` property):** `src/modules/1_0_0/` exposes a
handful of legacy methods (`getContentTags`, `getAdvAdvert`, `createAdvFullstat`,
`getCalendarPromotions`) used internally/by examples. SDK 9.0.0 removed its
`getAdvFullstats`.

**Domain base URLs in use:** common-api, content-api, marketplace-api,
finance-api, statistics-api, seller-analytics-api, advert-api.

---

## Core Infrastructure

- **BaseClient** (`src/client/base-client.ts`) — axios-based; injects the
  `Authorization` header, configurable timeout, typed error transformation
  (including RFC 7807 `problem+json`, `BidOutOfRange`, 406
  `WarehouseStocksUpdateBlock`), and PII-sanitized debug logging. All modules
  receive it via dependency injection.
- **RateLimiter** (`src/client/rate-limiter.ts`) — per-endpoint token-bucket;
  limits are extracted from Swagger descriptions; reduced limits are applied
  automatically for `basic`/`test` tokens.
- **RetryHandler** (`src/client/retry-handler.ts`) — exponential backoff;
  retries network errors, 5xx, and 429; does **not** retry 401/403/422.

See `.omc/artifacts/doc-ground-truth.md` for the full surface (config shape,
rate-limit structure, exported error classes, and utility helpers).

---

## Version Trajectory (from CHANGELOG.md)

The CHANGELOG is the authoritative history; this is a short summary.

- **v4.0.0 (2026-07-11)** — **BREAKING major.** Removed all WB-dead/sunset
  deprecated surface (7 promotion methods, 12 in-store-pickup shims, the v5
  finance report, orders-dbs meta, etc.). Each removed symbol is a compile
  error pointing at its replacement; see `docs/guides/migration-v4.md`.
- **v4.0.1 (2026-07-12)** — `sdk.version` is now derived from `package.json`
  (previously reported a stale `3.15.0`).
- **v4.1.0 (2026-07-20)** — Added `analytics.getItemRatingV2()`; deprecated
  `analytics.getItemRating()` (v1) and `reports.getBannedProductsShadowed()`
  ahead of the WB 2026-07-30 deadline.
- **v4.2.0–v4.8.0 (2026-08-09 – 2026-10-28)** — supply helpers and WB API syncs
  for September–October 2026 (order feed, final prices, CPC daily limits, FBW supply discrepancies,
  shipping methods, seller-portal notifications and more); see
  `docs/guides/wb-api-changes-2026-09.md` and `wb-api-changes-2026-10.md`.
- **v5.0.0 (2026-10-29)** — **BREAKING.** Removed
  `reports.getAnalyticsGoodsReturn()` (WB disabled it on 2026-10-26); use
  `getAnalyticsV1GoodsReturn()`.
- **v6.0.0 (2026-12-01)** — **BREAKING runtime changes.** Dispatched writes are
  single-attempt after 5xx/network failures unless `retryConfig.retryWrites`
  is set; `parseMoneyAmount()` returns `NaN` for malformed strings; unsafe
  int64 values arrive as decimal strings; `NetworkError.cause` is a plain
  `Error`; `baseUrls` is honored; promotion void mutations can throw
  `PromotionMutationError`; browsers use the `fetch` transport.
- **v7.0.0 (2026-12-21)** — **BREAKING removals.** `promotion.getAdvBudget()`
  (use `postV2Budget()`) and `ordersFBS.getShippingPoints()` (use
  `getSupplyShippingPoints()`). Per-request `retryWrites`, `X-Ratelimit-Retry`
  support, and a lower `getCardsList()` limit (80 req/min).
- **v7.1.0 (2026-12-25)** — WB December 2026 endpoints: `getAdvertsV3()`,
  `getAdvV4Fullstats()`, WB Media statistics, the CPC autobidder,
  `getV0Positions()`, `uploadPromotionProducts()`, DBW `confirmBulk()` /
  `cancelBulk()`, `getSuppliesWaybillStatus()`, `getMediaUploadStatus()` and
  DBS `getMarkingDetails()`. Deprecated `getAdvertsV2()` (WB disables it on
  2027-01-10), `getAdvFullstats()` (2027-02-08) and `createAdvStat()`
  (2027-02-15); 9.0.0 removes them. Adds named wire types for the next-major migration
  (`docs/guides/sdk-type-migration-next-major.md`).
- **v8.0.0 (2026-12-25)** — **BREAKING type changes.** Methods declare the
  response shapes WB returns (promotion `*WireResponse` types, DBS
  `DBSBulkMetaWireResponse`, Pickup `PickupMetaDetailsResponse`, grouped
  sales-funnel history as `{ data }`); `createPromotionsUpload(data)` requires a
  body; `reports.getAnalyticsRegionSale()` is removed.
- **v8.1.0 (2026-12-25)** — typed `TableSearchTextItem` rows; DBW
  `deleteMetaBulk()` body fix (`{ key, ordersIds }`); WB-published DBW limits
  with the any-4XX penalty; `DBWBulkMetaWireResponse`.
- **v8.1.1 (2026-12-26)** — once-per-process warnings on the WB-disabled
  `reports.getBannedProductsShadowed()` and `analytics.getItemRating()` (v1).
- **v8.1.2 (2026-12-26)** — root exports of the `getAdvV4Fullstats()` types;
  DBW JSDoc limits; guide code examples compile.
- **v8.2.0 (2026-12-28)** — finance tax agent VAT fields (`agencyVatSum`,
  `agencyVatAmount`), `agencyVat` deprecated (WB stops it 2027-02-02); Basic-token
  24-hour finance quotas; `SellerInfoResponse.country` docs and the multi-country
  seller cabinets guide.
- **v8.3.0 (2026-12-28)** — `sumAgencyVat()` helper (agency VAT total with
  "not applicable" vs "zero withheld"); WB doc deep links moved to the current
  x-tagKey anchors, `npm run validate:wb-anchors`.

Earlier 3.x minors added DBS support, the returns aggregator, normquery/v1-stats
endpoints, batch click-collect migration, conformance audit fixes, supply
planning utilities (`calculateSupplyCost`, `compareTariffs`), and the Analytics
v3 sales-funnel migration.

---

## Test Suite

- **Runner:** Vitest 4 + `@vitest/coverage-v8`; MSW 2 for integration (jsdom).
- **Default config:** 4,351 tests across 133 test files (2026-12-28 run).
- **TDD specs:** run separately via `npm run test:tdd` (36 files, excluded
  from the default config).
- **Coverage thresholds:** ≥ 90% core infrastructure (`src/client/`),
  ≥ 80% modules.

Run them with:

```bash
npm test                 # default suite
npm run test:tdd         # TDD specs
npm run test:integration # integration suite
npm run test:coverage    # with coverage
```

---

## Build & Tooling

- **Build system:** Vite (dual ESM/CJS) with `vite-plugin-dts`.
- **Subpath exports** (`package.json`): `.` plus `./finances`, `./analytics`,
  `./communications`, `./reports` (so module types import without clashing with
  global `Error`/`Date`). Modules without a subpath have no public type path.
- **Type checking / linting:** `npm run type-check`, `npm run lint`.
- **Docs:** TypeDoc API reference + VitePress site
  (`npm run docs:api`, `npm run docs:build`, `npm run docs:dev`).

> Earlier versions of this document quoted specific build-time and bundle-size
> figures (e.g. "871ms", "567KB gzipped"). Those were point-in-time
> measurements, not continuously verified, and have been removed. Run
> `npm run build` for current numbers.

---

## Next Steps & Priorities

The SDK is production-ready and the backlog board is cleared. Ongoing and
optional work:

1. **Wildberries deprecation tracking.** WB continually deprecates and removes
   endpoints (the v4.0.0, v5.0.0 and v7.0.0 removals and the 7.1.0
   deprecations are direct results).
   Ongoing work is reactive: validate WB change notices against the SDK and
   ship migrations ahead of WB deadlines.
2. **Documentation maintenance.** Keep the VitePress site, module pages, and
   examples in sync with the code. All 14 modules have a `docs/modules/` page.
3. **Optional Web API / JWT module (experimental).** A `docs/epics/` proposal
   exists for integrating undocumented Web APIs that authenticate with JWT
   instead of an API key. This would ship as an `@experimental` module with no
   backward-compatibility guarantee and is **not started**; it is a candidate
   for future work, not a committed next release.

> Note: v1.0 is not "the next release" — the SDK is already at v8.3.0. Earlier
> "approved for v1.0 release" wording reflected a past milestone and is no
> longer accurate.

---

## Conclusion

The Wildberries TypeScript SDK is a stable, production-ready v8.0.0 library:

- 14 public modules with 318 public methods covering the Wildberries marketplace API surface.
- 4,351 tests across 133 files in the default suite, plus a separate TDD suite.
- Work tracked as Backlog.md tasks.
- Dual ESM/CJS build, TypeScript strict mode, VitePress + TypeDoc docs
  (bilingual EN/RU).

Active work is maintenance and WB-deprecation response, tracked as new
Backlog.md tasks.

---

**Last updated:** 2026-12-25
**Verify any fact against:** `package.json`, `src/index.ts`, `CHANGELOG.md`,
`backlog/tasks/`.

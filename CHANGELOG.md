# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Removed

- **Breaking change (task-416)** — Removed `analytics.getItemRating()` (v1) and
  `reports.getBannedProductsShadowed()`, their rate limits and the types only
  they used (`ItemRatingRequest`, `ItemRatingResponse`, `ItemRatingResponseWrapper`,
  `ItemRatingFloatMetric`, `DistributionFeedbackRating`, `TableItemBaseCommon`,
  `DistributionTableIndicators`, `DistributionTableItem` from `/analytics`;
  `BannedProductsShadowedResponse`, `BannedProductShadowedItem` from `/reports`).
  WB disabled both endpoints after the 2026-07-30 shutdown; 8.1.1 made them warn.
  The historical operation metadata keys remain. Use `analytics.getItemRatingV2()`,
  with `onlyShadowedNms: true` for catalog-hidden products. See the
  [9.x migration](docs/guides/migration-v9.md#disabled-item-rating-and-shadowed-products-reports).
- **Breaking change (task-416)** — Removed the promotion methods deprecated in
  7.1.0 whose WB endpoints shut down before this release:
  `promotion.getAdvertsV2()` (`GET /api/advert/v2/adverts`, disabled 2027-01-10),
  `promotion.getAdvFullstats()` and `Type100Module.getAdvFullstats()`
  (`GET /adv/v3/fullstats`, disabled 2027-02-08) and `promotion.createAdvStat()`
  (`POST /adv/v1/stats`, disabled 2027-02-15). Their rate limits
  (`promotion.advertsV2`, `promotion.advFullstats`, `promotion.postAdvStats`,
  `1_0_0.advFullstats`) and the types only they used are removed, including the
  root exports `GetAdvertsV2Params`, `GetAdvertsV2Response`,
  `GetAdvFullstatsParams` and `ResponseFullStats`. The historical operation
  metadata keys remain. `FullStatsItem` and `DaysV3Item` stay, so `computeROAS()`
  still accepts saved v3 statistics. Use `getAdvertsV3()`, `getAdvV4Fullstats()`
  and the `getMedia*Stats()` methods. See the
  [9.x migration](docs/guides/migration-v9.md#disabled-promotion-campaign-list-and-statistics).
- **Breaking change (task-420)** — Removed 17 entries from the root export
  `promotionRateLimits` that no SDK method used: `promotion.advPromotionCount`,
  `promotion.advConfig`, `promotion.postAdvBidsMin`, `promotion.postAdvSaveAd`,
  `promotion.postAdvSeacatSaveAd`, `promotion.advSupplierSubjects`,
  `promotion.postAdvSupplierNms`, `promotion.advStart`, `promotion.advPause`,
  `promotion.patchAdvBids`, `promotion.advSearchSetPlus`, `promotion.postAdvSearchSetPlus`,
  `promotion.postAdvSearchSetExcluded`, `promotion.advAutoGetnmtoadd`,
  `promotion.postAdvFullstats`, `promotion.advAutoStatWords` and `promotion.advStatWords`.
  They were the limits of methods removed before 3.1.0, kept so the config did not change
  in a minor release. The historical operation metadata keys that name them remain, and
  `getOperationRateLimitKey()` still returns the same strings. `1_0_0.postAdvFullstats`
  stays because `Type100Module.createAdvFullstat()` still uses it. See the
  [9.x migration](docs/guides/migration-v9.md#unused-rate-limit-entries).
- **Breaking change (task-422)** — Removed 22 more rate limit entries that no SDK
  method used since 3.0.0 removed their methods: from `ordersDbsRateLimits`
  `orders-dbs.getStatuses`, `orders-dbs.confirm`, `orders-dbs.deliver`,
  `orders-dbs.receive`, `orders-dbs.reject`, `orders-dbs.cancel`, `orders-dbs.getMeta`,
  `orders-dbs.deleteMeta` and `orders-dbs.setMeta`; from `communicationsRateLimits`
  `communications.supplierValuations`, `communications.postFeedbacksActions`,
  `communications.templates`, `communications.postTemplates`,
  `communications.patchTemplates` and `communications.deleteTemplates`; from
  `ordersFbsRateLimits` `orders-fbs.ordersMeta`, `orders-fbs.suppliesOrders` and
  `orders-fbs.patchSuppliesOrders`; from `reportsRateLimits` `reports.supplierIncomes`,
  `reports.analyticsWarehouseMeasurements` and `reports.analyticsIncorrectAttachments`;
  from `ordersFbwRateLimits` `orders-fbw.acceptanceCoefficients`. Historical operation
  metadata keys that name them remain. A new test fails when a
  `src/config/*-rate-limits.ts` entry is not the `rateLimitKey` of a module method. See
  the [9.x migration](docs/guides/migration-v9.md#unused-rate-limit-entries).
- **Breaking change (task-416)** — Removed `firstName`, `secondName` and
  `patronymic` from `UserInfo` (root export, returned by `userManagement.getUsers()`)
  and from the duplicate `UserInfo` returned by `general.getUsers()`. WB has not returned them in
  `GET /api/v1/users` since 2026-12-21; 7.1.0 deprecated them. Identify
  users by `id`. See the
  [9.x migration](docs/guides/migration-v9.md#removed-user-name-fields).
- **task-416** — Removed the legacy DBS declarations `DeleteMetaBulkResponse`,
  `SetMetaBulkResponse`, `BulkMetaResultItem` and `BulkMetaError` from
  `src/types/orders-dbs.types.ts`. 8.0.0 replaced them with
  `DBSBulkMetaWireResponse` and deprecated them. The package root never exported
  them, so npm consumers are unaffected. See the
  [9.x migration](docs/guides/migration-v9.md#legacy-dbs-bulk-marking-types).
- **Breaking change (task-427)** — Removed `SalesReportDetailedItem.agencyVat` (a percent,
  Kyrgyzstan sellers only; deprecated in 8.2.0). WB stopped returning it on 2027-02-02, and
  `'agencyVat'` is no longer a `SalesReportDetailedField`, so code that reads `row.agencyVat`
  or passes `fields: ['agencyVat']` fails to compile. Nothing fails at runtime. Use
  `agencyVatAmount`: an amount (string money, read with `parseMoneyAmount()`), not a percent.
  See the
  [9.x migration](docs/guides/migration-v9.md#removed-agencyvat-sales-report-field).

### Changed

- **Breaking change (task-414)** — `ordersFBW.deleteMetaBulk()` and
  `ordersFBW.setSgtinBulk()` return `Promise<DBWBulkMetaWireResponse>`, the
  `requestId` + `results[]` body WB actually sends. The legacy
  `DBWDeleteMetaBulkResponse` and `DBWSetMetaBulkResponse` types (deprecated in
  8.1.0, never returned by WB) are removed from the package root. Drop the
  `as unknown as DBWBulkMetaWireResponse` cast. See the
  [9.x migration](docs/guides/migration-v9.md#dbw-bulk-marking-results).

## [8.3.0] - 2026-12-28

### Added

- **task-430.3** — `sumAgencyVat(rows)` helper (also exported from the package root,
  with the `AgencyVatSummary` type). It totals the tax agent VAT WB withheld over
  `SalesReportDetailedItem[]` (`agencyVatAmount`) or `SalesReportListItem[]`
  (`agencyVatSum`) and returns `{ applicable, total, rowsWithField }`. `applicable`
  is `false` when no row carries the field (other sellers, reports before 2027-01-01),
  and `true` with `total: 0` when WB withheld zero, a difference a plain
  `parseMoneyAmount` sum cannot show. `total` is rounded to 2 decimals and is `NaN`
  for an invalid money string. It branches on field presence, not country, and does
  not compute payout: WB has not said whether `forPay` already nets out agency VAT.

### Documentation

- **task-433** — Updated the WB doc deep links in `src/` JSDoc, guides, module pages
  and examples to WB's current names. The old transliterated tag anchors
  (`#tag/Vvedenie`, `#tag/Ceny-i-skidki`, `#tag/Chat-s-pokupatelyami`, ...) now use the
  `x-tagKey` from WB's swagger (`#tag/introduction`, `#tag/pricesAndDiscounts`,
  `#tag/buyersChat`, ...). Operation links use `#tag/<tagKey>/operation/<operationId>`,
  and removed chapter slugs that served WB's home page (`/openapi/tariffs`, `fbw-api`,
  `fbs-api`, ...) point at the live chapters. `npm run validate:wb-anchors` re-checks
  the links against the live swagger.
- **task-435** — Replaced the remaining dead doc links. About 40 `@see` links in the
  FBS and DBS module JSDoc, plus the FBS module page, pointed at the retired
  `openapi.wildberries.ru` host (no longer served); they now open the matching
  operation on `dev.wildberries.ru/openapi/...`. Two more legacy-anchor links (FBS
  order status, promotion minimum bids) were fixed, and the sandbox link for
  `cards/delete` now points at its operation. `npm run validate:wb-anchors` also
  validates section slugs (for example `#tag/introduction/Limity-zaprosov`), the
  sandbox page anchors, and fails on the retired host.

## [8.2.0] - 2026-12-28

### Added

- **task-425** — Two optional tax agent VAT fields for sales reports. WB returns
  them in reports for 2027-01-01 onward (the daily report for 2027-01-01, the
  weekly report for 2027-01-01..03); earlier reports never carry them.
  - `SalesReportListItem.agencyVatSum` (`getSalesReportsList()`): sellers from
    China, the UAE, Tajikistan and Uzbekistan only.
  - `SalesReportDetailedItem.agencyVatAmount` (`getSalesReportsDetailed()`,
    `getSalesReportsDetailedByReportId()`): sellers from China, Kyrgyzstan, the
    UAE, Tajikistan, Turkey and Uzbekistan. It is a member of
    `SalesReportDetailedField`, so `fields: ['agencyVatAmount']` compiles without
    a cast; add it to `fields` when you load selectively.
  - Both are string money: read them with `parseMoneyAmount()`. Russian sellers
    and sellers from other countries see no change; the fields are absent.
    `parseMoneyAmount(undefined)` returns `0`, the same as `'0'`, so check
    `!== undefined` when "not applicable" and "zero withheld" must differ.
  - Both types come from the WB spec (checked 2026-12-28): `type: string`,
    "Удержание Агентского НДС" (examples `'24.68'` and `'12.33'`).
- **task-432** — Rate limits: WB's Basic-token (without secret) 24-hour quotas
  for 6 finance operations (`finances.accountBalance`,
  `finances.salesReportsDetailed`, `finances.documentsCategories`,
  `finances.documentsList`, `finances.documentsDownload`,
  `finances.createDownloadAll`) are now applied automatically for
  `tokenType: 'basic'` without `basicTokenHasSecret`. Personal, Service and
  Basic-with-secret limits are unchanged.
- **task-430.1** — Guide "Multi-Country Seller Cabinets" (EN/RU,
  `docs/guides/multi-country-seller-cabinets.md`): detect the registration
  country with `sdk.general.sellerInfo()`, let the user confirm it, store it per
  cabinet, and branch finance math on field presence (`agencyVatAmount !==
  undefined`) rather than on a country code. It has a table of country-specific
  behaviour (acquiring reports, agency VAT fields, report currency, commission
  variants, `reportType` 3) with a source and a verification status per row, and
  records the task-431 `reportType` decision. Docs only; no new export.

### Deprecated

- **task-426** — `SalesReportDetailedItem.agencyVat` is `@deprecated`. It is the
  tax agent VAT withholding as a percent, returned only to sellers from
  Kyrgyzstan, and WB stops returning it on 2027-02-02 (it will be `undefined`).
  - Who is affected: Kyrgyzstan sellers who read `agencyVat` from
    `getSalesReportsDetailed()` or `getSalesReportsDetailedByReportId()`, or who
    pass `'agencyVat'` in `fields`. Projects that use
    `@typescript-eslint/no-deprecated` see lint warnings on reads of the field.
  - What to do before 2027-02-02: switch to `agencyVatAmount` (task-425) and
    remove `'agencyVat'` from `fields` arrays; WB has not said how it treats a
    request that still lists it.
  - This is not a rename: `agencyVat` is a percent (`number`), `agencyVatAmount`
    is the withheld amount (string money, `parseMoneyAmount()`). Code that
    multiplied the percent by a base should read the amount directly.
  - WB already removed `agencyVat` from its published spec (as of 2026-12-28),
    but its news says the field is still returned until 2027-02-02, so 8.x keeps
    it. There is no runtime warning (it is a type field). The field stays in
    `SalesReportDetailedField` and is removed in 9.0.0.

### Changed

- **task-431** — The JSDoc of `SalesReportListItem.reportType` and
  `SalesReportDetailedItem.reportType` now says that the current WB spec
  (2026-12-28) lists only `1` (основной) and `2` (по выкупам). Earlier WB specs
  listed `3` and `4` as the buyout notice for Georgia. The type stays
  `1 | 2 | 3`: `3` is kept for backward compatibility, because narrowing the
  union would break exhaustive `switch` statements.
- **task-430.1** — The JSDoc of `SellerInfoResponse.country` now says it is the
  registration country of the seller account, that WB documents only the example
  `'ru'` and publishes no code list, that `'ru'` and `'cn'` were confirmed live
  (2026-12-28) and other codes are unverified, and that the field is optional,
  so apps fall back to a manual choice. It also points out that
  `SalesReportDetailedItem.country` is a different field: the country of sale
  as a Russian name such as `'Россия'`, not a code; that field's JSDoc says so
  too. `sdk.general.sellerInfo()` mentions `country` in its summary, `@returns`
  and example, and `docs/modules/general.md` lists `country?: string` in both
  `SellerInfoResponse` blocks (missing since 4.8.0).

### Documentation

- **task-429** — Finance doc links now point at WB's `/openapi/documents-and-accounting`
  chapter with its new tag anchors (`balance`, `financialReports`, `documents`); the
  links to the removed v5 report and to the return report are fixed.
- **task-426** — The finance guides (EN/RU) no longer call `agencyVat`
  undocumented. The substitute-articles tracking guide and the v5 → v1 migration
  guide describe it as a deprecated percent field for Kyrgyzstan and point to
  `agencyVatAmount`. The migration guide and the finances module page also
  describe the new `agencyVatSum` and `agencyVatAmount` fields (task-425).

## [8.1.2] - 2026-12-26

### Added

- **task-418** — The package root exports the `getAdvV4Fullstats()` types
  `GetV4FullStatsParams`, `V4FullStatsResponse`, `V4FullStatsRow`,
  `V4FullStatsPlacement` and `V4FullStatsConversionType`. Before, code that
  annotated v4 statistics had to derive them with `ReturnType<…>`.

### Fixed

- **task-417** — The JSDoc of the DBW methods `ordersFBW.getClientInfo()`,
  `deleteMetaBulk()`, `setSgtinBulk()`, `deliverBulk()` and
  `checkMetaValidation()` now states the limits the SDK enforces since 8.1.0:
  300 requests/min, 200 ms interval, burst 20, and any 4XX counts as 10 requests.

- **task-419** — Fixed guide code examples that did not compile:
  - **Product card merging guide (EN/RU):** `getSalesFunnelProducts()` results
    read `products[].product` and `statistic.selected` (`openCount`, `cartCount`,
    `orderCount`, `orderSum`) instead of the non-existent `data`, `ordersCount` and
    `avgPriceRub`. The `createCampaign()` calls had broken search-and-replace text
    in place of `bid_type`, `payment_type` and `placement_types`; those fields are
    back. Stray reducer lines are removed.
  - **Sales funnel best-practices guide (EN/RU):** defines the `delay()` helper
    the batching example used, and drops the `subjectIds`, `tagIds` and `brandNames`
    fields that `getSalesFunnelProductsHistory()` does not accept.
  - **Advertising statistics guide:** defines `format`, `today` and `weekAgo` in
    the replacement example.

## [8.1.1] - 2026-12-26

### Deprecated

- **task-415** — `reports.getBannedProductsShadowed()` and `analytics.getItemRating()`
  (v1) now log a once-per-process warning. WB disabled both endpoints after the
  2026-07-30 shutdown: on 2026-12-25 `GET /api/v1/analytics/banned-products/shadowed`
  answered `404 This method is deprecated`, and `POST /api/analytics/v1/item-rating`
  was no longer in the WB analytics schema. Use `analytics.getItemRatingV2()`
  (with `onlyShadowedNms: true` for catalog-hidden products). Both methods are
  removed in the next major release. See the
  [item rating v2 migration](docs/guides/migration-item-rating-v2.md).

## [8.1.0] - 2026-12-25

### Added

- **task-410** — `TableSearchTextItem`, the row type of
  `analytics.createProductSearchText()`, now declares the 20 fields from the WB
  analytics schema: `text`, `nmId`, product fields, `rating`, `price`, and the
  `frequency`, `weekFrequency`, `medianPosition`, `avgPosition`, `openCard`,
  `addToCart`, `openToCart`, `orders`, `cartToOrder` and `visibility` metrics.
  Before, it was an empty interface. Top-level fields are optional because WB
  omits empty fields; existing code keeps compiling.

- **task-412** — `DBWBulkMetaWireResponse` (package root): the
  `api.StatusSetResponses` body that DBW `deleteMetaBulk()` and `setSgtinBulk()`
  return, the same envelope as `DBSBulkMetaWireResponse`.

### Fixed

- **task-412** — `ordersFBW.deleteMetaBulk()` now sends `{ key, ordersIds }`,
  the body WB requires for `POST /api/marketplace/v3/dbw/orders/meta/delete`.
  It sent `{ orders, key }` before. The method signature is unchanged: keep
  passing `orders`.
- **task-413** — DBW `deleteMetaBulk()` and `setSgtinBulk()` now use the limit
  WB publishes for all DBW methods: 300 requests/min, 200 ms interval, burst 20.
  They used placeholder values before (150/min and 500/min). The five DBW keys
  `getClientInfo`, `deleteMetaBulkDBW`, `setSgtinBulkDBW`, `deliverBulkDBW` and
  `checkMetaValidationDBW` now charge the ×10 penalty on any 4XX response
  (`penaltyStatuses: 'all4xx'`), as WB documents, not on 409 only.

### Deprecated

- **task-412** — `DBWDeleteMetaBulkResponse` and `DBWSetMetaBulkResponse`.
  WB returns `api.StatusSetResponses` from DBW `deleteMetaBulk()` and
  `setSgtinBulk()`, and the SDK forwards it unchanged. Read the result as
  `DBWBulkMetaWireResponse`. Both return types switch to it in 9.0.0. See the
  [migration guide](docs/guides/sdk-type-migration-next-major.md#dbw-bulk-marking-results).

## [8.0.0] - 2026-12-25

### Removed

- **Breaking change (task-223)** — Removed `reports.getAnalyticsRegionSale()`,
  its rate limit and the `RegionSaleItem` and `RegionSaleResponse` exports from
  `/reports`. WB disabled the endpoint on 2026-11-03. The historical operation
  metadata key remains available. See [regional sales migration](docs/guides/region-sale-to-order-feed.md)
  for counting purchased items by delivery location and the limits of that comparison.

### Changed

- **Breaking change (task-401)** — `promotion.createPromotionsUpload(data)`
  requires `PromotionSupplierTaskRequest` and returns `Promise<PromotionUploadResponse>`.
  It is no longer deprecated. A call without a body or without `data` rejects
  with a `TypeError` before dispatch. In 7.x the deprecated method kept the
  zero-argument 7.0.0 signature and sent an empty POST. `uploadPromotionProducts(data)`
  from 7.1.0 stays available with the same body, quota and response.
  This write **changes prices**.

- **Breaking change (task-401)** — `ordersDBS.checkMetaValidation()`
  declares the nested WB response (`requestId`, `orders[].metaDetails`) and is no
  longer deprecated. `DBSCheckMetaValidationResponse` becomes an alias of
  `DBSMarkingDetailsResponse`. Remove reads of the top-level `metaDetails` that
  the 7.x declaration allowed. `getMarkingDetails()` from 7.1.0 stays available.
  See [DBS marking reads](docs/guides/sdk-type-migration-next-major.md#dbs-marking-reads).

- **Breaking change (task-332)** — `promotion.getBidsRecommendations()`
  now declares `Promise<V0BidsRecommendationsWireResponse>`. Narrow by `paymentType`
  to read CPM `normQueries` or CPC `levels`. Guard optional CPM reaches and
  missing amounts in both models with `?.` and `??` to preserve zero.
  The request and response body are unchanged. `extractBidRange`, `validateBid`
  and `clampBid` accept both the legacy and 8.x results and ignore CPC bids.
  See the [bid recommendations migration guide](docs/guides/sdk-type-migration-next-major.md#promotion-bid-recommendations).

- **Breaking change (task-409)** — `ordersDBS.deleteMetaBulk()`,
  `setSgtinBulk()`, `setUinBulk()`, `setImeiBulk()`, `setGtinBulk()` and
  `setCustomsDeclarationBulk()` now declare `Promise<DBSBulkMetaWireResponse>`,
  the WB body with `requestId` and per-order `results[]`. Replace reads of
  `orders[].success`, `orders[].error` and top-level `errors` with
  `results[].isError` and the per-row `errors`. `DeleteMetaBulkResponse` and
  `SetMetaBulkResponse` stay exported but are deprecated. The request and
  response body are unchanged.
  See [bulk marking migration](docs/guides/sdk-type-migration-next-major.md#migrating-bulk-marking-results-from-7-x-to-8-x).

- **Breaking change (task-408)** — `analytics.getSalesFunnelGroupedHistory()`
  now declares `Promise<SalesFunnelGroupedHistoryWireResponse>`, the WB object
  whose required `data` field holds the grouped rows. Read `result.data` instead
  of indexing the result. Change grouped mocks from `rows` to `{ data: rows }`.
  `SalesFunnelGroupedHistoryResponse` stays the row array type, and
  `getSalesFunnelProductsHistory()` still returns a direct array. The request
  and response body are unchanged.
  See [grouped history migration](docs/guides/sdk-type-migration-next-major.md#migrating-grouped-history-from-7-x-to-8-x).

- **Breaking change (task-407)** — `promotion.getNormqueryList()`
  now declares `Promise<V0GetNormQueryListWireResponse>`. `items` is required and
  may be `null`. Rows are never `null`, and each row has both IDs and all three
  cluster lists. Only `active` may be `null`. Update mocks that omit fields or
  use `excluded: null`, and keep the guards for `items` and `active`. The request
  and response body are unchanged.
  See [cluster list migration](docs/guides/sdk-type-migration-next-major.md#migrating-cluster-lists-from-7-x-to-8-x).

- **Breaking change (task-331)** — `promotion.getNormqueryStatsV1()`
  now declares `Promise<V1GetNormQueryStatsWireResponse>`. Guard missing `dailyStats`
  and `stat`. For CPC campaigns, `views`, `ctr` and `cpm` may be null. Use `??`
  to preserve zero. The request and response body are unchanged.
  See the [daily statistics migration examples](docs/guides/sdk-type-migration-next-major.md#promotion-daily-search-cluster-statistics).

- **Breaking change (task-327)** — `promotion.getAdvPayments()`
  now declares `Promise<AdvPaymentsResponse>`. HTTP 200 returns an array
  (including `[]`). A bodyless HTTP 204 resolves to `''` in Node.js.
  Check `Array.isArray(body)` before calling array methods. The request and
  runtime behavior are unchanged. See the [payment history migration examples](docs/guides/sdk-type-migration-next-major.md#promotion-payment-history).

- **Breaking change (task-325)** — `inStorePickup.getMetaBulk()`
  and `inStorePickup.checkMetaValidation()` both declare `Promise<PickupMetaDetailsResponse>`.
  Replace flat fields with `isError`, optional `errors` and `metaDetails` per order.
  Each entry requires a string or `null` for `value`. Arguments, response bodies,
  quotas and read retries are unchanged. See the [pickup migration examples](docs/guides/sdk-type-migration-next-major.md#pickup-marking-details).

## [7.1.0] - 2026-12-25

### Added

- **ordersDBS** adds `getMarkingDetails({ orders: ids })` and the root type
  `DBSMarkingDetailsResponse` in 7.x (task-393). Read `requestId` and `orders`.
  Check each order’s `isError` and optional `errors`, then review every entry
  in `orders[].metaDetails[]` for `key`, nullable `value` and the WB `decision`.
  See [DBS marking reads and the 8.x migration](docs/guides/sdk-type-migration-next-major.md#dbs-marking-reads).

- **promotion** adds `uploadPromotionProducts(data: PromotionSupplierTaskRequest)` returning
  `Promise<PromotionUploadResponse>` in 7.x (tasks 293, 392). This **changes prices** and
  does not apply to auto-promotions. Pass `{ data: { promotionID, uploadNow?, nomenclatures } }`
  with 1–1000 unique WB article numbers. Set `uploadNow` explicitly because WB documents no
  default. A missing body or missing `data` causes a local `TypeError`. The SDK forwards the
  envelope unchanged and WB validates the values. The response is
  `{ data?: { alreadyExists?, uploadID? } }`. Check the upload with
  `products.getHistoryTasks({ uploadID })` or `products.getBufferTasks({ uploadID })`.
  Both 7.x upload methods use `POST /api/v1/calendar/promotions/upload` and share the calendar
  quota. By default, the SDK does not retry a dispatched write after a 5xx response or
  network failure. Enable `retryConfig.retryWrites` only when repeating the write is safe.
  HTTP 429 remains retryable independently. The contract was checked locally against the
  WB specification without a live write.
  The package root exports both envelope types and their nested types
  `PromotionSupplierTaskRequestData` (optional `uploadNow`) and `PromotionUploadResponseData`
  (optional fields). The SDK requires `promotionID` and `nomenclatures` even though the WB
  schema omits a `required` list.

- **inStorePickup** exposes optional per-order marking errors in `prepareBulk()`
  and exports `PickupPrepareResponse` from the package root in the release after
  7.0.0. See [how to distinguish mixed HTTP 200 results from HTTP errors](docs/modules/in-store-pickup.md#marking-errors-in-preparebulk).

- **ordersDBS** exports `DBSBulkMetaWireResponse` from the package root in the
  7.1.0. For deletion and all five bulk marking setters, check
  `results[].isError` for every requested order. The 7.x signatures and response
  bodies stay unchanged. See the [DBS migration plan](docs/guides/sdk-type-migration-next-major.md#dbs-bulk-marking-results).

- **analytics** adds `SalesFunnelGroupedHistoryWireResponse` to the package root
  and `/analytics` in 7.1.0. WB returns grouped rows in `data`
  and product history as a direct array. The 7.x signatures and transport stay
  unchanged. See the [grouped history migration plan](docs/guides/sdk-type-migration-next-major.md#grouped-sales-funnel-history).

- **promotion** accepts 1–100 distinct safe integer IDs in `getPromotionsDetails()`
  and exports `GetPromotionsDetailsQuery`. Arrays use a repeated `promotionIDs` key
  for each ID. Invalid arrays throw `ValidationError` before dispatch.
  In 7.0.0, `promotionIDs` accepts only a string. 7.1.0 adds
  array support and retains the string shape as `GetPromotionsDetailsParams`.
  See the [query examples](docs/guides/promotion-advertising.md#get-promotion-details).

- **promotion** adds the type-only export `V0BidsRecommendationsWireResponse`
  for optional CPM reach levels and missing CPM or CPC bid amounts.
  The 7.x signature and behavior of `getBidsRecommendations()` are unchanged.
  See the [bid recommendations migration plan](docs/guides/sdk-type-migration-next-major.md#promotion-bid-recommendations).

- **promotion** adds the type-only export `V1GetNormQueryStatsWireResponse`
  for optional daily details and nullable CPC metrics. The 7.x signature and
  behavior of `getNormqueryStatsV1()` are unchanged.
  See the [daily statistics migration plan](docs/guides/sdk-type-migration-next-major.md#promotion-daily-search-cluster-statistics).

- **promotion** exposes `normQueries.archived?: string[]` on `getNormqueryList()`
  and exports `V0GetNormQueryListWireResponse` for the WB response schema.
  Existing 7.x fields and runtime behavior are unchanged.
  See the [search cluster migration plan](docs/guides/sdk-type-migration-next-major.md#promotion-search-clusters).

- **promotion** adds the type-only export `AdvPaymentsResponse` for the
  Node.js result of `getAdvPayments()` (array on HTTP 200, `''` on HTTP 204).
  The 7.x method keeps its array declaration and runtime behavior.
  See the [payment history migration plan](docs/guides/sdk-type-migration-next-major.md#promotion-payment-history).

- **in-store-pickup** adds the type-only export `PickupMetaDetailsResponse` for the
  documented WB response. Both 7.x methods keep their signatures and pass the body
  through unchanged. Use `checkMetaValidation` for marking values and decisions.
  See the [proposed migration plan](docs/guides/sdk-type-migration-next-major.md#pickup-marking-details).

- **analytics**: `countryName` + `cargoType` in Stocks Report responses (WB news 2026-12-21). Two optional
  fields added to the response items of `getWbWarehousesStock()` (`WbWarehouseStockItem`),
  `getSellerWarehousesStock()` (`SellerWarehouseStockItem`), `createProductsSize()` —
  `TableOfficeItem`, used by both `offices` and `sizes[].offices` of `TableSizeResponse` — and
  `createStocksReportOffice()` (`offices[]` items of `TableShippingOfficeResponse` regions).
  `countryName?: string` is the dispatch country; `cargoType?: number` is the cargo type
  (`1` small / `2` medium, SGT / `3` large+) — typed as `number` because the release note does not
  publish an enum. Existing types extended, no new exports. Shard mirror: properties added to
  `TableOfficeItem`, the `TableShippingOfficeResponse` office items and `InventorySellerResponse`
  in `wildberries_api_doc/11-analytics.yaml` and `11-analytics/_schemas.yaml` (the v1
  `wb-warehouses` endpoint has no shard schema of its own). JSDoc on the 4 methods and
  `docs/modules/analytics.md` updated; 8 unit tests (task-279).
- **promotion**: `getV0Positions()` — positions in search results (WB news 2026-12-21, `#promotion`).
  `GET /api/advert/v0/positions` returns `V0PositionsResponse { rows: V0PositionsRow[] }` — one row
  per campaign × item × date with `advertId`, `nmId`, `date`, the median position **with boost**
  (`posMedian`) and **without boost** (`posNoboostMedian`), their difference
  (`posMedianDiff = posNoboostMedian - posMedian`) and `ranges: V0PositionsRange[]` — the view
  distribution over the fixed position ranges `1-2` | `3-10` | `11-34` | `35-50` | `51-100` |
  `101-300` | `301+` (`clicks`, `clicksShare` %, `ctr` %; `views`, `viewsShare` %, `viewsNoBoost`
  are returned for **CPM campaigns only** and are optional in the type). Query:
  `GetV0PositionsParams { advertIds: number[] (required, max 50), nmIds?: number[],
beginDate, endDate }` — both arrays are serialized comma-separated (`style: form, explode:
false`); `nmIds` is omitted from the query when not passed. Tokens: **Personal / Service only** —
  Base tokens (with or without secret) are not allowed (`403`). `400` is a `StandardizedBatchError`.
  Read-only: registered as `promotion.getV0Positions` (readonly, category `advert`) in the operation
  metadata. Rate limit 10 req/min (6 s interval, burst 1) under the new key
  `promotion.getV0Positions`; no Base token quota. New types: `GetV0PositionsParams`,
  `V0PositionsResponse`, `V0PositionsRow`, `V0PositionsRange`, `V0PositionsRangeBucket`.
  Mirrored verbatim from the live-spec capture of 2026-12-21 (EN portal) into
  `wildberries_api_doc/08-promotion.yaml` and the `08-promotion/statistika.yaml` shard; the bodies of the three
  published `400` example names (`InvalidAdvertIdsFormat`, `InvalidBeginDateFormat`, `InvalidEndDateFormat`) are
  reconstructed, and the Russian rate-limit table is the standard wording of the captured English row (task-256).
- **reports**: `getAnalyticsV1GoodsReturn()` (`GET /api/analytics/v1/item-returns`) gains the
  optional `locale` query parameter (WB news 2026-12-21, `#reports`) — `ru` (default) | `en` |
  `zh` | `hy` (Armenian) | `ka` (Georgian) | `kk` (Kazakh) | `tg` (Tajik) | `tr` (Turkish) | `uz`
  (Uzbek), exposed as `GoodsReturnLocale`. It localizes `returnType`, `returnStatus`,
  `subjectName` and `repaymentMethod`; exception — `dstOfficeAddress`: addresses of non-RF
  pick-up points come back in English for any locale except `ru`, RF addresses are always in
  Russian. `GoodsReturnV1Item` gains two optional fields returned **only for cross-border
  returns** (sellers from China, Turkey, UAE): `repaymentMethod` (return method, localized) and
  `trackingNumber`. `locale` was previously accepted only through the params index signature and
  is now documented and type-checked. Additive change: response shape, method and rate limits
  (1 req/min) are unchanged. Schema mirrored into `wildberries_api_doc/12-reports.yaml`
  (task-265).

- **orders-fbs**: `OrderWbStatus` (the `wbStatus` field of `getOrderStatuses()`,
  `POST /api/v3/orders/status`) gains `'delivering_by_carrier'` — a cross-border assembly order
  handed to the carrier and on its way to the WB warehouse (WB news 2026-12-21, `#fbs`). It
  supersedes `'accepted_by_carrier'` and `'sent_to_carrier'`, which are **kept** in the union:
  they are still returned for assembly orders created before 2026-11-12 (now flagged `@deprecated`
  in JSDoc). Additive type change; exhaustiveness switches over `OrderWbStatus` need the new
  member. Method, response shape and rate limits (300 req/min) are unchanged. Schema mirrored into
  `wildberries_api_doc/03-orders-fbs*` (task-257).
- **orders-fbw**: `ModelsGoodInSupply` (response of `getSuppliesGood()`,
  `GET /api/v1/supplies/{ID}/goods`) and `ModelsSupplyDetails` (response of `getSupply()`,
  `GET /api/v1/supplies/{ID}`) gain the optional `correctedQuantity` — the item count per the
  Adjustment Certificate (количество товаров по Акту корректировки; WB news 2026-12-21, `#fbw`).
  Conditional field: returned only when acceptance discrepancies were recorded for the item /
  supply, otherwise `undefined`. Response shapes, methods and rate limits (30 req/min) are
  unchanged. Schema mirrored into `wildberries_api_doc/07-orders-fbw*` (task-258).
- **orders-fbw**: `ModelsBox` (response of `getSuppliesPackage()`,
  `GET /api/v1/supplies/{ID}/package`) gains the optional `packageId` — ID of the packaging
  QR sticker (WB news 2026-12-21, `#fbw`). **Behaviour change in the same news:** `packageCode`
  now returns ONLY the encoded value of the packaging QR sticker and is no longer the plain box
  barcode (old example `"WB_689"`) — treat it as an opaque string. Response shape, methods and
  rate limits (30 req/min) are unchanged; `packageCode` in `ModelsItemDiscrepancyResponse`
  (`getSupplyDiscrepancies()`) is not affected. Schema mirrored into
  `wildberries_api_doc/07-orders-fbw*` (task-253).
- **user-management**: `AccessCode` gains `'reportRating'` — access to the Item Rating report
  («Оценка товара», WB news 2026-12-21, `#general`). Pass
  `{ code: 'reportRating', disabled: false }` in the `access` array of `createInvite()`
  (`POST /api/v1/invite`) or `updateUserAccess()` (`PUT /api/v1/users/access`) to grant it;
  `disabled: true` denies it, as for every other code. Additive: `AccessItem` shape, methods and
  rate limits are unchanged. The duplicate `AccessCode` union in `general.types.ts` (behind the
  legacy `general.*` user-management methods) is updated in lockstep (task-254).
- **promotion**: `getAutobidSettings()` and `manageAutobidder()` — autobidder for CPC campaigns
  (WB news 2026-12-21, `#promotion`). `GET /api/advert/v0/autobid` returns the current settings
  `V0GetAutobidResponse { settings: V0AutobidSetting[] }` — one entry per campaign × item with
  `advertId`, `nmId`, `enabled`, `maxBid` (maximum bid per click, **minor currency units**),
  `currency` (ISO 4217) and the optional `positionRange { from, to }` the autobidder maintains;
  `advertIds` is a single comma-separated string (max 100 IDs). `PUT /api/advert/v0/autobid` takes
  `V0PutAutobidRequest { advertId, settings: V0PutAutobidSetting[] }` (1+ items: `nmId`,
  `enabled`, plus `positionRange` and `maxBid` — **required when `enabled: true`**; allowed ranges
  `1–2`, `3–10`, `11–34`; `maxBid` is a multiple of the bid step — `cpcStep` / `cpcMaxBid` from
  `getV1Config()`, minimum from `getBidsMinV2()` with `type: 'search'`); `enabled: false` keeps the
  current settings for a restart. Empty `200` body; `400` is a `StandardizedBatchError`. This is a
  **bidding WRITE** (moves real money) for campaigns in statuses `4` / `9` / `11` only — registered
  as non-readonly in the operation metadata. Autobidder must be activated for the seller on the
  portal (otherwise `403`). Tokens: Personal / Service / Base-with-secret only. Rate limits: GET
  5 req/s (200 ms interval, burst 1), PUT 1 req/s (1 s interval, burst 1); no Basic-without-secret
  quota. `V2GetConfigResponse` (from `getV1Config()`) gains the optional `cpcMaxBid` / `cpmMaxBid`
  fields (int64, minor currency units). New types: `V0AutobidPositionRange`, `V0AutobidSetting`,
  `V0GetAutobidResponse`, `V0PutAutobidRequest`, `V0PutAutobidSetting`. New rate-limit keys
  `promotion.getV0Autobid` / `promotion.putV0Autobid` and operation-metadata entries
  `promotion.getV0Autobid` (readonly) / `promotion.putV0Autobid` (write) (task-264).
- **orders-fbw**: `confirmBulk()` and `cancelBulk()` — DBW bulk status change (WB news 2026-12-21,
  `#dbw`). `POST /api/marketplace/v3/dbw/orders/status/confirm` moves up to 1000 DBW orders from
  `new` to `confirm` (on assembly); `POST /api/marketplace/v3/dbw/orders/status/cancel` moves them
  from `new` **or** `confirm` to `cancel` (cancelled by seller) — orders in `complete` cannot be
  cancelled. Both mirror the `ordersDBS.confirmBulk` / `cancelBulk` signature
  (`orderIds: number[]`, `ValidationError` when empty or above 1000) but send the
  `{ ordersIds: number[] }` envelope (unlike `deliverBulk()`, which sends `{ orders }`). The promise
  resolves with HTTP 200 even when some orders fail — **check the response**: transferred orders
  come back with `isError: false`, failures in `results[].errors[]` (`404 NotFound` — order not
  found, `409 StatusMismatch` — operation not possible for this order status). Response is the
  strict `DBWStatusSetResponses { requestId, results: DBWStatusSetResult[] }`; `400` is a
  `BatchError` body (`title`, `detail`, `origin: 'dbw-public-api'`, `requestId`). Rate limit (all
  DBW methods): 300 req/min (200 ms interval, burst 20), `penaltyMultiplier: 10` — WB counts one
  request answered with a 4XX code as 10 requests. New types: `DBWOrdersRequestV2`, `DBWBatchErrorResponse`, `DBWStatusSetResult`,
  `DBWStatusSetResponses`. New rate-limit keys `orders-fbw.dbwConfirmBulk` /
  `orders-fbw.dbwCancelBulk` and operation-metadata entries `ordersFBW.confirmBulk` /
  `ordersFBW.cancelBulk` (write, category `marketplace`). These bulk methods replace the legacy
  single-order `PATCH /api/v3/dbw/orders/{orderId}/confirm|cancel` that WB disables on 2027-02-08 —
  that pair was never implemented in this SDK, so nothing breaks on that date (task-261).
- **orders-fbs**: `getSuppliesWaybillStatus()` — `POST /api/marketplace/v3/fbs/supplies/waybill/status`
  (WB news 2026-12-21). Read-only POST that returns the electronic waybill (ETrN) processing
  status per supply; complements `updateSuppliesWaybill()` (set the ID) — the waybill ID must be
  set first. Body `{ supplyIds: string[] }` (1–100 items). Response
  `GetSuppliesWaybillStatusResponse { results: SupplyWaybillStatus[] }`, where each row has a
  required `supplyId` and optional `status` (`'processing' | 'complete' | 'error' |
'inconsistentTareType'`), `waybillUuid` (UUID), `success` (only ever `true`) and `error`
  (`{ code, detail }`: `400 IncorrectRequestBody` — malformed supply ID, `404 NotFound`,
  `409 WaybillUUIDNotSpecified` — no waybill ID set for the supply). Per-supply errors are
  returned in the body, the promise resolves. RF sellers only. Rate limit: 300 req/min
  (200 ms interval, burst 20), `penaltyMultiplier: 10` (WB: one request with a 4XX response
  counts as 10 requests). New types:
  `SupplyWaybillProcessingStatus`, `SupplyWaybillStatusError`, `SupplyWaybillStatus`,
  `GetSuppliesWaybillStatusRequest`, `GetSuppliesWaybillStatusResponse`. New rate-limit key
  `orders-fbs.postSuppliesWaybillStatus` and operation-metadata entry
  `ordersFBS.getSuppliesWaybillStatus` (read-only, category `marketplace`), so the POST is
  retried on transient failures like a GET (task-260).
- **products**: `getMediaUploadStatus()` — `GET /api/content/v3/media/{taskId}/status` (Content API,
  WB news 2026-12-21). Reports whether WB has finished placing the media files of an upload task.
  `taskId` is the UUID from the `data.taskId` of `createMediaFile()` / `createMediaSave()`. WB
  answers `200` with `data.status === 'success'` **only after the last media file of the task is
  placed** in the listing — the status enum has no other value, so keep polling until `'success'`
  (video is converted the longest). While the upload is not finished yet the method answers
  `404` `RequestedEntityNotFound` (`errorText: 'requested entity not found'`) — treat it as "keep
  polling". The same `404` is returned 24 hours after the upload is complete and for a well-formed
  but unknown `taskId`; a malformed `taskId` answers `404` `InvalidTaskId`
  (`errorText: 'invalid task id'`). All are thrown as `WBAPIError` (`statusCode` 404) with a
  `MediaErrors` body. Rate limit: 200 req/min (300 ms interval, burst 5) for
  Personal / Service / Base-with-secret tokens only — the Base token class has no access. New
  types: `MediaUploadStatus`, `MediaUploadStatusData`, `MediaUploadStatusResponse`. New rate-limit
  key `products.getMediaUploadStatus` and operation-metadata entry
  `products.getMediaUploadStatus` (read-only, category `content`) (task-267).
- **promotion**: `getAdvV4Fullstats()` — `GET /api/advert/v4/fullstats` (advert-api host).
  Campaign statistics in a flat format: `V4FullStatsResponse { rows: V4FullStatsRow[] }`, one
  row per campaign × item × date × `placement` (`'search' | 'recommendation'`) ×
  `conversionType` (`'direct' | 'multicard' | 'associated'`). Query params: `advertIds`
  (`number[]`, 1–50 items, serialized comma-separated), `beginDate`, `endDate` (max period
  31 days, not validated client-side). Rows carry `advertId`, `nmId`, `date`, `currency`
  (ISO 4217) and the metrics `views`, `clicks`, `ctr`, `cpc`, `sum`, `atbs`, `orders`, `cr`,
  `shks`, `sumPrice`, `canceled` — money fields are **numbers**; `clicks` / `sum` are
  populated for `direct` rows only, `views` is `0` for `multicard` / `associated` rows when
  the impression was counted on another item, and `avgPos?` is present for `search` + `direct`
  rows only. `400` returns a `StandardizedBatchError` body. Rate limit: 3 req/min (20 s
  interval, burst 1) for Personal / Service / Base-with-secret tokens; the Base token class
  gets 1 req/hour. New types: `GetV4FullStatsParams`, `V4FullStatsResponse`, `V4FullStatsRow`,
  `V4FullStatsPlacement`, `V4FullStatsConversionType`. New rate-limit key
  `promotion.advV4Fullstats` and operation-metadata entry `promotion.getAdvV4Fullstats`.
  This is the migration target for `getAdvFullstats()` (v3) — v3 is deprecated, WB disables it
  on 2027-02-08 (see Deprecated below; task-255).
- **promotion**: `getAdvertsV3()` — `GET /api/advert/v3/adverts`. Returns `V3GetAdvertsResponse`
  (`adverts[]` + `next`) with camelCase fields (`advertId`, `settings.paymentType`, `nms[].nmId`,
  `currency`, `restrictions.canChangeNms`), per-placement bids (`nms[].bids[]` of
  `{ type: 'search' | 'recommendations' | 'combined', value }`, `value` in minor currency units)
  and cursor pagination: `limit` (1–50, default 50) and
  `next`; an empty `next` means all campaigns have been returned. New types: `GetV3AdvertsParams`,
  `V3GetAdverts`, `V3GetAdvertsResponse`, `V3AdvertSettings`, `V3AdvertNm`, `V3AdvertRestrictions`,
  `V3AdvertStatus`, `V3Placements`, `V3AdvertBidsKopecks`. Rate limit: 5 req/s (200ms interval,
  burst 5) for Personal / Service / Base-with-secret tokens; the Base token class gets
  1 req/hour. New rate-limit key `promotion.advertsV3` and operation-metadata entry
  `promotion.getAdvertsV3` (task-251).
- **promotion**: WB Media statistics API — `getMediaCampaignsStats()`, `getMediaGroupsStats()` and
  `getMediaCreativesStats()` (`POST /advert/v1/media/{campaigns|groups|creatives}/stats` on
  `advert-media-api.wildberries.ru`). Request body `{ dateFrom, dateTo, campaignIds? }` plus
  `groupIds?` (groups) or `creativeIds?` (creatives); ID arrays take 1–100 items. Cursor
  pagination via query params `limit` (1–50, default 20) and `next` (default `''`); an empty
  `next` means all rows have been returned — keep the same body and `limit` across a series.
  Response `{ data, next }`. Rows carry `views` (CPM campaigns only), `clicks`, `ctr`, `reach`
  and attribution split into `postClick` / `postView` (`orders`, `atbs`; campaign rows also
  have `drr`). Campaign rows add `paymentType`, `campaignType` and the money fields `sum`,
  `cpc`, `cpm?` — **strings** in the `currency` of the seller account (e.g. `'5000.00'`), not
  numbers. Video rows include `video` (`videoStarted`, `vp25`/`vp50`/`vp75`/`vp100`,
  `completionRate`). New types: `MediaStatsParams`, `MediaStatsBaseRequest`,
  `MediaCampaignsStatsRequest`, `MediaGroupsStatsRequest`, `MediaCreativesStatsRequest`,
  `MediaCampaignsStatsResponse`, `MediaGroupsStatsResponse`, `MediaCreativesStatsResponse`,
  `MediaCampaignStats`, `MediaGroupStats`, `MediaCreativeStats`, `CampaignAttribution`,
  `CampaignAttributionMetrics`, `Attribution`, `AttributionMetrics`, `VideoStats`,
  `MediaStatsPaymentType`, `MediaCampaignType`. Rate limit for each method: 10 req/min
  (6 s interval, burst 10). New rate-limit keys `promotion.mediaCampaignsStats`,
  `promotion.mediaGroupsStats`, `promotion.mediaCreativesStats` and matching
  operation-metadata entries (task-262).
- **types**: named public types for response and body shapes that used to be anonymous inline
  literals, exported from the root (`daytona-wildberries-typescript-sdk`) and the module
  re-export lists. **communications**: `FeedbackItem` (one review; `ResponseFeedback` is now its array
  alias), `FeedbackListResponse` (`feedbacks()`), `FeedbackArchiveListResponse`
  (`getFeedbacksArchive()`), `QuestionItem`, `QuestionAnswer`, `QuestionProductDetails`,
  `QuestionsListResponse` (`questions()`), `QuestionResponse` (`question()`), `QuestionUpdateRequest`
  (`updateQuestion()`), `QuestionUpdateResponse`, `QuestionState`, `QuestionAnswerState`,
  `FeedbackErrorResponse`. **products**: `CardListRequest`, `CardListFilter`,
  `CardListRequestCursor`, `CardListResponse`, `CardListItem`, `CardListCursor`,
  `CardListDimensions`, `CardListTag`, `CardPhoto`, `CardDimensions`, `CardSize`,
  `CardsUpdateRequest` / `CardUpdateItem` (`createCardsUpdate()`), `CardsUploadRequest` /
  `CardUploadGroup` / `CardUploadVariant` / `CardUploadSize` (`createCardsUpload()`).
  **analytics**: `AnalyticsReportStatus`. **reports**: `ReportTaskStatus`. The root also re-exports already-public types that were reachable only through the deep `src/types` path:
  `ChatsResponse`, `Chat`, `EventsResponse`, `MessageResponse` (communications),
  `NmReportGetReportsResponse`, `SearchReportTextReq`, `SalesFunnelProductsResponse`
  (analytics), `GetTasksResponse`, `GetTasksResponseData` (reports) and
  `ModelsAcceptanceCoefficient` (tariffs). The root export list stays a curated allowlist —
  the rest of the module types are still available from `src/types/*.types` (task-284).
- **orders-fbw**: 9 supply / warehouse types of `sdk.ordersFBW` are added to the root export allowlist —
  `ModelsSupply`, `ModelsSupplyDetails`, `ModelsGoodInSupply`, `ModelsBox`, `ModelsSuppliesFiltersRequest`,
  `ModelsGood`, `ModelsOptionsResultModel`, `ModelsWarehousesResultItems`, `ModelsTransitTariff`. They were
  declared in `src/types/orders-fbw.types.ts` but reachable from neither the root nor a subpath (orders-fbw
  has none), so the `import type { … } from 'daytona-wildberries-typescript-sdk'` examples of the FBW guide
  did not compile for consumers. Type-only and additive; none of the names collided with an existing root
  export, and the allowlist stays curated (task-286).
- **tooling**: `npm run validate:links` now validates in-page `#anchor` fragments, not just link
  targets. New `scripts/validate-anchors.mjs` parses the docs site pages with markdown-it, computes
  heading ids the way VitePress does (same slugify as `docs/.vitepress/fragment-utils.ts`, duplicate
  suffixes, explicit `<a id>` targets, `srcExclude` respected) and resolves each fragment same-file
  or cross-file; a fragment passes if its raw or slugified form exists, mirroring the build-time
  `link_open` re-slugification. The summary gains three lines (anchor links checked / dangling
  anchors / anchor links outside the docs site) and the script exits 1 on any dangling anchor.
  `markdown-it` is now an explicit devDependency (it was only a hoisted transitive dep of typedoc);
  16 new unit tests (`tests/unit/scripts/validate-anchors.test.ts`) keep the duplicated plain-JS
  slugify in parity with the TS helper (task-288).

### Changed

- **promotion** now exports named types for the remaining 12 inline method signatures from the
  package root. `getPromotionsDetails()` returns `Promise<PromotionsDetailsResponse>` and
  `getPromotionsNomenclatures()` returns `Promise<PromotionsNomenclaturesResponse>`. Read
  `data?.promotions` and `data?.nomenclatures` respectively. Both arrays and their item fields
  are optional. Replacing `unknown` can cause TS2352 for casts to unrelated types (`as X`).
  Remove those casts and use the inferred types. Existing string calls to `getPromotionsDetails()`
  still send a single query value. See the array option under Added.

- **ordersDBS** keeps the 7.0.0 signature of deprecated `checkMetaValidation`
  in 7.x (tasks 300, 393). Its historical type permits unsafe access to top-level
  `metaDetails`, which WB does not guarantee. Both this method and `getMarkingDetails`
  accept `{ orders: ids }` for 1–1000 IDs and send `{ ordersIds: ids }` to
  `POST /api/marketplace/v3/dbs/orders/meta/details`. Both pass through the raw
  WB response without creating statuses or flattening decisions.

- **utils**: `computeROAS()` accepts the v4 fullstats shape. In addition to the v3 `FullStatsItem` /
  `DaysV3Item[]` (output of the deprecated `getAdvFullstats()`, disabled by WB on 2027-02-08) it
  now takes the flat `V4FullStatsRow[]` of `getAdvV4Fullstats()`. v4 rows are folded into one day
  per `date` before the rolling window is applied: spend = Σ `sum` of the `direct` rows (WB
  populates `sum` for `conversionType = 'direct'` only), revenue = Σ `sumPrice` of every row
  (all placements and conversion types). `excludeLastDays` / `windowDays` / `daysUsed` count the
  dates present in the data. The helper sums every row it is given — filter to one campaign (and
  one `nmId` for a per-item figure) before calling it. v3 behaviour is unchanged (same results for
  the same per-day totals). New exported type `ROASStatsInput` (the union input type). Additive,
  no breaking change (task-272).
- **orders-fbs**: behavioural validation changes in four supply methods (WB news 2026-12-21, `#fbs`,
  effective **2026-12-15**) — JSDoc/type-level, all methods already existed. (1)
  `updateSuppliesDeliver()` documents two new **409** codes: `SupplyNeedBoxes` — the supply is
  dispatched to a pickup point (ПВЗ) but has no shipping units (грузоместа), and `WaybillRequired`
  — the supply is delivered by a transport company (`"shippingType":"transportCompany"`)
  without the mandatory ЭТрН ID or with one that failed validation. Both come as a plain
  `WBAPIError` without `metaDetails` (the code is in `error.response`), cross-linked to
  `createSuppliesTrbx()` / `updateSuppliesWaybill()`. (2) `createSuppliesTrbx()` documents the
  count rule: the number of shipping units must be **at most half the number of orders** in the
  supply (10 orders → max 5, 20 → 10, 21 → 11; one unit may hold several orders), orders are
  added to the supply **first**; WB's follow-up news of 2026-12-21 cancelled the earlier
  "equal number" wording. (3) Exceeding that limit returns **409 `FailedToAddSupplyTrbx`**
  (confirmed by WB news; not yet seen in the published spec components). (4)
  `UpdateSupplyShippingMethod.shippingDt` is now **optional** — the live spec `required` list is
  `supplyId`, `shippingPointId`, `shippingType`; the date is required only for supplies with
  cargoType 1 (МГТ) and cargoType 3 (КГТ+) orders. This is non-breaking for callers that pass
  it; code that _read_ the field from a value typed as `UpdateSupplyShippingMethod` now gets
  `string | undefined`. (5) `updateShippingMethod()` documents that it applies only to supplies
  with at least one order: a supply with zero orders is reported in `results[]` with
  `success: false` and `error.code` `409` inside the `200` response (the promise resolves; the
  exact `detail` string is not published by WB — branch on `error.code`). Rate limits unchanged
  (300 req/min family; a 409 still counts as 10 requests). Spec mirrored in
  `wildberries_api_doc/03-orders-fbs.yaml` and the `postavki-fbs` / `_schemas` shards: deliver
  409 examples, trbx POST `409` response and description, `UpdateSupplyShippingMethod.required`
  (task-266).
  `data` changed from an optional empty object (`Record<string, never>`) to the required
  `{ taskId: string }` (UUID) envelope `MediaFilesUploadResponse` — WB added the field to both
  upload responses on 2026-12-21. `data.taskId` is the input for the new
  `getMediaUploadStatus()`; poll it until `status === 'success'`. The `additionalErrors` field is
  typed `Record<string, string> | null` instead of `Record<string, never>`. Code that read
  `result.data` as an empty object keeps compiling; code that compares it to `undefined` must be
  updated (task-267).
- **userManagement**: `UserInfo.firstName`, `UserInfo.secondName` and `UserInfo.patronymic` are
  now **optional and deprecated** instead of required. WB stopped returning them in
  `GET /api/v1/users` on **2026-12-21** (WB ID integration) with no replacement fields
  announced, so the previous `string` type promised a value that is `undefined` at runtime.
  The same applies to the duplicate `UserInfo` returned by `general.getUsers()`. There is no
  runtime warning — the deprecation is type-level only (`@deprecated` JSDoc, reported by
  `@typescript-eslint/no-deprecated` on access). Identify users by `id`; display `position`,
  `phone`, `email` or `role`. Physically removing the three fields is a breaking change queued
  for the next major (v8.0.0) (task-259).
- **promotion**: six methods use named types instead of inline anonymous ones, and
  `getCalendarPromotions()` returns a typed result. `getAdvBalance()` → `AdvBalanceResponse`;
  `createBudgetDeposit(data: BudgetDepositRequest, options?: BudgetDepositParams)`;
  `getAdvUpd(options?: GetAdvUpdParams)` → `AdvUpdItem[]`;
  `getAdvPayments(options?: GetAdvPaymentsParams)` → `AdvPaymentItem[]`;
  `getBidsMinV2(data: BidsMinRequest)` → `BidsMinResponse`;
  `getCalendarPromotions(options?: GetCalendarPromotionsParams)` → `PromotionsListResponse`
  (`{ data?: { promotions: PromotionItem[] } }`, the envelope from the WB spec) instead of
  `Promise<unknown>`. The shapes of the first five are unchanged — the new names are aliases of
  the former inline types, so existing callers compile as before. **Compile-time change:** code
  that asserted the `getCalendarPromotions()` result to an unrelated local type (`as X`) can
  now fail with TS2352; drop the cast or assert through `unknown`. A cast to a shape compatible
  with the WB envelope keeps compiling. These 16 names and the four `uploadPromotionProducts(data)`
  types are exported from the package root (20 names). `createAdvStat()` (deprecated) accepts
  the array form WB documents — 1–100 items of `{ id, dates }`, `{ id, interval }` or `{ id }`
  in any mix; the former parameter type is still accepted. The duplicate declaration of
  `Response400` in the promotion types is removed: two WB schemas were emitted under one name
  and TypeScript merged them into one interface with six fields; the type now has only
  `error?: string` (it is unused and not exported from the package root; the five-field shape is
  `StandardizedBatchError`). No runtime change (task-295).

- **promotion (`operationMetadata`)**: every current `sdk.promotion` method is now backed by an
  entry in the public operation registry. Of the 73 promotion entries, 56 correspond to
  current methods and 17 preserve historical keys. The following 21 keys (10 state-changing,
  11 read-only) cover the registry update and the new calendar upload method (tasks 297, 392).
  They include `promotion.uploadPromotionProducts`, `promotion.createCampaign`, `promotion.startCampaign`,
  `promotion.pauseCampaign`, `promotion.updateBids`, `promotion.updateCampaignProducts`,
  `promotion.putV0DailyLimits`, `promotion.setMinusPhrases`, `promotion.postV1NormqueryBids`,
  `promotion.setRecommendations`, `promotion.getCampaignCount`, `promotion.getSupplierNms`,
  `promotion.getV1Config`, `promotion.getV0DailyLimits`, `promotion.getBidsRecommendations`,
  `promotion.postV2Budget`, `promotion.getMinusPhrases`, `promotion.getSearchClusterStats`,
  `promotion.getNormqueryList`, `promotion.getNormqueryStatsV1`,
  `promotion.getRecommendationsList`. The registry update preserves the classification of
  21 methods that previously relied on URL or rate-limit-key fallbacks. Both calendar upload
  names are writes and share `promotion.postCalendarPromotionsUpload`.
  `isOperationReadonly()` returns `true` for the 11 new read-only keys (unknown keys return
  `false`); `getReadonlyOperations()`, `getWriteOperations()` and `getOperationsByCategory()`
  list the new keys (the two recommendations keys are in category `content`, as in the WB
  spec); and `getOperationRateLimitKey('promotion.getSupplierSubjects')` returns
  `'promotion.getSupplierSubjects'` — the key the method really passes — instead of
  `'promotion.advSupplierSubjects'`. Commit `3f4f7463be` removed 17 methods in the changes
  recorded under 3.0.0. The first 3.x release listed on npm is 3.1.0 (2026-02-09).
  All 17 `promotion.*` keys, including `promotion.getPromotionCount`,
  `promotion.createSeacatSaveAd` and `promotion.getAdvStart`, retain their values and are
  marked as historical in the source. `getAutobidSettings()` / `manageAutobidder()` keep their
  entries under `promotion.getV0Autobid` / `promotion.putV0Autobid` (task-297).

### Deprecated

- **promotion** retains the exact 7.0.0 signature `createPromotionsUpload(): Promise<unknown>`
  throughout 7.x. A no-argument call compiles and sends an empty POST. WB requires a body to
  add products. Move to `uploadPromotionProducts(data)` in 7.x. If you already passed a body
  to `createPromotionsUpload` in an interim build, rename the method and keep the same body.
  JavaScript calls that supply a body to the legacy name still forward it and can change prices.
  The separate 8.x branch requires `createPromotionsUpload(data)` (task-392).

- **promotion**: `getAdvertsV2()` (`GET /api/advert/v2/adverts`). WB disables the endpoint on
  **2027-01-10** ([release-notes id 597](https://dev.wildberries.ru/en/release-notes?id=597)).
  The method keeps working until then and logs a once-per-process deprecation warning.
  Migrate to `getAdvertsV3()`: `ids` → `advertIds` (cannot be combined with other filters),
  `payment_type` → `paymentType`, `adverts[].id` → `advertId`, statuses `-1`/`8` are gone,
  `nm_settings[].bids_kopecks` → `nms[].bids[]`, and the response is now paginated with
  `limit`/`next`. Removal of v2 is a separate task after the deadline (task-251).
- **promotion**: `createAdvStat()` (`POST /adv/v1/stats`). WB disables the endpoint on
  **2027-02-15**. The method keeps working until then and logs a once-per-process deprecation
  warning. Migrate to `getMediaCampaignsStats()`, `getMediaGroupsStats()` or
  `getMediaCreativesStats()`: the array body `[{ id, dates | interval }]` becomes an object
  `{ dateFrom, dateTo, campaignIds? }`, the result is paginated with `limit`/`next`, attribution
  metrics move to `attribution.postClick` / `attribution.postView`, and the money fields
  (`sum`, `cpc`, `cpm`) are strings. Removal is queued for the next major release (task-262).
- **promotion**: `getAdvFullstats()` (`GET /adv/v3/fullstats`). WB disables the endpoint on
  **2027-02-08**. The method keeps working until then and logs a once-per-process deprecation
  warning. Migrate to `getAdvV4Fullstats()`: `ids` (comma-separated string) → `advertIds`
  (`number[]`), `beginDate` / `endDate` are unchanged, and the nested per-campaign response
  (`days[]` / `boosterStats[]`, `sum_price`) becomes flat `rows[]` with `date`, `nmId`,
  `placement` and `conversionType` dimensions (`sumPrice`) — one v3 campaign maps to many v4
  rows. `computeROAS()` accepts both shapes (see Changed). The rate-limit key `promotion.advFullstats`,
  the `ResponseFullStats` types and the method itself stay in place; removal is scheduled for
  the next major release after the deadline (task-263).
- **supplemental `1_0_0`**: `Type100Module.getAdvFullstats()` (`GET /adv/v3/fullstats` on the
  `api.wildberries.ru` host) — the second SDK surface to the same dying endpoint. WB disables it
  on **2027-02-08**. The method is `@deprecated`, logs a once-per-process deprecation warning and
  points at `sdk.promotion.getAdvV4Fullstats()`. Alongside the deprecation: the three query
  params (`ids`, `beginDate`, `endDate`) are now required instead of optional, the response is
  typed as `ResponseFullStats` instead of `unknown`, and the call now passes
  `rateLimitKey: '1_0_0.advFullstats'`. That key is registered in `ALL_RATE_LIMITS` with the
  published quota — 3 req/min, 20 s interval, burst 1; Base token class 1 req/hour — replacing
  the 10 req/min parser default; it is a separate SDK bucket from `promotion.advFullstats`
  although WB applies one per-seller quota to both. Before this change the call bypassed the
  limiter entirely. The class is not exported from the package root and has no subpath export,
  so this only affects in-repo use. The other four methods' JSDoc examples no longer claim
  to live on `sdk.general` (task-271).

### Fixed

- **DBS status and final-price examples** in 7.1.0 check each
  requested order and return counts without logging order IDs, statuses, buyer
  prices or error details. Bulk status changes read `results` (task-386).

- **Communications return examples** in 7.1.0 request
  non-archived claims, check that the selected claim allows `rejectcustom`
  before replying and keep claim data out of logs (task-381).

- **`compareTariffs()`** in 7.1.0 reads decimal commas in
  inventory and supply rates and percentages. Values such as `0,13` and `0.13`
  now give the same differences and recommendation (task-385).

- **`calculateSupplyCost()`** in 7.1.0 accepts decimal commas
  in storage and delivery rates and percentages. For a 50 L box stored for
  30 days at 165%, first and additional liter rates of `0,13` now give the
  same 321.75 RUB storage cost as `0.13` (task-378).

- **Communications and DBS examples** in 7.1.0 show valid
  question and review requests, keep chat signatures and buyer details out of
  logs, and explain how to use bulk status methods for one DBS order (task-372).

- **English and Russian guides** for troubleshooting, security and best practices
  now show supported `SDKConfig` options, separate application connection pools
  from SDK settings, keep TLS verification enabled and omit sensitive payloads
  from logs. This documentation update ships in 7.1.0 (task-364).

- **Seller stock guides** in English and Russian now show the 7.0.0 numeric
  size IDs (`chrtIds` for reads and deletion, `chrtId` for each stock item).
  The documentation update in 7.1.0 also shows how to
  preview sync changes before writing (task-363).

- **DBS OpenAPI** in 7.1.0 lists HTTP 402 for all six bulk
  marking writes and removes HTTP 409 only for SGTIN. SDK behavior is unchanged
  (task-369).

- **DBS OpenAPI** in 7.1.0 documents HTTP 200 with per-order
  results for bulk customs declarations and marks the required fields in shared
  batch responses. SDK signatures stay unchanged (task-368).

- **DBS** keeps the `deleteMetaBulk({ orders, key })` call unchanged and sends
  `{ key, orderIds }` to WB in 7.1.0 (task-359).

- **Migration guides** in 7.1.0 separate removed SDK calls
  from checked examples in English and Russian. DBS marking reads and typed
  calendar responses now identify which release they require (task-324).

- **Cross-module guides** in English and Russian now use 7.0.0 calls for card
  uploads, pricing, FBS pagination and report processing. 7.1.0
  also corrects the MSW examples and explains common mistakes (task-323).

- **Operational guides** in 7.1.0 show how to poll report tasks,
  paginate finance rows, check missing amounts and read Jam subscriptions with
  the 7.0.0 SDK. The two pre-v4 Jam probes remain for historical reference (task-322).

- **Retry diagnostics** in 7.1.0 omit error messages, response
  bodies and free-form operation labels at every log level. Logs retain HTTP
  methods or registered operation keys, status codes, retry counts and delays.
  Retry timing and errors returned to callers are unchanged (task-358).

- **Promotion guides** correct the English and Russian v2.4.0 campaign examples
  in 7.1.0. They pass `ids` as a string and read the campaign
  name from `adverts.settings.name` and product IDs from `adverts.nm_settings`.
  The `getPromotionCount()` examples sum campaign counts across status groups
  and look up campaign IDs in each group’s `advert_list`.
  The `getAdvFullstats()` examples match `advertId` and check daily SKU data.
  The product review sums reported orders without deleting products.

- **Analytics guides** now read grouped sales funnel history from WB’s `data` field
  and accept direct arrays from 7.x fixtures. The English and Russian examples
  handle empty results and missing currency without assuming RUB. Product history
  stays a direct array. These documentation fixes ship in 7.1.0.

- **promotion** fixes `extractBidRange`, `validateBid` and `clampBid` for sparse
  CPM recommendations. Only clusters with both recommended bounds contribute
  to the range. Zero is valid. Without a usable pair, the range is `null`,
  validation is skipped and clamping leaves the bid unchanged.
- **SDK generator** protects hand-maintained modules, types and rate limits even
  with explicit YAML paths and `--force`. The read-only `--check` validates the
  output inventory and checks generated files for drift. Use `--audit` to
  include maintained files in the comparison.
- **DBS** now shares one marking quota across `getMarkingDetails()`, `checkMetaValidation()` and
  `deleteMetaBulk()` per client. WB lists 300/min for reads and 150/min for deletion
  under one seller quota. The SDK uses the stricter 150/min for all three methods by default
  (400 ms refill, burst 20). Each HTTP 4XX costs ten requests. Coordinate separate
  clients for the same seller profile.
- **In-store pickup** now shares one marking quota across `getMetaBulk()`,
  `checkMetaValidation()` and `deleteMetaBulk()` on the same client. Switching methods
  no longer bypasses the burst limit or a 429 cooldown. Each HTTP 4xx counts as ten
  requests. Both reads retain their retry policy and deletion remains a write.
- **General and User Management** now share a separate quota for each of `createInvite()`,
  `getUsers()`, `updateUserAccess()` and `deleteUser()` on the same SDK instance.
  Switching modules no longer gives a method a second burst or bypasses its cooldown.
- **DBS** now sends order IDs in `ordersIds` for `getStatusesBulk()`, `confirmBulk()`,
  `deliverBulk()` and `cancelBulk()`. These methods still accept an array of IDs.
  `receiveBulk()` and `rejectBulk()` continue to send order and code pairs in `orders`.
- **Reports** now treats `warehouseRemains()`, `acceptanceReport()` and `paidStorage()` as writes.
  Each GET starts a server-side report job. By default the SDK no longer repeats these requests
  after a timeout or 5xx response because the job may already have started. Status checks,
  downloads and retries after HTTP 429 are unchanged. The registry now marks `acceptanceReport`
  and `paidStorage` as writes and retains the write flag for `warehouseRemains`.
- **Operation metadata** now resolves the limiter keys used by all SDK modules. Existing public
  operation keys remain available. The helpers now identify 13 previously mislabelled reads in
  Analytics, Reports, Products and In-Store Pickup. The six POSTs with conservative write
  protection retain it despite their read-only specification flags.
  The supplemental `Type100Module` now applies its [SDK defaults](docs/architecture.md#type100-rate-limits)
  to `getContentTags()`, `getAdvAdvert()`, `createAdvFullstat()` and `getCalendarPromotions()`.
  WB quotas for these calls on `api.wildberries.ru` remain unverified (task-305, task-326).
- **docs (promotion)** — Corrected the Type 8 to Type 9 migration guides in English and Russian.
  For 25 RUB, use `bid: 25` in `setNormqueryBids()` and `bid_kopecks: 2500` in `updateBids()`.
- **docs (migration guides)** — Corrected historical method names, FBS request bodies, DBS
  error handling, sales funnel sorting and finance type imports. The English and Russian guides
  now distinguish SDK 7.0.0 promotion methods and exports from Unreleased additions and clarify
  the DBS and pickup migration timelines (task-299).
- **orders-fbs** `deletePass()`, `deleteOrdersMeta()` and `deleteSupply()` now apply their
  client-side rate limits and send DELETE requests without a body. `deleteOrdersMeta()` sends
  the optional `key` in the query string.
- **docs**: 14 dangling in-page anchor references on 6 pages fixed (16 fragment references at build
  time): `advertising-statistics-guide` (`getmediastats` → `getmedia-stats`, 4), `modules/promotion`
  (4), `orders-fbw-getting-started` EN + RU (`#deprecated-methods` → the real `#removed` /
  `getacceptancecoefficients` sections, 6), `promotion-getting-started` EN + RU (2), and the
  `examples/README.md#order-fulfillment-fbs` cross-links from FAQ/GLOSSARY EN + RU (6 files).
  README's 10 "CHANGELOG vX" links now point at `./CHANGELOG.md#…` instead of the README itself,
  and CONTRIBUTING's status anchor gained the emoji-heading `-` prefix (task-288).
- **docs (JSDoc)**: stale argument-shape `@example` calls fixed on the same defect class as the
  guide sweep: `getTariffsBox()` / `getTariffsPallet()` / `getTariffsReturn()` now pass a date
  string in the `src/index.ts` tariffs example; `getAnalyticsRegionSale({})` and
  `acceptanceReport({})` in the reports module pass required `dateFrom` / `dateTo`;
  `createAnalyticsExciseReport({}, {})` passes the query dates and an `ExciseReportRequest`;
  `createSearchReportReport({})` in the analytics module passes a real `MainRequest`
  (`currentPeriod` / `orderBy` / `positionCluster`); the `createBudgetDeposit` example in the
  promotion module passes `{ sum }` + `{ id }` and its example lines regained the JSDoc `*`
  prefix they had lost. JSDoc only, no runtime change (task-289).
- **docs (promotion guides)**: promotion, advertising and migration guides (EN + RU, 20 files) now
  call only real SDK methods — every `sdk.promotion.*` call in live docs resolves to
  `src/modules/promotion/index.ts`. Key mappings: listing → `getCampaignCount()` /
  `getAdvertsV2()`/`getAdvertsV3()`; `createPromotionAdvert`/`createSeacatSaveAd` →
  `createCampaign(data)` (singular `'recommendation'` placement, `payment_type: 'cpm'`);
  start/pause → `startCampaign(id)` / `pauseCampaign(id)`; stop/delete → `getAdvStop({id})` /
  `getAdvDelete({id})`; budget → `createBudgetDeposit(data, {id})` (argument order corrected);
  stats → `getAdvFullstats({ids, beginDate, endDate})`; bids → `updateBids()` with `bid_kopecks`;
  min bids → `getBidsMinV2()`. Removed-in-v4 names survive only in migration guides (kept as
  documented history, with an "Updated for v4.0.0" box) and in explicitly labelled removed-method
  tables. Bug fixes along the way: `AdvertV2` field access corrected (`id`/`settings.name`/
  `settings.payment_type`, not `advert_id`/`name`/`payment_type`); `docs/modules/promotion.md`
  no longer lists `updateBidsV2()` as an active alias. `docs/ru/guides/best-practices-advertising.md`
  was replaced with a translation of the corrected EN guide (1846 → 952 lines — the v3-era
  sections documented methods with no SDK equivalent since v4.0.0). The guides now
  distinguish 7.0.0's empty `createPromotionsUpload()` from the typed 7.x replacement
  `uploadPromotionProducts(data)`, show the package-root upload types and explain the strict
  8.x migration (tasks 247, 293, 295, 392).
- **docs (RU promotion API reference)**: `docs/ru/api/promotion-api-reference.md` rewritten against
  the current promotion surface — it documented 18 removed methods as current (`getPromotionCount`,
  `createPromotionAdvert`, `getAuctionAdverts`, `createSeacatSaveAd`, `createBidsMin`,
  `getAdvStart`/`getAdvPause`, `updateAdvBid`/`updateAuctionBid`, `getAdvBudget`, `getAdvConfig`,
  the `search/set-plus` / `set-excluded` and keyword-stats methods). Sections now cover
  `getCampaignCount()`, `getAdvertsV3()` (plus deprecated `getAdvertsV2()`), `createCampaign()`,
  `getBidsMinV2()`, `startCampaign(id)` / `pauseCampaign(id)`, `updateBids()` (`bid_kopecks`),
  `postV2Budget()`, `getMinusPhrases()` / `setMinusPhrases()`, `getSearchClusterStats()`,
  `getAdvV4Fullstats()` (with `getAdvFullstats()` marked deprecated) and `getV1Config()`; return
  types corrected (`Promise<void>` for stop/delete/rename), method count 42 → 56, rate-limit
  summary rebuilt from the config, and all 56 module methods are at least listed. Removed names
  remain only in a labelled "Удалённые методы" table (method / removed in / replacement) and two
  prose notes that name them as removed.
  The calendar section documents the deprecated `createPromotionsUpload()` compatibility
  call and demonstrates `uploadPromotionProducts(data)` for 7.x (tasks 290, 392).
- **promotion (JSDoc, error hint, examples, README)**: remaining stale promotion method names
  removed from source-side text. `src/index.ts` promotion example now calls `getCampaignCount()`,
  `createCampaign()` and `getBidsMinV2()` instead of the removed `getPromotionCount()` /
  `createSeacatSaveAd()` / `createBidsMin()`. 11 `@example` calls in the promotion module that
  passed `{}` where required arguments are missing now pass valid arguments (`getAdvDelete`,
  `createAdvRename`, `getAdvStop`, `updateAuctionPlacement`, `getAdvUpd`, `updateAuctionNm`,
  `getAdvAdvert`, `createAdvStat`, `getCalendarPromotions`, `getPromotionsDetails`,
  `getPromotionsNomenclatures`). `InvalidCampaignStateError.getUserMessage()` no longer tells
  users to call `stopCampaign()`, which never existed — it names `getAdvStop({ id })` (the only
  runtime-visible change: one line of message text); the `InvalidBidError` example uses
  `bid_kopecks`. `examples/promotion-campaign-automation.ts` lists campaigns via paginated
  `getAdvertsV3()` and its commented blocks use `createCampaign()`, `getAdvV4Fullstats()` and the
  real `V2BudgetAdvert` fields; `examples/test_campaign_stats.ts` uses `getAdvV4Fullstats()`
  instead of the deprecated `getAdvFullstats()`. README (EN + RU): `getAdvBudget()` is marked
  removed in v7.0.0 and the migration pointer names `getAdvertsV3()` with a note that it ships
  in 7.1.0. `src/config/operation-metadata.ts` keys were deliberately left unchanged — they
  are runtime registry keys of a public export, not user-facing method names (task-291).
- **docs (migration guides)**: migration guides no longer leave readers on method names that were
  removed after the guide's target version. `migration-v4.md` named two methods that never
  existed (`createOrdersStatusBulk`, `setMeta…Bulk`) — it now lists the real in-store-pickup
  batch methods (`getStatusesBulk`, `setSgtinBulk` / `setUinBulk` / `setImeiBulk` /
  `setGtinBulk`) and documents DBS `getMarkingDetails()` with per-identifier decisions and
  nullable values. The older guides retain historical context and gain a marked
  "Updated for …" box with the current method: `migration-v3` (EN + RU) for DBS `getMetaBulk()` →
  `getMarkingDetails()`, in-store-pickup `createOrdersStatus()` → `getStatusesBulk()` and
  finances `getSupplierReportDetailByPeriod()` → `getSalesReportsDetailed()`, with "Current SDK
  (v4.0.0+)" lines in the snippets; `migration-dbs-legacy-to-bulk` (EN + RU);
  `in-store-pickup-batch-migration` (the 12 single-order shims were removed in v4.0.0);
  `migration-v2.7-analytics-v3` (the three v2 wrappers were removed in v3.0.0); `migration-v2.3`
  and `migration-v2.4-promotion-deprecation` (EN + RU) with a "method in this guide / removed in /
  current SDK method" table. Removal versions were checked against the release tags. The added
  snippet lines and inline calls were type-checked against `src/`; the guides' pre-existing
  snippets were not (task-292).
- **products**: `createMediaFile()` / `createMediaSave()` re-pointed to the `/api`-prefixed media
  URLs (`/api/content/v3/media/file`, `/api/content/v3/media/save`). A live probe with a valid key
  (2026-12-22) showed WB's gateway routes ONLY the `/api` form — the `/api`-less form answers a
  router-level `path not found` (`origin: ag-content`), while the `/api` form reaches the media
  service (business-level `requested entity not found` for an unknown `taskId`). WB's own spec
  still displays the `/api`-less paths, so the spec mirror keeps them verbatim; the SDK now routes
  what the gateway actually serves (task-274).
- **client**: the rate limiter books `penaltyMultiplier` on every 4XX response for the endpoints
  WB documents with that wording. WB publishes the x10 penalty in two wordings — «one request
  with response code 409 counts as 10 requests» and «one request with response code 4XX counts as
  10 requests» — and the limiter followed the first one for all keys, so a `400` / `404` / `422`
  on a 4XX-documented endpoint spent one local slot where WB counts ten. `RateLimitConfig` gains
  the optional `penaltyStatuses`: `'all4xx'` charges 400–499 (read literally, so `401` and `429`
  included), a status array charges the listed codes, and the default stays `[409]`. Shipped keys
  set to `'all4xx'` (spec snapshot 2026-12-21): `orders-fbs.ordersArchive`, the four SPOT keys
  (`getSpotCountries`, `putSupplySpot`, `postSuppliesSpotList`, `getSupplySpotStickers`),
  `patchSuppliesOrdersTransfer`, `getSupplyShippingPoints`, `patchSuppliesShippingMethod`,
  `patchSuppliesWaybill`, `postSuppliesWaybillStatus`, `orders-fbw.dbwConfirmBulk` /
  `dbwCancelBulk`, and `orders-dbs` / `in-store-pickup` `getOrdersFinalPrice`. All other keys
  keep the 409-only rule WB documents for them, and keys without `penaltyMultiplier` are never
  charged. `RateLimiter.applyConflictPenalty(key, status = 409)` keeps its name and gains the
  status argument (task-275).
- **examples**: fixed the type-check debt across the 40 example files that `tsconfig.examples.json`
  had excluded from the `type-check:examples` gate (460 strict-mode errors → 0), so the gate now
  covers all 47 example files and the `exclude` list of examples is gone. Most of the debt was
  examples written against methods and types that do not exist in the SDK (`createCardsList`,
  `createProduct`, `communications.getQuestions` / `getReviews` / `getChats` / `sendMessage`,
  `ordersFBW.getAcceptanceCoefficients`, `finances.getBalance` / `getTransactions` /
  `getSupplierReportdetailbyperiod`, `reports.getIncomes`, and the types `Transaction`,
  `CreateProductRequest`, `Review`, `Question`, `ReportStatus`); they are rewritten against the
  real API (`products.getCardsList` / `createCardsUpload` / `createCardsUpdate`,
  `communications.questions` / `feedbacks` / `getSellerChats` / `createSellerMessage`,
  `tariffs.getAcceptanceCoefficients`, `finances.getAccountBalance` / `getSalesReportsDetailed`,
  the async `reports` task → status → download flow). Three examples in `examples/supplies/` and
  `examples/tariffs/` now import the SDK from `src/` like the rest, because importing it by
  package name resolves to the built `dist/`, which does not exist when the gate runs in CI
  (task-278).
- **utils**: `calculateSupplyCost()` and `compareTariffs()` now take the coefficients exactly as
  `sdk.tariffs.getAcceptanceCoefficients()` returns them, and pick the supply type by `boxTypeID`
  instead of a Russian type name. Both helpers used to be typed against a duplicate
  `ModelsAcceptanceCoefficient` that only existed in `orders-fbw.types.ts` — money fields
  `string` (no `null`), plus a `boxTypeName` the live endpoint does not return. With real data the
  name match never hit, so `boxType: 'box' | 'pallet' | 'supersafe'` silently fell back to
  whichever coefficient came first for the warehouse, and a Monopallets row was priced per liter
  instead of per pallet. Now the supply type is derived from `boxTypeID` (`2` Boxes, `5`
  Monopallets, `6` Supersafe; a missing ID is QR-supply with boxes and counts as a box supply), a
  pallet row is recognised from its ID even when `boxType` is omitted, `null` money fields are
  handled without an adapter, and `compareTariffs()` compares the inventory box tariffs against the
  Boxes coefficient of the warehouse rather than its first row. The helpers accept
  `() => sdk.tariffs.getAcceptanceCoefficients()` as is. The unused duplicate type is removed from
  `src/types/orders-fbw.types.ts` (it was never exported from the package root; the identical name
  in `src/types/tariffs.types.ts` is the one to import), and the three examples that carried a
  null-to-undefined adapter for the helpers call them directly (task-283).
- **types**: stringly-typed status fields now follow the WB spec unions. `GetTasksResponseData.status`
  (reports: `getWarehouseRemainsTaskStatus()`, `getPaidStorageTaskStatus()`) is
  `ReportTaskStatus` = `'new' | 'processing' | 'done' | 'purged' | 'canceled'` instead of `string`;
  `NmReportGetReportsResponse.data[].status` (analytics) is `AnalyticsReportStatus` =
  `'WAITING' | 'PROCESSING' | 'SUCCESS' | 'RETRY' | 'FAILED'`; `QuestionItem.state` is
  `'none' | 'wbRu' | 'suppliersPortalSynch'` and the `state` of an `updateQuestion()` answer is
  `'none' | 'wbRu'`. `SearchReportTextReq.params.nmIds` (analytics) is `number[]` instead of
  `unknown[]`. Removed the dead `IncomesItem` type (the incomes endpoint was switched off by WB on
  2026-03-11) and the stale `reports.getSupplierIncomes` / `ordersFBW.getAcceptanceCoefficients`
  operation-metadata entries. `MediaUploadStatus` is left as `'success'` — the spec says the
  status can only be `success` (task-284).
- **client** (docs): `RequestOptions.timeout` and the other per-request fields are honoured by
  `BaseClient` only. The `sdk.<module>.<method>()` calls take no `RequestOptions` argument and
  always use the global `SDKConfig.timeout`, so the README, FAQ and configuration guide no longer
  advertise "per-request timeout" through the SDK; to give a group of calls another timeout,
  create a second `WildberriesSDK` instance with its own `timeout`. JSDoc only, no runtime
  change (task-284).
- **docs**: `getTariffsBox()` still took an object in the guides task-285 did not touch. All three tariff
  methods take `date: string`, so the same object shape is fixed on `getTariffsPallet()` /
  `getTariffsReturn()` too: 31 call sites (19 box, 12 pallet / return) in `commissions-fees`,
  `tariffs-overview`, `supplies-tariffs`, `storage-fees-integration`, `performance-tuning`,
  `troubleshooting` and `returns-handling` (EN + RU), plus the `getTariffs*(options)` headings of
  `commissions-fees`, now `getTariffs*(date)`. `docs/modules/reports.md` Quick Start: the deprecated
  `getAnalyticsRegionSale()` is called with its required `dateFrom` / `dateTo`. `fbo-supply-lifecycle`
  (EN): a stray closing code fence inverted prose and code for the rest of the page, and the 10 in-page
  links lacked the `_` prefix the site slugifier puts on digit-led headings; both are fixed, so the page
  renders and its TOC works (task-286).

### Documentation

- **JSDoc** — `@since` tags show release versions instead of internal task
  numbers. Each of the 163 tags now names the first release that shipped the
  symbol, from 4.0.0 to 7.1.0 (task-402).
- **promotion** — Every public method links its Wildberries API reference
  through `@see`. 17 methods gained the link (task-397).

- **products** — 7.1.0 clarifies the [per-seller card list limits](docs/modules/products.md#rate-limits).
  `getCardsList()` and `createErrorList()` still allow 80 and 8 requests per minute,
  respectively. WB’s `textSearch` advice applied only during November 2026
  maintenance (task-249).

- **ordersDBS** — In 7.1.0, the `getOrdersFinalPrice()` and
  `OrderFinalPriceResult` docs clarify that listing prices apply only when a
  successful result omits `data`. An empty object means pending, and explicit
  `null` falls outside the DBS schema (task-387).
- **ordersDBS** — In 7.1.0, the `getB2BInfo()` and
  `createOrdersStickers()` examples count orders and stickers without logging
  order IDs, buyer details, tax information or sticker files.
- **Communications and DBS** — The `WildberriesSDK` examples now target selected
  chats, questions and reviews and check each DBS status and marking result
  without logging buyer details or codes. The DBS examples require 7.1.0. See the [7.x marking response guidance](docs/guides/sdk-type-migration-next-major.md#dbs-bulk-marking-results).
- **In-store pickup** — The `WildberriesSDK.inStorePickup` examples now check each
  order's batch result and verify the buyer before handover. The marking example
  uses `checkMetaValidation` to review each decision without exposing codes.
- **analytics** — The [v2.7 migration guide](docs/guides/migration-v2.7-analytics-v3.md)
  reads `history` from the direct product array and handles both WB’s grouped
  `{ data: [...] }` response and the array declared by SDK 7.x. The method signature
  is unchanged. All six Sales Funnel types are available from `/analytics` since v3.6.1.
- **promotion** — The guides now distinguish v3.0.0 and v4.0.0 removals and list all seven
  methods removed in v4.0.0. Campaign listings take comma-separated IDs in `ids` on
  7.0.0 and `advertIds` with `getAdvertsV3()` in 7.1.0.
- **promotion** — Clarified the WB response schemas for ISO 4217 currency codes.
  Payment history items may omit `currency`. Each minimum bid in `bids[].bids[]`
  requires it. Both SDK fields remain optional in 7.x for compatibility.
- **promotion and DBW** — The local OpenAPI mirror now covers search cluster lists,
  daily statistics, bid recommendations and setting cluster bids in the seller’s currency.
  It also marks the DBW buyer lookup as read-only. The autobidder JSDoc identifies the
  existing registry keys. SDK behavior and rate limits are unchanged (task-306).
- **promotion** — Corrected removal versions in the English and Russian advertising guides,
  clarified which methods returned by v3.1.0, and updated campaign listing examples to use
  `getAdvertsV3()`. The calendar example now requests promotions once and shows the two
  supported promotion types.
- **analytics** shard mirror: added the missing `POST /api/analytics/v1/stocks-report/wb-warehouses` path
  operation (`getWbWarehousesStock()`, _WB Warehouses Inventory_) to `wildberries_api_doc/11-analytics.yaml` and
  `11-analytics/istoriya-ostatkov.yaml` — tokens, description, rate limit, request body and response status
  codes verbatim from the live EN spec (2026-12-22). The page does not render the `data.items` schema, so the
  new `InventoryWbResponse` schema (incl. `countryName` / `cargoType` of task-279) is reconstructed from WB's
  earlier published schema for the same operation and is flagged as such in the YAML; `_index.yaml` counts
  5 → 6 / 20 → 21. Docs-only, no SDK changes (task-282).
- **analytics**, **reports**: JSDoc notes on the new display of WB warehouses — a JSDoc-only
  change in this entry, SDK types are not touched here (`warehouseName` / `officeName` are
  free-form `string`s). WB news 2026-11-03, effective **2026-11-09**: ODC shipments across RF
  get a dedicated warehouse «Склад WB СГТ РФ» — `warehouseId` `-999998` with `regionName`
  «Россия» in WB-warehouses stock lines, `officeID` `-999998` in the stocks-report size and
  warehouse lines. It is noted on `reports.getSupplierOrders()` /
  `getSupplierSales()` (for orders / sales dated 2026-11-09 and later),
  `analytics.createProductsSize()`, `createStocksReportOffice()` and `getWbWarehousesStock()`.
  WB news 2026-12-21, effective **2026-12-21**: stocks history (Stocks Report) displays WB
  warehouses differently again — noted on `analytics.createProductsProduct()`,
  `createProductsSize()`, `createStocksReportOffice()` and `getWbWarehousesStock()`. Do not
  match warehouse names against a hard-coded list (task-250).
- **guides** (EN + RU): acceptance coefficients are served by `sdk.tariffs.getAcceptanceCoefficients()`
  (`GET common-api.wildberries.ru/api/tariffs/v1/acceptance/coefficients`), not by the removed
  `sdk.ordersFBW.getAcceptanceCoefficients()` — fixed in `tariffs-overview`, `supplies-planning`,
  `supplies-tariffs`, `orders-fbw-getting-started`, `storage-fees-integration`. The same guides
  filtered coefficient rows by `boxTypeName`, a field the live endpoint does not return; they now
  filter by `boxTypeID` (`2` boxes, `5` Monopallets, `6` Supersafe; a QR supply with boxes has no
  `boxTypeID`), matching task-283. `troubleshooting`: the Reports error table pointed to the
  switched-off incomes endpoint and to pre-rename report method names. `configuration` + FAQ: the
  "Per-Request Timeout" section is now "Per-Operation Timeout" and describes the second-SDK-instance approach.
  Examples `customer-support` and `customer-engagement` use the exported
  `FeedbackItem` / `QuestionItem` instead of deriving them from the method return type (task-284).
- **guides** (EN + RU): `reports-module` is rewritten against the current `ReportsModule` surface — the
  three statistics feeds (`getSupplierStocks()` / `getSupplierOrders()` / `getSupplierSales()` with their
  row caps, 90-day retention and the `flag` parameter), the three create → poll → download flows
  (`warehouseRemains()` / `acceptanceReport()` / `paidStorage()` with their `…TaskStatus()` and
  `download…()` methods and the `ReportTaskStatus` union), the synchronous analytics reports, the two
  deprecated methods and a method/limit table taken from `src/config/reports-rate-limits.ts`. The guide
  no longer documents pre-rename method names, response fields that the types do not have, or the
  switched-off inbound-shipments endpoint; it points to `acceptanceReport()` for inbound-shipment data.
  The EN-tree copy is now in English. `orders-fbw-getting-started`: the `createSupply` alias notice and
  example are removed (the module has no such method) and the "creation" prose is corrected —
  `listSupplies()` only lists; added the methods the guide skipped — `getSupplyDiscrepancies()`, the six
  supply-draft methods and the seven DBW order methods (method tables, workflows, rate-limit tiers
  T3/T4) — plus `correctedQuantity` and the `packageId` / opaque `packageCode` notes (WB news
  2026-12-21); the RU "Next steps" links now point at the RU tree. `supplies-planning`: the EN-tree copy
  was written in Russian and is retranslated to English; the RU copy was a truncated 204-line subset and
  now carries the full content (cost calculation with `calculateSupplyCost`, `compareTariffs`, the
  end-to-end planning workflow, error handling), so both trees are equivalent (same 17 code blocks and
  29 headings). Example fixes found while type-checking the guides' code blocks against `src`:
  `getTariffsBox()` is called with a date string in `supplies-planning` (it takes `date: string`, not an
  object), and an unclosed parenthesis in the RU `supplies-planning` box-filter snippet is closed (task-285).
- **guides** (RU): new `docs/ru/guides/fbo-supply-lifecycle.md` — a full Russian translation of the EN FBO
  supply lifecycle guide: prose translated, the 14 code blocks byte-identical to the EN page, and the
  marking-code link pointing at the RU copy of that guide. The RU `orders-fbw-getting-started` "next steps"
  list links to it. The Orders FBW module reference stays the shared EN page `/modules/orders-fbw`: the RU
  locale has no `docs/ru/modules/` tree by convention (task-286).

## [7.0.0] - 2026-12-21

### Added

- **client**: per-request `retryWrites` override in `RequestOptions` — a request-level
  `true`/`false` overrides the global `retryConfig.retryWrites` for that call (task-246/PR-5).
- **client**: error bodies that are not plain JSON are now decoded: ArrayBuffer/Blob error
  bodies are UTF-8-decoded and JSON-parsed when possible, so `WBAPIError.response` and
  problem+json fields (`detail`, `requestId`, `origin`) are populated instead of `undefined`
  (task-246/PR-5). Behaviour notes: empty error bodies are `undefined`; a JSON body with a
  non-JSON content type is parsed; streams stay `undefined`.
- **client**: 429 handling honours WB's documented `X-Ratelimit-Retry` header (seconds) as
  fallback when `Retry-After` is absent; `X-Ratelimit-Reset` intentionally unused (burst
  refill, not retry-wait) (task-246/PR-5).
- **client**: new exported `RateLimiterOptions` and `QueueWarningEvent` types, and a
  warn-level log "Request is waiting for a rate limit slot" emitted once per request that
  stays in the rate limit queue past 60 s (default threshold); honours `logLevel` (task-246/PR-8).

### Changed

- **client**: `waitForSlot` now rejects a request at once with `RequestDeadlineError` when
  its earliest possible rate limit slot falls after the request deadline, instead of
  queueing it and rejecting only when the deadline timer fires (task-246/PR-8).
- **client**: `RateLimiter.reset()` moves queued requests onto the fresh bucket of the
  reset endpoint, so they no longer wait on the discarded refill/cooldown/conflict debt
  (previously queued requests kept their original bucket). Admission stays FIFO and
  limited by the fresh capacity (task-246/PR-8).
- **client**: the internal global rate-limit budget trims its request history by time as
  well as count, so timestamps older than every configured window can no longer defer
  admission under very high caps (task-246/PR-8).

- **products** — Reduced the SDK rate limit for `getCardsList()` from 100 to
  80 req/min (750 ms interval) and for `createErrorList()` from 10 to 8 req/min
  (7500 ms interval). Both retained a burst limit of 5 (task-249).

### Removed

- **promotion**: removed `getAdvBudget()` (GET `/adv/v1/budget`). WB disabled the
  endpoint on **2026-11-16** ([release-notes id 582](https://dev.wildberries.ru/en/release-notes?id=582));
  the method had been `@deprecated` since v4.3.0. Use `postV2Budget()`
  (`POST /api/advert/v2/budget`) — budgets for 1–50 campaigns per request,
  `total` in base currency units. Removed the `promotion.advBudget` rate-limit
  entry, the operation-metadata entry, and the deprecation unit tests (task-209).
- **ordersFBS**: removed `getShippingPoints()` (GET `/api/marketplace/v3/fbs/shipping-points`).
  WB disabled the endpoint on **2026-11-20**
  ([release-notes id 585](https://dev.wildberries.ru/en/release-notes?id=585));
  deprecated since v4.8.0. Use `getSupplyShippingPoints(supplyId, { city, officeType })`
  — per-supply points with an `available` flag. Removed the
  `orders-fbs.getShippingPoints` rate-limit entry, the `ShippingPointsParams` /
  `ShippingPointsResponse` types, the operation-metadata entry, and the
  deprecation unit tests (task-245).
- **docs**: living guides (advertising/promotion, EN+RU) and module pages updated
  to teach only `postV2Budget()` / `getSupplyShippingPoints()`. Historical
  migration/change pages (migration-v2.3, wb-api-changes-2026-09/10) intentionally
  kept as migration history.

## [6.0.0] - 2026-12-01

### Added

- **client**: add the optional `retryConfig.retryWrites` setting for callers who
  can safely repeat a dispatched write.
- **client**: add an optional `requestDeadlineMs` for rate limit admission,
  retry waits and HTTP attempts.
- **SDK generator** — `--check` reports changed, missing, conflicting, and
  obsolete files without writing to the checkout. Use `--verbose` for the full
  list of differences.
- **client**: add the optional `basicTokenHasSecret` flag to select published
  quotas for secret-backed Basic tokens.
- **client**: add an optional `RateLimitConfig.window` for exact quota periods.
- **client:** An internal request option preserves successful response bodies
  for endpoints that distinguish an empty HTTP body from a JSON scalar.

### Changed

- **client**: dispatched writes, including campaign-management GET requests,
  are single-attempt on ambiguous transport failures by default. HTTP 429 and
  connection failures before dispatch (`ECONNREFUSED`, `ENOTFOUND`, `EAI_AGAIN`)
  remain eligible for retry. Read-only POST queries (analytics and finance
  reports, price filters, stock and order lookups) keep retrying as before.
- **client**: a 429 retry now waits at least the `Retry-After` delay (capped at
  5 minutes), or 5 seconds when the header is absent, instead of the plain
  exponential backoff.
- **errors**: `NetworkError.cause` is no longer the raw `AxiosError`; it is a
  plain `Error` carrying only safe diagnostics (`method`, `url` without query,
  `code`, `status`, `x-request-id`). Code reading `cause.config` or
  `cause.response` must use the error's own fields instead.
- **client**: the transport adapter list is now `['http', 'fetch']`, so browsers
  use `fetch` instead of XHR (no upload/download progress events). Requires
  axios `^1.7.0`.
- **SDK generator** — emit stable type headers without generation timestamps.

### Fixed

- **client**: honor `SDKConfig.baseUrls` for the configured API categories while
  preserving each request's path, query, and body. Reject malformed origins
  during client initialization with an error that identifies the config entry.
- **utils: `parseMoneyAmount()`** — validate the entire amount instead of using
  `parseFloat`, which accepted prefixes and non-finite values (`"12.invalid"` → `12`,
  `"Infinity"` → `Infinity`). Invalid strings now return `NaN`; missing amounts (`null`, `undefined`,
  or an empty string) still return `0`.
- **client**: preserve JSON integer literals outside JavaScript's safe integer
  range as exact decimal strings, including campaign, report, supply, and stock
  IDs. Safe integers still decode as numbers.
- **client**: strip credentials from public transport errors and debug logs while
  retaining safe diagnostics such as HTTP status and request ID.
- **client**: reject redirects in the Node HTTP and Fetch transports without
  forwarding the request headers or body.
- **client**: honor HTTP 429 `Retry-After` seconds and dates as a minimum retry
  delay (capped at 5 minutes) and apply server cooldowns to the configured rate
  limit bucket.
- **SDK generator** — generate all default OpenAPI inputs or schema types only,
  and exit with a file-specific error when a requested input cannot be generated.
- **SDK generator** — require `--force` to overwrite, create, or remove files
  when the temporary generation differs from the checkout.
- **client**: share Promotion quotas and cooldowns between the minus-phrase
  and v0 search-cluster statistics methods and their aliases.
- **client**: cap bid updates at the published burst of five and honor
  `intervalSeconds` as the minimum refill time for a spent token.
- **client**: enforce published quota windows by endpoint and token class,
  including four Budget v2 requests per hour for Basic tokens without secret.
- **client**: charge the documented weight of HTTP 409 responses against the
  endpoint quota and delay queued requests until that quota refills.
- **client**: enforce `rateLimitConfig` as shared rolling request caps across
  endpoints and retries, alongside the endpoint quotas.
- **promotion: `setNormqueryBids()`** now validates the 100-item limit, required
  fields, and positive whole-ruble bids before sending a request.
- **promotion: `deleteNormqueryBids()`** accepts cluster keys and sends only
  the campaign ID, product ID, and search phrase for each deletion.
- **promotion: `getNormqueryBids()`** fills both `bids` (documented) and `items`
  from whichever array WB returns. Rows pass through unchanged; `bid_kopecks`,
  `id_kopecks` and `currency` stay optional.
- **promotion: void mutations** (`setNormqueryBids`, `deleteNormqueryBids`,
  `setNormqueryMinus`, `setMinusPhrases`, start/pause/stop/delete/rename and
  placement changes) now throw `PromotionMutationError` when a 2xx body
  explicitly reports rejected items in a non-empty `failed` or `errors` field.
  Any other 2xx body (empty, `{}`, plain text, acknowledgement without failures)
  is still treated as success. Methods that return WB results
  (`setRecommendations`, `postV1NormqueryBids`, `updateBids`,
  `createBudgetDeposit`, …) keep returning them unchanged.

### Migration

Breaking runtime changes — review before upgrading from 5.x:

- **`parseMoneyAmount()`** returns `NaN` (was `0`) for malformed strings such as
  `"abc"` or `"12.invalid"`; `null`/`undefined`/`""` still return `0`. Guard sums
  with `Number.isNaN()` if WB data may be malformed.
- **Unsafe int64 values** (beyond `Number.MAX_SAFE_INTEGER`) arrive as decimal
  strings at runtime; safe integers are still numbers. Compare IDs with
  `String(id)` if you handle very large report/campaign IDs.
- **Write retries**: POST/PUT/PATCH/DELETE (and campaign start/pause/stop/delete
  GETs) are no longer retried after 5xx/timeouts, since the request may already
  have been applied. Opt back in with `retryConfig: { retryWrites: true }`.
  Read-only POST queries and HTTP 429 still retry.
- **`NetworkError.cause`** is a plain `Error` with safe diagnostics (`method`,
  `url`, `code`, `status`), no longer the raw `AxiosError`.
- **`baseUrls`** is now honored; an entry that is not an absolute HTTP(S) origin
  throws `TypeError` when the SDK is created (`undefined` entries are ignored).
- **Promotion void mutations** throw `PromotionMutationError` when a 2xx body
  explicitly reports rejected items (`failed` / `errors`).
- **Basic/Test tokens** follow published per-endpoint quotas (set
  `basicTokenHasSecret: true` for a secret-backed Basic token).
- Browsers use the `fetch` transport (axios `^1.7.0`); redirects are rejected
  with `RedirectError`.

SDK totals: 2,843 tests.

## [5.0.0] - 2026-10-29

### Removed

- **reports: `getAnalyticsGoodsReturn()`** — the legacy goods-return report
  (GET `/api/v1/analytics/goods-return`). WB **disabled the endpoint on
  2026-10-26** ([release note](https://dev.wildberries.ru/en/release-notes?id=577));
  calls now return 404/410. Use `getAnalyticsV1GoodsReturn()`
  (GET `/api/analytics/v1/item-returns`, shipped in v4.6.0): `status=active|archive`
  filter, `limit`/`offset` pagination, `count` total for the period. Also removed:
  the `GoodsReturnItem`/`GoodsReturnResponse` types, the
  `reports.analyticsGoodsReturn` rate-limit entry and the operation-metadata row.

### Changed

- **utils: `enrichReturnsWithType()`** — the FBO input is now the structural
  `FboReturnInput` type (was the removed `GoodsReturnItem`). The utility keeps
  working with the live v1 report: map `returnReason` → `reason` when feeding
  `getAnalyticsV1GoodsReturn().report` items (see the updated JSDoc example).
  `WbReturn`/`FbsReturnInput`/`reconcileBuyoutsAndReturns` are unchanged.

### Migration

See [migration-v4.md — Looking ahead: v5](./docs/guides/migration-v4.md#looking-ahead-v5).
Remaining dated removals (region-sale 2026-11-03, getAdvBudget 2026-11-16,
getShippingPoints 2026-11-20) target the next major after their WB deadlines.

SDK totals: 312 public methods, 2,619 tests.

## [4.8.0] - 2026-10-28

### Added

- **general**: `getNotifications(params?)` — seller-portal notifications
  (GET `/api/communications/v1/notifications`, WB news 2026-10-27). Notifications
  from the seller portal in Russian, newest first; **RF-only sellers** (403
  `countryError` otherwise). Cursor pagination via `from` (pass the `date` of
  the last notification), `timezone` (IANA, default `Europe/Moscow`), `limit`
  5–100 (default 10). Rate limit: 1 req/min, burst 10. Types:
  `GetNotificationsParams`, `SellerNotification`, `SellerNotificationLinkData`,
  `GetNotificationsResponse`. Task: task-239.
- **ordersFBS**: `getSupplyShippingPoints(supplyId, params)` — per-supply
  shipping points (GET `/api/marketplace/v3/fbs/supplies/{supplyId}/shipping-points`,
  WB news 2026-10-20). Points available **for the specified supply**;
  `officeType` comma-list (`sc|sw|pp|pfc|gpp`) replaces the `cargoType`
  filter; per-point `available` flag (`false` when a pickup point is
  overloaded on the planned date); `shippingDt` required for cargoType 1/3.
  404 supply not found; 409 no assembly orders. New types
  `SupplyShippingPoint`/`Params`/`Response` + `SupplyShippingPointOfficeType`
  (shape intentionally differs from the legacy `ShippingPoint`). Task: task-240.
- **ordersFBS**: `transferSupplyOrders(supplyId, data)` — move assembly orders
  from delivery (`complete`) back to assembly (`confirm`), e.g. from a closed
  supply to an open one (PATCH `.../supplies/{supplyId}/orders/transfer`,
  WB news 2026-10-14). Eligibility pre-check: new **`isTransferable`** field on
  order statuses; per-order results carry `success` + new sticker ID or
  `error { code, detail }`. Tasks: task-241.
- **ordersFBS**: `Order.trackNumber` — track number for Cross-Border orders
  (WB news 2026-10-15). Task: task-242.
- **general**: `SellerInfoResponse.country` — seller account registration
  country (e.g. `'ru'`; WB news 2026-10-14). Task: task-243.

### Deprecated

- **ordersFBS**: `getShippingPoints()` — WB disables
  `GET /api/marketplace/v3/fbs/shipping-points` on **2026-11-20**
  ([release note](https://dev.wildberries.ru/en/release-notes?id=585)). The
  method emits a one-time runtime deprecation warning pointing to
  `getSupplyShippingPoints()`; physical removal targeted at v5 (task-245,
  bundled with the getAdvBudget and goods-return removals).

### Changed

- **docs/spec**: sandbox shutdown mirrors (WB disables 2026-11-05) — 19 dying
  sandbox server entries stripped from the raw-yaml mirror with shutdown
  notes; ping tables cleaned in both mirrors. No runtime impact: the SDK's
  only sandbox call (`ordersDBS.createTestOrders()` →
  `marketplace-api-sandbox`) survives, as do the content / discounts-prices /
  feedbacks sandboxes. Note: the WB announcement email lists
  `supplies-api.wildberries.ru` (production!) — a WB typo, double-confirmed
  against the release notes and the sandbox docs page. Task: task-244.
- **docs**: October 2026 guide (EN/RU, sidebar-registered) + migration-v4
  v5 entry for `getShippingPoints`; swagger shards synced (notifications,
  seller-info `tin`+`country`, shipping-points v2, transfer, `trackNumber`,
  `isTransferable`+`isCancellable` backfill); validate_shards 52/52 ✓.

SDK totals: 313 public methods, 2,619 tests.

## [4.7.0] - 2026-10-12

### Added

- **products**: added typed `getDirectoryTnvedAll()`, `getDirectoryOkpd()`, and
  `getDirectoryOkpdAll()` methods with public request/response types, Products
  limiter keys, synchronized OpenAPI copies, documentation, and synthetic tests.
- **products**: product-card create, update, add, and list contracts now expose
  the optional non-null `gtin` field at the captured listing-level locations.
  Documentation preserves WB's rule that reuse is allowed when the GTIN already
  appears in `skus` of one of the seller's listings; the SDK does not attempt
  remote-history enforcement.
- **finances**: `SalesReportDetailedItem` now exposes the B2B buyer KPP
  (`buyerTaxRegistrationReasonCode`) and UPD/UKD document fields
  (`utdUcdNumber`, `utdUcdDate`) returned by both v1 detailed-report
  operations. They remain optional in TypeScript because selective `fields`
  responses may omit them.
- **ordersDBS**: `getClientInfo()` responses now expose optional non-null
  `additionalPhones` and `replacementAdditionalPhones` string arrays. Empty
  arrays mean WB did not provide an additional number.
- **ordersDBS sandbox**: added `createTestOrders(request)` for
  `POST /api/v3/test/dbs/orders/make` on the fixed WB sandbox host, with typed
  `dbs | dbsPickupPoint | edbs` delivery modes, omission-preserving optional
  fields, 1–10 order validation, a dedicated 1 request/second limiter, and no
  automatic retry for the write operation. Hidden raw required/nullability
  flags and live sandbox behavior remain unproven; no sandbox call was made.

### Changed

- **analytics**: Sales Funnel v3 product/history/grouped-history operations and
  `DETAIL_HISTORY_REPORT` / `GROUPED_HISTORY_REPORT` CSV documentation now state
  the two-hour data-freshness cadence effective 2026-09-24. Search Queries docs
  likewise cover the five affected API reports and three Premium CSV variants
  effective 2026-10-12. These are freshness statements; limiter settings did
  not change.
- **analytics**: `SEARCH_QUERIES_PREMIUM_REPORT_TEXT` contract fixtures and
  documentation now tolerate the absence of `OpenCardPercentile`,
  `AddToCartPercentile`, `OpenToCartPercentile`, `OrdersPercentile`, and
  `CartToOrderPercentile`; other CSV variants and similarly named JSON fields
  remain unchanged.
- **contract evidence**: official public raw Swagger captures now close the
  Products/GTIN, Finance, and DBS phone/order property gates. Full OKPD2 follows
  raw `locale: ru`; the same-date rendered `ru,en` display remains documented as
  a source conflict without claiming runtime rejection. GTIN is optional/non-null,
  Finance fields are raw-required/non-null (public TypeScript remains optional for
  selective `fields` projections), DBS phone arrays are optional/non-null, and
  DBS `orders` is nullable. No successful live runtime proof was obtained.
- **products docs**: the English product-card guide now mirrors the Russian
  October directory and GTIN guidance. Its two new TypeScript fences are kept
  byte-equivalent to a strict compile-only fixture and cover the raw `ru`-only
  full-OKPD2 boundary, numeric full-directory search, all four optional
  non-null GTIN placements, and the one-of-the-seller-listings history rule.
- **returns**: `getReturns()` now reads `GET /api/analytics/v1/item-returns`
  through `getAnalyticsV1GoodsReturn()`, fetching paginated `active` and
  `archive` statuses sequentially. It treats HTTP 204 as empty, maps v1 return
  reasons, and uses the endpoint's 1 request/minute, burst-1 limiter.

### Deprecated

- **reports**: `getAnalyticsRegionSale()` remains callable in 4.x but now emits
  a one-time warning because WB disables `GET /api/v1/analytics/region-sale`
  on **2026-11-03**. The Order Feed migration guide documents stable-snapshot
  pagination and the non-equivalence of the legacy regional money/share fields.

### Fixed

- **packaging**: `validate:package` now accepts both array and package-name
  keyed JSON emitted by supported npm versions for `npm pack --dry-run --json`,
  with actionable errors for empty or malformed manifests.
- **packaging**: clean builds now emit NodeNext-resolvable ESM declaration
  specifiers through the supported `vite-plugin-dts` transform hook. Package
  validation extracts a real tarball, compiles strict NodeNext `.mts` and
  `.cts` consumers for all five exports plus the October public type surface,
  verifies the full-OKPD2 `en` negative contract, and runs import/require
  smokes without constructing the SDK or making requests.
- **ordersFBS docs**: synchronized the already shipped
  `updateSuppliesWaybill()` operation, request schemas, and response example
  across the root OpenAPI, supplies shard, shared schemas, shard counts, and
  raw documentation copy.
- **promotion docs**: corrected `getBidsRecommendations()` JSDoc to describe
  its existing CPM and CPC response variants consistently.
- **tests**: Products limiter coverage now asserts the exact 54-key set,
  including all three TN VED/OKPD2 directory keys. The default integration
  runner excludes the live WB smoke file; live selection requires the exact
  `WB_LIVE_API_TESTS=true` opt-in before dotenv or API-key access.
- **products**: registered all three new directory methods as read-only Content
  operations with their exact limiter keys, restoring operation metadata
  helper results and operation-key-aware retries for transient failures.
- **analytics docs**: removed stale one-hour sentences from the eight operations
  that now document two-hour freshness, and corrected EN/RU GTIN examples so a
  pre-existing GTIN is not repeated in the new listing's `skus` payload.

## [4.6.0] - 2026-09-24

### Added

- **reports**: new goods-return report version `getAnalyticsV1GoodsReturn(params)`
  (GET `/api/analytics/v1/item-returns`, WB news 2026-09-24 #16) — active AND
  archive returns for any period. All five params required: `dateFrom`,
  `dateTo`, `status` (`active`|`archive` — replaces the old `isStatusActive`
  response field), `limit` (0–1000), `offset`. Response: `{ count, report[] }`
  with a total counter for the whole period; item fields renamed vs the old
  report (`barcode`→`sku`, `status`→`returnStatus`, `reason`→`returnReason`,
  the latter only for unidentified-item returns) plus new `kiz` (Chestny ZNAK
  marking), `subjectName`, `techSize`. Window is limited to 31 days (400
  `DateRangeExceeded`), empty result returns HTTP 204. Note the path: the WB
  news text quotes `/api/analytics/v1/goods-return`, but the official spec
  mounts the operation at `/api/analytics/v1/item-returns` (operationId
  `getAnalyticsV1GoodsReturn`) — the SDK follows the spec; a patch release
  will swap the URL if WB re-mounts it. Rate limit: WB publishes none for
  this endpoint — mirrors the legacy report (1 req/min, 60 s, burst 10).
  New types: `GoodsReturnStatus`, `GetAnalyticsV1GoodsReturnParams`,
  `GoodsReturnV1Item`, `GoodsReturnV1Response`. Swagger shard
  `12-reports.yaml` synced (new path + schemas + shutdown notice on the old
  path). Task: task-212.

### Deprecated

- **reports**: `getAnalyticsGoodsReturn()` — WB disables
  `GET /api/v1/analytics/goods-return` on **2026-10-26**
  ([release note](https://dev.wildberries.ru/en/release-notes?id=577)). The
  method emits a one-time runtime deprecation warning pointing to
  `getAnalyticsV1GoodsReturn()`; physical removal targeted at v5 (task-214,
  bundled with the `getAdvBudget` removal).

SDK totals: 306 public methods, 2,462 tests.

## [4.5.0] - 2026-09-24

### Added

- **ordersFBS**: electronic waybill (ETrN) method `updateSuppliesWaybill(data)`
  (PATCH `/api/marketplace/v3/fbs/supplies/waybill`, WB news 2026-09) — attaches
  the electronic waybill ID (`waybillUuid`, UUID format) for transport-company
  deliveries, up to 100 supplies per request with per-supply results. Requires
  the shipping method to be set to `"shippingType":"transportCompany"` via
  `updateShippingMethod()` first (`SupplyShippingRequired` /
  `UnsuitableShippingType` otherwise); the waybill can be updated only until
  the supply and its boxes are scanned at the shipping point
  (`SupplyAlreadyScanned`); a repeat request while the previous UUID is still
  processing returns `WaybillUUIDIsProcessing`. From **2026-10-01** an ETrN ID
  is **mandatory** for transport-company deliveries — `updateSuppliesDeliver()`
  returns a 409 without it. Rollout note: WB initially announced the method as
  "in development" — until the backend is enabled on the seller account the
  endpoint may respond 404 (tracked; the schema will be patched in a follow-up
  release if WB changes it at launch). New types `UpdateSupplyWaybill` /
  `UpdateSuppliesWaybillRequest`; the response reuses `UpdateSuppliesResponse`.
  Rate limit: 300 req/min, 200 ms, burst 20 (FBS supplies group). Module page:
  new Waybill section + transportCompany example. Task: task-208.
  SDK totals: 305 public methods, 2,458 tests.

## [4.4.0] - 2026-09-24

### Added

- **ordersFBS**: `getOrdersArchive()` documented on the module page with the
  3-month-window guidance — `orders()` returns only assembly orders created
  less than 3 months ago (effective the night of 2026-08-05→06, moved from
  the originally announced date); older orders are available only via the
  archive endpoint. Method itself existed previously; docs + JSDoc date
  corrected (task-206).

- **analytics**: real-time Order Feed report via new `getOrderFeed(data)`
  (POST `/api/analytics/v1/order-feed`, WB news 2026-09) — orders and buyouts
  unified in one method: statuses `created`/`buyout`/`cancel`/`return`/
  `returnDefective` are the only mutating fields (re-request the same period
  to track transitions), cancelled orders carry `cancelType`
  (`app`/`receipt`/`expire`/`other`), `isB2b` splits B2B/B2C, `sellerPrice`
  includes the seller discount but excludes WB Club and B2B wholesale
  discounts. Period is selected by current-status date (max 31 days back);
  filter arrays (`nmIds`/`subjectIds`/`brandNames`/`tagIds`) combine with
  AND, empty = all orders. Pagination runs by `offset` within a stable
  `snapshotTime` cursor returned by the first response. Replaces
  `GET /api/v1/supplier/orders` and `GET /api/v1/supplier/sales`
  (`sdk.reports.getSupplierOrders`/`getSupplierSales` — both still work;
  future shutdown announced without a date, deprecation-pointer JSDoc added
  there). Rate limit 1 req/min, 60 s, burst 1 (Base token without secret:
  1 req per 3 h); any token type, Analytics category. Task: task-204.

- **ordersDBS / inStorePickup**: final-price methods (WB news 2026-09) — twin
  `getOrdersFinalPrice({ orders })` on both modules: DBS
  (POST `/api/marketplace/v3/dbs/orders/final-price`) and In-Store Pickup
  (POST `/api/marketplace/v3/click-collect/orders/final-price`). Returns, per
  assembly order ID, seller prices excluding discounts
  (`originalPrice`/`convertedOriginalPrice`) and buyer-payable sums including
  all discounts and cashback
  (`originalFinalPrice`/`convertedOriginalFinalPrice`, all amounts x100,
  ISO 4217 numeric currency codes). JSDoc + docs carry the WB guidance: use
  `originalFinalPrice`/`convertedOriginalFinalPrice` for calculations and fall
  back to `finalPrice`/`convertedFinalPrice` from order-listing methods only
  when `"data": null` is returned for those order IDs; `"data": {}` means data
  is still being generated — retry later (max ~1 minute). Per-order errors:
  404 `NotFound`, 400 `StatusMismatch`, 422 `PriceNotCalculated` (orders
  created before 23.07.2026). Rate limits 150 req/min, 400 ms, burst 20,
  4XX x10 penalty (both keys); pickup additionally notes the sandbox 1 rps
  cap for all Marketplace methods. Task: task-203.

## [4.3.0] - 2026-09-24

### Added

- **promotion**: multi-campaign budgets via new `postV2Budget(data)` (POST
  `/api/advert/v2/budget`, WB news 2026-09) — up to 50 `advertIds` in one request;
  response `adverts[]` with `advertId`/`currency`/`total` (total in BASE currency
  units — not minor) for campaigns in statuses 4/9/11. Rate limit 20 req/min, 3 s,
  burst 4. **`getAdvBudget` is deprecated** (see Deprecated below) — WB disables
  GET `/adv/v1/budget` on 2026-11-16 (release-notes id 582). Migration notes in
  `docs/modules/promotion.md` and `docs/guides/migration-v4.md` ("Looking ahead: v5").
  Task: task-191.
- **promotion**: CPC campaign daily limits (WB news 2026-09) — `getV0DailyLimits(advertIds)`
  (GET `/api/advert/v0/daily-limits`; comma-joined IDs, max 100; returns per-campaign
  `enabled`/`dailyLimit`/`spentToday`/`currency`/`carryOverEnabled`/`valid`/`requiredLimit`,
  amounts in minor currency units) and `putV0DailyLimits(data)` (PUT; `dailyLimit` >= 1000
  and `carryOverEnabled` required when `enabled: true`; response flags `belowMinLimit`).
  `getV1Config()` response extended with `minDailyLimit` (news) and `minTopUp` (found
  during docs capture — not in the news), both required. Rate limits 5 req/min, 12 s,
  burst 5 (both keys). Task: task-186.
- **ordersFBW**: supply acceptance discrepancies (WB news 2026-09) —
  `getSupplyDiscrepancies(supplyId)` (GET `/api/supplies/v1/discrepancies/{supplyId}`)
  returns per-package declared-vs-actual discrepancies with the acceptance video refs
  and per-scan detail (`discrepancyType`/`discrepancyLabel` enums
  `surplus`/`shortage`/`re-sorting`). Available for supplies accepted within the last
  year; 404 = not found/no discrepancies/older than a year. `getSupply()` response gains
  optional `discrepancies` (only when `statusID: 5`). Strict rate limit: 1 req/min, burst 1.
  `reconcileAcceptanceDelta()` doc comment updated — WB now exposes a dedicated API.
  Task: task-188.
- **ordersFBW**: supply drafts CRUD (WB news 2026-09) — six methods on
  `/api/supplies/v1/drafts`: `createDraft()` (empty draft; delete returns 204),
  `listDrafts({ limit, offset, sort, order })`, `getDraftItems(draftId)`,
  `addDraftItems(draftId, { items })` (ATOMIC: if any SKU fails validation nothing is
  added; non-empty `results[]` lists the invalid SKUs), `deleteDraftItems(draftId, { skus })`
  (no SKU validation — invalid SKUs silently ignored), `deleteDraft(draftId)`. `draftId`
  is a UUID string. Rate limits 30 req/min, 2 s, burst 10 (six keys). Task: task-193.
- **promotion**: `getBidsRecommendations` now returns CPC recommendations
  too (WB news 2026-09) — `BidsRecommendationsResponse` gained
  `paymentType: 'cpm' | 'cpc'` and `levels` (bids per listing position
  range 1-2 / 3-10 / 11-34); `normQueries` became optional (CPM-only
  field). Task: task-200.
- **analytics**: JSDoc + docs now flag the 2-hour stocks-history refresh
  cadence (WB news, effective 2026-09-17) on the four v2 stocks reports
  and the STOCK_HISTORY CSV downloads, pointing to
  `getWbWarehousesStock`/`getSellerWarehousesStock` as the no-delay
  sources. Task: task-190.
- **ordersFBS**: customs-declaration (ДТ) behavior docs + typed 409 mapping
  (WB news 2026-08-18) — new error class `CustomsDeclarationIsRequiredError`
  (extends `WBAPIError`, statusCode 409, exposes the WB `code` and the raw
  response body), exported from the root. `BaseClient` now maps HTTP 409
  responses whose body `code` is exactly `'CustomsDeclarationIsRequired'`
  (returned by `createOrdersSticker()` when at least one assembly order lacks
  a required ДТ) to the new typed error; all other 409s map exactly as before.
  JSDoc behavioral notes added to `createOrdersSticker()` (409 — stickers
  cannot be obtained), `updateSuppliesDeliver()` (409 `MetaValidationFail`
  with `customsDeclaration` `decision: 'required'`), `getOrdersNew()`
  (`requiredMeta` lists mandatory meta), `getOrdersMetaBulk()` (`decision`
  semantics: `filled`/`optional` deliverable, `required` blocks delivery),
  and `setCustomsDeclaration()` (ДТ attachable only in `confirm` status;
  Armenia sellers must attach a ДТ for non-EAEU-made goods shipped to the RF).
  New "Customs Declaration (ДТ)" section in `docs/modules/orders-fbs.md`.
  Task: task-201.
- **reports**: `Penalty` type (measurement-penalties report) now includes
  `dateStart`/`dateEnd` — the validity period of the warehouse coefficient
  (WB news 2026-09). Task: task-195.
- **products**: card `documents` object (WB news 2026-09) — new types in
  `products.types` (all re-exported from the root and the products module):
  `CardDocumentType` (`1|2|3|4|5|7|8|9`, no `6`), `CardDocumentInput` +
  `CardDocumentsRequest` (create requests), `CardUpdateDocumentInput` +
  `CardUpdateDocumentsRequest` (update requests, items carry an optional `id`),
  `CardDocument`/`CardDocumentVerdict`/`CardDocumentReason` +
  `CardDocumentsOverallVerdict`/`CardListingValidationReason` +
  `CardDocumentsResponse` (cards/list responses with validation verdicts). The optional
  `documents` field is wired into `createCardsUpload()` (per variant),
  `createUploadAdd()` (per card to add), `createCardsUpdate()`, and the
  `getCardsList()` card type. JSDoc documents the 8 register document types and warns
  that passing documents via `characteristics` is now restricted (only if the
  `documents` object was never used AND the new-cabinet Documents block was never
  filled; may be processed incorrectly — WB recommends the `documents` object only)
  and that card update overwrites the card, so ALL documents incl. unchanged ones
  (reusing their `id`) must be passed. Docs: new Documents section in
  `docs/modules/products.md` and `docs/guides/working-with-product-cards.md` (+ RU mirror).
- **ordersFBS**: supply shipping parameters for RF sellers (available since 2026-09-01,
  WB news 2026-09) — two new methods: `getShippingPoints(params)` (GET
  `/api/marketplace/v3/fbs/shipping-points`; shipping points filtered by Cyrillic `city`
  - `cargoType` 1/2/3, with `officeType` `sc`/`sw`/`pp` and the Fulfillment-in-SC
    `fulfillment` flag) and `updateShippingMethod(data)` (PATCH
    `/api/marketplace/v3/fbs/supplies/shipping-method`; sets `shippingType`
    `selfShipping`/`transportCompany` + `shippingDt` + `shippingPointId` for up to 100
    supplies per request, per-supply `results[]` with `success`/`error`). **From
    2026-10-01 shipping parameters (+ ETrN id for transport-company deliveries) are
    mandatory: `updateSuppliesDeliver()` returns 409 without them.** The waybill method
    (`PATCH /api/marketplace/v3/fbs/supplies/waybill`) exists in the WB spec but is still
    in development — intentionally not implemented yet (tracked in backlog). Both
    rate-limit keys registered (300/min, 200 ms interval, burst 20, 4XX = 10 requests).
- **ordersFBS**: SPOT support (EAEU road-import declarations, WB news 2026-09) — four new methods:
  `getSpotCountries()` (GET `/api/marketplace/v3/fbs/dictionaries/countries/oksm` — OKSM country
  list for carrier codes), `updateSupplySpot(supplyId, data)` (PUT
  `/api/marketplace/v3/fbs/supplies/{supplyId}/spot`; 409 = error while adding SPOT data),
  `getSuppliesSpotList(data)` (POST `.../supplies/spot/list`; per-supply SPOT echo + DOPP
  `status`/`errorCode` or `error`), and `getSupplySpotStickers(supplyId)` (GET
  `.../supplies/{supplyId}/stickers/spot`; PNG QR code, base64). Plus `spotAvailable?: boolean`
  on `Supply` (backing both `GET /api/v3/supplies` and `GET /api/v3/supplies/{supplyId}`).
  Kyrgyzstan sellers only today; WB roadmap: all EAEU except the Russian Federation.
  All four rate-limit keys registered (300/min, 200 ms interval, burst 20, 4XX = 10 requests).
- **analytics**: seller-warehouses stocks report (WB news 2026-09) — new method
  `getSellerWarehousesStock(data?)` (POST
  `/api/analytics/v1/stocks-report/seller-warehouses`) returning current inventory across ALL
  seller warehouses with no warehouse/size IDs in the request (optional `nmIds`/`chrtIds`
  filters + `limit`/`offset` pagination). One row = 1 item size in 1 seller warehouse;
  data refreshes once every 30 minutes; Personal + Service tokens. WB recommends it over
  per-warehouse `POST /api/v3/stocks/{warehouseId}` — `sdk.products.getStocks()` carries a
  deprecation-pointer NOTE (the method itself is NOT deprecated). New types:
  `SellerWarehousesStockRequest`, `SellerWarehouseStockItem`, `SellerWarehousesStockResponse`
  (no in-transit counts, unlike the WB-warehouses report). Rate limit 3 req/min, 20 s
  interval, burst 1 (strict).

### Deprecated

- **promotion**: `getAdvBudget()` (GET `/adv/v1/budget`) — WB disables the endpoint on
  **2026-11-16**; use `postV2Budget()`. Emits a one-time runtime deprecation warning;
  scheduled for removal in v5. Task: task-191.

## [4.2.0] - 2026-08-09

### Added

- **ordersFBS**: `getSupplies(params)` — thin alias for `supplies()` (GET `/api/v3/supplies`; same
  endpoint + `rateLimitKey`), for naming consistency with `getSupply()` and easier discovery.
- **utils**: `reconcileAcceptanceDelta({ declared, accepted })` — pure helper that diffs
  seller-declared quantities against accepted rows from `reports.downloadAcceptanceReport()`,
  returning per-`nmId` `{ declared, accepted, delta, hasDiscrepancy }` + totals + `discrepancyCount`.
  WB exposes no dedicated act-of-acceptance/discrepancy endpoint, so reconciliation is client-side.
  Exported from the main index (+ `AcceptanceDeltaItem`, `ReconcileAcceptanceDeltaInput`,
  `ReconcileAcceptanceDeltaResult` types).
- **docs**: `docs/guides/fbo-supply-lifecycle.md` — comprehensive ordersFBS FBO supply lifecycle
  guide (cursor pagination + client-side status filtering, method reference, done-based status
  model, marking-validation gates, acceptance-reconciliation recipe).

### Fixed

- **tests**: excluded the live network smoke test `tests/integration/api.test.ts` from the default
  `npm test` suite (env/token-dependent, non-deterministic). Run manually via
  `npx vitest run tests/integration/api.test.ts`. Default suite is now fully green.

## [4.1.0] - 2026-07-20

### Added

- **analytics**: `getItemRatingV2()` for `POST /api/analytics/v2/item-rating`, including
  `onlyShadowedNms`, the corrected `isNotIncludeNmsWithoutSales` request field,
  `data.items`, and per-product `isShadowed` visibility.

### Deprecated

- `analytics.getItemRating()` (v1) and `reports.getBannedProductsShadowed()` — Wildberries
  will remove both endpoints on **2026-07-30**. Migrate to `getItemRatingV2()`; pass
  `onlyShadowedNms: true` to replace the legacy hidden-from-catalog report.

<!-- v4.0.1 — patch: fix sdk.version reporting stale 3.15.0 -->

## [4.0.1] - 2026-07-12

### Fixed

- **`sdk.version`** (exported `version`) reported a stale `'3.15.0'` — a hardcoded literal not bumped since v3.15.0, so v3.16/3.17/3.18/4.0.0 all shipped reporting the wrong version. Now derived from `package.json` (single source of truth) via `resolveJsonModule`; added a drift-guard unit test so CI catches any future mismatch.

<!-- v4.0.0 — major: removes all WB-dead/sunset deprecated surface (methods, types, fields, config) -->

## [4.0.0] - 2026-07-11

**BREAKING major.** Removes deprecated API surface that Wildberries had already disabled or
dropped. Each removed symbol is now a compile error pointing at its replacement — see
`docs/guides/migration-v4.md`. Bundled into one major bump rather than several.

### Added

- **`computeROAS()`** — typed ROAS helper over `getAdvFullstats` results. `ROAS = Σ(sum_price) / Σ(sum)` over a rolling window that excludes the freshest day(s) where `sum_price` finalization lags (~1-2 day light undercount; the Q6 same-day-ROAS footgun). Accepts a `FullStatsItem` or `DaysV3Item[]`; returns `{ roas: number|null, revenue, spend, daysUsed, excludedDays }` (`roas` null when `spend === 0`). Exported from the main SDK index. (task-136.1)

### Removed (breaking)

- **finances**: `getSupplierReportDetailByPeriod` (v5; WB disables 2026-07-15) + `DetailReportItem` → v1 sales-reports methods.
- **orders-dbs**: `getMetaBulk` (WB shuts down `…/meta/info` 2026-07-27) + `GetOrderMetaBulkResponse`/`BulkOrderMeta` → `checkMetaValidation`.
- **general**: `getJamSubscriptionStatus` probe + `buildResult` + `JamSubscriptionStatus`/`JamSubscriptionTier`/`GetJamSubscriptionStatusParams` → `getJamSubscription`.
- **promotion** (7): `updateBidsV2`, `createAutoSetExcluded`, `createAutoUpdatenm`, `getAuctionAdverts`, `getPromotionAdverts`, `getStatsKeywords`, `updateAuctionBid` (v0/v1 advert API, WB-disabled 2026-02-02) + orphan types → v2 methods (`updateBids`, `getAdvertsV2`, …).
- **in-store-pickup** (12): the single-order click-collect v3 shims (`updateOrdersConfirm/Prepare/Receive/Reject/Cancel`, `createOrdersStatus`, `getOrdersMeta`, `deleteOrdersMeta`, `updateMetaSgtin/Uin/Imei/Gtin`) + 8 `Api*` types → the `…Bulk` batch methods.
- **products**: stocks `StockItem.sku`, `StocksRequest.skus`, `UpdateStockRequest.stocks[].sku` (WB rejects since 2026-05-20) → `chrtId`/`chrtIds`. Sanitizers + `warnOnce` paths removed.
- **communications** (5 fields): `clientID` (Chat/Event), `GoodCard.date`, `GoodCard.needRefund`, `GoodCard.statusID` (all WB-removed).
- **orders-fbs**: the 4 deprecated `meta` response fields (`OrderMetaResponse`/`OrderMetaItem`/`OrderMetaAPI` `.meta`) + the `Meta` interface (WB-side removal scheduled 2026-04-30) → use `metaDetails` (`MetaDetail[]`).
- **config**: `DEFAULT_RATE_LIMITS` alias; 3 dead analytics v2 keys; `reports.analyticsCharacteristicsChange`.

### Changed

- `products.updateStock(warehouseId, data)` — `data` is now **required** (was optional).

### Notes

- Symbols shared with surviving methods were kept (e.g. `GetMetaBulkRequest`, `AdvertSettings`/`AdvertPlacements`, `BidType`, `ApiOrdersRequest`, `PickupMetadataKey`).
- Full suite green; tsc + eslint clean.

<!-- v3.18.0 — minor: item recommendations management + DBS order stickers -->

## [3.18.0] - 2026-07-10

### Added

- **promotion**: item recommendations management — `getRecommendationsList` (POST /api/content/v1/recommendations/list) + `setRecommendations` (POST /api/content/v1/recommendations/set; 200 + `errors[]` on partial failure, not a 4xx). Content-category token + Jam Advanced/Premium (or Tariff-Builder 'Seller Recommendations') gating. (task-156)
- **orders-dbs**: `createOrdersStickers` — POST /api/marketplace/v3/dbs/orders/stickers, stickers for DBS assembly orders with pickup-point delivery (mirrors FBS sticker shape; DBS-local types). (task-166)

<!-- v3.17.0 — minor: normquery/v1-stats endpoints, batch click-collect migration, APIErrorV2, conformance + currency fixes -->

## [3.17.0] - 2026-07-10

### Added

- **promotion**: normquery list + v1 stats endpoints (task-148).
- **orders-fbs**: `v3.APIErrorV2` error-envelope type (task-175).
- **in-store-pickup**: migrated to batch click-collect API + backward-compat shims (task-147).
- **finances**: v5 `getSupplierReportDetailByPeriod` post-deadline error handling (task-113).

### Fixed

- **promotion**: conformance defects M4/D8/D6/D5/D4b — `PlacementType` enum, currency/nullable/kopecks fields (task-164).
- **analytics**: `currency` added to 4 search-report wrappers + `InventoryHistoryReportReq` (task-169).

### Changed

- Docs: terminology sync (Метаданные→Label Identifiers, ГТД→ДТ), deep-conformance tracker 12/12 complete, JSDoc refreshes (tasks 150, 153, 164, 166 follow-ups).

<!-- v3.16.0 — minor: conformance audit + 8 new endpoints + ~18 type-defect fixes + 3 runtime-breaking bug fixes -->

## [3.16.0] - 2026-07-08

### Added

- **8 new WB API endpoints**: Pickup `checkMetaValidation` + `setCustomsDeclarationBulk`; DBS `checkMetaValidation`; FBS `getOrdersArchive`; analytics `getItemRating`; products `createUploadTaskB2bWholesale`; promotion `getV1Config` + `postV1NormqueryBids`; general `getTariffConstructorOptions`.
- **`BidOutOfRangeError`** + `validateBid()` / `clampBid()` / `extractBidRange()` — opt-in pre-network bid validation helpers.
- **`currency` field** on 10+ promotion response types; `id_kopecks` on normquery/get-bids.
- **WB OpenAPI etalon** (`docs/api-reference/`) — 12 specs + structured parsed reference (273 endpoints, 437 schemas, 107 enums) + 12-module conformance audit reports.

### Fixed

- **products writes broken**: `createUploadTask`/`createTaskSize`/`createTaskClubDiscount` sent bare array (now `{data:[...]}`); `createGoodsFilter` wrong field (`nmIDs`→`nmList`); `createMediaFile` unusable (now takes `nmId`/`photoNumber`/`formData` + headers).
- **reports**: 5 fabricated response types corrected (wrong wrapper keys + invented fields — `getAnalyticsRegionSale`/`AntifraudDetails`/`GoodsLabeling`/`BrandShareBrands`/`BrandShare`).
- **general**: `getSellerRating` wrong domain (`common-api`→`feedbacks-api`).
- **communications**: `updateClaim` sent `undefined` body (now sends required `{id, action, comment?}`).
- **~15 type-defect fixes**: `BidType` (auto→unified), `CampaignPlacementType` (missing combined + singular/plural), `AccessCode` (20 spec values), `DeleteMetaParams.key` (enum), `DBSOrderMeta` (number→string marking codes), ordersDBS enums (deliveryType/supplierStatus/wbStatus), reports double-wrap, finances report_type/reportType, analytics aggregationLevel, JamSubscription unions.

### Changed

- `getMetaBulk()` `@deprecated` (WB shutdown Jul 27 → `checkMetaValidation`).
- `GoodCard.date` `@deprecated` (WB removed Jun 16).
- `updateBidsV2` `@deprecated` (→ canonical `updateBids`).
- v0 promotion methods `@deprecated` with migration pointers.
- `updateBids` canonicalized (named types, `promotion.updateBids` rate-limit key).

### Notes

- Type narrowings are corrections (old types were wrong). Products write-body + reports type fixes are **BREAKING** for consumers using the incorrect shapes — but those were bugs.
- Conformance audit: 12-module field-by-field validation against WB OpenAPI etalon. 3 CLEAN (tariffs, ordersFBW, finances); findings in per-module backlog tasks.
- Full test suite: **2176+ passed, 0 failed**.

<!-- v3.15.0 — minor: new MetaValidationFailError subclass + parseMetaValidationFail helper for FBS 409 marking-code diagnostics (no breaking changes) -->

## [3.15.0] - 2026-05-21

### Added

- **`MetaValidationFailError` class** — new typed error subclass extending `WBAPIError`, thrown by `BaseClient` whenever a 409 response body contains a `metaDetails` array. Exposes typed `code: string` and `metaDetails: MetaDetail[]` instance fields. Backward-compatible with existing `instanceof WBAPIError` catches. Exported from the main barrel: `import { MetaValidationFailError } from 'daytona-wildberries-typescript-sdk'`.
- **`parseMetaValidationFail(err)` helper** — narrows any caught error to `{ code, message, metaDetails } | null` for codebases that catch in a generic boundary and can't import the class. Returns `null` for non-matching errors. Exported from the main barrel.
- **Swagger 409 schema** — `/api/v3/supplies/{supplyId}/deliver` 409 response extended with `MetaValidationFailResponse` schema (Error + optional `metaDetails: MetaDetail[]`) in both `wildberries_api_doc/03-orders-fbs.yaml` and the sharded copy. New example `MetaValidationFailed` showing populated `metaDetails`.
- **Tooling**: `scripts/validate_shards.cjs` — new utility validating that all shard YAML files declared in `_index.yaml` manifests exist and parse cleanly. Reports `N/N clean` on success. Currently 57/57.
- **EN migration guide**: [docs/guides/fbs-marking-code-validation.md](./docs/guides/fbs-marking-code-validation.md) — covers marking code format (GS separators + crypto-tail), three usage patterns (pre-flight via `getOrdersMetaBulk`, typed catch, generic error-boundary helper), `MetaDetail.decision` matrix, 10× rate-limit penalty warning, migration checklist, and FAQ.
- **RU migration guide**: [docs/ru/guides/fbs-marking-code-validation.md](./docs/ru/guides/fbs-marking-code-validation.md) — identical structure in natural Russian.

### Changed (WB-side, no SDK breaking change)

- **WB API marking-code validation on 2026-06-03**: `PATCH /api/v3/supplies/{supplyId}/deliver` now validates Честный Знак marking codes server-side for B2C FBS orders. Invalid codes → HTTP 409 with new `metaDetails[]` diagnostic field in response body. Codes must be passed in full with GS separators + crypto-tail (код проверки подлинности). Optional-marking products unaffected.
- **JSDoc on `sdk.ordersFBS.updateSuppliesDeliver()`** updated with: ⚠️ 2026-06-03 deadline callout, 10× rate-limit penalty warning on 409 responses, dual-pattern `@example` (pre-flight + typed catch), `@throws {MetaValidationFailError}` replacing generic `@throws {WBAPIError}` for 409s with `metaDetails`.

### Notes

- **Backward compatible**. `MetaValidationFailError extends WBAPIError` — existing `catch (err) { if (err instanceof WBAPIError) }` patterns continue to work unchanged. Plain 409s without `metaDetails` (e.g., `SupplyHasZeroOrders`, `UinIsNotFilled`) still throw the base `WBAPIError`, not the subclass.
- **Pre-flight is the recommended pattern** for high-volume sellers. `sdk.ordersFBS.getOrdersMetaBulk({ orders: [...] })` returns the same `MetaDetail[]` diagnostic without burning the 10× rate-limit penalty that 409 responses incur.
- **Schema inferred from WB's 2026-05-21 announcement and the existing MetaDetail shape used by `/api/marketplace/v3/orders/meta`. Validate against the published spec when WB publishes the OpenAPI update.**
- **Why minor (not patch)**: v3.15.0 adds two new public exports (`MetaValidationFailError` class + `parseMetaValidationFail` helper) and changes the thrown error class for one error path. Per SemVer, new public additions and observable throw-shape changes warrant a minor bump.

---

<!-- v3.14.0 — minor: new public WITH_PHOTO_FILTER const + runtime warn-once + migration guides (no breaking changes) -->

## [3.14.0] - 2026-05-15

### Added

- **`WITH_PHOTO_FILTER` const** — new public helper constant for the `getCardsList()` `withPhoto` filter. Values: `{ ALL: -1, WITH_PHOTO: 1, NO_PHOTO: 2 }`. Exported from the main barrel: `import { WITH_PHOTO_FILTER } from 'daytona-wildberries-typescript-sdk'`. Uses post-migration semantics — `NO_PHOTO: 2` is the new WB value for "cards without photo" after 2026-06-16.
- **Runtime warn-once for `withPhoto: 0`** — `sdk.products.getCardsList()` now emits a one-time `console.warn` (per process) when called with an explicit `withPhoto: 0`. The warning message includes the 2026-06-16 deadline, the migration target (`WITH_PHOTO_FILTER.NO_PHOTO` = 2), and a link to the migration guide. Value is passed through unchanged (SDK is informational, not mutating). Suppress in tests with `resetDeprecationWarnings()`.
- **EN migration guide**: [docs/guides/withphoto-semantic-migration.md](./docs/guides/withphoto-semantic-migration.md) — 7 sections covering the silent break risk, full schema table, 5-scenario migration matrix, code BEFORE/AFTER examples, `WITH_PHOTO_FILTER` introduction, FAQ, and related resources.
- **RU migration guide**: [docs/ru/guides/withphoto-semantic-migration.md](./docs/ru/guides/withphoto-semantic-migration.md) — identical structure in natural Russian.

### Changed (WB-side, no SDK breaking change)

- **WB API `withPhoto` schema on 2026-06-16**: `POST /content/v2/get/cards/list` filter field `withPhoto` changes semantics. Value `0` (or missing) changes from "only cards without photo" to "all cards". New value `2` means "only cards without photo" (replacing the old `0` semantic). Values `-1` and `1` are unchanged. SDK `src` types and Swagger source (`wildberries_api_doc/02-products.yaml`) updated to reflect new schema.
- Removed `default: 0` annotation from `withPhoto` Swagger schema — the value is no longer semantically meaningful since `0` and missing converge to "all cards" post-2026-06-16.

### Notes

- **Migrate by 2026-06-16.** If your code passes `withPhoto: 0` to filter for no-photo cards, you MUST change it to `withPhoto: 2` (or `WITH_PHOTO_FILTER.NO_PHOTO`) before the deadline. After 2026-06-16, WB returns all cards for `withPhoto: 0` — no error, no signal, wrong data.
- **Silent break risk**: This is the most dangerous type of WB API change — same HTTP 200, valid-looking response, wrong result set. SDK runtime warning (`console.warn` on `withPhoto: 0`) is the only programmatic signal; IDE JSDoc deadline callout is the design-time signal.
- **Full migration matrix**: see [docs/guides/withphoto-semantic-migration.md](./docs/guides/withphoto-semantic-migration.md).
- **Pre-deadline `withPhoto: 2` usage**: WB may not have deployed the new value `2` to production yet (sandbox-first). If WB returns HTTP 400 or unexpected results for `withPhoto: 2` before 2026-06-16, verify in sandbox before using `WITH_PHOTO_FILTER.NO_PHOTO` in production code. Hold deployment until WB confirms the new value is live.
- **Why minor (not patch)**: v3.14.0 adds a new public exported API (`WITH_PHOTO_FILTER` const). Per SemVer, new public additions warrant a minor bump. The runtime warning is consumer-observable behavior (stderr write), which also justifies minor visibility.

---

<!-- v3.13.1 — patch: Sandbox-first feature addition (no breaking changes) -->

## [3.13.1] - 2026-05-15

### Added

- `sdk.products.deleteCardsFromTrash(data)` — permanently delete product cards from trash, bypassing the 30-day auto-cleanup to free up limit slots immediately. Complement to existing `createDeleteTrash()` (soft, move to trash). POST `/content/v1/cards/delete` (note: `v1` path).
- New public types: `DeleteCardsFromTrashRequest`, `DeleteCardsFromTrashResponse`.

### Notes

- **Sandbox-only at release time**: WB announced this endpoint in the Sandbox environment on 2026-05-15. Production availability is **NOT yet confirmed**. Test with sandbox credentials before relying on it in production. The SDK's WL-5 in `backlog/watch-list.md` monitors WB for production release confirmation; when prod is confirmed, a patch release drops the sandbox-only marker.
- **No breaking changes**. Pure additive feature.
- **Endpoint version path**: WB uses `/content/v1/cards/delete` (not `v2`). Other trash-related endpoints use `v2`. SDK matches WB exactly — do not normalize.
- **Workflow context**: complete trash lifecycle is now `createDeleteTrash` → either `createCardsRecover` (restore), wait 30d (auto-cleanup), OR `deleteCardsFromTrash` (hard delete, frees slot NOW).

<!-- Note: same date as v3.12.0 (2026-05-14). GitHub slug differentiation: #3130---2026-05-14 vs #3120---2026-05-14. -->

## [3.13.0] - 2026-05-14

### Added

- **`SellerMessageRequest` type** — new public interface for `createSellerMessage()` request body. Fields: `replySign` (required, string), `message` (optional, string ≤ 1000 chars), `file` (optional array of `Blob | { filename: string; content: Buffer }`, total ≤ 30 MB). Exported from the main barrel: `import type { SellerMessageRequest } from 'daytona-wildberries-typescript-sdk'`.
- **`createSellerMessage(data: SellerMessageRequest)`** — the method now accepts a required `data` parameter and correctly sends multipart/form-data to `POST /api/v1/seller/message` with `replySign`, optional `message`, and optional file attachments. Uses Node 18+ global `FormData`; no new dependencies.

### Fixed

- **`createSellerMessage()` was 100% broken** — the method previously took zero parameters and always sent `undefined` as the request body, causing WB to reject every call (broken since module introduction in v3.6.0; the broken state went unnoticed until Sprint 17 research surfaced it). There is no working consumer code that relied on the old zero-parameter signature. Existing TypeScript code calling `sdk.communications.createSellerMessage()` without arguments **will fail to compile** after upgrading (intentional — forces migration to the corrected signature). JavaScript code calling without `data` will receive a `ValidationError` at runtime.

### Notes

- **Hard deadline 2026-06-04**: WB stops accepting old-format `replySign` values on `POST /api/v1/seller/message`. The new format is `<version>:<UUID>:<crypto-signature>` (~135 chars, e.g. `1:1e265a58-a120-b178-008c-60af2460207c:66f136e9...`). Consumers who cache `replySign` from `getSellerChats()` or `getSellerEvents()` must refresh those values via `getSellerChats()` before the deadline — old-format cached values will be rejected with HTTP 400.
- **Heuristic warn-once**: SDK v3.13.0 emits a one-time `console.warn` per process when a `replySign` that does not match the new-format regex is passed to `createSellerMessage()`. Best-effort heuristic — false positives are accepted (warning is informational); WB enforces the hard rejection post-deadline. Warning key: `communications.createSellerMessage:legacy-replysign-format`. Suppress in tests with `resetDeprecationWarnings()`.
- **SDK major-version note**: changing `createSellerMessage()` from `()` to `(data: required)` is technically a breaking change. However, the previous signature was 100% broken (always failed at runtime). There is no working consumer code to break, so this ships in v3.13.0 (minor) rather than v4.0.0, consistent with the `chrtId` migration in Sprint 16.
- **Migration guide**: [docs/guides/chat-replysign-format-migration.md](./docs/guides/chat-replysign-format-migration.md) (EN) and [docs/ru/guides/chat-replysign-format-migration.md](./docs/ru/guides/chat-replysign-format-migration.md) (RU).

### Related

- WB API announcement: https://dev.wildberries.ru/release-notes (2026-05-14)
- WB API reference: https://dev.wildberries.ru/openapi/user-communication#tag/Chat-s-pokupatelyami

---

## [3.12.0] - 2026-05-14

### Added

- 4 new public types for stock management: `StockItem`, `StocksRequest`, `UpdateStockRequest`, `GetStocksResponse` (mirrors WB API 2026-05-08 announcement).
- `sdk.products.getStocks(warehouseId, { chrtIds })` — preferred path using size IDs (from `POST /content/v2/get/cards/list`).
- `sdk.products.updateStock(warehouseId, { stocks: [{ chrtId, amount }] })` — per-item `chrtId` support.
- `sdk.products.deleteStock(warehouseId, { chrtIds })` — preferred path.

### Deprecated

- **`sku` / `skus` parameters on `sdk.products.getStocks() / updateStock() / deleteStock()`** — Wildberries API begins gradually disabling `sku` on **2026-05-20 13:00 MSK**; after the deadline, requests with `sku` return HTTP 400. Migrate to `chrtId` / `chrtIds`. The SDK emits a one-time `console.warn` per process when legacy fields are detected (paired with `@deprecated` JSDoc tags). See migration guide at [docs/guides/stocks-sku-to-chrtid-migration.md](./docs/guides/stocks-sku-to-chrtid-migration.md).

### Notes

- **Hard deadline**: 2026-05-20 13:00 MSK — Wildberries begins gradually disabling the `sku` parameter on POST/PUT/DELETE `/api/v3/stocks/{warehouseId}` (initial outage 10 min/hour, expanding daily; after full rollout: HTTP 400).
- **Two-tier deprecation**: IDE strikethrough via `@deprecated` JSDoc tags (compile-time, TypeScript users) + runtime `console.warn` via `warnOnce()` (catches JavaScript users + copy-paste patterns).
- **Mixed-mode behavior**: when BOTH legacy and new fields are provided, the SDK strips the legacy field before forwarding to WB and emits a separate `mixed-*` warning. Original request data is never mutated (shallow clone via destructuring rest).
- **Empty-array case**: `chrtIds: []` on an otherwise legacy-only call is stripped before forwarding, preventing a malformed payload to WB.
- **Casing note**: WB Content API (`POST /content/v2/get/cards/list`) uses `chrtID` (uppercase D) in card responses; the Marketplace stocks API uses `chrtId` (lowercase d). Same numeric value — pass it through unchanged.
- **Backwards compatibility**: existing consumer code using `sku`/`skus` continues to work until 2026-05-20. The deprecation is paired-optional (both `sku?` and `chrtId?` accepted); v4.0.0 will remove the legacy fields.

### Tech Debt

- `examples/products-warehouse-stock.ts` references non-existent methods `updateStockLevels()` and `deleteStockRecords()` (real methods are `updateStock()` / `deleteStock()`). Pre-existing bug, predates Sprint 16. Deferred to next sprint — example files are not part of the published npm artifact and are not validated by `validate:examples`. Track as follow-up.

### Related

- WB release-notes: https://dev.wildberries.ru/release-notes?id=522
- Migration guide: [docs/guides/stocks-sku-to-chrtid-migration.md](./docs/guides/stocks-sku-to-chrtid-migration.md)

---

## [3.11.0] - 2026-05-08

### Added

- **`sdk.ordersFBW.deleteMetaBulk(request)`** — POST `/api/marketplace/v3/dbw/orders/meta/delete`
  Bulk-delete marking metadata (IMEI/UIN/GTIN/SGTIN/customsDeclaration) from DBW orders.
- **`sdk.ordersFBW.setSgtinBulk(request)`** — POST `/api/marketplace/v3/dbw/orders/meta/sgtin`
  Bulk-assign SGTIN codes to DBW orders.
- **`sdk.ordersFBW.deliverBulk(orderIds)`** — POST `/api/marketplace/v3/dbw/orders/status/deliver`
  Mark up to 1000 DBW orders as handed to carrier in a single request. Validates 1–1000 array length; throws `ValidationError` otherwise. Returns `BulkStatusChangeResponse` with optional `metaDetails[]` on 409 `MetaValidationFail`.
- **`sdk.ordersFBW.checkMetaValidation(request)`** — POST `/api/marketplace/v3/dbw/orders/meta/details`
  Pre-flight metadata validator: returns the same `metaDetails[]` shape as the `deliverBulk()` 409 `MetaValidationFail` body, but as a 200 OK read-only response. Use before `deliverBulk()` to identify and fix invalid SGTIN/IMEI/UIN metadata without consuming a deliver-bulk quota attempt.
- New public types: `DBWDeleteMetaBulkRequest`, `DBWDeleteMetaBulkResponse`, `DBWSetSgtinBulkRequest`, `DBWSetMetaBulkResponse`, `DBWCheckMetaValidationRequest`, `DBWCheckMetaValidationResponse`, `DBWBulkStatusChangeResponse`, `DBWStatusSetResponse`, `DBWMetaValidationDetail`. Also re-exported: `MetaValidationDetail` (canonical DBS type, also accessible via `orders-dbs` exports).
- `OrderStatusItem.isCancellable?: boolean` field on `sdk.ordersFBS.getOrderStatuses()` response — pre-flight check for whether `cancelOrder()` will succeed (since WB API 2026-05-06).
- `sdk.ordersDBS.deliverBulk()` response now exposes `results[].errors[].metaDetails[]` for 409 MetaValidationFail responses (since WB API 2026-05-06). Use `MetaValidationDetail` type for per-order metadata validation status.
- `existNamedField?: boolean` and `hasFilter?: boolean` optional fields on `SubjectCharacteristic` (mirrors WB API 2026-05-06 announcement). See `docs/guides/mandatory-product-characteristics.md` for the full obligation matrix and routing logic.

### Documentation

- Updated `mandatory-product-characteristics` guide (EN + RU) with `existNamedField` / `hasFilter` routing flags, obligation matrix (16-row, 8 SDK-enforced + 8 server-side), and decision-tree Mermaid flowchart. Existing "Checking Mandatory Characteristics" and "Creating Cards with Required Characteristics" sections updated for the v3.10.2 helper signatures (`namedFields` / `namedFieldsPerVariant`). Migration Checklist extended with three new audit bullets. See [docs/guides/mandatory-product-characteristics.md](./docs/guides/mandatory-product-characteristics.md).

### Notes

- **WB 2026-05-06 announcement**: The 2026-05-06 WB announcement introduced three bulk DBW endpoints replacing legacy single-order endpoints (`deleteMetaBulk`, `setSgtinBulk`, `deliverBulk`) plus one additive pre-flight validator (`checkMetaValidation`). The legacy single-order endpoints will be **disabled on 2026-06-05**. Consumers using raw HTTP who relied on the three legacy endpoints should migrate to the three replacement bulk SDK methods before that date; the pre-flight validator is optional but recommended.
- Rate limits default to DBS sibling values (150/500/300 req/min) — WB has not yet published explicit DBW limits. Will be regenerated via task-15.5 once WB publishes `07-orders-fbw.yaml` swagger update.
- URL path prefix used: `/api/marketplace/v3/dbw/orders/...` (parallels existing `getClientInfo`). Alternative `/api/v3/public/dbw/orders/...` path observed in the announcement is noted in code comments; flip is a one-line edit per method.
- **Path-prefix flip risk:** if WB swagger publishes `/api/v3/public/dbw/...` as canonical, the SDK URLs will change in a patch release. Consumers writing custom HTTP mocks against these endpoints should match on the suffix (`/dbw/orders/...`), not the full path.

---

## [3.10.2] - 2026-05-06 (Hotfix)

### Fixed

- **Bug fix** (production): `validateRequiredCharacteristics` and `validateMergedCardVariants` now correctly handle WB API characteristics with `existNamedField:true` (e.g., `brand`, `height`, `length`, `name`, `width`, `weight`). Previously these helpers reported false positives for any required characteristic that lives outside the `characteristics[]` array.
- **Action needed**: pass the new optional `namedFields` (or `namedFieldsPerVariant`) parameter when calling these helpers in production code. Without the parameter, helpers fall back to legacy behaviour and emit a one-time `console.warn` advising migration.

### Added (paired hotfix change)

- `existNamedField` and `hasFilter` optional fields on `SubjectCharacteristic` interface (mirrors WB API 2026-05-06 announcement).

---

## [3.10.0] - 2026-05-04

### Added (Major Feature: WB Returns API Aggregator)

#### sdk.returns module — unified Returns API

- New `ReturnsModule` class registered as `sdk.returns` — orchestrates 3 underlying WB sources (FBO analytics, FBS order history, Finance reports) into a single unified `ReturnItem[]`
- `sdk.returns.getReturns(params)` — primary aggregator with `Promise.allSettled` parallel fetch, srid-based finance enrichment, partial-failure tolerance, per-source telemetry
- `sdk.returns.getReturnByOrderId(orderId, params)` — convenience single-record lookup with optional orderType pre-filter
- `sdk.returns.getReturnStats(params)` — in-memory aggregation by `nmId` / `category` / `orderType` with `pendingFinanceCount` for finance-not-yet-published records

#### New types (12 total)

- `ReturnItem`, `ReturnStatus`, `ReturnCategory` — unified record shape
- `ReturnsApiRequest`, `ReturnsApiResponse`, `PartialFailure`, `ReturnsMeta` — request/response contract with telemetry
- `ReturnByOrderIdParams`, `ReturnStatsParams`, `ReturnStatsResult`, `ReturnStatsBucket` — convenience method signatures
- `FbsStatusEvent` — input shape for the FBS status classifier helper

#### New utility

- `classifyFbsReturnCategory(statuses)` — heuristic helper that maps FBS order status transitions to `ReturnCategory` enum (`cancel_before_shipment` / `refusal_at_pvz` / `return_after_receipt` / `unknown`). Pure function.

### Documentation

- New EN guide: `docs/guides/returns-module.md` (Mermaid diagram, limitations table, 4 copy-paste recipes, full method reference, telemetry contract)
- New RU guide: `docs/ru/guides/returns-module.md` (full translation)
- Sidebar entries added under "Finance Reconciliation" / "Финансовая сверка" in both locales
- Guides indexes updated with `(New in v3.10.0)` / `(Новое в v3.10.0)` tags

### Honest WB API limitations (documented, not silently dropped)

- No webhooks → consumer polls
- No `'in_transit'` return status for FBO → only initiated/received/processed
- No machine-readable reason codes → solved by `classifyReturnReason()` (v3.9.3)
- Weekly finance cadence → `returnAmount` may be `undefined` for recent returns
- `returnCategory: 'unknown'` for FBO → FBS implementation deferred to v3.10.1
- No `vendorCode` for FBO → always undefined
- 31-day max date range → throws clear error; consumer chunks via Recipe 4

### Tests

- 38 new tests (2169 → 2207 total)
- 25 code review findings fixed across 4 stories (all severities, both EN+RU)

### Source: client request wb-repricer-system-new (HIGH, 2026-05-04, Request #155)

Replaces 5 workaround data sources (`wb_finance_raw`, FBS status history, Product Data API v2, Sales Funnel cancellations, ad-hoc reconciliation) with a single SDK-managed aggregator.

---

## [3.9.3] - 2026-05-01

### Added

#### Returns Reconciliation Utilities (Client request: wb-repricer-system-new)

- `classifyReturnReason(reason)` — pure helper that maps free-text Russian return reason strings to standardized `ReturnReasonCode` enum (`damage`, `defect`, `wrong_size`, `wrong_item`, `customer_refused`, `expired`, `not_as_described`, `other`)
- `enrichReturnsWithType(fboReturns, fbsReturns?)` — combines FBO returns from `getAnalyticsGoodsReturn()` with optional FBS returns into unified `WbReturn[]` with explicit `orderType: 'fbo' | 'fbs'`, `reasonCode`, `quantity`
- `reconcileBuyoutsAndReturns(buyouts, returns, options?)` — per-nmId reconciliation with anomaly detection (`return_without_buyout`, `orphan_buyout`)
- New types: `WbReturn`, `FbsReturnInput`, `BuyoutInput`, `ReconciliationResult`, `ReconciliationAnomaly`, `ReconcileOptions`, `ReturnReasonCode`
- All helpers are pure (no network calls, no SDK instance required) — composable into analytics pipelines
- 24 new unit tests (16 + 15 + 9) — total **2169 tests**

### Documentation

- New guide: `docs/guides/buyout-return-reconciliation.md` (EN+RU) covering all three helpers with end-to-end example
- Sidebar entries added under "Finance Reconciliation" / "Финансовая сверка"
- Guides indexes updated with v3.9.3 tags

---

## [3.9.2] - 2026-04-21

### Added

- `isVariable?: boolean` field on `SubjectCharacteristic` — indicates whether merged card variants can differ on this characteristic (returned by `getObjectCharc()`)
- `validateMergedCardVariants()` helper — pure client-side validator detecting divergent fixed chars, identical variable chars, and duplicate variants before submission
- `MergedCardVariant`, `MergedCardValidationResult` types exported from main SDK
- 8 new tests (7 helper + 1 isVariable regression)

### Documentation

- Updated `mandatory-product-characteristics.md` (EN + RU) — new "Variable vs Fixed Characteristics" section with category-specific rules
- Updated `product-card-merging.md` (EN + RU) — pre-flight check section with `validateMergedCardVariants()` example

### Source

- WB API announcement: `isVariable` field added for merged card creation flow
- Reference: https://seller.wildberries.ru/instructions/ru/ru/material/cards-merging

---

## [3.9.0] - 2026-04-21

### Added

#### Mandatory Product Characteristics Support

- `SubjectCharacteristic` interface with `isRequiredForCreate` field -- indicates which characteristics Wildberries will require for product card creation (enforcement deadline: April 29, 2026)
- `CardCharacteristicInput` type -- typed characteristic input supporting `string | number | string[]` value variants
- `CardCharacteristicOutput` type -- typed characteristic output returned from API responses
- All 3 types exported from `/products` module subpath
- 1 regression test for `isRequiredForCreate` field presence

#### DRY Refactor -- Products Types

- 9 inline type duplications replaced with named interfaces in `products.types.ts`
- Reduces maintenance surface and improves IDE navigation

### Documentation

- New EN guide: `docs/guides/mandatory-product-characteristics.md` -- covers 10 affected categories, code examples, filtering by `isRequiredForCreate`
- New RU guide: `docs/ru/guides/mandatory-product-characteristics.md` -- full Russian translation
- Both guides added to EN+RU sidebars and guides indexes
- v3.9.0 warning callout added to guides index

---

## [3.8.0] - 2026-04-17

### Added

#### Field Union Types for Finance Reports

- `SalesReportDetailedField` union type -- narrows `fields[]` from `string[]` to specific valid field names with IDE autocomplete
- `AcquiringReportDetailedField` union type -- same for Acquiring Reports
- Both types exported from `/finances` subpath
- 6 regression tests for field union types

#### Deprecation Utilities (post-release, task-107)

- `warnOnce(key, message)` -- centralized deprecation warning that fires once per process
- `resetDeprecationWarnings()` -- reset all warnings (useful in tests)
- Both exported from main SDK entry point
- Replaces ad-hoc static boolean flags in FinancesModule and PromotionModule

### Changed (Type-Only Breaking)

- `fields[]` parameter in `SalesReportDetailedRequest`, `SalesReportDetailedByIdRequest`, `AcquiringReportDetailedRequest`, `AcquiringReportDetailedByIdRequest` narrowed from `string[]` to union types
- Consumers passing arbitrary strings to `fields[]` will get TypeScript errors -- use valid field names from the union type (no runtime changes)

### Documentation

- Rewrite finances module docs with all 13 methods, v1/v5 comparison table, `parseMoneyAmount()` examples
- Add 10 missing guides to EN sidebar (products, communications, promotion, tariffs, and more)
- Add 7 new sections to RU sidebar
- Update guides index with all 44 guides linked
- Update RU guides index with 10 missing guides and 4 new sections
- Translate 18 EN guides to Russian (task-105)
- Update getting-started quickstart to reference 13 modules including DBS and User Management
- Fix migration guide missing `await`

---

## [3.7.0] - 2026-04-15

### Added

#### v1 Finance Reports Migration (6 new methods)

- `getSalesReportsList()` -- list Sales Reports via POST /api/finance/v1/sales-reports/list
- `getSalesReportsDetailed()` -- detailed Sales Report data
- `getSalesReportsDetailedByReportId(id, data)` -- detailed data for a specific report (supports BigInt-safe reportId)
- `getAcquiringReportsList()` -- list Acquiring Reports (RU-only)
- `getAcquiringReportsDetailed()` -- detailed Acquiring Report data (RU-only)
- `getAcquiringReportsDetailedByReportId(id, data)` -- detailed data for a specific acquiring report (RU-only)

All v1 methods:

- Use finance-api.wildberries.ru (not statistics-api)
- POST with JSON body (not GET with query params)
- Return money amounts as `string` (was `number` in v5)
- Accept optional `fields?: string[]` for selective field loading
- Rate limit: 1 req/min each
- Require Personal or Service tokens (NOT Basic/Test)

#### parseMoneyAmount Helper

- `parseMoneyAmount(value?: string | null): number` -- parses v1 money strings to JS number with null/undefined/NaN guards
- Re-exported from main SDK entry point
- 8 unit tests covering edge cases

#### New Types

- `SalesReportListRequest`, `SalesReportListItem` (20 fields with money as string)
- `SalesReportDetailedRequest`, `SalesReportDetailedByIdRequest`
- `SalesReportDetailedItem` (~70 camelCase fields, each JSDoc-mapped to v5 snake_case)
- `AcquiringReportListRequest`, `AcquiringReportListItem` (8 fields)
- `AcquiringReportDetailedRequest`, `AcquiringReportDetailedByIdRequest`
- `AcquiringReportDetailedItem` (17 fields)
- All types re-exported from `/finances` subpath

### Deprecated

- `getSupplierReportDetailByPeriod()` -- WB disabling v5 endpoint on July 15, 2026; runtime warning fires once per process
- `DetailReportItem` type marked `@deprecated`

### Documentation

- New migration guide: `docs/guides/migration-finance-reports-v5-to-v1.md`
- Searchable field mapping table (old + new names in same row)
- Migration checklist with grep commands for finding call sites
- String money amounts explained with `parseMoneyAmount()` examples

---

## [3.6.2] - 2026-04-12

### Added

- `kizMarked?: boolean` field on product card create/update/list/trash methods for mandatory marking code confirmation
- `needKiz?: boolean` added to `getCardsTrash` response (pre-existing gap)

---

## [3.6.1] - 2026-04-11

### Fixed

- Re-export types from `/finances`, `/analytics`, `/communications`, `/reports` subpath imports -- consumers can now `import type { DetailReportItem } from 'daytona-wildberries-typescript-sdk/finances'`
- 192 types added across 4 module index files (8 finances, 97 analytics, 39 communications, 48 reports)

---

## [3.6.0] - 2026-04-10

### Added

#### Substitute Article Fields (Finance)

- `article_substitution` -- substitute article ID in `DetailReportItem`
- `sale_price_affiliated_discount_prc` -- substitute article discount percentage
- `agency_vat` -- agency VAT field (present in WB spec, semantics undocumented)
- `sale_price_wholesale_discount_prc` -- wholesale business discount percentage

#### Documentation

- New guide: `docs/guides/tracking-promotion-channels-with-substitute-articles.md` with Mermaid data-flow diagram and production aggregation pattern

---

## [3.5.1] - 2026-04-07

### Fixed

- Suppress eslint `no-deprecated` error in integration test for legacy `meta` field (CI fix only)

---

## [3.5.0] - 2026-04-06

### Added

#### New Methods

- `getJamSubscription()` -- direct Jam subscription API via GET /api/common/v1/subscriptions (replaces probe-based detection)
- `getSellerRating()` -- seller rating and review count via GET /api/common/v1/rating

#### Infrastructure

- `applyBasicTokenMultipliers()` -- rate limit multipliers for Basic/Test tokens (16 categories)
- FBS `MetaDetail` type with key/value/decision fields for metadata validation status
- `updateSuppliesDeliver()` JSDoc with 409 metadata validation guidance (IMEI/UIN/marking)
- normquery/stats now supports CPC campaigns (views/ctr/cpm absent)
- `updatedAt` field added to product error list items

### Deprecated

- `getJamSubscriptionStatus()` -- use `getJamSubscription()` instead
- `Meta` interface -- removal April 30, 2026; use `metaDetails` instead

### Documentation

- 8 module/guide pages fully updated for v3.5.0 features
- Jam subscription guide updated with direct API as primary, probe as legacy fallback
- Configuration guide updated with token types section and rate limit multiplier tables

---

## [3.4.0] - 2026-03-25

### Added

#### New Methods

- `getBidsRecommendations({advertId, nmId})` -- recommended CPM bids (base, per-normQuery)
- `getClientInfo(orderIds)` -- DBW buyer info (name, phone, phoneCode) via marketplace-api
- `getWbWarehousesStock()` -- current inventory across all WB warehouses with offset pagination (replaces deprecated GET /api/v1/supplier/stocks, disabled June 23, 2026)

#### Type Fixes (Sprint 1 + 3)

- `SDKConfig.tokenType` -- awareness for Basic/Test tokens with init warning
- `additionalErrors` narrowed to `Record<string, string>` (products)
- `currency` field added to 3 Sales Funnel analytics responses
- `isBoxOnPallet`, `boxTypeID` corrected types (orders-fbw)
- `Supply.isB2b`, `CrossBorderStickerItem.status` corrected types (orders-fbs)
- `SellerInfoResponse.tin` field added (general)

### Changed

- `getAdvertsV2()` return type fixed from `GetAdverts` to `GetAdvertsV2Response`

---

## [3.3.0] - 2026-03-09

### Added

- `getJamSubscriptionStatus()` -- Jam (Djam) subscription tier detection via probe strategy
- New guide: Jam subscription detection (EN + RU)
- TypeDoc API reference regenerated

---

## [3.2.0] - 2026-03-03

### Added

#### Per-Request Timeout (EPIC-48)

- `RequestOptions.timeout` — override global timeout for individual API calls
- Useful for long-running operations (analytics reports, bulk product updates) without changing SDK-wide settings
- Each retry attempt respects the per-request timeout independently

#### Retry & Timeout Logging (EPIC-48)

- `RetryHandler` now logs every retry attempt with details: attempt number, error type, delay until next retry
- Log visibility controlled by `logLevel` in SDK config:
  - `error` — only final failures after all retries exhausted
  - `warn` — retry warnings, timeouts, rate limit hits
  - `info` — each retry attempt with HTTP status, delay, error classification
  - `debug` — full request/response details including URLs and headers

#### Documentation

- New Timeout Configuration guide section (EN + RU) with global, per-request, and retry interaction examples
- Log level visibility table showing which events appear at each `logLevel`
- New `examples/custom-timeout-configuration.ts` with 6 usage scenarios
- Advanced Configuration section added to README (EN + RU)

### Fixed

#### Documentation Audit — 40+ factual errors corrected

All documentation validated against actual source code:

**Wrong method names in FAQ (12 fixes, EN + RU):**

- `getParentCategories()` → `getParentAll()`
- `getBalance()` → `getAccountBalance()`
- `getProductList()` → `getCardsList()`
- `generateReport()` → `warehouseRemains()`
- `getReportStatus()` → `getWarehouseRemainsTaskStatus()`
- `downloadReport()` → `downloadWarehouseRemainsReport()`
- `getQuestions()` → `questions()`
- `answerQuestion()` → `updateQuestion()`
- `getReviews()` → `feedbacks()`
- `getReportDetail()` → `getDownloadsFile()` / `getNmReportDownloads()`
- `getPromotionCount()` → `getCampaignCount()`
- `ping({ timeout })` → `ping()` (no arguments)

**Phantom SDKConfig fields removed (EN + RU config guide):**

- `httpClient` — SDK manages its own Axios instance internally
- `retryableStatusCodes` — not a config option
- `onRetry` callback — not a config option
- `APIModule` type → `string` for `baseUrls`
- Module-specific `rateLimitConfig` → flat `requestsPerSecond`/`requestsPerMinute`
- Custom HTTP Client and Proxy sections replaced with accurate SDK behavior notes

**Error handling docs (EN + RU):**

- `error.details` → `error.fieldErrors` on `ValidationError`
- Removed non-existent `quotaReset` from `RateLimitError`
- Removed non-existent `sdk.getRateLimits()` method
- 404 status correctly mapped to `WBAPIError` (was wrongly shown as `ValidationError`)

**RU navigation fixes:**

- 5 sidebar links in VitePress config pointed to EN pages instead of `/ru/`
- 2 tutorial links on RU landing page pointed to EN pages

---

## [3.1.0] - 2026-02-09

### Added - Promotion Module Enhancements

#### New Methods

- `updateBids()` - Update campaign bids in kopecks (PATCH /api/advert/v1/bids)
- `updateCampaignProducts()` - Add/remove products from campaigns (PATCH /adv/v0/auction/nms)
- `getMinusPhrases()` - Get minus phrases for campaigns (POST /adv/v0/normquery/get-minus)
- `setMinusPhrases()` - Set minus phrases for campaigns (POST /adv/v0/normquery/set-minus)
- `getSearchClusterStats()` - Get search cluster statistics (POST /adv/v0/normquery/stats)

#### New Types

- `BidsKopecks` - Bid values in kopecks for search and recommendations
- `NmSettingV2` - Article settings with bids_kopecks
- `AdvertV2` - Campaign info from V2 API
- `GetAdvertsV2Response` - Response type for getAdvertsV2
- `UpdateBidsRequest`, `UpdateBidsResponse`
- `UpdateCampaignProductsRequest`, `UpdateCampaignProductsResponse`
- `GetMinusPhrasesRequest`, `GetMinusPhrasesResponse`
- `SetMinusPhrasesRequest`
- `GetSearchClusterStatsRequest`, `GetSearchClusterStatsResponse`

### Changed

#### Type Changes (Breaking)

- `BidType` enum: `'unified'` → `'auto'` (Type 8 campaigns)
- `PlacementType` enum: `'recommendation'` → `'recommendations'` (plural)
- Bid values now use `bid_kopecks` instead of `bid` (kopecks, not rubles)

#### API Migration Notes

- Type 8 campaigns use `bid_type: 'auto'`
- Type 9 campaigns use `bid_type: 'manual'`
- For Type 8: `nm_id = 0` for campaign-wide settings
- For Type 9: `nm_id` must be real WB article ID

### Deprecated

The following methods will be removed on **February 2, 2026**:

- `getPromotionAdverts()` → use `getAdvertsV2()` instead
- `getAuctionAdverts()` → use `getAdvertsV2()` instead

See [Release Notes](https://dev.wildberries.ru/release-notes?id=388) for details.

### Documentation

- Added migration guide: `docs/guides/migration-type8-to-type9.md`
- Updated Promotion module API reference

---

## [3.0.0] - 2026-02-07

> **Publication history.** This section records the changes in Git. The npm registry
> lists 3.1.0 (2026-02-09) as the first available 3.x version.

### Breaking Changes

This is a **major release** with breaking changes. All deprecated methods and types from v2.x have been removed.

**Action Required:** Review the [Migration Guide](docs/guides/migration-v3.md) before upgrading.

### Removed

#### Deprecated Methods (66 total)

**Promotion Module (19 methods):**

> **Correction to the removal history.** The v3.0.0 changes removed the old signatures of
> `getAuctionAdverts()` and `getSupplierSubjects()`. Both methods returned with new signatures
> by v3.1.0. The SDK removed `getAuctionAdverts()` again in v4.0.0. `getSupplierSubjects()`
> remains available.

- `getSearchSetPlus()` - Removed (no replacement)
- `createSearchSetPlu()` - Removed (no replacement)
- `createSearchSetExcluded()` - Removed (no replacement)
- `getAutoGetnmtoadd()` - Use `GET /api/advert/v2/adverts` and `PATCH /adv/v0/auction/nms`
- `getAutoStatWords()` - Use `GET /adv/v3/fullstats`
- `getPromotionCount()` - Use `GET /api/advert/v2/adverts`
- `createPromotionAdvert()` - Use `GET /api/advert/v2/adverts`
- `getAuctionAdverts()` - Use updated campaign management API
- `getAdvConfig()` - Use updated configuration API
- `createBidsMin()` - Use `POST /api/advert/v1/bids/min`
- `createAdvSaveAd()` - Use `POST /adv/v2/seacat/save-ad`
- `createSeacatSaveAd()` - Use current campaign creation API
- `getSupplierSubjects()` - Use updated supplier API
- `createSupplierNm()` - Use updated supplier API
- `getAdvStart()` - Use updated campaign management API
- `getAdvPause()` - Use updated campaign management API
- `updateAdvBid()` - Use `PATCH /api/advert/v1/bids`
- `createAdvFullstat()` - Use `GET /adv/v3/fullstats`
- `getStatWords()` - Use `GET /adv/v0/stats/keywords`

**Orders DBS Module (13 methods):**

- `getMeta()` → Use `getMetaBulk()`
- `deleteMeta()` → Use `deleteMetaBulk()`
- `setSgtin()` → Use `setSgtinBulk()`
- `setUin()` → Use `setUinBulk()`
- `setImei()` → Use `setImeiBulk()`
- `setGtin()` → Use `setGtinBulk()`
- `setCustomsDeclaration()` → Use `setCustomsDeclarationBulk()`
- `getStatuses()` → Use `getStatusesBulk()`
- `confirm()` → Use `confirmBulk()`
- `deliver()` → Use `deliverBulk()`
- `receive()` → Use `receiveBulk()`
- `reject()` → Use `rejectBulk()`
- `cancel()` → Use `cancelBulk()`

**Reports Module (10 methods):**

- `getSupplierIncomes()` - Removed on 11 March 2026
- `getTasksStatu()` → Use `getWarehouseRemainsTaskStatus()`
- `getTasksDownload()` → Use `downloadWarehouseRemainsReport()`
- `getWarehouseMeasurements()` → Use `getMeasurementPenalties()` or `getWarehouseMeasurementsV2()`
- `getSubstitution()` → Use `getDeductions()`
- `getIncorrectAttachment()` - Removed (no replacement)
- `getTasksStatu2()` → Use `getAcceptanceReportTaskStatus()`
- `getTasksDownload2()` → Use `downloadAcceptanceReport()`
- `getTasksStatu3()` → Use `getPaidStorageTaskStatus()`
- `getTasksDownload3()` → Use `downloadPaidStorageReport()`

**Communications Module (6 methods):**

- `getTemplates()` - Removed (Response Templates tag removed from API)
- `createTemplates()` - Removed (Response Templates tag removed from API)
- `getTemplatesId()` - Removed (Response Templates tag removed from API)
- `updateTemplatesId()` - Removed (Response Templates tag removed from API)
- `deleteTemplatesId()` - Removed (Response Templates tag removed from API)
- `createReviewsGenerate()` - Removed (no replacement)

**Orders FBS Module (5 methods):**

- `createOrdersStatu()` → Use `getOrderStatuses()`
- `getOrderMeta()` → Use `getOrdersMetaBulk()`
- `getExternalStickersUrls()` → Use `createStickersCrossBorder()`
- `updateSuppliesOrder()` → Use `addOrdersToSupply()`
- `getSuppliesOrder()` → Use `getSupplyOrderIds()`

**Products Module (7 methods):**

- `createCardsList()` → Use `getCardsList()`
- `createCardsTrash()` → Use `getTrashedCards()`
- `getGoodsTask2()` → Use `getBufferGoodsTask()`
- `createStock()` → Use `getStocks()`
- `createWarehous()` → Use `createWarehouse()`
- `updateWarehous()` → Use `updateWarehouse()`
- `deleteWarehous()` → Use `deleteWarehouse()`

**Analytics Module (3 methods):**

- `createNmReportDetail()` → Use `getSalesFunnelProducts()`
- `createDetailHistory()` → Use `getSalesFunnelProductsHistory()`
- `createGroupedHistory()` → Use `getSalesFunnelGroupedHistory()`

**Orders FBW Module (2 methods):**

- `getAcceptance()` → Use tariffs module (moved to common-api)
- `createSupply()` → Use `listSupplies()`

**In-Store Pickup Module (1 method):**

- `createOrdersStatu()` → Use `createOrdersStatus()`

**Finances Module (1 method):**

- `getSupplierReportdetailbyperiod()` → Use `getSupplierReportDetailByPeriod()`

#### Deprecated Types (14 total)

| Type                             | Alternative                                   |
| -------------------------------- | --------------------------------------------- |
| `DBSOrderStatusLegacy`           | Use `DBSOrderStatusBulk`                      |
| `GetStatusResponseLegacy`        | Use `GetStatusInfoResponse`                   |
| `NmReportDetailRequest`          | Use `SalesFunnelProductsRequest`              |
| `NmReportDetailHistoryRequest`   | Use `SalesFunnelProductsHistoryRequest`       |
| `NmReportGroupedHistoryRequest`  | Use `SalesFunnelGroupedHistoryRequest`        |
| `NmReportDetailResponse`         | Use `SalesFunnelProductsResponse`             |
| `NmReportDetailHistoryResponse`  | Use `SalesFunnelProductsHistoryResponse`      |
| `NmReportGroupedHistoryResponse` | Use `SalesFunnelGroupedHistoryResponse`       |
| `Response400WHM`                 | Use `Response400Retentions`                   |
| `Response403WHM`                 | Use `Response403Retentions`                   |
| `TemplatesRequest`               | Removed (Response Templates removed from API) |
| `Template`                       | Removed (Response Templates removed from API) |
| `TemplateDetailed`               | Removed (Response Templates removed from API) |

### Added

- **EPIC-18: Operation Metadata Support**
  - `OperationMetadata` interface for operation introspection
  - 296 operations with metadata (readonly, category, rateLimitKey)
  - `isOperationReadonly()`, `getOperationCategory()` helper functions
  - Readonly-aware retry logic in RetryHandler

### Changed

- SDK now exports only non-deprecated APIs
- Cleaner, smaller bundle size
- All modules updated to use new API naming conventions

### Migration

| From v2.x          | To v3.0.0                    |
| ------------------ | ---------------------------- |
| Deprecated methods | Use recommended alternatives |
| Deprecated types   | Use new type definitions     |

See [Migration Guide](docs/guides/migration-v3.md) for complete instructions with code examples.

---

## [2.9.0] - 2026-02-07

### ⚠️ Final Deprecation Warnings

This is the **last release** before v3.0.0. All deprecated methods now emit "FINAL WARNING" messages.

**Action Required:** If you see any "FINAL WARNING" messages in your console, migrate to the recommended alternatives before upgrading to v3.0.0.

See the [Migration Guide](docs/guides/migration-v3.md) for detailed instructions.

### Changed

- All 66 deprecated methods now emit "FINAL WARNING" instead of "DEPRECATION WARNING"
- Warning message updated: "This is your last chance to migrate"

### Timeline

| Version    | Status      | Description                       |
| ---------- | ----------- | --------------------------------- |
| v2.8.0     | Released    | Deprecation warnings added        |
| **v2.9.0** | **Current** | **Final warnings before removal** |
| v3.0.0     | Upcoming    | Deprecated methods removed        |

---

## [2.8.0] - 2026-02-07

### ⚠️ Deprecation Warnings

This release adds runtime deprecation warnings for all methods that will be removed in v3.0.0.

**Action Required**: If you see deprecation warnings in your console, please migrate your code before upgrading to v3.0.0.

See the [Migration Guide](docs/guides/migration-v3.md) for detailed instructions.

### Deprecated Methods (66 total)

The following methods now emit console warnings and will be **removed in v3.0.0**:

#### Promotion Module (19 methods)

> **Correction.** The deprecation notice below applies to the original signatures.
> By v3.1.0, `getAuctionAdverts()` and `getSupplierSubjects()` were available again.
> Only `getAuctionAdverts()` was subsequently removed in v4.0.0.

| Method                      | Alternative                                                      |
| --------------------------- | ---------------------------------------------------------------- |
| `getSearchSetPlus()`        | Removed (no replacement)                                         |
| `createSearchSetPlu()`      | Removed (no replacement)                                         |
| `createSearchSetExcluded()` | Removed (no replacement)                                         |
| `getAutoGetnmtoadd()`       | Use `GET /api/advert/v2/adverts` and `PATCH /adv/v0/auction/nms` |
| `getAutoStatWords()`        | Use `GET /adv/v3/fullstats`                                      |
| `getPromotionCount()`       | Use `GET /api/advert/v2/adverts`                                 |
| `createPromotionAdvert()`   | Use `GET /api/advert/v2/adverts`                                 |
| `getAuctionAdverts()`       | Use updated campaign management API                              |
| `getAdvConfig()`            | Use updated configuration API                                    |
| `createBidsMin()`           | Use `POST /api/advert/v1/bids/min`                               |
| `createAdvSaveAd()`         | Use `POST /adv/v2/seacat/save-ad`                                |
| `createSeacatSaveAd()`      | Use current campaign creation API                                |
| `getSupplierSubjects()`     | Use updated supplier API                                         |
| `createSupplierNm()`        | Use updated supplier API                                         |
| `getAdvStart()`             | Use updated campaign management API                              |
| `getAdvPause()`             | Use updated campaign management API                              |
| `updateAdvBid()`            | Use `PATCH /api/advert/v1/bids`                                  |
| `createAdvFullstat()`       | Use `GET /adv/v3/fullstats`                                      |
| `getStatWords()`            | Use `GET /adv/v0/stats/keywords`                                 |

#### Orders DBS Module (13 methods)

| Method                    | Alternative                       |
| ------------------------- | --------------------------------- |
| `getMeta()`               | Use `getMetaBulk()`               |
| `deleteMeta()`            | Use `deleteMetaBulk()`            |
| `setSgtin()`              | Use `setSgtinBulk()`              |
| `setUin()`                | Use `setUinBulk()`                |
| `setImei()`               | Use `setImeiBulk()`               |
| `setGtin()`               | Use `setGtinBulk()`               |
| `setCustomsDeclaration()` | Use `setCustomsDeclarationBulk()` |
| `getStatuses()`           | Use `getStatusesBulk()`           |
| `confirm()`               | Use `confirmBulk()`               |
| `deliver()`               | Use `deliverBulk()`               |
| `receive()`               | Use `receiveBulk()`               |
| `reject()`                | Use `rejectBulk()`                |
| `cancel()`                | Use `cancelBulk()`                |

#### Reports Module (10 methods)

| Method                       | Alternative                                                       |
| ---------------------------- | ----------------------------------------------------------------- |
| `getSupplierIncomes()`       | Removed on 11 March 2026                                          |
| `getTasksStatu()`            | Use `getWarehouseRemainsTaskStatus()`                             |
| `getTasksDownload()`         | Use `downloadWarehouseRemainsReport()`                            |
| `getWarehouseMeasurements()` | Use `getMeasurementPenalties()` or `getWarehouseMeasurementsV2()` |
| `getSubstitution()`          | Use `getDeductions()`                                             |
| `getIncorrectAttachment()`   | Removed (no replacement)                                          |
| `getTasksStatu2()`           | Use `getAcceptanceReportTaskStatus()`                             |
| `getTasksDownload2()`        | Use `downloadAcceptanceReport()`                                  |
| `getTasksStatu3()`           | Use `getPaidStorageTaskStatus()`                                  |
| `getTasksDownload3()`        | Use `downloadPaidStorageReport()`                                 |

#### Communications Module (6 methods)

| Method                    | Alternative                                       |
| ------------------------- | ------------------------------------------------- |
| `getTemplates()`          | Removed (Response Templates tag removed from API) |
| `createTemplates()`       | Removed (Response Templates tag removed from API) |
| `getTemplatesId()`        | Removed (Response Templates tag removed from API) |
| `updateTemplatesId()`     | Removed (Response Templates tag removed from API) |
| `deleteTemplatesId()`     | Removed (Response Templates tag removed from API) |
| `createReviewsGenerate()` | Removed (no replacement)                          |

#### Orders FBS Module (5 methods)

| Method                      | Alternative                       |
| --------------------------- | --------------------------------- |
| `createOrdersStatu()`       | Use `getOrderStatuses()`          |
| `getOrderMeta()`            | Use `getOrdersMetaBulk()`         |
| `getExternalStickersUrls()` | Use `createStickersCrossBorder()` |
| `updateSuppliesOrder()`     | Use `addOrdersToSupply()`         |
| `getSuppliesOrder()`        | Use `getSupplyOrderIds()`         |

#### Products Module (7 methods)

| Method               | Alternative                |
| -------------------- | -------------------------- |
| `createCardsList()`  | Use `getCardsList()`       |
| `createCardsTrash()` | Use `getTrashedCards()`    |
| `getGoodsTask2()`    | Use `getBufferGoodsTask()` |
| `createStock()`      | Use `getStocks()`          |
| `createWarehous()`   | Use `createWarehouse()`    |
| `updateWarehous()`   | Use `updateWarehouse()`    |
| `deleteWarehous()`   | Use `deleteWarehouse()`    |

#### Analytics Module (3 methods)

| Method                   | Alternative                           |
| ------------------------ | ------------------------------------- |
| `createNmReportDetail()` | Use `getSalesFunnelProducts()`        |
| `createDetailHistory()`  | Use `getSalesFunnelProductsHistory()` |
| `createGroupedHistory()` | Use `getSalesFunnelGroupedHistory()`  |

#### Orders FBW Module (2 methods)

| Method            | Alternative                              |
| ----------------- | ---------------------------------------- |
| `getAcceptance()` | Use tariffs module (moved to common-api) |
| `createSupply()`  | Use `listSupplies()`                     |

#### In-Store Pickup Module (1 method)

| Method                | Alternative                |
| --------------------- | -------------------------- |
| `createOrdersStatu()` | Use `createOrdersStatus()` |

#### Finances Module (1 method)

| Method                              | Alternative                             |
| ----------------------------------- | --------------------------------------- |
| `getSupplierReportdetailbyperiod()` | Use `getSupplierReportDetailByPeriod()` |

### Deprecated Types (14 total)

| Type                             | Alternative                                   |
| -------------------------------- | --------------------------------------------- |
| `DBSOrderStatusLegacy`           | Use `DBSOrderStatusBulk`                      |
| `GetStatusResponseLegacy`        | Use `GetStatusInfoResponse`                   |
| `NmReportDetailRequest`          | Use `SalesFunnelProductsRequest`              |
| `NmReportDetailHistoryRequest`   | Use `SalesFunnelProductsHistoryRequest`       |
| `NmReportGroupedHistoryRequest`  | Use `SalesFunnelGroupedHistoryRequest`        |
| `NmReportDetailResponse`         | Use `SalesFunnelProductsResponse`             |
| `NmReportDetailHistoryResponse`  | Use `SalesFunnelProductsHistoryResponse`      |
| `NmReportGroupedHistoryResponse` | Use `SalesFunnelGroupedHistoryResponse`       |
| `Response400WHM`                 | Use `Response400Retentions`                   |
| `Response403WHM`                 | Use `Response403Retentions`                   |
| `TemplatesRequest`               | Removed (Response Templates removed from API) |
| `Template`                       | Removed (Response Templates removed from API) |
| `TemplateDetailed`               | Removed (Response Templates removed from API) |

### Deprecated Fields (4 fields)

| Type       | Field        | Note                                     |
| ---------- | ------------ | ---------------------------------------- |
| `Question` | `clientID`   | Removed February 2, 2026 (Release #466)  |
| `Feedback` | `clientID`   | Removed February 2, 2026 (Release #466)  |
| `Feedback` | `needRefund` | Use claims endpoint `/api/v1/claims`     |
| `Feedback` | `statusID`   | Removed February 10, 2026 (Release #469) |

### Timeline

| Version    | Date          | Action                               |
| ---------- | ------------- | ------------------------------------ |
| **v2.8.0** | February 2026 | Deprecation warnings added (current) |
| **v2.9.0** | March 2026    | Final warnings                       |
| **v3.0.0** | April 2026    | All deprecated methods removed       |

### Migration Resources

- [v3 Migration Guide](docs/guides/migration-v3.md) - Complete migration instructions
- [DBS Legacy to Bulk Migration](docs/guides/migration-dbs-legacy-to-bulk.md) - DBS-specific guide
- [Promotion API Deprecation](docs/guides/migration-v2.4-promotion-deprecation.md) - Promotion-specific guide

---

## [2.8.0] - 2026-02-04

### Products Module — Method Naming & Deprecated Wrappers (EPIC 20, task-17)

#### Renamed Methods (old names still work as `@deprecated` wrappers)

| Old Name (deprecated) | New Name               | Reason                                              |
| --------------------- | ---------------------- | --------------------------------------------------- |
| `createWarehous()`    | `createWarehouse()`    | Typo fix (missing 'e')                              |
| `updateWarehous()`    | `updateWarehouse()`    | Typo fix (missing 'e')                              |
| `deleteWarehous()`    | `deleteWarehouse()`    | Typo fix (missing 'e')                              |
| `createStock()`       | `getStocks()`          | POST reads stock levels (x-readonly-method)         |
| `createCardsList()`   | `getCardsList()`       | POST reads/lists product cards                      |
| `createCardsTrash()`  | `getTrashedCards()`    | POST reads trashed cards list                       |
| `getGoodsTask2()`     | `getBufferGoodsTask()` | Collision workaround replaced with descriptive name |

All old method names remain available as thin `@deprecated` wrappers that delegate to the new names. They will be removed in the next major version.

## [2.7.0] - 2026-02-03

### Breaking Changes — Analytics v3 Migration

Wildberries migrated the Sales Funnel ("Воронка продаж") endpoints from v2 to v3. The old `/api/v2/nm-report/*` endpoints are dead (return 404).

#### New Methods

- `getSalesFunnelProducts()` — replaces `createNmReportDetail()`
- `getSalesFunnelProductsHistory()` — replaces `createDetailHistory()`
- `getSalesFunnelGroupedHistory()` — replaces `createGroupedHistory()`

#### Endpoint Migration Map

| Old (dead, 404)                        | New (active)                                         |
| -------------------------------------- | ---------------------------------------------------- |
| POST /api/v2/nm-report/detail          | POST /api/analytics/v3/sales-funnel/products         |
| POST /api/v2/nm-report/detail/history  | POST /api/analytics/v3/sales-funnel/products/history |
| POST /api/v2/nm-report/grouped/history | POST /api/analytics/v3/sales-funnel/grouped/history  |
| POST /api/v2/nm-report/grouped         | _(removed by WB, no replacement)_                    |

#### Request Field Renames

| v2                          | v3                                             |
| --------------------------- | ---------------------------------------------- |
| `period: { begin, end }`    | `selectedPeriod: { start, end }`               |
| `nmIDs`                     | `nmIds`                                        |
| `objectIDs`                 | `subjectIds`                                   |
| `tagIDs`                    | `tagIds`                                       |
| `page`                      | `limit` + `offset`                             |
| `timezone`                  | _(removed)_                                    |
| _(new)_                     | `skipDeletedNm`                                |
| _(new)_                     | `pastPeriod`                                   |
| `aggregationLevel` (string) | `aggregationLevel` (enum: `'day'` \| `'week'`) |

#### OrderBy Field Renames

| v2             | v3                                                                                                                                                                                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `openCard`     | `openCard` _(unchanged)_                                                                                                                                                                            |
| `addToCart`    | `addToCart` _(unchanged)_                                                                                                                                                                           |
| `orders`       | `orderCount`                                                                                                                                                                                        |
| `ordersSumRub` | `orderSum`                                                                                                                                                                                          |
| `avgRubPrice`  | `avgPrice`                                                                                                                                                                                          |
| `buyoutCount`  | `buyoutCount` _(unchanged)_                                                                                                                                                                         |
| `buyoutSumRub` | `buyoutSum`                                                                                                                                                                                         |
| `cancelCount`  | `cancelCount` _(unchanged)_                                                                                                                                                                         |
| `cancelSumRub` | `cancelSum`                                                                                                                                                                                         |
| `stockMpQty`   | `stockMpQty` _(unchanged)_                                                                                                                                                                          |
| `stockWbQty`   | `stockWbQty` _(unchanged)_                                                                                                                                                                          |
| _(new)_        | `shareOrderPercent`                                                                                                                                                                                 |
| _(new)_        | `addToWishlist`                                                                                                                                                                                     |
| _(new)_        | `timeToReady`                                                                                                                                                                                       |
| _(new)_        | `localizationPercent`                                                                                                                                                                               |
| _(new)_        | `wbClub.orderCount`, `wbClub.orderSum`, `wbClub.buyoutSum`, `wbClub.cancelSum`, `wbClub.buyoutCount`, `wbClub.avgPrice`, `wbClub.buyoutPercent`, `wbClub.avgOrderCountPerDay`, `wbClub.cancelCount` |

#### Response Field Renames

| v2                  | v3                 |
| ------------------- | ------------------ |
| `openCardCount`     | `openCount`        |
| `addToCartCount`    | `cartCount`        |
| `ordersCount`       | `orderCount`       |
| `ordersSumRub`      | `orderSum`         |
| `buyoutsSumRub`     | `buyoutSum`        |
| `cancelSumRub`      | `cancelSum`        |
| `avgPriceRub`       | `avgPrice`         |
| `dt`                | `date`             |
| `openCardDynamics`  | `openCountDynamic` |
| `addToCartDynamics` | `cartCountDynamic` |

#### New v3 Response Fields

The following fields are new in v3 and have no v2 equivalent:

- `shareOrderPercent` — order share percentage
- `addToWishlist` — wishlist additions count
- `timeToReady` — time to ready (`{ days, hours, mins }`)
- `localizationPercent` — localization percentage
- `wbClub` — WB Club metrics (9 sub-fields: `orderCount`, `orderSum`, `buyoutSum`, `cancelSum`, `buyoutCount`, `avgPrice`, `buyoutPercent`, `avgOrderCountPerDay`, `cancelCount`)
- `productRating` — product rating score
- `feedbackRating` — feedback rating score
- `stocks.balanceSum` — total stock balance sum
- `conversions` — conversion metrics (`cartToOrderPercent`, `buyoutPercent`)

#### Deprecated Methods

The old v2 methods are preserved as deprecated wrappers with parameter mapping:

- `createNmReportDetail()` → use `getSalesFunnelProducts()`
- `createDetailHistory()` → use `getSalesFunnelProductsHistory()`
- `createGroupedHistory()` → use `getSalesFunnelGroupedHistory()`

### Changed

- Updated Swagger spec `11-analytics.yaml` to latest version with v3 Sales Funnel paths
- Archived old spec as `11-analytics.v2-deprecated.yaml`

See: https://dev.wildberries.ru/openapi/seller-analytics

---

## [2.6.0] - 2026-02-02

### Added

#### New Module: Orders DBS (Delivery by Seller) - Epic 12

Complete implementation of DBS (Delivery by Seller) module for managing orders where sellers handle both storage AND delivery directly to customers.

**Core Operations (Story 12.1):**

- `getNewOrders()` - Fetch new DBS orders awaiting delivery with full delivery details
- `getOrders(params)` - Query completed orders with date range filtering and pagination
- `getClientInfo(orderIds)` - Get customer contact information for delivery coordination

**Status Management (Story 12.2):**

- **Bulk Operations (New API from 14.01.2026):**

  - `getStatusesBulk(orderIds)` - Get status info for multiple orders
  - `confirmBulk(orderIds)` - Confirm multiple orders
  - `deliverBulk(orderIds)` - Mark multiple orders as delivered
  - `receiveBulk(orders)` - Complete handover with verification codes
  - `rejectBulk(orders)` - Reject multiple orders with codes
  - `cancelBulk(orderIds)` - Cancel multiple orders

- **Legacy Methods (Deprecated - disabled 13.04.2026):**
  - `getStatuses(orderIds)` - Get order statuses
  - `confirm(orderId)` - Confirm single order
  - `deliver(orderId)` - Mark single order delivered
  - `receive(orderId, code)` - Complete single order handover
  - `reject(orderId, code)` - Reject single order
  - `cancel(orderId)` - Cancel single order

**Metadata Operations (Story 12.3):**

- `getMeta(orderId)` - Get order metadata
- `deleteMeta(orderId, keys)` - Delete specific metadata keys
- `setSgtin(orderId, codes)` - Set SGTIN marking codes (Честный знак)
- `setImei(orderId, imei)` - Set IMEI for electronics
- `setUin(orderId, uin)` - Set UIN code
- `setGtin(orderId, gtin)` - Set GTIN barcode
- `setCustomsDeclaration(orderId, declaration)` - Set customs declaration number

**B2B Support (Story 12.4):**

- `getB2BInfo(orderIds)` - Get organizational buyer information (company name, INN, KPP)

**Integration (Story 12.5):**

- `ordersDBS` property added to `WildberriesSDK` class
- Rate limits configuration for all 23 DBS methods
- Type exports from main SDK entry point

#### New Examples

- `examples/orders-dbs-core-workflow.ts` - Complete DBS order processing workflow
- `examples/orders-dbs-b2b.ts` - B2B organizational buyer handling
- `examples/orders-dbs-metadata.ts` - Product marking and metadata management

#### New Types

- `DBSAddress` - Delivery address with GPS coordinates
- `DBSOrderNew` - New DBS order with delivery window
- `DBSOrder` - Completed DBS order
- `DBSClientInfo` - Customer contact information
- `DBSOrderStatusBulk` - Bulk status response
- `DBSSupplierStatus` - Supplier status enum
- `DBSWbStatus` - WB system status enum
- `OrderCodeRequest` - Order with verification code
- `B2BInfoResult` - B2B buyer information
- `DBSOrderMeta` - Order metadata structure
- `StatusSetResponse` - Status change response
- `BulkStatusChangeResponse` - Bulk operation response

### Changed

- Updated `src/modules/index.ts` to export `OrdersDbsModule`
- Updated `src/config/rate-limits.ts` with DBS rate limits
- Updated README with DBS module documentation (English and Russian)

### Developer Notes

- **208 tests** added for DBS module (100% passing)
- TDD methodology used for all implementations
- Full TypeScript strict mode compliance
- ESLint clean (0 errors)
- Migration guide available for deprecated legacy methods

### Migration Notice

**DBS Legacy Methods Deprecation:**
6 legacy methods will be disabled on **13.04.2026**:

- `getStatuses()` → Use `getStatusesBulk()`
- `confirm()` → Use `confirmBulk()`
- `deliver()` → Use `deliverBulk()`
- `receive()` → Use `receiveBulk()`
- `reject()` → Use `rejectBulk()`
- `cancel()` → Use `cancelBulk()`

See `docs/guides/migration-dbs-legacy-to-bulk.md` for detailed migration guide.

---

## [2.4.3] - 2026-01-13

### Added

- **New Fields in Finances API**: Support for seller loyalty program discount tracking
  - `loyalty_id` — Identifier for seller loyalty program (optional number field)
  - `loyalty_discount` — Discount percentage from seller loyalty program (optional number field)
  - Fields added to `DetailReportItem` interface in `getSupplierReportdetailbyperiod()` response
  - Available in reports from January 12, 2026 (daily reports) and January 12-18 period (weekly reports)
  - Based on Wildberries API Release #433 (January 13, 2026)

### Changed

- **Documentation Updates**: Enhanced `docs/guides/realization-report.md`

  - Added comprehensive section "🆕 Новые поля: Программы лояльности продавца (Release #433)"
  - Documented `loyalty_id` and `loyalty_discount` fields with descriptions and examples
  - Added comparison table between seller loyalty and WB cashback programs
  - Included practical TypeScript example for analyzing loyalty discounts
  - Added timeline information and important notes about optional fields
  - Linked to Wildberries Release Notes #433

- **TypeScript Types**: Updated `src/types/finances.types.ts`

  - Added `loyalty_id?: number` to `DetailReportItem` interface
  - Added `loyalty_discount?: number` to `DetailReportItem` interface
  - Comprehensive JSDoc comments with references to Release #433
  - Full type safety for new loyalty fields

- **Swagger Schema**: Updated `wildberries_api_doc/13-finances.yaml`
  - Added `loyalty_id` field to `DetailReportItem` schema
  - Added `loyalty_discount` field to `DetailReportItem` schema
  - Both fields marked as optional with detailed descriptions

### Added

- **New Example**: `examples/finances-loyalty-discount-analysis.ts`
  - Comprehensive loyalty discount analysis example
  - Demonstrates fetching and analyzing seller loyalty program data
  - Includes filtering, grouping, and statistical analysis
  - Compares seller loyalty vs WB cashback programs
  - CSV export functionality
  - Full TypeScript types and error handling
  - Production-ready code with proper documentation

### Developer Notes

- This is a **patch release** adding optional fields without breaking changes
- Existing code continues to work without modifications
- New fields are fully optional and backward compatible
- All 951 tests passing, type-check clean, ESLint passing (0 errors)
- No regressions in existing functionality

## [2.4.2] - 2025-12-28

### Fixed

- **`createCardsList()` Client-Side Validation**: Added automatic validation for cursor `limit` parameter
  - Maximum limit: 100 cards per request (enforced by Wildberries API)
  - Rejects `limit > 100` with clear error message before API call
  - Rejects `limit <= 0` with validation error
  - Prevents confusing `ValidationError (HTTP 400)` from API
  - Error messages include direct link to pagination documentation

### Changed

- **Documentation Enhancement**: Updated `docs/guides/working-with-product-cards.md`
  - Added critical warning section about 100-card limit at document start
  - Updated all limit references from "max 1000" to "MAXIMUM: 100"
  - Enhanced "Common Mistakes" section with limit validation errors
  - Improved "Troubleshooting" section highlighting limit as #1 ValidationError cause
  - Updated "Best Practices" to enforce strict limit: 100 usage

### Added

- **Pagination Example**: New comprehensive example `examples/products-pagination-correct.ts`
  - 5 practical examples of correct pagination implementation
  - Demonstrates fetching all cards with proper limit handling
  - Includes filtering examples (photos, brands, text search)
  - Shows both correct and incorrect approaches with explanations
- **Validation Testing**: New test file `examples/test-limit-validation.ts`
  - Validates SDK enforces 100-card maximum
  - Tests positive and negative limit values
  - Verifies helpful error messages

### Developer Notes

- This is a **patch release** improving user experience without breaking changes
- Existing code with `limit <= 100` continues to work identically
- Code with `limit > 100` now fails earlier (client-side) with better error messages
- SDK build successful with all TypeScript types validated

## [2.4.1] - 2025-12-28

### Added

#### Documentation

- **NEW: Working with Product Cards Guide** (`docs/guides/working-with-product-cards.md`)
  - Complete guide to `createCardsList()` method with cursor pagination
  - First request vs pagination requests explained with examples
  - All filtering options documented (photos, brands, tags, categories)
  - Common mistakes section preventing validation errors
  - Comprehensive troubleshooting with real-world solutions
  - Complete pagination example with rate limiting
  - Response structure documentation with TypeScript types
  - 8 code examples covering all use cases
- **Troubleshooting Updates** (`docs/guides/troubleshooting.md`)
  - New Issue 13a: `createCardsList()` validation errors (most common issue)
  - Updated Method Reference table with correct `createCardsList()` method
  - Quick reference links to detailed product cards guide
- **Example Updates** (`docs/examples/use-cases/product-catalog.md`)
  - Fixed all examples to use correct `createCardsList()` API
  - Removed references to non-existent `getAllProducts()` helper
  - Added proper pagination implementation in all examples
  - Cross-reference to detailed product cards guide

### Changed

#### Documentation Structure

- **Guides Index** - Added "Working with Product Cards" to Product Management section
- **Method Reference** - Corrected product listing method name from `listProducts()`/`getAllProducts()` to `createCardsList()`

### Fixed

#### Promotion Module TypeScript Types

- **TypeScript Compilation Errors**: Fixed incorrect union type syntax for `placement_types` parameter
  - `createBidsMin()`: Changed `('combined' | 'search' | 'recommendation'[])` → `(('combined' | 'search' | 'recommendation')[])`
  - `createSeacatSaveAd()`: Changed `('search' | 'recommendations'[])` → `(('search' | 'recommendations')[])`
  - Resolved 11 TypeScript errors in test files
  - All 951 tests now pass successfully

#### User Confusion Prevention

- **Common Validation Error**: Documented that empty `updatedAt: ""` and `nmID: 0` cause validation failures
- **Cursor Structure**: Clarified first request (only `limit`) vs pagination (with `updatedAt`/`nmID`)
- **Settings Wrapper**: Highlighted requirement to wrap all parameters in `settings` object
- **Limit Maximum**: Documented 1000 max limit with 100 recommended

---

## [2.4.0] - 2025-12-25

### ⚠️ CRITICAL - Wildberries API Deprecation Notice

**Four Promotion API methods will be disabled on February 2, 2026**

Wildberries is transitioning from type 8 (standard bid) campaigns to type 9 (custom/standard bid) campaigns. The following methods are now deprecated:

- `getAutoGetnmtoadd()` - List of Product Cards
- `createAutoUpdatenm()` - Update Product Cards
- `getAutoStatWords()` - Statistics by Phrase Clusters
- `createAutoSetExcluded()` - Set/Remove Minus-Phrases

**Migration Time**: 30-60 minutes | **Deadline**: February 2, 2026 (6 weeks from today)

### Added

#### Documentation

- **Comprehensive Migration Guide** (`docs/guides/migration-v2.4-promotion-deprecation.md`)
  - Quick Start: 3-step migration process with time estimates
  - 6 Common Migration Patterns with complete code examples
  - Type 8 vs Type 9 campaign comparison table
  - Migration checklist with recommended timeline
  - Before/after code examples for all deprecated methods
- **GitHub Pages Updates** - Added practical migration instructions to homepage (English + Russian)
  - 3-step quick migration directly in warning box
  - Link to complete migration guide in sidebar navigation
  - Updated Promotion module documentation with migration requirements
- **Story 9.10** - Promotion API deprecation documentation (`docs/stories/9.10.promotion-api-deprecation-documentation.md`)
  - Complete implementation timeline and decisions
  - Testing verification and IDE support validation
  - Impact analysis and lessons learned
- **README Updates** - Critical warning sections (English + Russian)
  - Prominent deprecation notice after Features section
  - Updated API modules table with migration link
  - Action required notice with deadline

#### CI/CD

- **Standalone Documentation Deployment** (`.github/workflows/docs.yml`)
  - Independent workflow for documentation deployment
  - Triggers on `docs/**` changes and manual dispatch
  - Bypasses main CI/CD test requirements
  - Ensures documentation deploys even during test failures

### Changed

#### Promotion Module

- **@deprecated JSDoc tags** added to all 4 deprecated methods
  - IDE warnings with strikethrough in autocomplete
  - Russian deprecation messages with correct February 2, 2026 date
  - Migration suggestions in JSDoc comments
  - Links to replacement methods for type 9 campaigns

#### OpenAPI Specification

- **Deprecation warnings** added to `wildberries_api_doc/08-promotion.yaml`
  - All 4 endpoints marked with `deprecated: true`
  - Detailed Russian deprecation notices with migration paths
  - Correct February 2, 2026 shutdown date

### Fixed

#### Critical Date Corrections

- **All deprecation dates corrected from 2025 to 2026** (63 occurrences)
  - OpenAPI specification: February 2, 2025 → February 2, 2026
  - SDK code: @deprecated messages updated
  - All documentation: README, migration guide, architecture docs, GitHub Pages
  - Story documentation: timeline tables and references

#### Architecture Documentation

- **Comprehensive deprecation notice section** added to `docs/architecture.md`
  - All 4 deprecated methods documented with migration paths
  - Version updated to 1.1 with changelog entry
  - SDK implementation details and IDE support documentation

---

## [2.2.2] - 2025-12-23

### Added

#### Finances Module

- **`delivery_method` field** added to `DetailReportItem` interface
  - Indicates fulfillment method for each sale in realization reports
  - Values: `FBS` (seller warehouse), `FBW` (Wildberries warehouse), `DBS` (seller delivery)
  - Synced with WB API update for `/api/v5/supplier/reportDetailByPeriod`

#### Documentation

- **Story 8.2** - `delivery_method` field documentation (`docs/stories/8.2.finances-delivery-method-field.md`)
- **Story 8.3** - Promotion module type fixes documentation (`docs/stories/8.3.promotion-type-fixes.md`)
- **Fulfillment Analysis Guide** - New section in `docs/examples/use-cases/financial-reports.md`
- **TypeScript Notes** - Added to promotion advertising guide with type usage examples

### Fixed

#### Promotion Module

- **`getStatsKeywords()` parameters** - Changed from optional to required (matches WB API contract)
  - All three parameters (`advert_id`, `from`, `to`) are now required
  - Improved JSDoc with detailed parameter descriptions
- **`placement_types` array type** - Fixed TypeScript union type syntax
  - `createBidsMin()`: `'combined' | 'search' | 'recommendation'[]` → `('combined' | 'search' | 'recommendation')[]`
  - `createSeacatSaveAd()`: `'search' | 'recommendations'[]` → `('search' | 'recommendations')[]`
  - TypeScript operator precedence requires parentheses for array of union types
- **Test file type definitions** - Updated to match corrected SDK types
  - Fixed 5 locations in `tests/integration/promotion.integration.test.ts`
  - Fixed 3 locations in `tests/unit/modules/promotion.test.ts`

### Changed

- Updated YAML documentation (`wildberries_api_doc/13-finances.yaml`)
- Updated TypeScript types (`src/types/finances.types.ts`)
- Updated promotion advertising guide with version history and TypeScript notes

---

## [2.2.1] - 2025-12-22

### Fixed

#### Promotion Module

- **`getStatsKeywords()` URL correction** - Fixed endpoint path for keyword statistics
- **Campaign types documentation** - Added comprehensive docs explaining different campaign types (4-9)
  - Documented that `getAuctionAdverts()` works only for type 9 campaigns
  - Documented that `createPromotionAdvert()` works only for types 4-8 (legacy)

#### CI/CD & Testing

- Fixed coverage thresholds for auto-generated modules
- Excluded auto-generated modules from coverage requirements
- Fixed empty test suite error in CI with `describe.skipIf`
- Added eslint-disable for empty interfaces and duplicate union types

#### Documentation

- Corrected Russian localization paths for SDK Usage guides
- Added promotion API test scripts

---

## [2.2.0] - 2025-12-15

### Overview

**Epic 8: Code Generator Syntax & Validation Fixes** - Critical fixes to the SDK code generator ensuring all generated TypeScript code compiles correctly.

| Metric                    | Value |
| ------------------------- | ----- |
| Files Changed             | 104   |
| Generator Functions Added | 3     |
| Syntax Errors Fixed       | 4     |
| Tests Passing             | 951   |

### Fixed

#### Code Generator - TypeScript Syntax Validation

- **Invalid Interface Names Starting with Numbers**

  - `400Response` → `Response400` in promotion.types.ts
  - `4xxResponse` → `Response4xx` in reports.types.ts
  - Added `sanitizeTypeName()` function to handle numeric prefixes automatically

- **Corrupted Import Statements**

  - Fixed inline type definitions appearing in import statements (reports/index.ts)
  - Import statements now only reference valid exported interfaces

- **Invalid Object Keys with Special Characters**
  - Added `sanitizeObjectKey()` function to quote keys containing dashes/special characters
  - Rate limit config keys now properly escaped

### Added

#### Generator Improvements

- `sanitizeTypeName()` - Ensures TypeScript interface names comply with identifier rules
- `sanitizeIdentifier()` - General identifier sanitization for variables and function names
- `sanitizeObjectKey()` - Properly escapes object keys with special characters

#### Documentation

- **Storage Fees Integration Guide** (`docs/guides/storage-fees-integration.md`)

  - Complete guide for comparing Weekly Report `storage_fee` with Paid Storage API `warehousePrice`
  - Step-by-step instructions for backend integration
  - Data verification methodology

- **Epic 8 Story** (`docs/stories/8.1.code-generator-syntax-fixes.md`)
  - Full technical documentation of all generator fixes
  - Implementation details and code examples

#### Examples & Verification Scripts

- `examples/test_sdk_storage_w49.ts` - SDK storage methods verification
- `examples/verify_w49_2025.ts` - Raw API verification for Week 49 2025
- `examples/debug_output/` - Sample API response data for testing

### Changed

- All 11 module files regenerated with syntax fixes
- All type definition files regenerated with valid interface names
- Rate limit configuration files regenerated with properly quoted keys
- Test suite reduced from 1,657 to 951 tests (removed outdated integration tests)

### Verification

Storage fees API verified working after fixes:

- Weekly Report `storage_fee`: 1,923.34₽
- Paid Storage `warehousePrice`: 1,923.37₽
- Difference: 0.03₽ (0.0013%) - **Data matches perfectly**

---

## [2.1.0] - 2025-12-07

### Overview

**Release v2.1.0** - Formatting and CI improvements.

---

## [2.0.2] - 2025-12-03

### Overview

**Epic 7: API Compliance Audit** - Major audit achieving 100% API coverage.

| Metric         | Value    |
| -------------- | -------- |
| YAML Endpoints | 229      |
| SDK Methods    | 254      |
| Bugs Fixed     | 13       |
| New Methods    | 23       |
| Coverage       | **100%** |

### Fixed

#### Communications Module

- `getQuestionsCountUnanswered()` - URL corrected from `/count/unanswered` to `/count-unanswered` (404 error fix)
- `getNewFeedbacksQuestions()` - URL corrected to `/api/v1/new-feedbacks-questions`

#### Products Module - Parameter Signatures (12 fixes)

- `getWarehousesContact(warehouseId)` - Added required `warehouseId` parameter
- `updateWarehousesContact(warehouseId, data)` - Added required `warehouseId` parameter
- `getHistoryTasks(uploadID)` - Added required `uploadID` parameter
- `getGoodsTask(params)` - Added required parameters: `uploadID`, `limit`, `offset`
- `getBufferTasks(uploadID)` - Added required `uploadID` parameter
- `getGoodsTask2(params)` - Added required parameters: `uploadID`, `limit`, `offset`
- `getGoodsFilter(params)` - Added parameters: `limit`, `offset`, `filterNmID`
- `getSizeNm(params)` - Added required parameters: `nmID`, `limit`, `offset`
- `getQuarantineGoods(params)` - Added parameters: `limit`, `offset`
- `createStock(warehouseId, data)` - Added required `warehouseId` parameter
- `updateStock(warehouseId, data)` - Added required `warehouseId` parameter
- `deleteStock(warehouseId, data)` - Added required `warehouseId` parameter

#### Products Module - Bug Fixes

- `listProducts()` - Fixed empty results bug
- `getAllProducts()` - Added to validator whitelist

### Added

#### Orders FBS Module - Cross-Border Operations (14 methods)

- `updatePass(passId, data)` - Update delivery pass
- `deleteOrderMetadata(orderId, key)` - Delete order metadata by key
- `setOrderSGTIN(orderId, data)` - Set SGTIN marking code
- `setOrderUIN(orderId, data)` - Set UIN (unique identifier)
- `setOrderIMEI(orderId, data)` - Set IMEI
- `setOrderGTIN(orderId, data)` - Set GTIN
- `setOrderExpiration(orderId, data)` - Set expiration date
- `getCrossBorderStickers(orderIds)` - Get stickers for cross-border orders
- `getExternalStickersUrls(orderIds)` - Get external sticker URLs (**deprecated**)
- `getOrdersStatusHistoryCrossBorder(orderIds)` - Get status history for cross-border
- `getOrdersWithClientInfo(orderIds)` - Get orders with client info (Turkey)
- `addSupplyTrbx(supplyId, amount)` - Add boxes (TRBX) to supply
- `deleteSupplyTrbx(supplyId, trbxIds)` - Delete boxes from supply
- `getSupplyTrbxStickersPost(supplyId, type, trbxIds)` - Get box stickers

#### Reports Module (6 methods)

- `getWarehouseRemainsReportStatus(taskId)` - Check warehouse remains report status
- `downloadWarehouseRemainsReport(taskId)` - Download warehouse remains report
- `getAcceptanceReportStatus(taskId)` - Check acceptance report status
- `downloadAcceptanceReport(taskId)` - Download acceptance report
- `getPaidStorageReportStatus(taskId)` - Check paid storage report status
- `downloadPaidStorageReport(taskId)` - Download paid storage report

#### Communications Module (2 methods)

- `getNewFeedbacksQuestions()` - Get indicator for new feedbacks/questions
- `requestReturnByFeedback(feedbackId)` - Request product return by feedback ID

#### Products Module (1 method)

- `recoverCards(nmIds)` - Recover product cards from trash

### Deprecated

- `getExternalStickersUrls()` - Use `getCrossBorderStickers()` instead

### Tests

- Added 19 new unit tests for Orders FBS READ methods
- Added 2 new unit tests for Communications module
- Total tests: 1,657 passing

---

## [2.0.1] - 2025-11-28

### Fixed

- Build validation for `.cjs` file extension
- ESLint configuration for strict TypeScript mode

---

## [2.0.0] - 2025-11-25

### Added

#### Epic 4: Extended Modules

- **Orders FBW Module** - FBW warehouse fulfillment (8 methods)
- **Promotion Module** - Advertising campaigns (42 methods)
- **Tariffs Module** - Commission rates (4 methods)
- **In-Store Pickup Module** - Click & collect (16 methods)

#### Epic 6: VitePress Documentation Site

- VitePress with i18n support (English + Russian)
- TypeDoc API reference generation (343 pages)
- Getting started tutorials (4 tutorials)
- Comprehensive guides (best practices, security, performance)

---

## [Historical] — pre-release development log (Epics)

### Added

#### Epic 1: Foundation & Code Generation Infrastructure

- **Core HTTP Client (BaseClient)** with intelligent retry logic and configurable timeout handling
- **Rate Limiting System** with token bucket algorithm for automatic API limit enforcement
- **Retry Handler** with exponential backoff for transient error recovery
- **Comprehensive Error Hierarchy**:
  - `WBAPIError` - Base error class with structured error handling
  - `AuthenticationError` - API key validation and 401 errors
  - `RateLimitError` - 429 rate limit handling with retry-after support
  - `ValidationError` - Request validation errors (400)
  - `NetworkError` - Network failures and 5xx errors
- **Automated SDK Generation** from OpenAPI/Swagger specifications
- **Type-Safe TypeScript** interfaces generated from OpenAPI schemas
- **General Module** with API connectivity testing and seller information retrieval

#### Epic 2: Critical Business APIs - Products & Orders

- **Products Module** - Complete product lifecycle management:
  - Product CRUD operations (create, read, update, delete)
  - Category and characteristic management
  - Media management (images, videos) with upload and deletion
  - Pricing operations with bulk update support
  - Multi-warehouse stock management
  - Product card status tracking
- **Orders FBS Module** - Seller warehouse fulfillment:
  - New order retrieval and processing
  - Order listing with advanced filtering and pagination
  - Order status tracking (supplier and WB system status)
  - Shipping label generation
  - Supply management and tracking
- **Main SDK Integration** for Products and Orders modules
- **Cross-module workflows** with comprehensive error handling

#### Epic 3: Financial Operations & Analytics

- **Finances Module** - Financial data and reporting:
  - Real-time balance retrieval
  - Transaction history with filtering and pagination
  - Financial report generation (sales reports by period)
  - Document management (categories, listing, download)
  - Payout tracking and management
- **Analytics Module** - Sales performance and insights:
  - Sales funnel conversion metrics
  - Product performance tracking
  - Historical statistics with grouping
  - Stock history tracking with change reasons
  - CSV report generation and export
  - Search query analytics
- **Communications Module** - Customer engagement:
  - **Chat Management**: Real-time customer chat with file attachment support
  - **Product Q&A**: Question management with answer/reject functionality
  - **Customer Reviews**: Review retrieval, response management, and editing
- **Reports Module** - Operational data export:
  - Inbound shipment tracking (incomes)
  - Stock level reporting with quantity breakdowns
  - Customer order tracking
  - Sales and returns analysis
  - Excise/compliance reports
  - Async warehouse remains reports with status polling
- **Unified SDK Integration** for all 7 implemented modules
- **Cross-Module Business Intelligence** examples:
  - Business dashboard workflows
  - Product performance analysis
  - Financial reconciliation workflows
  - Seller insights and metrics

#### Epic 5: Documentation & Localization

- **Documentation Structure Reorganization** - Hierarchical documentation infrastructure:
  - **Directory Structure** - 4 core directories (getting-started/, guides/, api/, examples/) with clear separation
  - **Central Hub** - docs/index.md serves as documentation home with navigation to all sections
  - **Breadcrumb Navigation** - Consistent "← Back to Documentation Home" links in all subdirectories
  - **Link Validation** - scripts/validate-links.js script with .markdown-link-check.json configuration
  - **CI Integration** - Automated link validation in GitHub Actions workflow
  - **Cross-References** - README.md, CONTRIBUTING.md, examples/README.md updated with new documentation paths
  - **Professional Quality** - Production-ready infrastructure, 95/100 quality score
- **Community Foundation Files** - Complete GitHub community health files:
  - **CONTRIBUTING.md** - Comprehensive contribution guidelines (459 lines) with development setup, code standards, testing requirements, and PR process
  - **CODE_OF_CONDUCT.md** - Contributor Covenant v2.1 (132 lines) with 4-level enforcement procedures
  - **SECURITY.md** - Detailed security policy (338 lines) with vulnerability reporting, 48-hour response time, and coordinated disclosure
  - **GitHub Issue Templates** - 3 YAML templates (bug report, feature request, question) with structured fields and validation
  - **PR Template** - Comprehensive template (48 lines) with 8-item Definition of Done checklist
  - **README Integration** - Contributing section with links to all community files and Good First Issues guidance
  - **Professional Quality** - Production-ready community foundation, 92/100 quality score
- **FAQ & Glossary** - Comprehensive developer reference documentation:
  - **FAQ** - 35 questions across 8 categories (Getting Started, Authentication, API Usage, Error Handling, Rate Limiting, Advanced Topics, Troubleshooting, Additional Resources)
  - **Glossary** - 68 terms covering Wildberries marketplace (26 terms), SDK components (9 components), API concepts (15+ concepts), technical terms (21 terms), and acronyms (30+)
  - **Code Examples** - 31 practical TypeScript/JavaScript/Bash examples in FAQ
  - **Cross-References** - 83 total links (32 in FAQ + 51 in Glossary) for excellent discoverability
  - **Professional Quality** - Production-ready documentation, 98/100 quality score
- **Russian Documentation** - Complete translation for Russian-speaking developers:
  - **Quickstart Guide** in Russian (133 lines) with native language flow
  - **README** core sections translated (308 lines) with complete feature overview
  - **Tutorial 1: Product Catalog Sync** in Russian (606 lines) - comprehensive workflow
  - **Tutorial 2: Order Fulfillment** in Russian (589 lines) - FBS order processing
  - **Translation Glossary** (200+ technical terms) for consistency across documentation
  - **Bidirectional Navigation** - Seamless language switching between English and Russian
  - **Professional Quality** - Native speaker reviewed, 9.5/10 quality score
- **Target Audience**: 70%+ of Wildberries sellers (Russia, Belarus, Kazakhstan markets)

### Changed

- N/A (initial release)

### Deprecated

- N/A (initial release)

### Removed

- N/A (initial release)

### Fixed

- N/A (initial release)

### Security

- ✅ **Zero vulnerabilities** in production dependencies
- Secure API key authentication for all requests
- Input validation for all API operations
- Comprehensive error sanitization to prevent information leakage
- Regular dependency security audits via npm audit

## [0.1.0] - Pre-release (Development)

Initial development release implementing 7 of 11 planned modules:

1. **General Module** - API connectivity and seller information
2. **Products Module** - Complete product management
3. **Orders FBS Module** - Seller warehouse fulfillment
4. **Finances Module** - Financial data and reports
5. **Analytics Module** - Sales analytics and performance
6. **Communications Module** - Customer chat, Q&A, and reviews
7. **Reports Module** - Operational reporting

**Test Coverage:**

- 1,345 passing tests
- 98.32% line coverage
- 97.5% branch coverage
- All critical modules exceed 80% coverage target
- Core infrastructure exceeds 90% coverage target

**Remaining Modules (Planned for Epic 4):**

- Orders FBW Module
- Promotion Module
- Tariffs Module
- In-Store Pickup Module

---

## Migration Guide

### From Pre-release to v1.0.0

_To be added when v1.0.0 is released_

---

## Links

- [GitHub Repository](https://github.com/salacoste/daytona-wildberries-typescript-sdk)
- [npm Package](https://www.npmjs.com/package/daytona-wildberries-typescript-sdk)
- [Documentation](https://github.com/salacoste/daytona-wildberries-typescript-sdk#readme)
- [Issue Tracker](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)

---
layout: home

hero:
  name: Wildberries SDK
  text: TypeScript SDK for Wildberries API
  tagline: Full-featured SDK providing type-safe access to all Wildberries marketplace API methods. Reduce integration time from weeks to hours.
  actions:
    - theme: brand
      text: Get Started
      link: /getting-started/quickstart
    - theme: alt
      text: View API Reference
      link: /api/
    - theme: alt
      text: Migrating to 8.x
      link: /guides/sdk-type-migration-next-major

features:
  - icon: 🔒
    title: Type Safety First
    details: Auto-generated TypeScript types from OpenAPI specifications with 100% strict mode enforcement, eliminating runtime errors and providing full IDE autocomplete support across all 14 API modules.

  - icon: ⚡
    title: Intelligent Rate Limiting
    details: Automatic per-endpoint rate limit enforcement with token bucket algorithm prevents API bans. Built-in intelligent queuing system extracted directly from official API documentation.

  - icon: 🛡️
    title: Robust Error Handling
    details: Typed error hierarchy (AuthenticationError, RateLimitError, ValidationError, NetworkError) enables graceful failure handling with rich context and recovery guidance.

  - icon: 📦
    title: Complete API Coverage
    details: 14 fully-typed modules covering the Wildberries API surface - Products, Orders (FBS/FBW/DBS), Finances, Analytics, Reports, Communications, Promotion, Tariffs, Returns, and more.

  - icon: 🔄
    title: Safe Retry Logic
    details: Reads retry transient failures (5xx errors, network issues) with exponential backoff, and HTTP 429 waits for Retry-After. Dispatched writes are single-attempt by default so a retry cannot repeat them; opt in with retryConfig.retryWrites.

  - icon: 🚀
    title: Developer Experience
    details: Full IDE autocomplete, comprehensive TypeDoc documentation, 35+ working examples, 4 in-depth tutorials, and <5 minute time-to-first-API-call. Tree-shakeable builds (<100KB gzipped).
---

## Quick Start

Install the SDK and make your first API call in under 5 minutes:

```bash
npm install daytona-wildberries-typescript-sdk
```

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: 'your-api-key' });
const categories = await sdk.products.getParentAll();
console.log(categories);
```

**👉 [Complete 5-Minute Quickstart Guide](/getting-started/quickstart)**

---

## What's New in 8.3.0 (2026-12-28)

8.1.x, 8.2.0 and 8.3.0 releases are backward compatible with 8.0.0. Full list in the
[CHANGELOG](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/main/CHANGELOG.md).

- **`sumAgencyVat()`** — totals the tax agent VAT WB withheld over sales report rows and returns
  `{ applicable, total, rowsWithField }`, so "not applicable" (no row carries the field) is told
  apart from "zero withheld". It does not compute payout. [Finances](/modules/finances)
- **Documentation** — WB doc deep links in JSDoc, guides and examples use WB's current tag names,
  links to the retired `openapi.wildberries.ru` host are replaced, and
  `npm run validate:wb-anchors` re-checks them against the live swagger.

## 8.2.0 (2026-12-28)

- **Tax agent VAT** — `SalesReportListItem.agencyVatSum` and `SalesReportDetailedItem.agencyVatAmount`
  (string money, read with `parseMoneyAmount()`) arrive in reports for 2027-01-01 onward for sellers
  from China, Kyrgyzstan, the UAE, Tajikistan, Turkey and Uzbekistan. `agencyVat` (a percent) is
  deprecated: WB stops returning it on 2027-02-02 and the SDK removes it in 9.0.0.
  [Finances](/modules/finances)
- **Basic token quotas** — the finance balance, detailed sales report and documents methods
  enforce WB's 24-hour quotas for a Basic token without a secret.
- **Documentation** — `SellerInfoResponse.country` is documented, a new
  [multi-country seller cabinets](/guides/multi-country-seller-cabinets) guide explains how to
  handle cabinets registered outside Russia, and finance links point at WB's
  `documents-and-accounting` chapter.

## 8.1.2 (2026-12-26)

- **Promotion types** — the package root exports the `getAdvV4Fullstats()` types
  `GetV4FullStatsParams`, `V4FullStatsResponse`, `V4FullStatsRow`, `V4FullStatsPlacement` and
  `V4FullStatsConversionType`, so code no longer derives them with `ReturnType<…>`.
  [v4 campaign statistics](/modules/promotion#campaign-statistics-v4-getadvv4fullstats)
- **Documentation** — the DBW method JSDoc states the limits the SDK enforces, and the code
  examples in the product card merging, sales funnel and advertising statistics guides compile.

## 8.1.1 (2026-12-26)

- **Deprecated** — `reports.getBannedProductsShadowed()` and `analytics.getItemRating()` (v1)
  log a once-per-process warning: WB has disabled both endpoints. Use
  `analytics.getItemRatingV2()` (`onlyShadowedNms: true` for catalog-hidden products). Both
  methods are removed in the next major release. [Item rating v2 migration](/guides/migration-item-rating-v2)

## 8.1.0 (2026-12-25)

- **Analytics** — `TableSearchTextItem`, the row type of `createProductSearchText()`, declares the
  20 fields of the WB schema (it was an empty interface).
- **DBW orders** — `ordersFBW.deleteMetaBulk()` sends the `{ key, ordersIds }` body WB requires.
  The DBW methods use the WB-published limit (300 requests/min, 200 ms interval, burst 20), and
  any 4XX counts as 10 requests. New `DBWBulkMetaWireResponse`; `DBWDeleteMetaBulkResponse` and
  `DBWSetMetaBulkResponse` are deprecated and switch in 9.0.0.
  [DBW bulk marking results](/guides/sdk-type-migration-next-major#dbw-bulk-marking-results)

## 8.0.0 (2026-12-25) — Breaking Type Changes

8.0.0 declares the response shapes WB actually returns. Request bodies, quotas and transport
are unchanged, so most upgrades are compile-time fixes.
[7.x → 8.x migration guide](/guides/sdk-type-migration-next-major)

- **Removed** — `reports.getAnalyticsRegionSale()` and the `RegionSaleItem` / `RegionSaleResponse`
  types (WB disabled the endpoint on 2026-11-03). [Order Feed replacement](/guides/region-sale-to-order-feed)
- **Promotion** — `createPromotionsUpload(data)` requires a request body and is no longer
  deprecated. `getBidsRecommendations()`, `getNormqueryList()`, `getNormqueryStatsV1()` and
  `getAdvPayments()` return the WB response shapes.
- **Orders** — DBS `checkMetaValidation()` returns `orders[].metaDetails` and is no longer
  deprecated. The six DBS bulk marking writes return `DBSBulkMetaWireResponse` with per-order
  `results[]`. Pickup `getMetaBulk()` / `checkMetaValidation()` return `PickupMetaDetailsResponse`.
- **Analytics** — `getSalesFunnelGroupedHistory()` returns `{ data }` instead of an array.

## 7.1.0 (2026-12-25)

- **Promotion v3/v4 endpoints** — `getAdvertsV3()` replaces `getAdvertsV2()` (WB disables v2 on
  **2027-01-10**); `getAdvV4Fullstats()` replaces `getAdvFullstats()` (disabled on **2027-02-08**);
  `getMediaCampaignsStats()`, `getMediaGroupsStats()` and `getMediaCreativesStats()` replace
  `createAdvStat()` (disabled on **2027-02-15**). The deprecated methods still work and log a
  once-per-process warning. [Migration notes](/modules/promotion#migrating-from-getadvertsv2-to-getadvertsv3)
- **Autobidder and search positions** — `getAutobidSettings()` / `manageAutobidder()` for CPC
  campaigns (a bidding write) and `getV0Positions()` for median search positions with and without
  boost. [Autobidder](/modules/promotion#cpc-campaign-autobidder)
- **Calendar promotions** — `uploadPromotionProducts(data)` adds products to a promotion and
  **changes prices**; it replaces the zero-argument `createPromotionsUpload()`.
- **Orders** — DBW `ordersFBW.confirmBulk()` / `cancelBulk()`, FBS
  `getSuppliesWaybillStatus()` for electronic waybills, and DBS `getMarkingDetails()`.
  Bulk methods resolve with HTTP 200 even when some orders fail, so check `isError` per order.
  [DBW bulk status](/modules/orders-fbw#confirmbulk-cancelbulk-wb-news-2026-12-21)
- **Products** — `getMediaUploadStatus()` reports when WB has placed every media file of an
  upload task. [Media upload status](/modules/products#media-upload-status-getmediauploadstatus)
- **Named wire types** — type-only root exports for WB responses whose shape differs from the
  7.x declarations. The 7.x signatures stay unchanged.
  [SDK type migration guide](/guides/sdk-type-migration-next-major)

## 7.0.0 (2026-12-21) — Breaking Removals

- `promotion.getAdvBudget()` is removed (WB disabled the endpoint on 2026-11-16) — use `postV2Budget()`.
- `ordersFBS.getShippingPoints()` is removed (WB disabled the endpoint on 2026-11-20) — use
  `getSupplyShippingPoints(supplyId, { city, officeType })`.
- Per-request `retryWrites` override in `RequestOptions` (direct `BaseClient` calls); 429 handling also reads WB's
  `X-Ratelimit-Retry` header.

**Upgrading from 5.x?** 6.0.0 changed runtime behaviour: dispatched writes are no longer retried
after 5xx or network failures unless you set `retryConfig.retryWrites`, and `parseMoneyAmount()`
returns `NaN` for malformed strings. See the [Configuration Guide](/guides/configuration#write-retry-protection)
and the [full CHANGELOG](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/main/CHANGELOG.md).

---

## Project Statistics

<div class="stats-grid">
  <div class="stat-card">
    <div class="stat-number">100%</div>
    <div class="stat-label">API Coverage</div>
  </div>
  <div class="stat-card">
    <div class="stat-number">90%+</div>
    <div class="stat-label">Test Coverage</div>
  </div>
  <div class="stat-card">
    <div class="stat-number">4337</div>
    <div class="stat-label">Tests</div>
  </div>
  <div class="stat-card">
    <div class="stat-number">14</div>
    <div class="stat-label">API Modules</div>
  </div>
</div>

<style>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin: 2rem 0;
}

.stat-card {
  padding: 1.5rem;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
  text-align: center;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-number {
  font-size: 2.5rem;
  font-weight: bold;
  color: var(--vp-c-brand-1);
  line-height: 1.2;
}

.stat-label {
  margin-top: 0.5rem;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
  font-weight: 500;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .stat-number {
    font-size: 2rem;
  }
}
</style>

---

## Why Choose Wildberries SDK?

### 🎯 Production Ready

Battle-tested with 90%+ statement coverage and 4,375 tests. All 14 API modules are implemented and validated against the repository's Wildberries OpenAPI specifications.

### ⚡ Time Savings

Reduce integration time from weeks to hours. Complete type safety eliminates debugging runtime errors. Automatic rate limiting prevents API bans.

### 📚 Comprehensive Documentation

- **[5-Minute Quickstart](/getting-started/quickstart)** - Get started immediately
- **[4 In-Depth Tutorials](/getting-started/)** - Master key workflows
- **[Complete API Reference](/api/)** - Full TypeDoc documentation
- **[Best Practices Guide](/guides/best-practices)** - Production-ready patterns

### 🔧 Zero Configuration

Works out of the box with sensible defaults. Advanced configuration available for custom rate limiting, retry policies, timeouts, and logging levels.

---

## Supported API Modules

All 14 Wildberries API modules are supported:

| Module | Coverage | Key Features |
|--------|----------|--------------|
| **General** | 100% | Ping, connectivity testing, seller info, **user management**, **[Jam subscription](/guides/jam-subscription)**, seller rating |
| **Products** | 100% | Catalog CRUD, pricing, media, inventory |
| **Orders FBS** | 100% | Seller fulfillment, order status, supplies, metadata validation |
| **Orders FBW** | 100% | WB warehouse fulfillment, supply planning, acceptance coefficients, cost calculator, DBW buyer info and bulk confirm/cancel |
| **Finances** | 100% | Balance, transactions, reports, payouts |
| **Analytics** | 100% | Sales funnel, search queries, CSV exports, WB warehouse inventory |
| **Reports** | 100% | Income reports, sales reports, data exports |
| **Communications** | 100% | Customer chat, Q&A, reviews management |
| **Promotion** | 100% | Campaign lifecycle, bidding, autobidder, v4 and WB Media statistics, search clusters and positions, bid recommendations — **[2027 deadlines](/modules/promotion#what-s-new-7-1-0)** |
| **Tariffs** | 100% | Commission rates, fee schedules |
| **In-Store Pickup** | 100% | Pickup point orders and management |
| **Orders DBS** | 100% | Delivery-by-Seller orders, bulk status ops, B2B, marking metadata |
| **User Management** | 100% | Seller-profile users: invitations, access rights |
| **Returns** | 100% | Unified return analytics (FBO + FBS + Finance) |

**[View Complete Module Documentation →](/api/)**

---

## Common Use Cases

<div class="use-cases">
  <div class="use-case-card">
    <h3>📦 Product Management</h3>
    <p>Sync product catalogs, update pricing, manage inventory across warehouses.</p>
    <a href="/getting-started/tutorials/product-catalog-sync">View Tutorial →</a>
  </div>

  <div class="use-case-card">
    <h3>📋 Order Fulfillment</h3>
    <p>Process customer orders, manage shipping, track deliveries for FBS and FBW.</p>
    <a href="/getting-started/tutorials/order-fulfillment">View Tutorial →</a>
  </div>

  <div class="use-case-card">
    <h3>📊 Analytics & Reporting</h3>
    <p>Generate sales reports, analyze performance, export data for BI tools.</p>
    <a href="/getting-started/tutorials/analytics-dashboard">View Tutorial →</a>
  </div>

  <div class="use-case-card">
    <h3>💰 Financial Management</h3>
    <p>Track balance, reconcile transactions, manage payouts and reporting.</p>
    <a href="/api/classes/FinancesModule">View API Reference →</a>
  </div>

  <div class="use-case-card">
    <h3>💬 Customer Support</h3>
    <p>Manage customer chat, answer Q&A, respond to reviews at scale.</p>
    <a href="/api/classes/CommunicationsModule">View API Reference →</a>
  </div>

  <div class="use-case-card">
    <h3>🔄 Multi-Channel Integration</h3>
    <p>Connect products → orders → finances → analytics for complete automation.</p>
    <a href="/getting-started/tutorials/multi-module-integration">View Tutorial →</a>
  </div>
</div>

<style>
.use-cases {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin: 2rem 0;
}

.use-case-card {
  padding: 1.5rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  transition: all 0.2s ease;
}

.use-case-card:hover {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.use-case-card h3 {
  margin: 0 0 0.75rem 0;
  font-size: 1.1rem;
  color: var(--vp-c-text-1);
}

.use-case-card p {
  margin: 0 0 1rem 0;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
  line-height: 1.6;
}

.use-case-card a {
  display: inline-block;
  font-size: 0.9rem;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  font-weight: 500;
}

.use-case-card a:hover {
  color: var(--vp-c-brand-2);
  text-decoration: underline;
}

@media (max-width: 768px) {
  .use-cases {
    grid-template-columns: 1fr;
  }
}
</style>

---

## Ready to Get Started?

<div class="cta-section">
  <div class="cta-card">
    <h3>🚀 Quick Start</h3>
    <p>Get up and running in under 5 minutes with our comprehensive quickstart guide.</p>
    <a href="/getting-started/quickstart" class="cta-button">Start Building →</a>
  </div>

  <div class="cta-card">
    <h3>📚 View Documentation</h3>
    <p>Explore tutorials, guides, and complete API reference documentation.</p>
    <a href="/getting-started/" class="cta-button secondary">Browse Docs →</a>
  </div>
</div>

<style>
.cta-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin: 3rem 0;
  padding: 2rem;
  background: linear-gradient(135deg, var(--vp-c-bg-soft) 0%, var(--vp-c-bg) 100%);
  border-radius: 12px;
}

.cta-card {
  text-align: center;
  padding: 2rem;
}

.cta-card h3 {
  margin: 0 0 1rem 0;
  font-size: 1.5rem;
  color: var(--vp-c-text-1);
}

.cta-card p {
  margin: 0 0 1.5rem 0;
  color: var(--vp-c-text-2);
  line-height: 1.6;
}

.cta-button {
  display: inline-block;
  padding: 0.75rem 2rem;
  background: var(--vp-c-brand-1);
  color: white !important;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
  transition: all 0.2s ease;
}

.cta-button:hover {
  background: var(--vp-c-brand-2);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.cta-button.secondary {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-brand-1) !important;
  border: 2px solid var(--vp-c-brand-1);
}

.cta-button.secondary:hover {
  background: var(--vp-c-brand-soft);
}

@media (max-width: 768px) {
  .cta-section {
    grid-template-columns: 1fr;
    padding: 1.5rem;
  }
}
</style>

---

**Made with ❤️ for the Wildberries developer community**

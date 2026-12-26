---
title: "Advertising Campaign Best Practices"
description: "Complete guide to managing Wildberries advertising campaigns effectively — campaign lifecycle, budget optimization, bid strategies, keyword management, and performance monitoring"
layout: doc
---

# Advertising Campaign Best Practices

Complete guide to managing Wildberries advertising campaigns using the SDK — from campaign creation to performance optimization.

**Target Audience**: E-commerce developers building advertising management tools for Wildberries marketplace
**Prerequisites**: Basic SDK setup, familiarity with TypeScript and async/await
**Estimated Reading Time**: 30 minutes

---

## Table of Contents

1. [Campaign Architecture](#campaign-architecture)
2. [Campaign Lifecycle Best Practices](#campaign-lifecycle-best-practices)
3. [Budget Management](#budget-management)
4. [Bid Optimization](#bid-optimization)
5. [Keyword & Phrase Management](#keyword-phrase-management)
6. [Campaign Statistics & Monitoring](#campaign-statistics-monitoring)
7. [WB Marketplace Promotions](#wb-marketplace-promotions)
8. [Rate Limit Strategy](#rate-limit-strategy)
9. [Error Handling & Troubleshooting](#error-handling-troubleshooting)
10. [Complete Workflow Example](#complete-workflow-example)

---

## Campaign Architecture

### Campaign Types

| Type | Description | Status |
|------|-------------|--------|
| `4` | In catalog | **Deprecated** |
| `5` | In product card | **Deprecated** |
| `6` | In search | **Deprecated** |
| `7` | In recommendations | **Deprecated** |
| `8` | Unified bid | **Deprecated** |
| `9` | Unified or manual bid | **Current** |

::: warning Types 4–8 Are Legacy
All new campaigns should use type `9`. Types 4–8 are deprecated. The separate listing methods for type 9 and types 4–8 were removed in [v4.0.0](/guides/migration-v4). List campaigns with `getAdvertsV3()` (SDK 9.0.0 removed `getAdvertsV2()`, whose endpoint WB disables on 2027-01-10).
:::

### Campaign Statuses

| Status | Code | Description |
|--------|------|-------------|
| Ready | `4` | Campaign created, ready to launch |
| Finished | `7` | Campaign ended |
| Cancelled | `8` | Campaign cancelled |
| Active | `9` | Campaign is running |
| Paused | `11` | Campaign on pause |
| Deleting | `-1` | Campaign being deleted (3–10 min) |

### Bid Types

| Bid Type | Description | Use Case |
|----------|-------------|----------|
| `manual` | Set bids per product and placement individually | Fine-grained control over spend |
| `unified` | Single bid for all products and placements | Simpler management, broader reach |

### Placement Types

| Placement | Description |
|-----------|-------------|
| `search` | Ads in search results |
| `recommendations` | Ads in recommendation blocks |
| `combined` | Both search and recommendations |

### Status Transition Diagram

```
┌─────────┐     start      ┌────────┐
│  Ready  │ ──────────────> │ Active │
│   (4)   │                 │   (9)  │
└────┬────┘                 └───┬────┘
     │                          │
     │ delete                   │ pause
     ▼                          ▼
┌──────────┐             ┌─────────┐
│ Deleting │             │ Paused  │
│   (-1)   │             │  (11)   │
└──────────┘             └────┬────┘
                              │
     ┌────────────────────────┤ start
     │                        │
     │      stop              ▼
     │    ◄───────────────────┘
     ▼
┌──────────┐
│ Finished │
│   (7)    │
└──────────┘
```

---

## Campaign Lifecycle Best Practices

### Pre-Launch Checklist

Before creating a campaign:

1. **Check account balance** — ensure sufficient funds
2. **Verify products** — products must be in stock and eligible for advertising
3. **Choose bid type** — `manual` for granular control, `unified` for simplicity
4. **Choose placement** — `search` for purchase-intent traffic, `recommendations` for discovery

### Creating a Campaign

```typescript
import { WildberriesSDK, RateLimitError, ValidationError } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Step 1: Check balance before creating
const balance = await sdk.promotion.getAdvBalance();
console.log(`Available balance: ${balance.net}₽`);

if ((balance.net ?? 0) < 500) {
  throw new Error('Insufficient balance for advertising');
}

// Step 2: Create campaign
const campaignId = await sdk.promotion.createCampaign({
  name: 'Winter Collection 2026',
  nms: [168120815, 173574852], // Product NM IDs (max 50)
  bid_type: 'manual',
  payment_type: 'cpm',
  placement_types: ['search']
});

console.log(`Campaign created: ID ${campaignId}`);
```

### Launch Sequence

The correct sequence is: **Create → Deposit Budget → Start**.

```typescript
const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

// 1. Create campaign (returns in status 4 = Ready)
const campaignId = await sdk.promotion.createCampaign({
  name: 'Spring Sale 2026',
  nms: [168120815],
  bid_type: 'unified',
  payment_type: 'cpm',
  placement_types: ['search', 'recommendation']  // singular 'recommendation' for campaign placement types
});
await delay(5000);

// 2. Deposit budget (campaign must be in status 4 or 11)
await sdk.promotion.createBudgetDeposit(
  { sum: 1000, type: 1 }, // type: 0=account, 1=cabinet balance, 3=bonus
  { id: campaignId }
);
await delay(5000);

// 3. Start campaign (moves from status 4 → 9)
await sdk.promotion.startCampaign(campaignId);
console.log('Campaign launched!');
```

### Campaign Control Methods

```typescript
// Pause active campaign (status 9 → 11)
await sdk.promotion.pauseCampaign(campaignId);

// Resume paused campaign (status 11 → 9)
await sdk.promotion.startCampaign(campaignId);

// Stop campaign permanently (status 4/9/11 → 7)
await sdk.promotion.getAdvStop({ id: campaignId });

// Delete campaign (status 4 only → -1)
await sdk.promotion.getAdvDelete({ id: campaignId });

// Rename campaign (any status)
await sdk.promotion.createAdvRename({
  advertId: campaignId,
  name: 'Updated Campaign Name'
});
```

::: danger Status Requirements
- **Budget deposit**: Campaign must be paused (status `11`) or ready (status `4`)
- **Delete**: Only works for status `4` (Ready). Active campaigns must be stopped first.
- **Phrase management**: Campaign must be active (status `9`)
:::

### Listing All Campaigns

```typescript
// Get all campaigns grouped by type and status
const overview = await sdk.promotion.getCampaignCount();
console.log(`Total campaigns: ${overview.all}`);

overview.adverts?.forEach(group => {
  console.log(`Type ${group.type}, Status ${group.status}: ${group.count} campaigns`);
  group.advert_list?.forEach(ad => {
    console.log(`  ID: ${ad.advertId}, Last changed: ${ad.changeTime}`);
  });
});
```

### Getting Campaign Details

Use `getAdvertsV3()` for filtered campaign details starting with 7.1.0. Pass a nonempty `next` cursor with the same filters to read the next page.

```typescript
// Active CPM campaigns
const activeDetails = await sdk.promotion.getAdvertsV3({
  statuses: '9',      // Filter: active only
  paymentType: 'cpm'  // Filter: CPM campaigns
});
```

---

## Budget Management

### Checking Account Balance

```typescript
const balance = await sdk.promotion.getAdvBalance();
console.log(`Account balance (счёт): ${balance.balance}₽`);
console.log(`Cabinet balance (кабинет): ${balance.net}₽`);
console.log(`Bonus: ${balance.bonus}₽`);

if (balance.cashbacks?.length) {
  balance.cashbacks.forEach(cb => {
    console.log(`Cashback: ${cb.percent}% (max ${cb.sum}₽)`);
  });
}
```

### Depositing Budget

::: tip Best Practice
Always pause the campaign before depositing budget to avoid race conditions.
:::

```typescript
// Pause campaign first
await sdk.promotion.pauseCampaign(campaignId);
await delay(2000);

// Deposit 1000₽ from cabinet balance
await sdk.promotion.createBudgetDeposit(
  {
    sum: 1000,
    type: 1  // 0 = account (счёт), 1 = cabinet (баланс), 3 = bonus
  },
  { id: campaignId }
);

// Verify budget
const budgets = await sdk.promotion.postV2Budget({ advertIds: [campaignId] });
const b = budgets.adverts[0]; // null when the campaign has no budget data
console.log(`Campaign budget: total=${b?.total ?? 'n/a'} ${b?.currency ?? ''}`);

// Resume campaign
await sdk.promotion.startCampaign(campaignId);
```

### Expense Tracking

```typescript
const to = new Date();
const from = new Date();
from.setDate(from.getDate() - 30);

// Get expense history (УПД)
const expenses = await sdk.promotion.getAdvUpd({
  from: from.toISOString().split('T')[0],
  to: to.toISOString().split('T')[0]
});

let totalSpent = 0;
expenses.forEach(record => {
  console.log(`${record.campName}: ${record.updSum}₽`);
  totalSpent += record.updSum || 0;
});
console.log(`Total spent in 30 days: ${totalSpent}₽`);

// Get payment (top-up) history
const paymentBody = await sdk.promotion.getAdvPayments({
  from: from.toISOString().split('T')[0],
  to: to.toISOString().split('T')[0]
});
// On HTTP 204 the Node.js transport returns an empty string.
const payments = Array.isArray(paymentBody) ? paymentBody : [];
```

### Budget Monitoring Function

```typescript
async function monitorBudget(sdk: WildberriesSDK, campaignId: number, threshold: number) {
  const budgets = await sdk.promotion.postV2Budget({ advertIds: [campaignId] });
  const b = budgets.adverts[0];
  const budget = b?.total ?? 0;

  if (budget < threshold) {
    console.warn(`⚠️ Campaign ${campaignId} budget low: ${budget}₽ (threshold: ${threshold}₽)`);

    // Auto-deposit from cabinet balance
    const balance = await sdk.promotion.getAdvBalance();
    if ((balance.net ?? 0) >= 500) {
      await sdk.promotion.pauseCampaign(campaignId);
      await delay(2000);
      await sdk.promotion.createBudgetDeposit(
        { sum: 500, type: 1 },
        { id: campaignId }
      );
      await sdk.promotion.startCampaign(campaignId);
      console.log(`✅ Deposited 500₽ to campaign ${campaignId}`);
    } else {
      console.error(`❌ Insufficient cabinet balance: ${balance.net}₽`);
    }
  }
}
```

---

## Bid Optimization

### Getting Minimum Bids

Before setting bids, check the minimum required (V2 — kopecks):

```typescript
const minBids = await sdk.promotion.getBidsMinV2({
  advert_id: campaignId,
  nm_ids: [168120815, 173574852],
  payment_type: 'cpm',  // 'cpm' (per 1000 impressions) or 'cpc' (per click)
  placement_types: ['search']
});

// Response: { bids: [{ nm_id, bids: [{ type, value, currency? }] }] }
minBids.bids.forEach(item => {
  item.bids.forEach(({ type, value, currency }) => {
    console.log(`Product ${item.nm_id} (${type}): min bid = ${value} ${currency ?? ''}`);
  });
});
```

### Updating Bids (Kopecks)

Use `updateBids()` for both unified and manual bids, in kopecks. The SDK removed the ruble-based methods `updateAdvBid()` in v3.0.0 and `updateAuctionBid()` in v4.0.0.

For campaigns with `bid_type: 'manual'` — set per-product, per-placement bids:

```typescript
await sdk.promotion.updateBids({
  bids: [{
    advert_id: campaignId,
    nm_bids: [
      {
        nm_id: 168120815,
        bid_kopecks: 30000,  // 300₽ in kopecks
        placement: 'search'
      },
      {
        nm_id: 168120815,
        bid_kopecks: 20000,  // 200₽
        placement: 'recommendations'
      },
      {
        nm_id: 173574852,
        bid_kopecks: 25000,  // 250₽
        placement: 'search'
      }
    ]
  }]
});
```

### CPM vs CPC Strategy

| Strategy | When to Use | Advantage |
|----------|-------------|-----------|
| **CPM** (cost per 1000 impressions) | Brand awareness, new products | Predictable cost, maximum visibility |
| **CPC** (cost per click) | Performance campaigns, proven products | Pay only for engagement |

::: tip Bid Optimization Strategy
1. Start with minimum bids to test performance
2. Monitor CTR and conversion for 3–5 days
3. Increase bids gradually for high-performing products
4. Reduce or pause bids for products with low ROAS
:::

---

## Keyword & Phrase Management

::: warning Active Campaign Required
Keyword and phrase management methods require the campaign to be in **active** status (`9`). Start the campaign before modifying keywords.
:::

### Excluded Phrases (Minus-Words)

Remove irrelevant search queries to improve ad targeting. The removed `createSearchSetExcluded()` / `createAutoSetExcluded()` methods are replaced by the normquery-based `setMinusPhrases()`:

```typescript
// Set minus-phrases for a campaign+product
await sdk.promotion.setMinusPhrases({
  advert_id: campaignId,
  nm_id: 168120815,
  norm_queries: ['cheap', 'discount', 'used', 'broken']
});

// Clear all minus-phrases (pass an empty array)
await sdk.promotion.setMinusPhrases({
  advert_id: campaignId,
  nm_id: 168120815,
  norm_queries: []
});
```

### Fixed Phrases (Removed in v3.0.0)

The fixed-phrase management methods (`createSearchSetPlu()`, `getSearchSetPlus()`) were **removed in v3.0.0** — WB dropped the underlying v1 search-phrase endpoints. There is no 1:1 replacement. For search-cluster performance use `getNormqueryStats()`; for SKU-level performance use `getAdvV4Fullstats()`.

### Managing Products in Campaign

```typescript
// Get products available to add (by subject)
const available = await sdk.promotion.getSupplierNms([subjectId]);
console.log(`Available products: ${available.length}`);

// Add/remove products
await sdk.promotion.updateCampaignProducts({
  campaigns: [{
    advert_id: campaignId,
    add_nms: [168120815, 173574852],    // Add these products
    delete_nms: [111111111]              // Remove this product
  }]
});
```

### Keyword Refinement Workflow

::: tip Iterative Keyword Optimization
1. Launch campaign with broad targeting
2. After 3–5 days, check `getAdvV4Fullstats()` for keyword/SKU performance
3. Add low-performing keywords to minus-phrases via `setMinusPhrases()`
4. Repeat every 1–2 weeks
:::

---

## Campaign Statistics & Monitoring

### Full Campaign Statistics

`getAdvV4Fullstats()` (`GET /api/advert/v4/fullstats`) returns **flat rows**: one per campaign × SKU × date × placement (`search` / `recommendation`) × conversion type (`direct` / `multicard` / `associated`). Up to 50 campaigns per request, max 31 days. Money fields (`sum`, `cpc`, `sumPrice`) are numbers in `currency`. More in the [Advertising Statistics Guide](./advertising-statistics-guide.md) (written in Russian).

::: info Removed in SDK 9.0.0
SDK 9.0.0 removed `getAdvFullstats()` — WB disables `GET /adv/v3/fullstats` on **2027-02-08**. In `getAdvV4Fullstats()`, `ids: string` became `advertIds: number[]` and the nested `days[]` became flat rows.
:::

::: danger Strict Rate Limit
`getAdvV4Fullstats()` allows only **3 requests per minute** with **20-second intervals**. Exceeding this will result in 429 errors.
:::

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [campaignId],     // 1–50 IDs
  beginDate: '2026-01-01',
  endDate: '2026-01-31'        // Max 31 days from beginDate
});

rows.forEach(row => {
  console.log(`${row.date} campaign ${row.advertId}, SKU ${row.nmId} (${row.placement}/${row.conversionType}):`);
  console.log(`  Views: ${row.views}, Clicks: ${row.clicks}, CTR: ${row.ctr}%`);
  console.log(`  CPC: ${row.cpc} ${row.currency}, Orders: ${row.orders}, Add to cart: ${row.atbs}`);
  console.log(`  Conversion: ${row.cr}%, Spent: ${row.sum} ${row.currency}`);
});
```

### SKU-Level Performance Drill-Down

Every row already carries `nmId`, so a per-SKU rollup is a single pass. `clicks` and `sum` are filled only for `conversionType = 'direct'`.

```typescript
interface SkuMetrics {
  nmId: number;
  clicks: number;
  views: number;
  orders: number;
  spent: number;
}

const skuMap = new Map<number, SkuMetrics>();

for (const row of rows) {
  const existing = skuMap.get(row.nmId) ?? { nmId: row.nmId, clicks: 0, views: 0, orders: 0, spent: 0 };
  existing.clicks += row.clicks;
  existing.views += row.views;
  existing.orders += row.orders;
  existing.spent += row.sum;
  skuMap.set(row.nmId, existing);
}

for (const [nmId, metrics] of skuMap) {
  const cpa = metrics.orders > 0 ? (metrics.spent / metrics.orders).toFixed(2) : 'N/A';
  console.log(`SKU ${nmId}: ${metrics.clicks} clicks, ${metrics.orders} orders, ${metrics.spent} spent, CPA=${cpa}`);
}
```

### Keyword Statistics

> The standalone `getStatsKeywords()` method was **removed in v4.0.0**, and `getStatWords()` (manual bids) / `getAutoStatWords()` (unified bids) in **v3.0.0**. For search-cluster (keyword) performance use `getNormqueryStats()`; for per-day, per-placement and per-SKU performance use `getAdvV4Fullstats()`.

```typescript
// Campaign performance for last 7 days, rolled up by date
const { rows: weekRows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [campaignId],
  beginDate: '2026-01-25',
  endDate: '2026-01-31'     // Max 31 days range
});

const byDate = new Map<string, { views: number; clicks: number; spend: number }>();
for (const row of weekRows) {
  const day = byDate.get(row.date) ?? { views: 0, clicks: 0, spend: 0 };
  day.views += row.views;
  day.clicks += row.clicks;
  day.spend += row.sum;
  byDate.set(row.date, day);
}
for (const [date, day] of byDate) {
  console.log(`  ${date}: views=${day.views}, clicks=${day.clicks}, spend=${day.spend}`);
}
```

### Rate-Limit-Safe Polling Pattern

```typescript
const SAFE_DELAY = 21000; // 21 seconds between requests

async function getStatsForCampaigns(sdk: WildberriesSDK, campaignIds: number[], period: { start: string; end: string }) {
  const results = [];

  // Batch: up to 50 IDs per request
  for (let i = 0; i < campaignIds.length; i += 50) {
    const batch = campaignIds.slice(i, i + 50);

    try {
      const { rows } = await sdk.promotion.getAdvV4Fullstats({
        advertIds: batch,
        beginDate: period.start,
        endDate: period.end
      });
      results.push(...rows);
    } catch (error) {
      if (error instanceof RateLimitError) {
        console.log(`Rate limited, waiting ${error.retryAfter}ms`);
        await delay(error.retryAfter);
        i -= 50; // Retry this batch
        continue;
      }
      throw error;
    }

    // Wait between batches
    if (i + 50 < campaignIds.length) {
      await delay(SAFE_DELAY);
    }
  }

  return results;
}
```

---

## WB Marketplace Promotions

::: info Promotions ≠ Advertising Campaigns
WB **Marketplace Promotions** are sales events organized by Wildberries (e.g., "Black Friday", "Flash Sales"). They are different from **Advertising Campaigns** that sellers create and manage.

| Aspect | Promotions | Advertising |
|--------|------------|-------------|
| Creator | Wildberries | Seller |
| API Domain | `dp-calendar-api.wildberries.ru` | `advert-api.wildberries.ru` |
| Purpose | Marketplace-wide sales events | Paid product advertising |
| Cost | Usually free participation | Paid per click/impression |
:::

### Working with Promotions Calendar

```typescript
// Get available promotions for a date range
// Local shape — on 7.0.0 the SDK method returns `unknown` (see "Calendar API Response Types"
// in the Promotion Module Guide). 7.1.0 returns the typed
// `PromotionsListResponse`, so the local shape and the cast are no longer needed there.
interface CalendarPromotionsResponse {
  data?: { promotions?: Array<{ name?: string; type?: string; startDateTime?: string; endDateTime?: string }> };
}

const promotions = (await sdk.promotion.getCalendarPromotions({
  startDateTime: '2026-01-01T00:00:00Z',
  endDateTime: '2026-12-31T23:59:59Z',
  allPromo: true,
  limit: 100,
  offset: 0
})) as CalendarPromotionsResponse;

promotions.data?.promotions?.forEach(promo => {
  console.log(`${promo.name} (${promo.type}): ${promo.startDateTime} — ${promo.endDateTime}`);
});
```

### Get Promotion Details

In 7.0.0, `promotionIDs` accepts only a string (for example, `{ promotionIDs: '1854' }`) and the method returns `Promise<unknown>`. Array support and the typed response shown below ship in 7.1.0.

```typescript
const details = await sdk.promotion.getPromotionsDetails({
  promotionIDs: [1854, 1852, 1851]
});

details.data?.promotions?.forEach(promo => {
  console.log(`${promo.name}:`);
  console.log(`  In promo: ${promo.inPromoActionTotal} products`);
  console.log(`  Available: ${promo.notInPromoActionTotal} products`);
});
```

### Add Products to Promotions

In 7.0.0, `getPromotionsNomenclatures()` returns `Promise<unknown>`. In 7.1.0, it returns `Promise<PromotionsNomenclaturesResponse>`. The optional `id` field on each `PromotionsGoodsList` entry holds the WB article number. Skip entries without it.

```typescript
// Check eligible products first
const eligible = await sdk.promotion.getPromotionsNomenclatures({
  promotionID: 1854,
  inAction: false,  // false = not yet added, can be added
  limit: 100,
  offset: 0
});

console.log(`Eligible products: ${eligible.data?.nomenclatures?.length}`);

// Add the eligible products (request body: 7.1.0 — see the note below)
const nmIDs = (eligible.data?.nomenclatures ?? [])
  .map(product => product.id)
  .filter((id): id is number => typeof id === 'number');

if (nmIDs.length > 0) {
  const upload = await sdk.promotion.uploadPromotionProducts({
    data: {
      promotionID: 1854,
      uploadNow: true,      // true = set the discount now, false = at promotion start
      nomenclatures: nmIDs  // 1–1000 unique WB article numbers per request
    }
  });

  // Keep the upload ID — it is the key for the status check
  console.log(`Upload ID: ${upload.data?.uploadID}, already exists: ${upload.data?.alreadyExists}`);
}
```

::: warning Ships in 7.1.0
In 8.x, `createPromotionsUpload(data)` requires the request body. `uploadPromotionProducts(data)` (added in 7.1.0) takes the same body and returns the same response. In 7.x, the deprecated `createPromotionsUpload(): Promise<unknown>` kept the 7.0.0 zero-argument signature and sent an empty POST, which adds no products. In 7.0.0, all three Calendar API reads return `Promise<unknown>`. 7.1.0 provides typed responses for all three.
:::

::: warning This call changes prices
`uploadPromotionProducts(data)` applies the promotion discount to real products. It is not applicable to auto-promotions (`type: 'auto'`). Pass `uploadNow` explicitly — WB does not document the default. Check the result by upload ID: `sdk.products.getHistoryTasks({ uploadID })` for a processed upload, `sdk.products.getBufferTasks({ uploadID })` for an upload still in processing (discounts that apply only when the promotion starts).
:::

::: tip Combine Promotions with Advertising
Participating in WB marketplace promotions while running advertising campaigns can amplify visibility. Products in promotions get organic boosts — adding paid advertising on top increases conversions.
:::

---

## Rate Limit Strategy

### Rate Limits Reference

| Method | Rate Limit | Interval |
|--------|------------|----------|
| Most campaign operations | 5 req/sec | 200ms |
| `createCampaign()` | 5 req/min | 12s |
| `createBudgetDeposit()` | 1 req/sec | 1s |
| `getAdvV4Fullstats()` | 3 req/min | 20s |
| `getMediaCampaignsStats()`, `getMediaGroupsStats()`, `getMediaCreativesStats()` | 10 req/min | 6s |
| `getBidsMinV2()` | 20 req/min | 3s |
| `getAdvBalance()` | 60 req/min | — |
| `postV2Budget()` | 20 req/min | 3s |
| `getCampaignCount()` | 300 req/min | — |
| `getAdvertsV3()` | 300 req/min | 200ms |

### Rate Limit Error Handling

```typescript
import { RateLimitError } from 'daytona-wildberries-typescript-sdk';

async function safeApiCall<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (error instanceof RateLimitError) {
        const waitTime = error.retryAfter || 21000;
        console.log(`Rate limited (attempt ${attempt + 1}), waiting ${waitTime}ms`);
        await delay(waitTime);
        continue;
      }
      throw error;
    }
  }
  throw new Error('Max retries exceeded');
}

// Usage
const stats = await safeApiCall(() =>
  sdk.promotion.getAdvV4Fullstats({
    advertIds: [12345],
    beginDate: '2026-01-01',
    endDate: '2026-01-31'
  })
);
```

---

## Error Handling & Troubleshooting

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| Validation error on budget deposit | Campaign not in status 11 | Pause campaign first: `pauseCampaign()` |
| Validation error on phrases | Campaign not active (status 9) | Start campaign first: `startCampaign()` |
| Auth error on write operations | API key lacks advertising permissions | Request elevated permissions from WB portal |
| Campaign created with status 7 | Product not eligible for advertising | Check product availability and stock |
| Cannot delete campaign | Campaign not in status 4 | Use `getAdvStop()` first |
| `getAdvV4Fullstats()` returns empty `rows` | Campaign had no activity in period | Verify dates and campaign status (7/9/11) |
| Rate limit 429 errors | Too many requests | Implement delays (see Rate Limit Strategy) |

### Comprehensive Error Handling

```typescript
import {
  WildberriesSDK,
  ValidationError,
  AuthenticationError,
  RateLimitError,
  NetworkError,
  WBAPIError
} from 'daytona-wildberries-typescript-sdk';

async function safeCampaignOperation(sdk: WildberriesSDK, campaignId: number) {
  try {
    await sdk.promotion.startCampaign(campaignId);
    console.log('Campaign started');
  } catch (error) {
    if (error instanceof ValidationError) {
      console.error(`Invalid operation: ${error.message}`);
      // Check campaign status and retry with correct state
    } else if (error instanceof AuthenticationError) {
      console.error('API key lacks required permissions');
      // Alert admin about permission issue
    } else if (error instanceof RateLimitError) {
      console.error(`Rate limited, retry after ${error.retryAfter}ms`);
      await delay(error.retryAfter);
      // Retry the operation
    } else if (error instanceof NetworkError) {
      console.error('Network error, check connectivity');
      // Implement retry with exponential backoff
    } else if (error instanceof WBAPIError) {
      console.error(`API error ${error.statusCode}: ${error.message}`);
    } else {
      throw error;
    }
  }
}
```

---

## Complete Workflow Example

End-to-end campaign management with proper error handling and rate limiting:

```typescript
import {
  WildberriesSDK,
  RateLimitError,
  ValidationError
} from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });
const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

async function runCampaignWorkflow() {
  let campaignId: number | null = null;

  try {
    // ── Step 1: Check Balance ──
    const balance = await sdk.promotion.getAdvBalance();
    console.log(`\n=== Account Balance ===`);
    console.log(`Cabinet: ${balance.net}₽, Bonus: ${balance.bonus}₽`);
    if ((balance.net ?? 0) < 1000) {
      throw new Error(`Insufficient balance: ${balance.net}₽ (need 1000₽)`);
    }
    await delay(1000);

    // ── Step 2: Create Campaign ──
    console.log(`\n=== Creating Campaign ===`);
    campaignId = await sdk.promotion.createCampaign({
      name: 'SDK Best Practices Demo',
      nms: [168120815],
      bid_type: 'manual',
      payment_type: 'cpm',
      placement_types: ['search']
    }) as number;
    console.log(`Created campaign: ${campaignId}`);
    await delay(5000);

    // ── Step 3: Deposit Budget ──
    console.log(`\n=== Depositing Budget ===`);
    await sdk.promotion.createBudgetDeposit(
      { sum: 1000, type: 1 },
      { id: campaignId }
    );
    const budgets = await sdk.promotion.postV2Budget({ advertIds: [campaignId] });
    const b = budgets.adverts[0];
    console.log(`Budget: ${b?.total ?? 'n/a'}₽`);
    await delay(5000);

    // ── Step 4: Check Minimum Bids ──
    console.log(`\n=== Checking Bids ===`);
    const minBids = await sdk.promotion.getBidsMinV2({
      advert_id: campaignId,
      nm_ids: [168120815],
      payment_type: 'cpm',
      placement_types: ['search']
    });
    const minBid = minBids.bids[0]?.bids[0]?.value ?? 100;  // minor units (kopecks)
    console.log(`Minimum bid: ${minBid} (kopecks)`);
    await delay(5000);

    // ── Step 5: Set Bids ──
    console.log(`\n=== Setting Bids ===`);
    await sdk.promotion.updateBids({
      bids: [{
        advert_id: campaignId,
        nm_bids: [{
          nm_id: 168120815,
          bid_kopecks: minBid + 5000,  // minimum + 50₽, in kopecks
          placement: 'search'
        }]
      }]
    });
    console.log(`Bid set: ${minBid + 5000} kopecks`);
    await delay(5000);

    // ── Step 6: Start Campaign ──
    console.log(`\n=== Starting Campaign ===`);
    await sdk.promotion.startCampaign(campaignId);
    console.log('Campaign started!');
    await delay(5000);

    // ── Step 7: Set Minus-Phrases ──
    console.log(`\n=== Managing Keywords ===`);
    await sdk.promotion.setMinusPhrases({
      advert_id: campaignId,
      nm_id: 168120815,
      norm_queries: ['cheap', 'used', 'broken', 'fake']
    });
    console.log('Minus-phrases set');
    await delay(5000);

    // ── Step 8: Monitor Performance ──
    console.log(`\n=== Campaign Performance ===`);
    // Wait for campaign to accumulate data (in production, poll periodically)
    const { rows } = await sdk.promotion.getAdvV4Fullstats({
      advertIds: [campaignId],
      beginDate: new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0]
    });

    if (rows.length > 0) {
      // Roll up the flat rows (clicks and sum are filled only for conversionType = 'direct')
      const t = rows.reduce(
        (acc, r) => ({
          views: acc.views + r.views,
          clicks: acc.clicks + r.clicks,
          orders: acc.orders + r.orders,
          sum: acc.sum + r.sum
        }),
        { views: 0, clicks: 0, orders: 0, sum: 0 }
      );
      const ctr = t.views > 0 ? (t.clicks / t.views) * 100 : 0;
      const cpc = t.clicks > 0 ? t.sum / t.clicks : 0;
      const cr = t.clicks > 0 ? (t.orders / t.clicks) * 100 : 0;
      const currency = rows[0].currency;
      console.log(`Views: ${t.views}, Clicks: ${t.clicks}, CTR: ${ctr.toFixed(2)}%`);
      console.log(`Orders: ${t.orders}, Spent: ${t.sum} ${currency}`);
      console.log(`CPC: ${cpc.toFixed(2)} ${currency}, Conversion: ${cr.toFixed(2)}%`);

      // ── Step 9: Optimize Based on Data ──
      if (ctr < 1.0) {
        console.log('\n⚠️ Low CTR — consider adjusting bid or adding excluded phrases');
      }
      if (t.orders > 0 && t.sum / t.orders > 500) {
        console.log('\n⚠️ High CPA — consider reducing bid');
      }
    }

  } catch (error) {
    if (error instanceof RateLimitError) {
      console.error(`Rate limited. Retry after: ${error.retryAfter}ms`);
    } else if (error instanceof ValidationError) {
      console.error(`Validation error: ${error.message}`);
    } else {
      console.error('Unexpected error:', error);
    }
  } finally {
    // ── Cleanup ──
    if (campaignId) {
      try {
        await sdk.promotion.pauseCampaign(campaignId);
        await delay(2000);
        await sdk.promotion.getAdvStop({ id: campaignId });
        console.log(`\nCampaign ${campaignId} stopped`);
      } catch {
        console.log('Cleanup: campaign may already be stopped');
      }
    }
  }
}

runCampaignWorkflow();
```

---

## See Also

- [Sales Funnel Analytics Best Practices](./best-practices-sales-funnel.md) — Organic + advertising funnel analysis
- [Advertising Statistics Guide](./advertising-statistics-guide.md) — Detailed statistics methods reference (RU)
- [Promotion Module Guide](./promotion-advertising.md) — Complete Promotion module API reference
- [Production Best Practices](./best-practices.md) — General SDK best practices
- [Troubleshooting](./troubleshooting.md) — Common issues and solutions

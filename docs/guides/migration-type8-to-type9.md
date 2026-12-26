---
title: "Migration Guide: Type 8 to Type 9 Campaigns"
description: Complete guide for migrating advertising campaigns from Type 8 (unified bid) to Type 9 (manual bid) in the Wildberries SDK
layout: doc
---

# Migration Guide: Type 8 to Type 9 Campaigns

This guide helps SDK users migrate from deprecated Type 8 campaigns (unified bidding) to the current Type 9 campaigns (manual bidding).

> The WB deadline for legacy Type 8 endpoints was **February 2, 2026**. The V2 campaign examples below target **SDK 7.0.0**. For **7.1.0**, see [replacement methods](#6-deprecated-methods-and-replacements) for the V3 campaign and V4 statistics APIs. **SDK 9.0.0 removed `getAdvertsV2()` and `getAdvFullstats()`**: the V2 examples are kept as history; use `getAdvertsV3()` and `getAdvV4Fullstats()`.

## Table of Contents

- [Overview of Changes](#overview-of-changes)
- [1. Campaign bid_type Enum Changes](#1-campaign-bid_type-enum-changes)
- [2. Bid Values: Rubles to Kopecks](#2-bid-values-rubles-to-kopecks)
- [3. nm_id Handling](#3-nm_id-handling)
- [4. Search Clusters (NormQuery)](#4-search-clusters-normquery)
- [5. New SDK Methods](#5-new-sdk-methods)
- [6. Deprecated Methods and Replacements](#6-deprecated-methods-and-replacements)
- [7. Migration Checklist](#7-migration-checklist)
- [8. Code Examples](#8-code-examples)
- [See Also](#see-also)

---

## Overview of Changes

Wildberries is migrating all advertising campaigns from **Type 8** (unified bid) to **Type 9** (manual bid).

### Key Differences Summary

| Aspect | Type 8 (Legacy) | Type 9 (Current) |
|--------|-----------------|------------------|
| **bid_type** | `'unified'` (SDK 7.0.0) | `'manual'` |
| **nm_id** | `0` for campaign-wide settings | Actual WB article ID |
| **Bid values** | Often in rubles (varies) | Kopecks for `updateBids()`, whole rubles for `setNormqueryBids()` (v0) |
| **Bid granularity** | Campaign-level (same bid for all products) | Per-article (individual bid per product) |
| **Search clusters** | Shared across campaign | Individual per article |
| **Minus-phrases** | Campaign-wide (`nm_id=0`) | Per-article (`nm_id` = real article ID) |
| **Placements** | `'combined'` (search + recommendations) | `'search'` or `'recommendations'` separately |

### What's Changing in the API?

1. **Article bids** use `bid_kopecks` in `updateBids()` (v1)
2. **bid_type** in SDK 7.0.0 uses `'unified'` or `'manual'` for V2 campaigns
3. **nm_id handling** requires real article IDs for Type 9 campaigns
4. **Placement targeting** is more granular with manual bidding

---

## 1. Campaign bid_type Enum Changes

SDK v3.1.0 used `'auto'` for unified bidding. SDK v3.16.0 corrected the V2 type to `'unified' | 'manual'`. In SDK 7.0.0, inspect `bid_type` on the V2 response. The V3 response (7.1.0) uses `settings.placements` and `nms[].bids[]` and has no `bid_type` field.

### Migration Steps

```typescript
// sdk-call-check: historical
// SDK 7.0.0 (getAdvertsV2() removed in 9.0.0)
// Check campaign type
const campaigns = await sdk.promotion.getAdvertsV2({ statuses: '9' });

for (const campaign of campaigns.adverts ?? []) {
  if (campaign.bid_type === 'unified') {
    console.log(`Campaign ${campaign.id} uses automatic bidding (Type 8 style)`);
    // Consider migrating to manual bidding for more control
  } else if (campaign.bid_type === 'manual') {
    console.log(`Campaign ${campaign.id} uses manual bidding (Type 9)`);
    // Already using the recommended approach
  }
}
```

---

## 2. Bid Values: Rubles to Kopecks

### Critical Change

For article bids, `updateBids()` takes `bid_kopecks` in **kopecks** (100 per ruble). Keep v0 search cluster bids in whole rubles.

### Before (Rubles)

```typescript
// sdk-call-check: historical
// SDK v2.7.0
await sdk.promotion.updateAdvBid({
  bids: [{ advert_id: 123456, nm_bids: [{ nm: 789012, bid: 15 }] }]
});
```

### After (Kopecks)

SDK 7.0.0 exports three NormQuery types from the package root. SDK 7.1.0 adds 20 promotion types for finance, minimum bids, calendar and uploads. Neither version exports `UpdateBidsRequest`, `SetMinusPhrasesRequest` or `GetSearchClusterStatsRequest` from the root. Derive these types from the methods.

```typescript
import type { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

type UpdateBidsRequest = Parameters<WildberriesSDK['promotion']['updateBids']>[0];

// NEW approach using PATCH /api/advert/v1/bids
const request: UpdateBidsRequest = {
  bids: [{
    advert_id: 123456,
    nm_bids: [{
      nm_id: 789012,           // Actual WB article ID
      bid_kopecks: 1500,       // 15.00 rubles = 1500 kopecks
      placement: 'search'       // 'search', 'recommendations', or 'combined'
    }]
  }]
};

await sdk.promotion.updateBids(request);
```

### Conversion Functions

```typescript
/**
 * Convert rubles to kopecks for API requests
 * @param rubles - Amount in rubles (e.g., 15.50)
 * @returns Amount in kopecks (e.g., 1550)
 */
export const rublesToKopecks = (rubles: number): number => {
  return Math.round(rubles * 100);
};

/**
 * Convert kopecks to rubles for display
 * @param kopecks - Amount in kopecks (e.g., 1550)
 * @returns Amount in rubles (e.g., 15.50)
 */
export const kopecksToRubles = (kopecks: number): number => {
  return kopecks / 100;
};

// Usage examples
console.log(rublesToKopecks(15.50));   // 1550
console.log(rublesToKopecks(2.50));    // 250
console.log(kopecksToRubles(1550));    // 15.50
console.log(kopecksToRubles(11200));   // 112.00
```

### Reading Bids from V2 Response

```typescript
// sdk-call-check: historical
// SDK 7.0.0 (getAdvertsV2() removed in 9.0.0)
// Response from getAdvertsV2() uses bids_kopecks structure
const campaigns = await sdk.promotion.getAdvertsV2({ statuses: '9' });

for (const campaign of campaigns.adverts ?? []) {
  for (const nmSetting of campaign.nm_settings ?? []) {
    const searchBidRubles = kopecksToRubles(nmSetting.bids_kopecks.search);
    const recomBidRubles = kopecksToRubles(nmSetting.bids_kopecks.recommendations);

    console.log(`Article ${nmSetting.nm_id}:`);
    console.log(`  Search bid: ${searchBidRubles} RUB`);
    console.log(`  Recommendations bid: ${recomBidRubles} RUB`);
  }
}
```

---

## 3. nm_id Handling

### The Key Difference

- **Type 8**: `nm_id = 0` means campaign-wide settings (unified for all products)
- **Type 9**: `nm_id` must be an actual WB article ID for per-product settings

### Before (Type 8 - Campaign-wide)

```typescript
// OLD: Setting minus-phrases for entire campaign (Type 8)
await sdk.promotion.setMinusPhrases({
  advert_id: 123456,
  nm_id: 0,                    // 0 = entire campaign
  norm_queries: ['unwanted phrase 1', 'unwanted phrase 2']
});
```

### After (Type 9 - Per-article)

```typescript
// NEW: Setting minus-phrases per article (Type 9)
await sdk.promotion.setMinusPhrases({
  advert_id: 123456,
  nm_id: 789012,               // Real WB article ID
  norm_queries: ['unwanted phrase 1', 'unwanted phrase 2']
});
```

### Migration Pattern for nm_id

Set minus-phrases for each article individually:

```typescript
async function setMinusPhrasesPerArticle(advertId: number, articleIds: number[]) {
  for (const nmId of articleIds) {
    await sdk.promotion.setMinusPhrases({
      advert_id: advertId,
      nm_id: nmId,               // Use actual article ID
      norm_queries: ['unwanted phrase']
    });

    console.log(`Set minus-phrases for article ${nmId}`);
  }
}
```

In SDK 7.0.0, the article IDs came from `getAdvertsV2()`, which SDK 9.0.0 removed. Use `getAdvertsV3()` instead.

```typescript
// sdk-call-check: historical
// SDK 7.0.0: get campaign details to find all articles
const campaigns = await sdk.promotion.getAdvertsV2({
  ids: '123456'
});

const campaign = campaigns.adverts?.[0];
if (!campaign) throw new Error('Campaign not found');

await setMinusPhrasesPerArticle(
  campaign.id,
  (campaign.nm_settings ?? []).map((nmSetting) => nmSetting.nm_id)
);
```

---

## 4. Search Clusters (NormQuery)

### Statistics Request

```typescript
import type { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

type GetSearchClusterStatsRequest = Parameters<WildberriesSDK['promotion']['getSearchClusterStats']>[0];

const request: GetSearchClusterStatsRequest = {
  from: '2025-10-07',
  to: '2025-10-14',
  items: [
    {
      advert_id: 123456,
      nm_id: 789012    // Type 9: use real article ID
      // nm_id: 0      // Type 8 (legacy): would get aggregate stats
    }
  ]
};

const stats = await sdk.promotion.getSearchClusterStats(request);

for (const item of stats.stats ?? []) {
  console.log(`Campaign ${item.advert_id}, Article ${item.nm_id}:`);
  for (const cluster of item.stats ?? []) {
    console.log(`  "${cluster.norm_query}": ${cluster.views} views, ${cluster.clicks} clicks`);
    console.log(`    CTR: ${cluster.ctr}%, CPC: ${cluster.cpc} RUB, Avg Position: ${cluster.avg_pos}`);
  }
}
```

### Setting Cluster Bids

`setNormqueryBids()` (v0) takes the price per 1,000 impressions for each search cluster in **whole rubles**. For 25 RUB, pass `bid: 25`. For an article bid of 25 RUB, `updateBids()` (v1) takes `bid_kopecks: 2500` in **kopecks**.

```typescript
// Set bids for specific search clusters (Type 9 only)
await sdk.promotion.setNormqueryBids({
  bids: [{
    advert_id: 123456,
    nm_id: 789012,              // Real article ID (Type 9)
    norm_query: 'target phrase',
    bid: 25                     // 25 RUB per 1,000 impressions
  }]
});
```

---

## 5. New SDK Methods

These methods are available in SDK 7.0.0. SDK 9.0.0 removed `getAdvertsV2()`; for its successor, see [replacement methods](#6-deprecated-methods-and-replacements).

| Method | Endpoint | Description |
|--------|----------|-------------|
| `getAdvertsV2()` | GET /api/advert/v2/adverts | Get campaigns with `bid_type` field (removed in 9.0.0) |
| `updateBids()` | PATCH /api/advert/v1/bids | Update bids in kopecks |
| `updateCampaignProducts()` | PATCH /adv/v0/auction/nms | Add/remove products from campaigns |
| `getMinusPhrases()` | POST /adv/v0/normquery/get-minus | Get minus-phrases by article |
| `setMinusPhrases()` | POST /adv/v0/normquery/set-minus | Set minus-phrases per article |
| `getSearchClusterStats()` | POST /adv/v0/normquery/stats | Get cluster statistics per article |
| `setNormqueryBids()` | POST /adv/v0/normquery/bids | Set cluster bids in whole rubles |

### Usage Examples

```typescript
// Update bids (V1 API with kopecks)
await sdk.promotion.updateBids({
  bids: [{
    advert_id: 123456,
    nm_bids: [{
      nm_id: 789012,
      bid_kopecks: 1500,
      placement: 'search'
    }]
  }]
});

// Add/remove products from campaign
await sdk.promotion.updateCampaignProducts({
  campaigns: [{
    advert_id: 123456,
    add_nms: [111111, 222222],     // Articles to add
    delete_nms: [333333]           // Articles to remove
  }]
});

// Get minus-phrases
const minusPhrases = await sdk.promotion.getMinusPhrases({
  items: [{ advert_id: 123456, nm_id: 789012 }]
});
```

---

## 6. Deprecated Methods and Replacements

The WB cutoff and the SDK removal versions differ. The table shows the 7.0.0 migration path and the changes in **7.1.0**.

| Legacy method | Removed in SDK | SDK 7.0.0 | SDK 7.1.0 |
|---|---|---|---|
| `getPromotionAdverts()` | v4.0.0 | `getAdvertsV2()` | `getAdvertsV3()` |
| `getAuctionAdverts()` | v3.0.0, restored in v3.1.0, removed again in v4.0.0 | `getAdvertsV2()` | `getAdvertsV3()` |
| `getAutoGetnmtoadd()` | v3.0.0 | `getAdvertsV2()` for assigned products | `getAdvertsV3()` |
| `createAutoUpdatenm()` | v4.0.0 | `updateCampaignProducts()` | Same |
| `getAutoStatWords()` | v3.0.0 | `getAdvFullstats()` for campaign totals | `getAdvV4Fullstats()` for campaign totals |
| `createAutoSetExcluded()` | v4.0.0 | `setMinusPhrases()` | Same |
| `updateAdvBid()` | v3.0.0 | `updateBids()` | Same |

SDK 7.1.0 deprecates `getAdvertsV2()` and `getAdvFullstats()`. WB scheduled their shutdowns for 2027-01-10 and 2027-02-08 respectively. SDK 9.0.0 removed both, so use the SDK 7.1.0 column. Use `getSearchClusterStats()` for per-article search clusters.

```typescript
// 7.1.0
const page = await sdk.promotion.getAdvertsV3({ advertIds: '123456' });
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [123456],
  beginDate: '2026-01-01',
  endDate: '2026-01-31',
});
```

For `getAdvertsV3()`, send `advertIds` as the only query parameter when looking up campaigns by ID. Combining it with `next`, `limit`, `statuses` or `paymentType` returns HTTP 400 (`ConflictingModes`).

To paginate, omit `advertIds` from every request. Pass the previous response’s `next` cursor to the next request until the cursor is empty. The separate `getAdvV4Fullstats()` method returns flat rows.

### Example Migration

```typescript
// sdk-call-check: historical
// SDK v3.16.0
await sdk.promotion.createAutoSetExcluded({ excluded: ['unwanted phrase'] }, { id: 123456 });
```

```typescript
// AFTER (Type 9)
await sdk.promotion.setMinusPhrases({
  advert_id: 123456,
  nm_id: 789012,    // Real article ID
  norm_queries: ['unwanted phrase']
});
```

---

## 7. Migration Checklist

Use this checklist when migrating your integration:

### Pre-Migration

- [ ] Check which campaign and statistics APIs your installed SDK supports
- [ ] Review current code for deprecated method usage
- [ ] Identify all Type 8 campaigns that need migration
- [ ] Export current campaign settings (bids, minus-phrases, clusters)

### Code Changes

- [ ] For V2 in SDK 7.0.0, replace `'auto'` with `'unified'` in `bid_type` checks
- [ ] Convert rubles to kopecks for `updateBids()` and keep `setNormqueryBids()` bids in whole rubles
- [ ] Update `nm_id: 0` to actual WB article IDs
- [ ] Replace deprecated methods with new equivalents
- [ ] Update TypeScript imports for new type definitions

### Testing

- [ ] Verify that 25 RUB maps to `bid_kopecks: 2500` for `updateBids()` and `bid: 25` for `setNormqueryBids()`
- [ ] Verify minus-phrases are set per article
- [ ] Confirm search cluster stats return per-article data
- [ ] Test adding/removing products from campaigns
- [ ] Validate error handling for new endpoints

### Post-Migration

- [ ] Monitor campaign performance after changes
- [ ] Remove deprecated method calls from codebase
- [ ] Update documentation and internal guides
- [ ] Track the V2 campaign and V3 statistics shutdown dates

---

## 8. Code Examples

### Complete Migration Example

The bid and minus-phrase helpers work with the current SDK:

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Helper functions
const rublesToKopecks = (rubles: number): number => Math.round(rubles * 100);

// Update the search bid of one article
async function updateSearchBid(advertId: number, nmId: number, bidRubles: number) {
  await sdk.promotion.updateBids({
    bids: [{
      advert_id: advertId,
      nm_bids: [{
        nm_id: nmId,
        bid_kopecks: rublesToKopecks(bidRubles),
        placement: 'search'
      }]
    }]
  });
  console.log(`    Updated search bid to ${bidRubles} RUB`);
}

// Set minus-phrases for one article
async function setArticleMinusPhrases(advertId: number, nmId: number, minusPhrases: string[]) {
  await sdk.promotion.setMinusPhrases({
    advert_id: advertId,
    nm_id: nmId,
    norm_queries: minusPhrases
  });
  console.log(`  Set minus-phrases for article ${nmId}`);
}
```

In SDK 7.0.0, the campaign walk read article IDs and bids from `getAdvertsV2()`, which SDK 9.0.0 removed. Use `getAdvertsV3()` instead.

```typescript
// sdk-call-check: historical
// SDK 7.0.0
const kopecksToRubles = (kopecks: number): number => kopecks / 100;

async function migrateCampaign(campaignId: number) {
  // 1. Get current campaign details
  const campaigns = await sdk.promotion.getAdvertsV2({
    ids: String(campaignId)
  });

  const campaign = campaigns.adverts?.[0];
  if (!campaign) {
    throw new Error(`Campaign ${campaignId} not found`);
  }

  console.log(`Campaign ${campaign.id}: ${campaign.settings.name}`);
  console.log(`  bid_type: ${campaign.bid_type}`);
  console.log(`  status: ${campaign.status}`);

  // 2. Update bids for each article (if needed)
  for (const nmSetting of campaign.nm_settings ?? []) {
    console.log(`  Article ${nmSetting.nm_id}:`);
    console.log(`    Current search bid: ${kopecksToRubles(nmSetting.bids_kopecks.search)} RUB`);
    await updateSearchBid(campaign.id, nmSetting.nm_id, 15.00);
  }

  // 3. Set minus-phrases per article
  const minusPhrases = ['unwanted term 1', 'unwanted term 2'];

  for (const nmSetting of campaign.nm_settings ?? []) {
    await setArticleMinusPhrases(campaign.id, nmSetting.nm_id, minusPhrases);
  }

  console.log('Migration complete!');
}

// Run migration
migrateCampaign(123456).catch(console.error);
```

### Reading Campaign Data (V2 API)

SDK 9.0.0 removed `getAdvertsV2()`; this SDK 7.0.0 example is kept as history. Use `getAdvertsV3()` instead.

```typescript
// sdk-call-check: historical
async function analyzeCampaigns() {
  // Get all active campaigns
  const campaigns = await sdk.promotion.getAdvertsV2({
    statuses: '9',        // Active campaigns
    payment_type: 'cpm'   // CPM campaigns
  });

  console.log(`Found ${campaigns.adverts?.length ?? 0} campaigns\n`);

  for (const campaign of campaigns.adverts ?? []) {
    console.log(`Campaign ${campaign.id}: ${campaign.settings.name}`);
    console.log(`  Type: ${campaign.bid_type === 'unified' ? 'Automatic (Type 8)' : 'Manual (Type 9)'}`);
    console.log(`  Payment: ${campaign.settings.payment_type}`);
    console.log(`  Placements: Search=${campaign.settings.placements.search}, Rec=${campaign.settings.placements.recommendations}`);
    console.log(`  Created: ${campaign.timestamps.created}`);

    console.log('  Articles:');
    for (const nm of campaign.nm_settings ?? []) {
      console.log(`    - ${nm.nm_id} (${nm.subject.name})`);
      console.log(`      Search: ${kopecksToRubles(nm.bids_kopecks.search)} RUB`);
      console.log(`      Recommendations: ${kopecksToRubles(nm.bids_kopecks.recommendations)} RUB`);
    }
    console.log('');
  }
}
```

---

## See Also

- [Promotion Module Getting Started Guide](/guides/promotion-getting-started) - Complete module documentation
- [Promotion API Deprecation Notice](/guides/migration-v2.4-promotion-deprecation) - February 2, 2026 deadline
- [Migration v2.3 - Promotion Required Parameters](/guides/migration-v2.3) - earlier breaking changes in Promotion
- [Migration v2.7 - Analytics v3 Sales Funnel](/guides/migration-v2.7-analytics-v3) - Analytics module v3 endpoint migration
- [v3 Migration Guide](/guides/migration-v3) - Complete SDK v3 migration
- [Advertising Statistics Guide](/guides/advertising-statistics-guide) - Statistics and analytics
- [Best Practices for Advertising](/guides/best-practices-advertising) - Optimization tips

### Wildberries Resources

- [Release Notes #388](https://dev.wildberries.ru/release-notes?id=388) - Type 8 deprecation announcement
- [Promotion API Documentation](https://dev.wildberries.ru/openapi/promotion) - Official API reference

---

**Document Version**: 1.0.0
**Last Updated**: December 2026
**SDK Version**: 7.1.0

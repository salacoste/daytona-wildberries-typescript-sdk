# Migration Guide: Promotion API Deprecation (v2.4)

**Historical guide.** The Type 8 API deadline was February 2, 2026.

---

## Overview

The steps below describe the v2.4 migration. For code targeting 7.0.0 or later, use the version tables first.

**Source**: [Wildberries Release Notes #429](https://dev.wildberries.ru/en/release-notes?id=429)

::: warning Campaign statistics by SDK version
SDK 7.0.0 provides `getAdvFullstats()`. **7.1.0** deprecates it and adds `getAdvV4Fullstats()`. WB scheduled the v3 endpoint shutdown for 2027-02-08. The v4 method accepts `advertIds: number[]` and returns flat `rows`. **SDK 9.0.0 removed `getAdvFullstats()`**, so its examples below are kept as history; use `getAdvV4Fullstats({ advertIds, beginDate, endDate })`. See the [Advertising Statistics Guide](./advertising-statistics-guide.md).
:::

::: warning Updated for the current SDK
This guide describes the v2.4 surface and is kept as migration history. The four deprecated methods and two of the methods used in its examples were removed in later releases, so those examples do not compile against the current SDK. The v2.4 names are kept for history; in the current SDK use:

| Method in this guide | Removed in | Current SDK method |
|----------------------|------------|--------------------|
| `getPromotionCount()` | v3.0.0 | `getCampaignCount()` |
| `getAuctionAdverts({ ids: String(campaignId) })` | v3.0.0, restored in v3.1.0, removed again in v4.0.0 | `getAdvertsV2({ ids: String(campaignId) })` (7.0.0) → `getAdvertsV3({ advertIds: String(campaignId) })` (7.1.0). WB plans to retire V2 on 2027-01-10. SDK 9.0.0 removed `getAdvertsV2()`; use `getAdvertsV3()`. |
| `getAutoGetnmtoadd()` | v3.0.0 | Read assigned products with `getAdvertsV2()` (7.0.0, removed in 9.0.0) or `getAdvertsV3()` (7.1.0). Change them with `updateCampaignProducts()`. |
| `createAutoUpdatenm()` | v4.0.0 | `updateCampaignProducts()` or `updateAuctionNm()` (as in this guide) |
| `getAutoStatWords()` | v3.0.0 | `getAdvFullstats()` (7.0.0, removed in 9.0.0) → `getAdvV4Fullstats()` (7.1.0) |
| `createAutoSetExcluded()` | v4.0.0 | `setMinusPhrases()` |

Later steps: [v3.0 Migration Guide](/guides/migration-v3), [v4.0.0 Migration Guide](/guides/migration-v4).
:::

---

## Quick Start: How to Migrate in 3 Steps

### Step 1: Identify Type 8 Campaigns (2 minutes)

In SDK v2.4.0, `getPromotionCount()` groups campaigns in `adverts` by type and status. The script sums `count` across statuses for each type, falling back to the length of `advert_list` when `count` is missing. The list may omit campaign IDs. This method does not return campaign names.

```typescript
// sdk-call-check: historical
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

async function findType8Campaigns() {
  const campaigns = await sdk.promotion.getPromotionCount();

  const type8Ids: number[] = [];
  let type8Count = 0;
  let type9Count = 0;

  for (const group of campaigns.adverts ?? []) {
    const list = group.advert_list ?? [];
    const count = group.count ?? list.length;
    if (group.type === 8) {
      type8Count += count;
      for (const { advertId } of list) {
        if (advertId !== undefined) type8Ids.push(advertId);
      }
    } else if (group.type === 9) {
      type9Count += count;
    }
  }

  console.log(`\n📊 Campaign Analysis:`);
  console.log(`✅ Type 9 campaigns (safe): ${type9Count}`);
  console.log(`⚠️  Type 8 campaigns (need migration): ${type8Count}\n`);

  if (type8Count > 0) {
    console.log('Available type 8 campaign IDs:', type8Ids);
    console.log(`\n⏰ The deadline was February 2, 2026.\n`);
  }

  return type8Ids;
}

// Run the check
findType8Campaigns();
```

### Step 2: Update Your Code (10-30 minutes)

Replace deprecated methods in your codebase:

```bash
# Search for deprecated methods in your project
grep -r "getAutoGetnmtoadd\|createAutoUpdatenm\|getAutoStatWords\|createAutoSetExcluded" ./src
```

**Quick replacement guide**:

| Deprecated Method | Replace With | Time Required |
|-------------------|--------------|---------------|
| `getAutoGetnmtoadd()` | `getAuctionAdverts()` | 2 min |
| `createAutoUpdatenm()` | `updateAuctionNm()` | 5 min |
| `getAutoStatWords()` | `getAdvFullstats()` (7.0.0, removed in 9.0.0) → `getAdvV4Fullstats()` (7.1.0) | 10 min |
| `createAutoSetExcluded()` | Type 9 campaign creation | 15 min |

### Step 3: Test and Deploy (15 minutes)

The v2.4.0 example calls `testUpdates` and `testStats` after fetching campaign details. You can reuse `testUpdates` with the current SDK. `testStats` uses `getAdvFullstats()`, which SDK 9.0.0 removed.

```typescript
// sdk-call-check: historical
// Test your migrated code
async function testMigration() {
  const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

  // ✅ Test: Fetch campaign info (replaces getAutoGetnmtoadd)
  const campaigns = await sdk.promotion.getAuctionAdverts({
    ids: String(your_campaign_id)
  });
  console.log('✅ Campaign fetch works:', campaigns.adverts.settings.name);
  await testUpdates(sdk);
  await testStats(sdk);
}
```

```typescript
async function testUpdates(sdk: WildberriesSDK) {
  // ✅ Test: Update products (replaces createAutoUpdatenm)
  await sdk.promotion.updateAuctionNm({
    nms: [{
      advert_id: your_campaign_id,
      nms: { add: [product_id_to_add] }
    }]
  });
  console.log('✅ Product update works');
}
```

```typescript
// sdk-call-check: historical
async function testStats(sdk: WildberriesSDK) {
  // ✅ Test: Get statistics (replaces getAutoStatWords)
  const stats = await sdk.promotion.getAdvFullstats({
    ids: String(your_campaign_id),
    beginDate: '2026-01-01',
    endDate: '2026-01-31'
  });
  const result = Array.isArray(stats)
    ? stats.find((item) => item?.advertId === your_campaign_id)
    : undefined;
  if (result) {
    console.log('Campaign statistics', result);
  } else {
    console.warn('No statistics for this campaign');
  }
}
```

**Total migration time: 30-60 minutes** for most projects.

---

## Deprecated Methods

### 1. `getAutoGetnmtoadd()` - List of Product Cards

**Endpoint**: `GET /adv/v1/auto/getnmtoadd`
**Deprecation Date**: February 2, 2026
**Affected**: Standard bid campaigns (type 8)

**Migration Path**:
```typescript
// sdk-call-check: historical
// ❌ DEPRECATED (the deadline was February 2, 2026)
const cards = await sdk.promotion.getAutoGetnmtoadd({ id: campaignId });

// ✅ RECOMMENDED: Use type 9 campaigns
// 1. Get campaign information
const campaigns = await sdk.promotion.getAuctionAdverts({ ids: String(campaignId) });

// 2. View products in campaign (included in campaign details)
const campaign = campaigns.adverts;
console.log('Products:', campaign.nm_settings.map(item => item.nm_id));
```

---

### 2. `createAutoUpdatenm()` - Update Product Cards

**Endpoint**: `POST /adv/v1/auto/updatenm`
**Deprecation Date**: February 2, 2026
**Affected**: Standard bid campaigns (type 8)

**Migration Path**:
```typescript
// sdk-call-check: historical
// ❌ DEPRECATED (the deadline was February 2, 2026)
await sdk.promotion.createAutoUpdatenm({
  add: [123456, 789012],
  delete: [345678]
}, { id: campaignId });
```

```typescript
// ✅ RECOMMENDED: Use type 9 campaigns with updateAuctionNm()
await sdk.promotion.updateAuctionNm({
  nms: [{
    advert_id: campaignId,
    nms: {
      add: [123456, 789012],
      delete: [345678]
    }
  }]
});
```

---

### 3. `getAutoStatWords()` - Statistics by Phrase Clusters

**Endpoint**: `GET /adv/v2/auto/stat-words`
**Deprecation Date**: February 2, 2026
**Affected**: Standard bid campaigns (type 8)

**Migration Path**:
```typescript
// sdk-call-check: historical
// ❌ DEPRECATED (the deadline was February 2, 2026)
const stats = await sdk.promotion.getAutoStatWords({ id: campaignId });
console.log('Clusters:', stats.clusters);
console.log('Excluded:', stats.excluded);
```

```typescript
// sdk-call-check: historical
// ✅ RECOMMENDED: Use universal statistics method
const fullStats = await sdk.promotion.getAdvFullstats({
  ids: String(campaignId),
  beginDate: '2025-01-01',
  endDate: '2025-01-31'
});
const result = Array.isArray(fullStats)
  ? fullStats.find((item) => item?.advertId === campaignId)
  : undefined;
if (result) {
  console.log('Campaign statistics', result);
} else {
  console.warn('No statistics for this campaign');
}
```

SDK 9.0.0 removed `getAdvFullstats()`. Use `getAdvV4Fullstats({ advertIds, beginDate, endDate })` instead.

**Phrase reports** — `getAdvFullstats()` breaks down campaign metrics by day, platform and product. It provides no keyword or phrase breakdown. The following `getAutoStatWords()` fields have no equivalent in the response.
- `excluded` — excluded phrases
- `clusters[].cluster` — the cluster of similar search phrases
- `clusters[].count` — total impressions across all phrases in the cluster
- `clusters[].keywords` — phrases in the cluster that generated at least one impression

---

### 4. `createAutoSetExcluded()` - Set/Remove Minus-Phrases

**Endpoint**: `POST /adv/v1/auto/set-excluded`
**Deprecation Date**: February 2, 2026 (moved from Jan 15)
**Affected**: Standard bid campaigns (type 8)

**Migration Path**:
```typescript
// sdk-call-check: historical
// ❌ DEPRECATED (the deadline was February 2, 2026)
await sdk.promotion.createAutoSetExcluded({
  excluded: ['Samsung', 'Xiaomi']
}, { id: campaignId });

// ✅ RECOMMENDED: Use type 9 campaigns
// Minus-phrases are configured via campaign creation/management endpoints
// Consult Wildberries API documentation for type 9 minus-phrase management
```

---

## Campaign Type 8 vs Type 9

### Type 8: Standard Bid Campaigns (Deprecated)

- **Single bid** for all products in campaign
- **Limited control** over individual product bids
- The **phase-out deadline** was February 2, 2026.

### Type 9: Custom/Standard Bid Campaigns (Current)

- **Flexible bidding**: Choose between unified bid or manual bid per product
- **More control**: Set individual bids for each product/placement
- **Future-proof**: All new features will support type 9

**Check campaign type**:
```typescript
// sdk-call-check: historical
const campaigns = await sdk.promotion.getPromotionCount();

for (const group of campaigns.adverts ?? []) {
  for (const { advertId } of group.advert_list ?? []) {
    if (advertId === undefined) continue;
    if (group.type === 8) {
      console.warn(`Campaign ${advertId} is type 8. Migrate it to type 9.`);
    } else if (group.type === 9) {
      console.log(`Campaign ${advertId} is already type 9.`);
    }
  }
}
```

---

## Migration Checklist

### Before February 2, 2026

- [ ] **Audit your code** for deprecated method usage:
  ```bash
  # Search for deprecated methods in your codebase
  grep -r "getAutoGetnmtoadd\|createAutoUpdatenm\|getAutoStatWords\|createAutoSetExcluded" .
  ```

- [ ] **Identify type 8 campaigns** using `getPromotionCount()`:
  ```typescript
  // sdk-call-check: historical
  const campaigns = await sdk.promotion.getPromotionCount();
  const type8Count = (campaigns.adverts ?? [])
    .filter((group) => group.type === 8)
    .reduce((sum, group) => sum + (group.count ?? group.advert_list?.length ?? 0), 0);
  console.log(`Found ${type8Count} type 8 campaigns`);
  ```

- [ ] **Migrate to type 9 alternatives**:
  - Replace `createAutoUpdatenm()` → `updateAuctionNm()`
  - Replace `getAutoStatWords()` → `getAdvFullstats()` (SDK 9.0.0 removed it; use `getAdvV4Fullstats()`)
  - Update campaign creation logic to use type 9

- [ ] **Test migration** in staging environment

- [ ] **Monitor TypeScript/IDE warnings**: Methods marked with `@deprecated` will show strikethrough in IDE

- [ ] **Update documentation** and team knowledge base

---

## IDE Support

The original v2.4.0 guide claimed that all four methods carried the `@deprecated` JSDoc tag and described the IDE hints below. In SDK v2.4.0–v2.4.3, the comments for all four methods contained the word `DEPRECATED` without the `@deprecated` tag.

- ~~Strikethrough~~ on deprecated method names
- Warning messages with migration hints
- Links to alternative methods

**Original VS Code warning example from the v2.4.0 guide**
```typescript
// sdk-call-check: historical
// IDE shows strikethrough and warning
sdk.promotion.getAutoStatWords({ id: 123 });
          //  ~~~~~~~~~~~~~~~~
          //  @deprecated This method is deprecated and will be disabled on February 2, 2026.
          //  Migrate to universal statistics method getAdvFullstats()
```

---

## Timeline

| Date in the v2.4.0 guide | Event |
|------|-------|
| **December 24, 2024** | Wildberries announced the deprecation |
| **January 15, 2025** | Original deprecation date for `createAutoSetExcluded()` |
| **February 2, 2026** | **Scheduled shutdown of all four methods** |

The original guide recommended migrating **before January 31, 2025** to leave time for testing.

---

## Common Migration Patterns

### Pattern 1: Fetching Campaign Products

**Scenario**: You need to get the list of products in a campaign.

```typescript
// sdk-call-check: historical
// ❌ OLD CODE (Type 8)
async function getCampaignProducts(campaignId: number) {
  const productIds = await sdk.promotion.getAutoGetnmtoadd({ id: campaignId });
  return productIds;
}
```

```typescript
// sdk-call-check: historical
// ✅ NEW CODE (Type 9)
async function getCampaignProducts(campaignId: number) {
  const campaigns = await sdk.promotion.getAuctionAdverts({ ids: String(campaignId) });
  const campaign = campaigns.adverts;
  return campaign.nm_settings.map(item => item.nm_id); // Returns array of product IDs
}
```

**Key difference**: In SDK v2.4.0, `getAuctionAdverts()` returns one campaign in `adverts`. Each entry in `adverts.nm_settings` contains a product ID in `nm_id`.

---

### Pattern 2: Adding Products to Campaign

**Scenario**: You need to add multiple products to an existing campaign.

```typescript
// sdk-call-check: historical
// ❌ OLD CODE (Type 8)
async function addProductsToCampaign(campaignId: number, productIds: number[]) {
  await sdk.promotion.createAutoUpdatenm(
    { add: productIds },
    { id: campaignId }
  );
}
```

```typescript
// ✅ NEW CODE (Type 9)
async function addProductsToCampaign(campaignId: number, productIds: number[]) {
  await sdk.promotion.updateAuctionNm({
    nms: [{
      advert_id: campaignId,
      nms: { add: productIds }
    }]
  });
}

// ✅ BATCH UPDATE (Type 9) - Update multiple campaigns at once!
async function addProductsToMultipleCampaigns(
  updates: Array<{ campaignId: number; productIds: number[] }>
) {
  await sdk.promotion.updateAuctionNm({
    nms: updates.map(u => ({
      advert_id: u.campaignId,
      nms: { add: u.productIds }
    }))
  });
}
```

**Advantage**: Type 9 allows batch updates across multiple campaigns in one API call!

---

### Pattern 3: Removing Products from Campaign

**Scenario**: You need to remove specific products from a campaign.

```typescript
// sdk-call-check: historical
// ❌ OLD CODE (Type 8)
async function removeProducts(campaignId: number, productIds: number[]) {
  await sdk.promotion.createAutoUpdatenm(
    { delete: productIds },
    { id: campaignId }
  );
}
```

```typescript
// ✅ NEW CODE (Type 9)
async function removeProducts(campaignId: number, productIds: number[]) {
  await sdk.promotion.updateAuctionNm({
    nms: [{
      advert_id: campaignId,
      nms: { delete: productIds }
    }]
  });
}
```

---

### Pattern 4: Getting Campaign Statistics

Compare campaign totals with orders by day, platform and SKU.

```typescript
// sdk-call-check: historical
// ❌ OLD CODE (Type 8) - Limited statistics
async function getCampaignStats(campaignId: number) {
  const stats = await sdk.promotion.getAutoStatWords({ id: campaignId });

  console.log('Keyword clusters:', stats.clusters);
  console.log('Excluded phrases:', stats.excluded);
  // ⚠️ Missing: views, clicks, orders, revenue, CTR, conversion rate
}
```

In v2.4.0, `getAdvFullstats()` returns an array. Match `advertId` even when requesting one campaign. The SDK types `days` as `unknown`, so check each level before displaying any SKU rows. SDK 9.0.0 removed `getAdvFullstats()`. Use `getAdvV4Fullstats({ advertIds, beginDate, endDate })`, which returns flat `rows` with `nmId` on each row.

```typescript
// sdk-call-check: historical
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasRows(value: unknown): value is unknown[] {
  return Array.isArray(value) && value.length > 0;
}

function readOrders(days: unknown) {
  if (!hasRows(days)) return;
  const rows: { date: string; appType: number; nmId: number; orders: number }[] = [];

  for (const day of days) {
    if (!isRecord(day) || !hasRows(day.apps)) return;
    if (typeof day.date !== 'string' || !Number.isFinite(Date.parse(day.date))) return;
    for (const app of day.apps) {
      if (!isRecord(app) || !hasRows(app.nms)) return;
      const { appType } = app;
      if (appType !== 1 && appType !== 32 && appType !== 64) return;
      for (const sku of app.nms) {
        if (!isRecord(sku)) return;
        const { nmId, orders } = sku;
        if (typeof nmId !== 'number' || !Number.isSafeInteger(nmId) || nmId <= 0) return;
        if (typeof orders !== 'number' || !Number.isSafeInteger(orders) || orders < 0) return;
        rows.push({ date: day.date, appType, nmId, orders });
      }
    }
  }
  return rows;
}

async function getCampaignStats(campaignId: number) {
  const results = await sdk.promotion.getAdvFullstats({
    ids: String(campaignId),
    beginDate: '2026-01-01',
    endDate: '2026-01-31',
  });
  const stats = Array.isArray(results)
    ? results.find((item) => item?.advertId === campaignId)
    : undefined;
  if (!stats) {
    console.warn('No statistics for this campaign');
    return;
  }

  console.log('Views', stats.views);
  console.log('Clicks', stats.clicks);
  console.log('Orders', stats.orders);
  console.log('Ad spend', stats.sum);
  console.log('Order value', stats.sum_price);
  console.log('CTR', stats.ctr);
  console.log('CR', stats.cr);

  const rows = readOrders(stats.days);
  if (!rows) {
    console.warn('Missing or invalid SKU details');
    return;
  }
  console.table(rows);
  return rows;
}
```

---

### Pattern 5: Campaign Type Detection and Auto-Migration

**Scenario**: You want to automatically handle both type 8 and type 9 campaigns during the transition period.

```typescript
// sdk-call-check: historical
// ✅ SMART MIGRATION WRAPPER
async function getProducts(campaignId: number): Promise<number[]> {
  // Step 1: Check campaign type
  const allCampaigns = await sdk.promotion.getPromotionCount();
  const group = allCampaigns.adverts?.find((candidate) =>
    candidate.advert_list?.some((item) => item.advertId === campaignId)
  );

  if (!group) {
    throw new Error(`Campaign ${campaignId} not found`);
  }

  // Step 2: Use appropriate method based on type
  if (group.type === 8) {
    console.warn(`⚠️  Campaign ${campaignId} is type 8 (deprecated). Please migrate to type 9!`);
    // This fallback was intended for use before February 2, 2026.
    return await sdk.promotion.getAutoGetnmtoadd({ id: campaignId });
  } else if (group.type === 9) {
    // Use modern type 9 method
    const campaigns = await sdk.promotion.getAuctionAdverts({ ids: String(campaignId) });
    return campaigns.adverts.nm_settings.map(item => item.nm_id);
  } else {
    throw new Error(`Unknown campaign type: ${group.type}`);
  }
}
```

**Use this pattern during transition** to gracefully handle both campaign types while encouraging migration.

---

### Pattern 6: Review Campaign Products

Reuse `getCampaignStats` from Pattern 4 to sum reported orders across days and platforms.
One row with zero orders can coexist with sales on another platform. Even valid rows
may cover only part of the period, so this example leaves campaign products unchanged.

```typescript
async function reviewCampaignProducts(campaignId: number) {
  const rows = await getCampaignStats(campaignId);
  if (!rows) return;

  const reportedOrders = new Map<number, number>();
  for (const { nmId, orders } of rows) {
    reportedOrders.set(nmId, (reportedOrders.get(nmId) ?? 0) + orders);
  }
  console.table(Array.from(reportedOrders, ([nmId, orders]) => ({ nmId, orders })));
}
```

---

## Complete Migration Example

### Before (Type 8 - Deprecated)

```typescript
// sdk-call-check: historical
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// ❌ The deadline for all four methods was February 2, 2026.
const campaignId = 12345;

// Get products available for campaign
const availableProducts = await sdk.promotion.getAutoGetnmtoadd({ id: campaignId });

// Update products in campaign
await sdk.promotion.createAutoUpdatenm({
  add: [111111, 222222],
  delete: [333333]
}, { id: campaignId });

// Get statistics
const stats = await sdk.promotion.getAutoStatWords({ id: campaignId });
console.log('Keyword clusters:', stats.clusters);

// Set minus-phrases
await sdk.promotion.createAutoSetExcluded({
  excluded: ['competitor brand']
}, { id: campaignId });
```

### After (Type 9 - Recommended)

```typescript
// sdk-call-check: historical
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// ✅ Use type 9 campaign methods
const campaignId = 12345;

// Get campaign information (includes products)
const campaigns = await sdk.promotion.getAuctionAdverts({ ids: String(campaignId) });
const campaign = campaigns.adverts;
console.log('Campaign products:', campaign.nm_settings.map(item => item.nm_id));
```

Continue with the same `sdk` and `campaignId`. `updateAuctionNm()` is also available in 7.0.0.

```typescript
// Update products in campaign
await sdk.promotion.updateAuctionNm({
  nms: [{
    advert_id: campaignId,
    nms: {
      add: [111111, 222222],
      delete: [333333]
    }
  }]
});
```

The v2.4 statistics call below uses `getAdvFullstats()`, which SDK 9.0.0 removed. Use `getAdvV4Fullstats({ advertIds, beginDate, endDate })` instead.

```typescript
// sdk-call-check: historical
// Get comprehensive statistics (supports all campaign types)
const fullStats = await sdk.promotion.getAdvFullstats({
  ids: String(campaignId),
  beginDate: '2025-01-01',
  endDate: '2025-01-31'
});
const result = Array.isArray(fullStats)
  ? fullStats.find((item) => item?.advertId === campaignId)
  : undefined;
if (result) {
  console.log('Campaign statistics', result);
} else {
  console.warn('No statistics for this campaign');
}

// Minus-phrases configuration for type 9
// (Consult Wildberries documentation for current type 9 API)
```

---

## Additional Resources

- **[Wildberries Release Notes](https://dev.wildberries.ru/en/release-notes?id=429)** - Official announcement
- **[Promotion API Documentation](https://dev.wildberries.ru/openapi/promotion)** - Complete API reference
- **[SDK Promotion Module](https://salacoste.github.io/daytona-wildberries-typescript-sdk/api/classes/PromotionModule.html)** - TypeDoc reference
- **[Promotion Guide](./promotion-advertising.md)** - SDK usage guide

## Related Migration Guides

- [Migration v2.3 - Promotion Required Parameters](/guides/migration-v2.3) — earlier breaking changes that led to this deprecation
- [Type 8 → Type 9 Campaign Migration](/guides/migration-type8-to-type9) — the definitive step-by-step guide for this same migration
- [Migration v2.7 - Analytics v3 Sales Funnel](/guides/migration-v2.7-analytics-v3) — Analytics module v3 endpoint migration
- [Migration v3.0 - Complete Guide](/guides/migration-v3) — all breaking changes in v3.0.0

---

## Need Help?

- **GitHub Issues**: [Report migration issues](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)
- **GitHub Discussions**: [Ask questions](https://github.com/salacoste/daytona-wildberries-typescript-sdk/discussions)

---

**Update date in the original guide**: December 24, 2024
**Applies to**: SDK v2.4+
**Past deadline**: February 2, 2026

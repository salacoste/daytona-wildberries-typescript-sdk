---
title: Orders FBW Getting Started Guide
description: Complete guide to using the Orders FBW (Fulfillment by Wildberries) module for supply planning and warehouse management
layout: doc
---

# Orders FBW Getting Started Guide

This guide covers everything you need to know to work with FBW (Fulfillment by Wildberries) supplies in the Wildberries TypeScript SDK.

> **Deprecation Notice**: The `getAcceptanceCoefficients()` method has been moved to the tariffs module at `common-api.wildberries.ru`. New supplies are created as drafts (`createDraft()` -> `addDraftItems()`), not through `listSupplies()`. See the [getAcceptanceCoefficients -- Moved to the Tariffs Module](#getacceptancecoefficients-moved-to-the-tariffs-module) section for migration details.

## Table of Contents

- [What is FBW?](#what-is-fbw)
- [FBW vs FBS vs DBS](#fbw-vs-fbs-vs-dbs)
- [Quick Start](#quick-start)
- [Available Methods](#available-methods)
- [Common Workflows](#common-workflows)
- [Removed Methods](#removed)
- [Error Handling](#error-handling)
- [Rate Limits](#rate-limits)
- [Next Steps](#next-steps)

## What is FBW?

**FBW (Fulfillment by Wildberries)** is a fulfillment model where Wildberries handles:

1. **Storage**: Products stored at Wildberries warehouses
2. **Delivery**: Wildberries delivers to pickup points and customers

The seller is responsible for planning and shipping supplies to WB warehouses. This module provides the tools to manage that process: checking acceptance availability, discovering warehouses, creating and monitoring supplies.

### Key FBW Features

| Feature | Description |
|---------|-------------|
| **Acceptance Coefficients** | Daily pricing multipliers that determine supply acceptance cost |
| **Acceptance Options** | Check which warehouses and packaging types are available for your goods |
| **Warehouse Discovery** | List all WB warehouses with addresses, hours, and capabilities |
| **Transit Tariffs** | View tariffs for transit routes between warehouses |
| **Supply Management** | List, filter, and inspect supply details, goods, and packaging |
| **Acceptance Discrepancies** | Compare declared and accepted quantities per package, with scan results and video |
| **Supply Drafts** | Create a new supply as a draft and add goods to it |
| **DBW Orders** | Buyer contacts and marking metadata for DBW assembly orders |

## FBW vs FBS vs DBS

| Aspect | FBW | FBS | DBS |
|--------|-----|-----|-----|
| Storage | Wildberries warehouse | Seller warehouse | Seller warehouse |
| Delivery | Wildberries | Wildberries (from seller) | Seller directly |
| Customer Address | Pickup point | Pickup point | Full address + GPS |
| Customer Phone | Not available | Not available | Available |
| Delivery Speed | Fastest (1-2 days) | Medium (2-5 days) | Seller-controlled |
| Inventory Control | Limited | Full | Full |
| SDK Module | `sdk.ordersFBW` | `sdk.ordersFBS` | `sdk.ordersDBS` |

**Choose FBW when:**
- You want the fastest delivery to customers
- Your products have high turnover (10+ sales per month)
- You want Wildberries to handle storage and returns
- You can plan and ship supplies on a regular schedule

**Choose FBS when:**
- You need full control over your inventory
- Your products have low turnover or long shelf life
- You want to avoid WB storage fees

## Quick Start

### Installation

```bash
npm install daytona-wildberries-typescript-sdk
```

### Basic Setup

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

// List all WB warehouses
const warehouses = await sdk.ordersFBW.warehouses();
console.log(`Found ${warehouses.length} warehouses`);
```

### Environment Setup

Create a `.env` file:

```bash
WB_API_KEY=your_api_key_here
```

## Available Methods

### Supply Planning

| Method | Description | Rate Limit |
|--------|-------------|------------|
| `createAcceptanceOption(data, options?)` | Check which warehouses and packaging types accept your goods | 6 rpm, 10s interval |
| `warehouses()` | List all WB warehouses | 6 rpm, 10s interval |
| `transitTariffs()` | Get available transit routes and tariffs | 6 rpm, 10s interval |

Acceptance coefficients are not an FBW method: use `sdk.tariffs.getAcceptanceCoefficients()` (see [Tariffs Overview](/guides/tariffs-overview)).

### Supply Management

| Method | Description | Rate Limit |
|--------|-------------|------------|
| `listSupplies(data, options?)` | List supplies with filters and pagination | 30 rpm, 2s interval |
| `getSupply(ID, options?)` | Get detailed information for a single supply | 30 rpm, 2s interval |
| `getSuppliesGood(ID, options?)` | Get goods (items) within a supply | 30 rpm, 2s interval |
| `getSuppliesPackage(ID)` | Get packaging information for a supply | 30 rpm, 2s interval |
| `getSupplyDiscrepancies(supplyId)` | Declared vs accepted quantities, with a link to the discrepancy video | 1 rpm, 60s interval |

### Supply Drafts

| Method | Description | Rate Limit |
|--------|-------------|------------|
| `createDraft()` | Create an empty supply draft | 30 rpm, 2s interval |
| `addDraftItems(draftId, data)` | Add goods to a draft (atomic, 1-1000 items per call) | 30 rpm, 2s interval |
| `listDrafts(options?)` | List drafts with pagination and sorting | 30 rpm, 2s interval |
| `getDraftItems(draftId)` | List the goods in a draft | 30 rpm, 2s interval |
| `deleteDraftItems(draftId, data)` | Remove goods from a draft by SKU | 30 rpm, 2s interval |
| `deleteDraft(draftId)` | Delete a draft | 30 rpm, 2s interval |

### DBW Orders

Served by `marketplace-api.wildberries.ru`, not by the supplies API.

| Method | Description | Rate Limit |
|--------|-------------|------------|
| `getClientInfo(orderIds)` | Buyer contact data for DBW assembly orders | 300 rpm, 200ms interval |
| `checkMetaValidation(request)` | Pre-flight check of marking metadata | 300 rpm, 200ms interval |
| `setSgtinBulk(request)` | Set marking codes (SGTIN) for orders | 500 rpm, 120ms interval |
| `deleteMetaBulk(request)` | Delete order metadata | 150 rpm, 400ms interval |
| `deliverBulk(orderIds)` | Deliver orders (1-1000 per call) | 300 rpm, 200ms interval |
| `confirmBulk(orderIds)` | Confirm orders (1-1000 per call) | 300 rpm, 200ms interval |
| `cancelBulk(orderIds)` | Cancel orders (1-1000 per call) | 300 rpm, 200ms interval |

A DBW request answered with 409 counts as 10 requests; for `confirmBulk()` and `cancelBulk()` any 4XX does.

### Removed

| Method | Replacement |
|--------|-------------|
| `getAcceptanceCoefficients()` | `sdk.tariffs.getAcceptanceCoefficients()` -- see [migration details](#getacceptancecoefficients-moved-to-the-tariffs-module) |

## Common Workflows

### Supply Planning: Coefficients, Options, and Existing Supplies

The typical FBW workflow begins with checking acceptance availability, then verifying warehouse options for your specific goods, and finally reviewing the supplies you already have. New supplies are
created as drafts -- see [Creating a Supply: Drafts](#creating-a-supply-drafts).

#### Step 1: Check Acceptance Coefficients

Acceptance coefficients determine the cost of having your supply accepted at a WB warehouse. They change daily and are available 14 days ahead.

```typescript
import type { ModelsAcceptanceCoefficient } from 'daytona-wildberries-typescript-sdk';

// Get all coefficients for the next 14 days (tariffs module, not ordersFBW)
const coefficients: ModelsAcceptanceCoefficient[] =
  await sdk.tariffs.getAcceptanceCoefficients();

// Filter for a specific warehouse
const coefficientsForWarehouse: ModelsAcceptanceCoefficient[] =
  await sdk.tariffs.getAcceptanceCoefficients({ warehouseIDs: '507' });

// Find days with free box acceptance (coefficient = 0 AND unloading allowed).
// The supply type is identified by `boxTypeID` only: 2 — Короба, 5 — Монопаллеты, 6 — Суперсейф.
// QR-supply with boxes has no `boxTypeID` (add `|| c.boxTypeID == null` to include it).
const BOX_TYPE_ID_BOXES = 2;
const freeAcceptanceDays = coefficients.filter(c =>
  c.coefficient === 0 &&
  c.allowUnload === true &&
  c.boxTypeID === BOX_TYPE_ID_BOXES
);

for (const day of freeAcceptanceDays) {
  console.log(`${day.date}: ${day.warehouseName} (boxTypeID: ${day.boxTypeID})`);
  console.log(`  Storage coef: ${day.storageCoef}%`);
  console.log(`  Delivery coef: ${day.deliveryCoef}%`);
}
```

**Understanding coefficient values:**

| Coefficient | Meaning | Recommendation |
|-------------|---------|----------------|
| `-1` | Acceptance unavailable | Choose another date or warehouse |
| `0` | Free acceptance | Best option |
| `1` | Standard cost (base rate) | Acceptable |
| `>1` | Multiplied cost | Consider alternatives |

**Important:** Acceptance is available only when both conditions are met: `coefficient` is `0` or positive, AND `allowUnload` is `true`.

#### Step 2: Check Acceptance Options for Your Goods

Before creating a supply, verify which warehouses can accept your specific products and what packaging types are available.

```typescript
import type { ModelsGood, ModelsOptionsResultModel } from 'daytona-wildberries-typescript-sdk';

const goods: ModelsGood[] = [
  { barcode: '1234567891234', quantity: 100 },
  { barcode: '9876543210987', quantity: 50 }
];

// Check which warehouses accept these goods
const options: ModelsOptionsResultModel =
  await sdk.ordersFBW.createAcceptanceOption(goods);

// Or check a specific warehouse
const warehouseOptions: ModelsOptionsResultModel =
  await sdk.ordersFBW.createAcceptanceOption(goods, { warehouseID: '507' });

// Process results per barcode
for (const item of options.result ?? []) {
  if (item.isError) {
    console.error(`Barcode ${item.barcode}: ${item.error?.detail}`);
    continue;
  }

  console.log(`Barcode ${item.barcode}:`);
  for (const wh of item.warehouses ?? []) {
    console.log(`  Warehouse ${wh.warehouseID}:`);
    console.log(`    Boxes: ${wh.canBox ? 'yes' : 'no'}`);
    console.log(`    Monopallets: ${wh.canMonopallet ? 'yes' : 'no'}`);
    console.log(`    Supersafe: ${wh.canSupersafe ? 'yes' : 'no'}`);
  }
}
```

#### Step 3: List Existing Supplies

After planning, list your existing supplies to track their status.

```typescript
import type {
  ModelsSuppliesFiltersRequest,
  ModelsSupply
} from 'daytona-wildberries-typescript-sdk';

// List recent supplies (default: last 1000)
const filters: ModelsSuppliesFiltersRequest = {};
const supplies: ModelsSupply[] = await sdk.ordersFBW.listSupplies(filters);

console.log(`Total supplies: ${supplies.length}`);

for (const supply of supplies) {
  const id = supply.supplyID ?? supply.preorderID;
  console.log(`Supply ${id}: ${supply.statusName} (created ${supply.createDate})`);
}
```

**Filtering by status and date:**

```typescript
const filteredSupplies: ModelsSupply[] = await sdk.ordersFBW.listSupplies(
  {
    statusIDs: [2, 3],  // Planned + Shipment Allowed
    dates: [{
      type: 'supplyDate',
      from: '2025-01-01T00:00:00Z',
      till: '2025-01-31T23:59:59Z'
    }]
  },
  { limit: 100, offset: 0 }
);
```

**Supply status values:**

| Status ID | Name | Meaning |
|-----------|----------------|---------|
| `1` | Not planned | Supply created but not scheduled |
| `2` | Planned | Supply scheduled for a date |
| `3` | Shipment allowed | Ready to be shipped to warehouse |
| `4` | Acceptance in progress | Warehouse is receiving goods |
| `5` | Accepted | All goods received and processed |
| `6` | Shipped at gates | Goods arrived at warehouse gates |

### Supply Monitoring: Details, Goods, and Packages

Once a supply exists, you can inspect its full details, check which goods are inside, and review packaging information.

#### Get Supply Details

```typescript
import type { ModelsSupplyDetails } from 'daytona-wildberries-typescript-sdk';

const supplyId = 12345;
const details: ModelsSupplyDetails = await sdk.ordersFBW.getSupply(supplyId);

console.log(`Supply ${supplyId}:`);
console.log(`  Status: ${details.statusName} (ID: ${details.statusID})`);
console.log(`  Warehouse: ${details.warehouseName} (ID: ${details.warehouseID})`);
console.log(`  Created: ${details.createDate}`);
console.log(`  Planned shipment: ${details.supplyDate}`);
console.log(`  Actual shipment: ${details.factDate ?? 'not yet'}`);
console.log(`  Box type: ${details.boxTypeName}`);
console.log(`  Acceptance cost: ${details.acceptanceCost} RUB`);
console.log(`  Acceptance coefficient: ${details.paidAcceptanceCoefficient}`);
console.log(`  Quantities:`);
console.log(`    In supply: ${details.quantity}`);
console.log(`    Accepted: ${details.acceptedQuantity}`);
console.log(`    Ready for sale: ${details.readyForSaleQuantity}`);  console.log(`    Unloading: ${details.unloadingQuantity}`);
console.log(`    Corrected (adjustment act): ${details.correctedQuantity ?? 0}`);

// For pre-orders, use isPreorderID flag
const preorderDetails: ModelsSupplyDetails =
  await sdk.ordersFBW.getSupply(67890, { isPreorderID: true });
```

#### Check Supply Goods

```typescript
import type { ModelsGoodInSupply } from 'daytona-wildberries-typescript-sdk';

const goods: ModelsGoodInSupply[] =
  await sdk.ordersFBW.getSuppliesGood(supplyId);

for (const good of goods) {
  console.log(`${good.vendorCode} (${good.barcode}):`);
  console.log(`  WB Article: ${good.nmID}`);
  console.log(`  Quantity in supply: ${good.quantity}`);
  console.log(`  Accepted: ${good.acceptedQuantity}`);
  console.log(`  Ready for sale: ${good.readyForSaleQuantity}`);
  console.log(`  Corrected: ${good.correctedQuantity ?? 0}`);
  console.log(`  Needs marking code: ${good.needKiz ? 'yes' : 'no'}`);
  if (good.tnved) {
    console.log(`  HS code (TNVED): ${good.tnved}`);
  }
}

// With pagination for large supplies
const goodsPage: ModelsGoodInSupply[] =
  await sdk.ordersFBW.getSuppliesGood(supplyId, { limit: 50, offset: 0 });
```

#### Check Supply Packaging

```typescript
import type { ModelsBox } from 'daytona-wildberries-typescript-sdk';

const packages: ModelsBox[] = await sdk.ordersFBW.getSuppliesPackage(supplyId);

for (const box of packages) {
  console.log(`Package ${box.packageId ?? box.packageCode}: ${box.quantity} items`);

  for (const item of box.barcodes ?? []) {
    console.log(`  ${item.barcode}: ${item.quantity} pcs`);
  }
}
```

### Warehouse Discovery: Warehouses and Transit Tariffs

#### List All Warehouses

```typescript
import type { ModelsWarehousesResultItems } from 'daytona-wildberries-typescript-sdk';

const warehouses: ModelsWarehousesResultItems[] =
  await sdk.ordersFBW.warehouses();

// Find active warehouses accepting direct supplies
const activeWarehouses = warehouses.filter(wh => wh.isActive);
console.log(`Active warehouses: ${activeWarehouses.length}`);

for (const wh of activeWarehouses) {
  console.log(`${wh.name} (ID: ${wh.ID})`);
  console.log(`  Address: ${wh.address}`);
  console.log(`  Hours: ${wh.workTime}`);
  console.log(`  Accepts QR: ${wh.acceptsQR ? 'yes' : 'no'}`);
  console.log(`  Transit available: ${wh.isTransitActive ? 'yes' : 'no'}`);
}
```

#### Check Transit Tariffs

Transit tariffs apply when goods are shipped through an intermediate warehouse before reaching the destination.

```typescript
import type { ModelsTransitTariff } from 'daytona-wildberries-typescript-sdk';

const tariffs: ModelsTransitTariff[] = await sdk.ordersFBW.transitTariffs();

for (const tariff of tariffs) {
  console.log(`${tariff.transitWarehouseName} -> ${tariff.destinationWarehouseName}`);
  console.log(`  Available from: ${tariff.activeFrom}`);
  console.log(`  Pallet tariff: ${tariff.palletTariff} RUB`);

  if (tariff.boxTariff) {
    console.log(`  Box tariffs by volume:`);
    for (const tier of tariff.boxTariff) {
      console.log(`    ${tier.from}-${tier.to} liters: ${tier.value} RUB/liter`);
    }
  } else {
    console.log(`  Box transit: not available`);
  }
}
```

### Acceptance Discrepancies

`getSupplyDiscrepancies()` compares the declared and the accepted quantity of every item in a supply,
based on the warehouse scan acceptance, and links to the video of the discrepancies.
`discrepancyType` is `surplus`, `shortage` or `re-sorting`.

```typescript
const discrepancies = await sdk.ordersFBW.getSupplyDiscrepancies(supplyId);

for (const pkg of discrepancies) {
  const video = pkg.videoUnavailable ? 'unavailable' : pkg.videoUrl;
  console.log(`Package ${pkg.packageCode} -- video: ${video}`);

  for (const item of pkg.items) {
    console.log(
      `  ${item.declaredSku}: declared ${item.declaredAmount}, actual ${item.actualAmount} ` +
        `(${item.discrepancyType})`
    );
  }
}
```

The method works only for supplies accepted within the last year (older ones return 404).

### Creating a Supply: Drafts

A draft holds the item list of a future supply. It is created empty, and goods are added with
`addDraftItems()`.

```typescript
// 1. Create an empty draft
const { draftId } = await sdk.ordersFBW.createDraft();

// 2. Add goods. The call is atomic: if `results` is not empty, nothing was added
const { results } = await sdk.ordersFBW.addDraftItems(draftId, {
  items: [
    { quantity: 100, sku: '2000000512907' },
    { quantity: 50, sku: '2039395667350' }
  ]
});
for (const { sku, error } of results) {
  console.error(`${sku}: ${error.title} -- ${error.detail}`);
}

// 3. Review the draft
const draft = await sdk.ordersFBW.getDraftItems(draftId);
console.log(`SKUs: ${draft.skuQuantity}, units: ${draft.itemQuantity}`);

// 4. Remove a wrong SKU, or delete the whole draft when it is no longer needed
await sdk.ordersFBW.deleteDraftItems(draftId, { skus: ['2039395667350'] });
await sdk.ordersFBW.deleteDraft(draftId);
```

`addDraftItems()` is all-or-nothing: when `results` lists invalid SKUs, nothing was added -- fix the
SKUs and resend the whole request. `deleteDraftItems()` removes SKUs without validating them. The
module has no method that submits a draft as a supply.

### DBW Orders

Seven methods work with DBW assembly orders. They use a different API host and rate limit tier from
the supply methods -- see the DBW Orders table in [Available Methods](#available-methods).

```typescript
// Buyer contacts for DBW assembly orders
const info = await sdk.ordersFBW.getClientInfo([987654321, 123456789]);
for (const order of info.orders ?? []) {
  console.log(`Order ${order.orderID}: ${order.firstName}`);
}

// Validate marking metadata before delivering: an order with invalid metadata fails with 409
const validation = await sdk.ordersFBW.checkMetaValidation({ orders: [987654321, 123456789] });
const invalid = validation.metaDetails.filter(d => d.status === 'invalid');

if (invalid.length === 0) {
  await sdk.ordersFBW.deliverBulk([987654321, 123456789]);
}
```


### getAcceptanceCoefficients -- Moved to the Tariffs Module

`getAcceptanceCoefficients()` is served by `common-api.wildberries.ru` and lives in the tariffs module. The `sdk.ordersFBW.getAcceptanceCoefficients()` flavour has been removed -- calls fail with `TypeError: ... is not a function`.

```typescript
// Removed from the FBW module
// sdk.ordersFBW.getAcceptanceCoefficients();

// Current API
const coefficients = await sdk.tariffs.getAcceptanceCoefficients();
```

### listSupplies lists, it does not create

`listSupplies()` returns and filters existing supplies (by default the last 1000). It does not create anything: the differently named method that older revisions of this guide showed for the same call no longer exists, and the call fails with `TypeError: ... is not a function`. New supplies are created with the draft methods -- see [Creating a Supply: Drafts](#creating-a-supply-drafts).

```typescript
// Current API
const supplies = await sdk.ordersFBW.listSupplies({});
```

## Error Handling

### Comprehensive Error Handling

```typescript
import {
  WildberriesSDK,
  RateLimitError,
  AuthenticationError,
  ValidationError,
  NetworkError,
  WBAPIError
} from 'daytona-wildberries-typescript-sdk';

async function checkAcceptanceOptions() {
  try {
    const options = await sdk.ordersFBW.createAcceptanceOption([
      { barcode: '1234567891234', quantity: 100 }
    ]);
    // Process options...
  } catch (error) {
    if (error instanceof AuthenticationError) {
      // 401/403: Invalid or expired API key
      console.error('Invalid API key -- check your WB_API_KEY');
    } else if (error instanceof RateLimitError) {
      // 429: Rate limit exceeded
      console.error(`Rate limit exceeded. Retry after: ${error.retryAfter}ms`);
      // The SDK handles retry automatically, but you can add logging
    } else if (error instanceof ValidationError) {
      // 400/422: Invalid request parameters
      console.error('Validation error:', error.message);
      // Common causes: invalid barcode format, quantity > 999999
    } else if (error instanceof NetworkError) {
      // Network timeout or connectivity issue
      console.error('Network error:', error.message);
    } else if (error instanceof WBAPIError) {
      console.error(`API error ${error.statusCode}: ${error.message}`);
    }
  }
}
```

### Handling Per-Item Errors in Acceptance Options

The `createAcceptanceOption()` response can contain per-barcode errors. Always check each item in the result.

```typescript
const options = await sdk.ordersFBW.createAcceptanceOption([
  { barcode: '1234567891234', quantity: 100 },
  { barcode: 'INVALID_BARCODE', quantity: 50 }
]);

for (const item of options.result ?? []) {
  if (item.isError) {
    console.error(`Barcode ${item.barcode} failed: ${item.error?.detail}`);
    continue;
  }

  // Process successful results
  const availableWarehouses = item.warehouses?.filter(wh => wh.canBox) ?? [];
  console.log(`Barcode ${item.barcode}: ${availableWarehouses.length} warehouses available`);
}
```

### Common Error Scenarios

| HTTP Status | Error Class | Common Cause | Resolution |
|-------------|-------------|--------------|------------|
| 401 | `AuthenticationError` | Invalid API key | Verify `WB_API_KEY` is correct and active |
| 400 | `ValidationError` | Invalid barcode or quantity | Check barcode format; quantity max is 999,999 |
| 429 | `RateLimitError` | Too many requests | SDK auto-retries; reduce request frequency |
| 500+ | `WBAPIError` | Server-side issue | Retry after a brief delay |
| 404 | `WBAPIError` | Supply or draft not found; discrepancies requested for a supply accepted more than a year ago | Check the ID; discrepancy data is kept for one year |

## Rate Limits

The FBW module uses **several rate limit tiers**. The SDK enforces these limits automatically.

### Rate Limit Tiers

| Tier | Name | Requests/Min | Interval | Burst | Applies To |
|------|------|-------------|----------|-------|------------|
| **T1** | Planning | 6 | 10s | 6 | `createAcceptanceOption`, `warehouses` (coefficients: `sdk.tariffs.getAcceptanceCoefficients`, same tier) |
| **T1b** | Transit | 6 | 10s | 10 | `transitTariffs` |
| **T2** | Supply Operations | 30 | 2s | 10 | `listSupplies`, `getSupply`, `getSuppliesGood`, `getSuppliesPackage`, all draft methods |
| **T3** | Discrepancies | 1 | 60s | 1 | `getSupplyDiscrepancies` |
| **T4** | DBW Orders | 150-500 | 120-400ms | 20 | `getClientInfo`, `checkMetaValidation`, `setSgtinBulk`, `deleteMetaBulk`, `deliverBulk`, `confirmBulk`, `cancelBulk` (409 counts as 10) |

### Rate Limit Tips

- **T1 (Planning)** is the most restrictive at 6 requests per minute with 10-second intervals. Cache coefficient and warehouse results for 10-15 minutes to avoid hitting this limit.
- **T2 (Supply Operations)** is more generous at 30 requests per minute. You can iterate over multiple supplies without significant throttling.
- **T3 (Discrepancies)** is the strictest limit in the module: 1 request per minute, no burst. Never call `getSupplyDiscrepancies()` in a loop over supplies.
- **T4 (DBW Orders)** is the most generous tier. A request that fails with 409 costs 10 requests, so validate metadata with `checkMetaValidation()` before `deliverBulk()`.
- The SDK handles rate limiting automatically. If a limit is hit, the request is queued and retried after the required interval.

```typescript
// Efficient: cache coefficients and reuse
const coefficients = await sdk.tariffs.getAcceptanceCoefficients();

// Process all coefficients locally without additional API calls
const freeSlots = coefficients.filter(c => c.coefficient === 0 && c.allowUnload);
const cheapSlots = coefficients.filter(c => c.coefficient === 1 && c.allowUnload);

// Avoid: calling getAcceptanceCoefficients() in a loop
// for (const warehouseId of warehouseIds) {
//   await sdk.tariffs.getAcceptanceCoefficients({ warehouseIDs: String(warehouseId) });
// }
```

## Next Steps

- [Orders FBW Module reference](/modules/orders-fbw) -- Method-by-method reference, including DBW orders and drafts
- [FBO Supply Lifecycle](/guides/fbo-supply-lifecycle) -- From draft to accepted supply
- [API Reference: OrdersFbwModule](/api/classes/OrdersFbwModule)
- [Supply Planning Guide](/guides/supplies-planning) -- Detailed guide on supply cost calculation and FBW vs FBS comparison
- [Tariffs Overview](/guides/tariffs-overview) -- Understanding WB tariff types
- [Orders FBS Module](/modules/orders-fbs)
- [Orders DBS Getting Started](/guides/orders-dbs-getting-started)
- [Official WB FBW API](https://dev.wildberries.ru/openapi/orders-fbw)

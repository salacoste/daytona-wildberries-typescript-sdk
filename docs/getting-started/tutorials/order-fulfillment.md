---
title: Order Fulfillment Workflow
description: Learn to process FBS orders - fetch new orders, check metadata and stock, build a supply, print stickers and hand the supply over to Wildberries
layout: doc
---

# Tutorial 2: Order Fulfillment Workflow

Learn how to process customer orders and manage fulfillment operations.

> **[Русская версия](../../ru/getting-started/tutorials/order-fulfillment.md)** | English Version

## What You'll Build

A complete order fulfillment script that:
- Fetches new customer orders (FBS assembly orders)
- Checks order details, required metadata and stock
- Confirms orders by adding them to a supply
- Prints order stickers and hands the supply over for delivery

**Estimated Time:** 45 minutes
**Difficulty:** Intermediate

---

## Learning Objectives

By the end of this tutorial, you'll be able to:
- ✅ Understand FBS vs FBW fulfillment models
- ✅ Retrieve new orders and order history
- ✅ Move orders through the real FBS statuses
- ✅ Generate order stickers and the supply QR code
- ✅ Handle order fulfillment errors gracefully

---

## Prerequisites

Before you begin, ensure you have:
- ✅ Node.js ≥ 20.0.0 installed
- ✅ Wildberries API key with the **Marketplace** category
- ✅ SDK installed (`npm install daytona-wildberries-typescript-sdk`)
- ✅ Completed [Quickstart Guide](../quickstart.md)
- ✅ Basic understanding of order fulfillment workflows

> ⚠️ **This tutorial works with real orders.** Adding orders to a supply, cancelling orders and handing a supply over for delivery change the state of real customer orders and cannot be undone. Try the read-only steps first and run the write steps only on orders you really intend to ship.

---

## Introduction

Order fulfillment is the heart of e-commerce operations. Wildberries supports two fulfillment models:

### FBS (Fulfillment by Seller)
- **You** store the goods at your own warehouse
- **You** assemble orders, label them and bring them to Wildberries
- **You** group orders into supplies
- **More control** over inventory and customer experience

### FBW (Fulfillment by Wildberries)
- **Wildberries** stores the goods and ships orders
- **Wildberries** manages returns
- **Less control** but simpler operations
- **Focus** on product sourcing and marketing

**This tutorial focuses on FBS** (most common for new sellers). FBW supplies are covered in the [FBW getting started guide](../../guides/orders-fbw-getting-started.md).

---

## Understanding Order States

Every FBS order (assembly order) has two statuses:

- **`supplierStatus`** — the seller-side status that you change through the API
- **`wbStatus`** — the Wildberries-side status that shows what happens after you hand the order over

The seller-side statuses:

```
┌─────────┐
│   new   │ ← New order, waiting to be assembled
└────┬────┘
     │  sdk.ordersFBS.addOrdersToSupply()
     ▼
┌─────────────┐
│   confirm   │ ← On assembly: order is in an open supply
└──────┬──────┘
       │  sdk.ordersFBS.updateSuppliesDeliver()
       ▼
┌────────────┐
│  complete  │ ← In delivery: the supply was handed over to Wildberries
└────────────┘

    OR

┌───────────┐
│  cancel   │ ← Cancelled by the seller: sdk.ordersFBS.updateOrdersCancel()
└───────────┘
```

After the order is handed over, follow `wbStatus`: `waiting` (being processed by Wildberries), `sorted`, `ready_for_pickup`, `sold` (received by the customer), `canceled`, `canceled_by_client`, `declined_by_client`, `defect`, `postponed_delivery`, and `delivering_by_carrier` for cross-border orders.

**Important:** Statuses only move forward. You cannot return an order to `new`, and once a supply is handed over no more orders can be added to it.

---

## Step 1: List Pending Orders (10 minutes)

Let's fetch all orders that need processing.

### Understanding Order Lists

The SDK offers two ways to list FBS orders:
- **`sdk.ordersFBS.getOrdersNew()`** — all new orders that are waiting to be assembled
- **`sdk.ordersFBS.orders({ limit, next, dateFrom, dateTo })`** — order history for a period, with pagination

Prices in order objects are integers **multiplied by 100** (for example, `price: 149900` means 1,499.00).

### Code Example

Create a file `order-fulfillment.ts`:

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

async function listNewOrders() {
  const response = await sdk.ordersFBS.getOrdersNew();
  const orders = response.orders ?? [];

  console.log(`Found ${orders.length} new orders\n`);

  for (const order of orders) {
    console.log(`Order ${order.id}`);
    console.log(`  - Article: ${order.article} (nmID ${order.nmId})`);
    console.log(`  - Created: ${order.createdAt}`);
    console.log(`  - Price: ${(order.price ?? 0) / 100}`);
    console.log(`  - Seller warehouse: ${order.warehouseId}`);
    console.log(`  - Required metadata: ${order.requiredMeta?.join(', ') || 'none'}`);
  }

  return orders;
}

listNewOrders().catch(console.error);
```

### Expected Output

Values below are illustrative.

```
Found 2 new orders

Order 1234567
  - Article: TB-PHONE-PRO15-BLK (nmID 123456789)
  - Created: 2026-12-24T09:15:00Z
  - Price: 1499
  - Seller warehouse: 100001
  - Required metadata: none

Order 1234568
  - Article: TB-PHONE-PRO15-BLK (nmID 123456789)
  - Created: 2026-12-24T09:42:00Z
  - Price: 1499
  - Seller warehouse: 100001
  - Required metadata: imei
```

### Filtering by Date Range

To get orders for a period (including orders that are no longer new), use `sdk.ordersFBS.orders()`. Dates are Unix timestamps in seconds; pass `next: 0` for the first page and the returned `next` for the following pages.

```typescript
async function getOrdersByDateRange(startDate: Date, endDate: Date) {
  const allOrders = [];
  let next = 0;

  while (true) {
    const page = await sdk.ordersFBS.orders({
      limit: 1000,
      next,
      dateFrom: Math.floor(startDate.getTime() / 1000),
      dateTo: Math.floor(endDate.getTime() / 1000)
    });

    const orders = page.orders ?? [];
    allOrders.push(...orders);

    if (orders.length < 1000 || !page.next) break;
    next = page.next;
  }

  console.log(`Found ${allOrders.length} orders between ${startDate.toISOString()} and ${endDate.toISOString()}`);
  return allOrders;
}

// Get orders from the last 7 days
const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
await getOrdersByDateRange(weekAgo, new Date());
```

---

## Step 2: Get Order Details (10 minutes)

Before assembling an order, check its current status and the metadata Wildberries requires.

### Order Details Structure

The objects from `getOrdersNew()` already contain the main details:
- **Product:** `nmId`, `chrtId` (size), `article` (your vendor code), `skus` (barcodes)
- **Prices:** `price`, `finalPrice`, `salePrice` (all multiplied by 100), `currencyCode`
- **Logistics:** `warehouseId` (your warehouse), `cargoType`, `offices`, `ddate`
- **Requirements:** `requiredMeta` — metadata you must fill before handing the order over (for example `imei`, `uin`, `gtin`, `sgtin`)

Two more requests give the current state:
- **`sdk.ordersFBS.getOrderStatuses({ orders })`** — `supplierStatus`, `wbStatus` and `isCancellable` for up to 100 orders
- **`sdk.ordersFBS.getOrdersMetaBulk({ orders })`** — metadata values and their validation `decision` for up to 100 orders

### Code Example

```typescript
async function getOrderDetails(orderIds: number[]) {
  const [statuses, meta] = await Promise.all([
    sdk.ordersFBS.getOrderStatuses({ orders: orderIds }),
    sdk.ordersFBS.getOrdersMetaBulk({ orders: orderIds })
  ]);

  for (const status of statuses.orders ?? []) {
    console.log(`Order ${status.id}`);
    console.log(`  - Seller status: ${status.supplierStatus}`);
    console.log(`  - Wildberries status: ${status.wbStatus}`);
    console.log(`  - Can be cancelled: ${status.isCancellable ? 'yes' : 'no'}`);

    const details = meta.orders?.find(m => m.id === status.id)?.metaDetails ?? [];
    for (const item of details) {
      console.log(`  - Metadata ${item.key}: ${item.value || '(empty)'} [${item.decision}]`);
    }
  }
}

await getOrderDetails([1234567, 1234568]);
```

### Expected Output

```
Order 1234567
  - Seller status: new
  - Wildberries status: waiting
  - Can be cancelled: yes

Order 1234568
  - Seller status: new
  - Wildberries status: waiting
  - Can be cancelled: yes
  - Metadata imei: (empty) [required]
```

### Filling Required Metadata

Metadata with `decision: 'required'` must be filled before the supply is handed over, otherwise `updateSuppliesDeliver()` fails with `MetaValidationFailError`. For example, set the IMEI:

```typescript
await sdk.ordersFBS.updateMetaImei(1234568, { imei: '123456789012345' });
```

Other keys have their own methods: `updateMetaUin()`, `updateMetaGtin()`, `updateMetaSgtin()`, `updateMetaExpiration()`, `setCustomsDeclaration()`. See the [FBS marking code guide](../../guides/fbs-marking-code-validation.md).

---

## Step 3: Update Order Status (10 minutes)

There is no "set status" method. An order moves from `new` to `confirm` when you add it to a supply.

### Valid State Transitions

| From | To | How |
|------|----|-----|
| `new` | `confirm` | `sdk.ordersFBS.addOrdersToSupply(supplyId, { orders })` |
| `confirm` | `complete` | `sdk.ordersFBS.updateSuppliesDeliver(supplyId)` — for the whole supply |
| `new` or `confirm` | `cancel` | `sdk.ordersFBS.updateOrdersCancel(orderId)` |

Rules for supplies:
- A supply takes the cargo type of the first order added to it
- Orders from different warehouses cannot be in the same supply
- Up to 100 orders can be added per request

### Code Example

```typescript
async function confirmOrders(orderIds: number[]): Promise<string> {
  // 1. Create a supply
  const supply = await sdk.ordersFBS.createSupply({ name: `Supply ${new Date().toISOString().slice(0, 10)}` });
  const supplyId = supply.id!;
  console.log(`Created supply ${supplyId}`);

  // 2. Add orders (moves them to "confirm"), 100 per request
  for (let i = 0; i < orderIds.length; i += 100) {
    await sdk.ordersFBS.addOrdersToSupply(supplyId, { orders: orderIds.slice(i, i + 100) });
  }
  console.log(`Added ${orderIds.length} orders to the supply`);

  // 3. Check the new status
  const statuses = await sdk.ordersFBS.getOrderStatuses({ orders: orderIds.slice(0, 100) });
  for (const status of statuses.orders ?? []) {
    console.log(`  Order ${status.id}: ${status.supplierStatus}`);
  }

  return supplyId;
}
```

### Expected Output

```
Created supply WB-GI-1234567
Added 2 orders to the supply
  Order 1234567: confirm
  Order 1234568: confirm
```

### Cancelling Orders

If you cannot fulfill an order, cancel it. Check `isCancellable` first to avoid a failed request.

> ⚠️ Cancelling cancels the customer's real order. Cancelling orders by the seller can lead to penalties; orders with `isZeroOrder: true` (placed when your stock was zero) can be cancelled without a penalty.

```typescript
async function cancelOrder(orderId: number) {
  const statuses = await sdk.ordersFBS.getOrderStatuses({ orders: [orderId] });
  const status = statuses.orders?.[0];

  if (!status?.isCancellable) {
    console.log(`Order ${orderId} can no longer be cancelled (status: ${status?.supplierStatus})`);
    return;
  }

  await sdk.ordersFBS.updateOrdersCancel(orderId);
  console.log(`Order ${orderId} cancelled`);
}
```

---

## Step 4: Create Shipping Label (10 minutes)

Each order needs a sticker, and the supply needs a QR code when you bring it to Wildberries.

### Shipping Label Process

1. **Order stickers:** `sdk.ordersFBS.createOrdersSticker()` — only for orders in `confirm` status, up to 100 orders per request. Formats: `svg`, `zplv`, `zplh`, `png`; sizes 58x40 or 40x30 mm
2. **Boxes (if required):** when the supply goes to a pickup point, add boxes with `sdk.ordersFBS.createSuppliesTrbx(supplyId, { amount })`
3. **Hand over:** `sdk.ordersFBS.updateSuppliesDeliver(supplyId)` closes the supply and moves its orders to `complete`
4. **Supply QR code:** `sdk.ordersFBS.getSuppliesBarcode(supplyId, { type })` — available only after the supply is handed over

### Code Example

```typescript
import { writeFileSync } from 'node:fs';

async function printStickers(orderIds: number[]) {
  const result = await sdk.ordersFBS.createOrdersSticker(
    { type: 'png', width: 58, height: 40 },
    { orders: orderIds }
  );

  for (const sticker of result.stickers ?? []) {
    if (!sticker.file) continue;
    // The sticker file is base64-encoded
    writeFileSync(`sticker-${sticker.orderId}.png`, Buffer.from(sticker.file, 'base64'));
    console.log(`Sticker for order ${sticker.orderId}: ${sticker.partA} ${sticker.partB} (barcode ${sticker.barcode})`);
  }
}

async function handOverSupply(supplyId: string) {
  // ⚠️ Closes the supply; orders can no longer be added to it
  await sdk.ordersFBS.updateSuppliesDeliver(supplyId);
  console.log(`Supply ${supplyId} handed over for delivery`);

  const qr = await sdk.ordersFBS.getSuppliesBarcode(supplyId, { type: 'png' });
  if (qr.file) {
    writeFileSync(`supply-${supplyId}.png`, Buffer.from(qr.file, 'base64'));
  }
  console.log(`Supply QR code: ${qr.barcode}`);
}
```

### Expected Output

```
Sticker for order 1234567: 123456 7890 (barcode *AbCd1234)
Sticker for order 1234568: 123456 7891 (barcode *AbCd1235)
Supply WB-GI-1234567 handed over for delivery
Supply QR code: WB-GI-1234567
```

### Batch Label Generation

One sticker request accepts up to 100 orders, so split larger lists:

```typescript
async function generateStickersInBatches(orderIds: number[]) {
  const stickers = [];

  for (let i = 0; i < orderIds.length; i += 100) {
    const result = await sdk.ordersFBS.createOrdersSticker(
      { type: 'zplv', width: 58, height: 40 },
      { orders: orderIds.slice(i, i + 100) }
    );
    stickers.push(...(result.stickers ?? []));
  }

  console.log(`Generated ${stickers.length} stickers`);
  return stickers;
}
```

---

## Complete Example

Here's the full working code combining all steps:

```typescript
import { WildberriesSDK, MetaValidationFailError } from 'daytona-wildberries-typescript-sdk';
import { writeFileSync } from 'node:fs';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

async function fulfillOrders() {
  // Step 1: Get new orders
  console.log('Step 1: Fetching new orders...');
  const { orders = [] } = await sdk.ordersFBS.getOrdersNew();
  console.log(`✓ Found ${orders.length} new orders\n`);
  if (orders.length === 0) return;

  // Orders from different warehouses cannot share a supply: take one warehouse
  const warehouseId = orders[0].warehouseId;
  const batch = orders.filter(o => o.warehouseId === warehouseId).slice(0, 100);
  const orderIds = batch.map(o => o.id!);

  // Step 2: Check required metadata
  console.log('Step 2: Checking metadata...');
  const meta = await sdk.ordersFBS.getOrdersMetaBulk({ orders: orderIds });
  const missing = (meta.orders ?? []).filter(m =>
    m.metaDetails?.some(d => d.decision === 'required' || d.decision === 'invalid')
  );
  if (missing.length > 0) {
    console.log(`Fill metadata first for orders: ${missing.map(m => m.id).join(', ')}`);
    return;
  }
  console.log('✓ Metadata is complete\n');

  // Step 3: Create a supply and add the orders (new -> confirm)
  console.log('Step 3: Confirming orders...');
  const supply = await sdk.ordersFBS.createSupply({ name: `Supply ${new Date().toISOString().slice(0, 10)}` });
  const supplyId = supply.id!;
  await sdk.ordersFBS.addOrdersToSupply(supplyId, { orders: orderIds });
  console.log(`✓ ${orderIds.length} orders added to supply ${supplyId}\n`);

  // Step 4: Print stickers
  console.log('Step 4: Generating stickers...');
  const { stickers = [] } = await sdk.ordersFBS.createOrdersSticker(
    { type: 'png', width: 58, height: 40 },
    { orders: orderIds }
  );
  for (const sticker of stickers) {
    if (sticker.file) {
      writeFileSync(`sticker-${sticker.orderId}.png`, Buffer.from(sticker.file, 'base64'));
    }
  }
  console.log(`✓ Saved ${stickers.length} stickers\n`);

  // Step 5: Hand the supply over (confirm -> complete). ⚠️ Cannot be undone.
  console.log('Step 5: Handing over the supply...');
  try {
    await sdk.ordersFBS.updateSuppliesDeliver(supplyId);
  } catch (error) {
    if (error instanceof MetaValidationFailError) {
      error.metaDetails.forEach(d => console.log(`  ${d.key}: ${d.decision}`));
    }
    throw error;
  }
  const qr = await sdk.ordersFBS.getSuppliesBarcode(supplyId, { type: 'png' });
  if (qr.file) writeFileSync(`supply-${supplyId}.png`, Buffer.from(qr.file, 'base64'));
  console.log(`✓ Supply handed over, QR code saved\n`);

  console.log('🎉 Order fulfillment complete!');
}

fulfillOrders().catch(error => {
  console.error('❌ Fulfillment failed:', error instanceof Error ? error.message : error);
  process.exit(1);
});
```

### Run It

```bash
# Set your API key
export WB_API_KEY='your_api_key_here'

# Run the script
npx tsx order-fulfillment.ts
```

### Expected Output

```
Step 1: Fetching new orders...
✓ Found 2 new orders

Step 2: Checking metadata...
✓ Metadata is complete

Step 3: Confirming orders...
✓ 2 orders added to supply WB-GI-1234567

Step 4: Generating stickers...
✓ Saved 2 stickers

Step 5: Handing over the supply...
✓ Supply handed over, QR code saved

🎉 Order fulfillment complete!
```

---

## Error Handling

### Order State Validation

Check the status before acting on an order, instead of relying on an error:

```typescript
async function ensureStatus(orderId: number, expected: 'new' | 'confirm') {
  const statuses = await sdk.ordersFBS.getOrderStatuses({ orders: [orderId] });
  const current = statuses.orders?.[0]?.supplierStatus;

  if (current !== expected) {
    throw new Error(`Order ${orderId} is in status "${current}", expected "${expected}"`);
  }
}
```

A request rejected with a `409` conflict counts as 10 requests against the rate limit, so a pre-check is cheaper than a failed call.

### Handling Missing Inventory

Before confirming an order, check that the size is in stock at your warehouse with `sdk.products.getStocks()`:

```typescript
type NewOrder = NonNullable<Awaited<ReturnType<typeof sdk.ordersFBS.getOrdersNew>>['orders']>[number];

async function hasStock(order: NewOrder): Promise<boolean> {
  if (!order.warehouseId || !order.chrtId) return false;

  const result = await sdk.products.getStocks(order.warehouseId, { chrtIds: [order.chrtId] });
  const amount = result.stocks?.find(s => s.chrtId === order.chrtId)?.amount ?? 0;
  return amount > 0;
}

async function processOrder(order: NewOrder, supplyId: string) {
  if (await hasStock(order)) {
    await sdk.ordersFBS.addOrdersToSupply(supplyId, { orders: [order.id!] });
    return;
  }

  // Do not cancel automatically: decide per order. Orders with isZeroOrder
  // can be cancelled without a penalty.
  console.warn(`Order ${order.id}: no stock for chrtID ${order.chrtId}` +
    (order.isZeroOrder ? ' (zero-stock order, can be cancelled without a penalty)' : ''));
}
```

Cancel only after a human decision, with `sdk.ordersFBS.updateOrdersCancel(order.id!)`.

---

## Troubleshooting

### Common Issues

**Issue: "Cannot add order to supply"**
- **Cause:** The order is no longer `new`, or it is from another warehouse or has a different cargo type than the supply
- **Solution:** Check `getOrderStatuses()` and group orders by `warehouseId` and `cargoType` before creating supplies

**Issue: "Sticker generation fails"**
- **Cause:** Stickers are available only for orders in `confirm` status; a `409` can also mean a required customs declaration is missing (`CustomsDeclarationIsRequiredError`)
- **Solution:** Add the order to a supply first; attach the declaration with `setCustomsDeclaration()` if required

**Issue: "Supply cannot be handed over"**
- **Cause:** Missing required metadata (`MetaValidationFailError`), an empty supply, no boxes for a pickup-point supply (`SupplyNeedBoxes`), or a missing waybill for transport-company delivery (`WaybillRequired`)
- **Solution:** Fill metadata, add boxes with `createSuppliesTrbx()`, or set the waybill with `updateSuppliesWaybill()`

**Issue: "Rate limit exceeded"**
- **Cause:** FBS methods share a limit of 300 requests per minute; each `409` counts as 10 requests
- **Solution:** The SDK queues requests and retries `429` responses automatically; use batch methods (100 orders per request)

---

## Best Practices

### 1. Always Validate State Transitions

```typescript
const { orders = [] } = await sdk.ordersFBS.getOrderStatuses({ orders: orderIds });
const ready = orders.filter(o => o.supplierStatus === 'new').map(o => o.id!);

if (ready.length > 0) {
  await sdk.ordersFBS.addOrdersToSupply(supplyId, { orders: ready });
}
```

### 2. Handle Timeouts Gracefully

```typescript
import { NetworkError } from 'daytona-wildberries-typescript-sdk';

try {
  await sdk.ordersFBS.addOrdersToSupply(supplyId, { orders: orderIds });
} catch (error) {
  if (error instanceof NetworkError) {
    // Writes are not repeated automatically after a network failure.
    // Check whether the request went through before sending it again.
    const { orders = [] } = await sdk.ordersFBS.getOrderStatuses({ orders: orderIds });
    const notAdded = orders.filter(o => o.supplierStatus === 'new').map(o => o.id!);
    if (notAdded.length > 0) {
      await sdk.ordersFBS.addOrdersToSupply(supplyId, { orders: notAdded });
    }
  } else {
    throw error;
  }
}
```

### 3. Log All State Changes

```typescript
async function logStatuses(orderIds: number[], action: string) {
  const { orders = [] } = await sdk.ordersFBS.getOrderStatuses({ orders: orderIds });

  for (const order of orders) {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      action,
      orderId: order.id,
      supplierStatus: order.supplierStatus,
      wbStatus: order.wbStatus
    }));
  }
}

await logStatuses(orderIds, 'added-to-supply');
```

---

## Next Steps

Excellent work! You now understand order fulfillment workflows. Continue learning:

1. **[Tutorial 3: Analytics Dashboard](./analytics-dashboard.md)** - Track order performance
2. **[Tutorial 4: Multi-Module Integration](./multi-module-integration.md)** - Connect products → orders → finances
3. **[Best Practices Guide](../../guides/best-practices.md)** - Production order processing
4. **[API Reference](../../api/)** - Complete ordersFBS module documentation

---

## Key Takeaways

✅ FBS means you assemble orders and bring them to Wildberries
✅ Seller statuses go `new` → `confirm` → `complete`, or `cancel`
✅ Orders are confirmed by adding them to a supply
✅ Stickers are available for orders in `confirm` status only
✅ Check stock and required metadata before confirming orders
✅ Log all state changes for audit trail
✅ SDK handles rate limiting and retries automatically

---

[← Back to Getting Started](../index.md) | [Next Tutorial: Analytics Dashboard →](./analytics-dashboard.md)

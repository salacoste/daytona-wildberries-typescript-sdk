---
title: Multi-Module Integration
description: Build complete e-commerce workflows by integrating products, orders, finances, and analytics modules together
layout: doc
---

# Tutorial 4: Multi-Module Integration

Learn how to build complete e-commerce workflows by integrating multiple SDK modules together.

## What You'll Build

A full-stack e-commerce integration that:
- Creates a product card and sets its stock at your warehouse
- Processes customer orders for that product through FBS fulfillment
- Checks the account balance and finds the order in the sales report
- Reads sales funnel analytics for the product

**Estimated Time:** 60 minutes
**Difficulty:** Advanced

---

## Learning Objectives

By the end of this tutorial, you'll be able to:
- ✅ Design workflows spanning multiple SDK modules
- ✅ Coordinate products, orders, and finances in one system
- ✅ Build end-to-end e-commerce automation
- ✅ Handle cross-module error scenarios
- ✅ Implement production-ready integration patterns

---

## Prerequisites

Before you begin, ensure you have:
- ✅ Node.js ≥ 20.0.0 installed
- ✅ Wildberries API key with the **Content**, **Marketplace**, **Finance** and **Analytics** categories. Finance reports require a Personal or Service token
- ✅ SDK installed (`npm install daytona-wildberries-typescript-sdk`)
- ✅ Completed all previous tutorials (1-3)
- ✅ Understanding of async/await and Promises

> ⚠️ **This tutorial writes to your live seller account.** It creates a real product card, sets real stock (which makes the product available to buyers once it has a price), and confirms and hands over real customer orders. Use test data you are ready to delete and review each write before running it.

---

## Introduction

Real-world e-commerce systems require multiple modules working together. This tutorial demonstrates:

### The Complete Flow

```
Product Creation → Inventory Setup → Order Processing → Fulfillment → Financial Reconciliation → Analytics
```

### Why Multi-Module Integration Matters

- **Data Consistency:** Ensure inventory, orders, and finances stay in sync
- **Automation:** Reduce manual work by connecting related operations
- **Business Intelligence:** Combine data from multiple sources for insights
- **Error Recovery:** Handle failures across module boundaries gracefully

**This tutorial builds a complete product-to-payment workflow.**

---

## Architecture Overview

### System Design

```
┌─────────────────────────────────────────────────────┐
│              E-Commerce Integration                  │
└─────────────────────────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Products   │ │    Orders    │ │   Finances   │
│   Module     │ │   Module     │ │   Module     │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘
       │                │                │
       └────────────────┼────────────────┘
                        │
                        ▼
                ┌──────────────┐
                │  Analytics   │
                │   Module     │
                └──────────────┘
```

### Data Flow

1. **Product Created** → `sdk.products` creates the card; you set stock per size (`chrtID`) at your warehouse
2. **Order Placed** → A customer places an order; it appears in `sdk.ordersFBS.getOrdersNew()`
3. **Order Fulfilled** → You add the order to a supply, print the sticker and hand the supply over
4. **Payment Processed** → After the sale, the order appears in the sales report (`sdk.finances`)
5. **Analytics Updated** → Views, carts and orders for the card appear in `sdk.analytics`

Orders are created by customers, not by your code. If no order for the new product arrives during the run, the order and finance steps simply have nothing to process yet.

---

## Step 1: Create Product and Track Inventory (15 minutes)

Create the card, find your FBS warehouse and set the stock for the card's size.

### Code Example

Create a file `integration.ts`:

```typescript
import { WildberriesSDK, WITH_PHOTO_FILTER } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

const SUBJECT_ID = 101;                   // subjectID from Tutorial 1
const VENDOR_CODE = 'TB-PHONE-PRO15-BLK'; // your own article

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Shared state for the whole workflow (used for reporting and rollback)
const workflowState: {
  nmId?: number;
  chrtId?: number;
  warehouseId?: number;
  previousStock?: number;
  orderIds: number[];
  supplyId?: string;
} = { orderIds: [] };

async function createProductWithInventory() {
  console.log('Step 1: Creating Product with Inventory\n');

  // 1.1: Create the card
  const barcodes = await sdk.products.createContentBarcode({ count: 1 });
  const upload = await sdk.products.createCardsUpload([{
    subjectID: SUBJECT_ID,
    variants: [{
      vendorCode: VENDOR_CODE,
      brand: 'TechBrand',
      title: 'TechBrand Smartphone Pro 15',
      description: 'Smartphone with a 6.5" display and 128 GB of storage',
      dimensions: { length: 18, width: 10, height: 5, weightBrutto: 0.4 },
      characteristics: [{ id: 14177449, value: ['black'] }],
      sizes: [{ price: 59999, skus: barcodes.data ?? [] }]
    }]
  }]);
  if (upload.error) throw new Error(`Card upload rejected: ${upload.errorText}`);

  // 1.2: Wait until Wildberries creates the card (can take up to 30 minutes)
  for (let i = 0; i < 60 && !workflowState.nmId; i++) {
    const list = await sdk.products.getCardsList({
      settings: {
        filter: { textSearch: VENDOR_CODE, withPhoto: WITH_PHOTO_FILTER.ALL },
        cursor: { limit: 10 }
      }
    });
    const card = list.cards?.find(c => c.vendorCode === VENDOR_CODE);
    if (card?.nmID) {
      workflowState.nmId = card.nmID;
      workflowState.chrtId = card.sizes?.[0]?.chrtID;
    } else {
      await sleep(30_000);
    }
  }
  if (!workflowState.nmId || !workflowState.chrtId) {
    throw new Error('Card not created yet - check sdk.products.createErrorList()');
  }
  console.log(`✓ Product created: nmID ${workflowState.nmId}, chrtID ${workflowState.chrtId}`);

  // 1.3: Find your FBS warehouse (deliveryType 1 = delivery to a Wildberries warehouse)
  const warehouses = await sdk.products.warehouses();
  const warehouse = warehouses.find(w => w.deliveryType === 1 && !w.isDeleting);
  if (!warehouse?.id) throw new Error('No FBS warehouse found - create one in the seller portal');
  workflowState.warehouseId = warehouse.id;
  console.log(`✓ Using warehouse: ${warehouse.name} (ID ${warehouse.id})`);

  // 1.4: Remember the current stock (for rollback), then set the new stock
  const before = await sdk.products.getStocks(warehouse.id, { chrtIds: [workflowState.chrtId] });
  workflowState.previousStock = before.stocks?.[0]?.amount ?? 0;

  // ⚠️ Sets real stock: once the card has a price, buyers can order it
  await sdk.products.updateStock(warehouse.id, {
    stocks: [{ chrtId: workflowState.chrtId, amount: 100 }]
  });

  const after = await sdk.products.getStocks(warehouse.id, { chrtIds: [workflowState.chrtId] });
  console.log(`✓ Stock set: ${after.stocks?.[0]?.amount ?? 0} units`);

  console.log('\n--- Product Setup Complete ---\n');
}
```

Set the price as shown in [Tutorial 1, Step 4](./product-catalog-sync.md#step-4-update-pricing-5-minutes) — a card without a price is not sold.

### Expected Output

Values below are illustrative.

```
Step 1: Creating Product with Inventory

✓ Product created: nmID 123456789, chrtID 987654321
✓ Using warehouse: Main warehouse (ID 100001)
✓ Stock set: 100 units

--- Product Setup Complete ---
```

---

## Step 2: Process Order for That Product (15 minutes)

Pick up new orders for the product and run them through the FBS flow from [Tutorial 2](./order-fulfillment.md).

### Code Example

```typescript
async function processOrdersForProduct() {
  console.log('Step 2: Processing Orders\n');

  // 2.1: Find new orders for our card
  const { orders = [] } = await sdk.ordersFBS.getOrdersNew();
  const productOrders = orders.filter(o =>
    o.nmId === workflowState.nmId && o.warehouseId === workflowState.warehouseId
  );

  if (productOrders.length === 0) {
    console.log('ℹ️  No new orders for this product yet. Orders are placed by customers;');
    console.log('   run this step again later.\n');
    return;
  }
  workflowState.orderIds = productOrders.map(o => o.id!);
  console.log(`✓ Found ${productOrders.length} new orders: ${workflowState.orderIds.join(', ')}`);

  // 2.2: Create a supply and add the orders (new -> confirm)
  const supply = await sdk.ordersFBS.createSupply({ name: `Supply ${VENDOR_CODE}` });
  workflowState.supplyId = supply.id!;
  await sdk.ordersFBS.addOrdersToSupply(workflowState.supplyId, { orders: workflowState.orderIds });
  console.log(`✓ Orders added to supply ${workflowState.supplyId}`);

  // 2.3: Print stickers (available in "confirm" status)
  const { stickers = [] } = await sdk.ordersFBS.createOrdersSticker(
    { type: 'png', width: 58, height: 40 },
    { orders: workflowState.orderIds }
  );
  console.log(`✓ Generated ${stickers.length} stickers`);

  // 2.4: Hand the supply over (confirm -> complete). ⚠️ Cannot be undone.
  await sdk.ordersFBS.updateSuppliesDeliver(workflowState.supplyId);
  const statuses = await sdk.ordersFBS.getOrderStatuses({ orders: workflowState.orderIds });
  for (const status of statuses.orders ?? []) {
    console.log(`  Order ${status.id}: ${status.supplierStatus} / ${status.wbStatus}`);
  }

  // 2.5: Reconcile stock with your system of record
  const stock = await sdk.products.getStocks(workflowState.warehouseId!, {
    chrtIds: [workflowState.chrtId!]
  });
  console.log(`\nStock reported by Wildberries: ${stock.stocks?.[0]?.amount ?? 0} units`);
  console.log('If it differs from your inventory system, send the correct amount with updateStock().');

  console.log('\n--- Order Processing Complete ---\n');
}
```

### Expected Output

```
Step 2: Processing Orders

✓ Found 2 new orders: 1234567, 1234568
✓ Orders added to supply WB-GI-1234567
✓ Generated 2 stickers
  Order 1234567: complete / waiting
  Order 1234568: complete / waiting

Stock reported by Wildberries: 98 units
If it differs from your inventory system, send the correct amount with updateStock().

--- Order Processing Complete ---
```

---

## Step 3: Verify Payment and Financial Reports (10 minutes)

Check the balance and find the order in the detailed sales report.

Sales report data is not real-time: an order appears in the report after the sale is recorded, and reports are formed per week (or per day with `period: 'daily'`). The detailed report allows 1 request per minute.

### Code Example

```typescript
import { parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

async function verifyFinancialTransactions() {
  console.log('Step 3: Verifying Financial Transactions\n');

  // 3.1: Check account balance
  console.log('Checking account balance...');
  const balance = await sdk.finances.getAccountBalance();
  console.log(`Current Balance: ${(balance.current ?? 0).toLocaleString()} ${balance.currency ?? ''}`);
  console.log(`Available for Withdrawal: ${(balance.for_withdraw ?? 0).toLocaleString()} ${balance.currency ?? ''}`);

  // 3.2: Find the orders in the detailed sales report (last 30 days)
  console.log('\nFetching sales report rows...');
  const dateTo = new Date();
  const dateFrom = new Date(dateTo.getTime() - 30 * 24 * 60 * 60 * 1000);
  const toDate = (d: Date) => d.toISOString().slice(0, 10);

  const rows = await sdk.finances.getSalesReportsDetailed({
    dateFrom: toDate(dateFrom),
    dateTo: toDate(dateTo),
    rrdId: 0
  });
  console.log(`Found ${rows.length} report rows`);

  // orderId in the report is the FBS assembly order ID
  const orderRows = rows.filter(r => r.orderId !== undefined && workflowState.orderIds.includes(r.orderId));

  if (orderRows.length > 0) {
    console.log('\n✓ Report rows found for our orders:');
    for (const row of orderRows) {
      console.log(`  Order ${row.orderId}: ${row.docTypeName} / ${row.sellerOperName}`);
      console.log(`    Retail amount: ${parseMoneyAmount(row.retailAmount)}`);
      console.log(`    For pay to seller: ${parseMoneyAmount(row.forPay)}`);
      console.log(`    Sale date: ${row.saleDt}`);
    }
  } else {
    console.log('\nℹ️  Orders not in the report yet (they appear after the sale is recorded)');
  }

  // 3.3: Report totals for the period
  const reports = await sdk.finances.getSalesReportsList({
    dateFrom: toDate(dateFrom),
    dateTo: toDate(dateTo)
  });
  for (const report of reports) {
    console.log(`\nReport ${report.reportId} (${report.dateFrom} - ${report.dateTo})`);
    console.log(`  Retail amount: ${parseMoneyAmount(report.retailAmountSum)}`);
    console.log(`  For pay: ${parseMoneyAmount(report.forPaySum)}`);
  }

  console.log('\n--- Financial Verification Complete ---\n');
  return orderRows;
}
```

For a large period, page through the detailed report: pass the `rrdId` of the last row as the next `rrdId` and repeat until an empty response. See the [realization report guide](../../guides/realization-report.md).

### Expected Output

```
Step 3: Verifying Financial Transactions

Checking account balance...
Current Balance: 125,430 RUB
Available for Withdrawal: 98,200 RUB

Fetching sales report rows...
Found 412 report rows

✓ Report rows found for our orders:
  Order 1234567: Продажа / Продажа
    Retail amount: 1499
    For pay to seller: 1274.15
    Sale date: 2026-12-20T15:30:00

Report 100000001 (2026-12-14 - 2026-12-20)
  Retail amount: 234500
  For pay: 199325

--- Financial Verification Complete ---
```

---

## Complete Integration Example

Here's the complete workflow with analytics, state tracking and rollback:

```typescript
import { WildberriesSDK, WITH_PHOTO_FILTER, parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

const SUBJECT_ID = 101;
const VENDOR_CODE = 'TB-PHONE-PRO15-BLK';
const INITIAL_STOCK = 100;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const toDate = (d: Date) => d.toISOString().slice(0, 10);

class ECommerceWorkflow {
  private nmId?: number;
  private chrtId?: number;
  private warehouseId?: number;
  private previousStock?: number;
  private cardCreatedHere = false;
  private orderIds: number[] = [];

  async run() {
    console.log('🚀 Starting Multi-Module E-Commerce Workflow\n');

    try {
      await this.setupProduct();
      await this.setupInventory();
      await this.processOrders();
      await this.verifyFinances();
      await this.showAnalytics();

      console.log('🎉 Workflow complete!');
      console.log({ nmId: this.nmId, warehouseId: this.warehouseId, orders: this.orderIds });
    } catch (error) {
      console.error('❌ Workflow failed:', error instanceof Error ? error.message : error);
      await this.rollback();
      process.exit(1);
    }
  }

  // Phase 1: Product
  private async setupProduct() {
    console.log('Phase 1: Product Setup');
    const barcodes = await sdk.products.createContentBarcode({ count: 1 });
    const upload = await sdk.products.createCardsUpload([{
      subjectID: SUBJECT_ID,
      variants: [{
        vendorCode: VENDOR_CODE,
        brand: 'TechBrand',
        title: 'TechBrand Smartphone Pro 15',
        dimensions: { length: 18, width: 10, height: 5, weightBrutto: 0.4 },
        characteristics: [{ id: 14177449, value: ['black'] }],
        sizes: [{ price: 59999, skus: barcodes.data ?? [] }]
      }]
    }]);
    if (upload.error) throw new Error(`Card upload rejected: ${upload.errorText}`);
    this.cardCreatedHere = true;

    for (let i = 0; i < 60 && !this.nmId; i++) {
      const list = await sdk.products.getCardsList({
        settings: {
          filter: { textSearch: VENDOR_CODE, withPhoto: WITH_PHOTO_FILTER.ALL },
          cursor: { limit: 10 }
        }
      });
      const card = list.cards?.find(c => c.vendorCode === VENDOR_CODE);
      if (card?.nmID) {
        this.nmId = card.nmID;
        this.chrtId = card.sizes?.[0]?.chrtID;
      } else {
        await sleep(30_000);
      }
    }
    if (!this.nmId || !this.chrtId) throw new Error('Card not created yet');
    console.log(`✓ Product created: nmID ${this.nmId}\n`);
  }

  // Phase 2: Inventory
  private async setupInventory() {
    console.log('Phase 2: Inventory Setup');
    const warehouses = await sdk.products.warehouses();
    const warehouse = warehouses.find(w => w.deliveryType === 1 && !w.isDeleting);
    if (!warehouse?.id) throw new Error('No FBS warehouse found');
    this.warehouseId = warehouse.id;

    const before = await sdk.products.getStocks(warehouse.id, { chrtIds: [this.chrtId!] });
    this.previousStock = before.stocks?.[0]?.amount ?? 0;

    // ⚠️ Sets real stock
    await sdk.products.updateStock(warehouse.id, {
      stocks: [{ chrtId: this.chrtId!, amount: INITIAL_STOCK }]
    });
    console.log(`✓ Stock set to ${INITIAL_STOCK} at warehouse ${warehouse.id}\n`);
  }

  // Phase 3: Orders
  private async processOrders() {
    console.log('Phase 3: Order Processing');
    const { orders = [] } = await sdk.ordersFBS.getOrdersNew();
    this.orderIds = orders
      .filter(o => o.nmId === this.nmId && o.warehouseId === this.warehouseId)
      .map(o => o.id!)
      .slice(0, 100);

    if (this.orderIds.length === 0) {
      console.log('ℹ️  No new orders for this product yet\n');
      return;
    }

    const supply = await sdk.ordersFBS.createSupply({ name: `Supply ${VENDOR_CODE}` });
    await sdk.ordersFBS.addOrdersToSupply(supply.id!, { orders: this.orderIds });
    await sdk.ordersFBS.createOrdersSticker(
      { type: 'png', width: 58, height: 40 },
      { orders: this.orderIds }
    );
    // ⚠️ Hands the supply over; cannot be undone
    await sdk.ordersFBS.updateSuppliesDeliver(supply.id!);
    console.log(`✓ ${this.orderIds.length} orders shipped in supply ${supply.id}\n`);
  }

  // Phase 4: Finances
  private async verifyFinances() {
    console.log('Phase 4: Financial Verification');
    const balance = await sdk.finances.getAccountBalance();
    console.log(`  Balance: ${balance.current ?? 0} ${balance.currency ?? ''}`);
    console.log(`  Available for withdrawal: ${balance.for_withdraw ?? 0}`);

    if (this.orderIds.length > 0) {
      const dateTo = new Date();
      const dateFrom = new Date(dateTo.getTime() - 30 * 24 * 60 * 60 * 1000);
      const rows = await sdk.finances.getSalesReportsDetailed({
        dateFrom: toDate(dateFrom),
        dateTo: toDate(dateTo),
        rrdId: 0
      });
      const forPay = rows
        .filter(r => r.orderId !== undefined && this.orderIds.includes(r.orderId))
        .reduce((sum, r) => sum + parseMoneyAmount(r.forPay), 0);
      console.log(`  For pay for our orders (reported so far): ${forPay}`);
    }
    console.log('✓ Financial check complete\n');
  }

  // Phase 5: Analytics
  private async showAnalytics() {
    console.log('Phase 5: Analytics');
    const end = new Date();
    const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);

    const funnel = await sdk.analytics.getSalesFunnelProducts({
      selectedPeriod: { start: toDate(start), end: toDate(end) },
      nmIds: [this.nmId!]
    });

    const stats = funnel.products?.[0]?.statistic.selected;
    if (stats) {
      console.log(`  Card views: ${stats.openCount}`);
      console.log(`  Added to cart: ${stats.cartCount}`);
      console.log(`  Orders: ${stats.orderCount} (sum ${stats.orderSum})`);
      console.log(`  Buyouts: ${stats.buyoutCount}`);
    } else {
      console.log('  No analytics data for this card yet');
    }
    console.log('');
  }

  // Rollback: undo what this run changed. Shipped orders cannot be undone.
  private async rollback() {
    console.log('\n🔄 Rolling back...');

    if (this.warehouseId && this.chrtId && this.previousStock !== undefined) {
      try {
        await sdk.products.updateStock(this.warehouseId, {
          stocks: [{ chrtId: this.chrtId, amount: this.previousStock }]
        });
        console.log(`✓ Stock restored to ${this.previousStock}`);
      } catch (error) {
        console.error('Failed to restore stock:', error);
      }
    }

    if (this.cardCreatedHere && this.nmId && this.orderIds.length === 0) {
      try {
        await sdk.products.createDeleteTrash({ nmIDs: [this.nmId] });
        console.log(`✓ Card ${this.nmId} moved to trash`);
      } catch (error) {
        console.error('Failed to move the card to trash:', error);
      }
    }
  }
}

new ECommerceWorkflow().run();
```

### Run It

```bash
# Set your API key
export WB_API_KEY='your_api_key_here'

# Run the integration
npx tsx integration.ts
```

---

## Error Handling Across Modules

### Cross-Module Transaction Pattern

Record an undo action after each successful write, and run them in reverse order if a later step fails. Only add undo actions for changes that can really be undone: stock can be set back and a card can be moved to trash, but a handed-over supply cannot be reverted, and cancelling a customer's order is a business decision, not an automatic rollback.

```typescript
async function handleCrossModuleTransaction(warehouseId: number, chrtId: number, nmId: number) {
  const rollbackActions: Array<() => Promise<unknown>> = [];

  try {
    // Step 1: Set inventory, remembering the previous amount
    const before = await sdk.products.getStocks(warehouseId, { chrtIds: [chrtId] });
    const previous = before.stocks?.[0]?.amount ?? 0;
    await sdk.products.updateStock(warehouseId, { stocks: [{ chrtId, amount: 100 }] });
    rollbackActions.push(() =>
      sdk.products.updateStock(warehouseId, { stocks: [{ chrtId, amount: previous }] })
    );

    // Step 2: Confirm new orders for the card
    const { orders = [] } = await sdk.ordersFBS.getOrdersNew();
    const orderIds = orders
      .filter(o => o.nmId === nmId && o.warehouseId === warehouseId)
      .map(o => o.id!)
      .slice(0, 100);

    if (orderIds.length > 0) {
      const supply = await sdk.ordersFBS.createSupply({ name: 'Integration supply' });
      // An empty supply can be deleted; once orders are added it stays
      rollbackActions.push(() => sdk.ordersFBS.deleteSupply(supply.id!));
      await sdk.ordersFBS.addOrdersToSupply(supply.id!, { orders: orderIds });
      rollbackActions.pop();
    }

    // All succeeded
    return { success: true, orderIds };

  } catch (error) {
    console.error('Transaction failed, rolling back...');

    // Execute rollback in reverse order
    for (const rollback of rollbackActions.reverse()) {
      try {
        await rollback();
      } catch (rollbackError) {
        console.error('Rollback failed:', rollbackError instanceof Error ? rollbackError.message : rollbackError);
      }
    }

    throw error;
  }
}
```

---

## Best Practices

### 1. State Management

```typescript
import { writeFileSync } from 'node:fs';

class WorkflowState {
  private state = new Map<string, unknown>();

  set(key: string, value: unknown) {
    this.state.set(key, value);
    this.persist(); // Save to disk/database
  }

  get<T>(key: string): T | undefined {
    return this.state.get(key) as T | undefined;
  }

  private persist() {
    writeFileSync('workflow-state.json', JSON.stringify(Object.fromEntries(this.state)));
  }
}
```

Persist IDs such as `nmID`, `chrtID`, supply ID and order IDs, so that a restarted run continues instead of creating a second card.

### 2. Retry Logic for Critical Operations

The SDK already retries reads on transient failures and retries any request after a `429`. It does not repeat writes after a network or server failure (unless you enable `retryConfig.retryWrites`), because the first attempt may have gone through. Wrap reads freely; for writes, check the current state before repeating:

```typescript
async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt === maxRetries) throw error;

      console.log(`Attempt ${attempt} failed, retrying...`);
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }

  throw new Error('Should never reach here');
}

// Safe: a read
const balance = await retryOperation(() => sdk.finances.getAccountBalance());
```

### 3. Comprehensive Logging

```typescript
class WorkflowLogger {
  log(phase: string, message: string, data?: unknown) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${phase}] ${message}`);

    if (data) {
      console.log('  Data:', JSON.stringify(data, null, 2));
    }

    // Also log to file or monitoring service
  }

  error(phase: string, error: Error, context?: unknown) {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] [${phase}] ERROR: ${error.message}`);

    if (context) {
      console.error('  Context:', JSON.stringify(context, null, 2));
    }

    // Send to error tracking service
  }
}
```

---

## Next Steps

Congratulations! You've mastered multi-module integration. Continue your journey:

1. **[Best Practices Guide](../../guides/best-practices.md)** - Production-ready patterns
2. **[Performance Tuning](../../guides/performance.md)** - Optimize for scale
3. **[API Reference](../../api/)** - Complete SDK documentation
4. **[Examples](../../examples/)** - More integration patterns

---

## Key Takeaways

✅ Multi-module workflows require careful coordination
✅ Always maintain state for error recovery
✅ Stock is set per size (`chrtID`) and warehouse; keep it in sync with your own system
✅ Orders come from customers; your code confirms and ships them
✅ Sales reports confirm the payment flow, with a delay
✅ Analytics provide visibility into the whole funnel
✅ Roll back only what can really be undone
✅ Logging is critical for debugging complex flows

---

[← Back to Getting Started](../index.md) | [Documentation Home](../../index.md)

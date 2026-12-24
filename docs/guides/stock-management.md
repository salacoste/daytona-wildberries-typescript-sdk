# Stock Management Guide

Use the Wildberries SDK to manage stock at seller warehouses and track stock at WB warehouses.

## Overview

- List, create, update or delete seller warehouses.
- Read and update stock by size ID at a seller warehouse.
- Request a report on stock at WB warehouses.
- Compare stock levels with an external system before applying changes.

---

## Quick Start

Use the numeric size ID from the product card's `sizes[].chrtID`.
Use `chrtIds` for reads and deletions and `chrtId` for updates and response items.
Select a seller warehouse with `sdk.products.warehouses()`. Verify the warehouse,
size and quantity before writing. Omit `confirmedAmount` for a read-only call.
The function returns the previous amount and skips writes if it is unknown.

```typescript
import type { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

async function checkStock(
  sdk: WildberriesSDK,
  warehouseId: number,
  chrtId: number,
  confirmedAmount?: number
) {
  const { stocks } = await sdk.products.getStocks(warehouseId, { chrtIds: [chrtId] });
  const previous = stocks?.find(item => item.chrtId === chrtId)?.amount;
  if (confirmedAmount !== undefined && previous !== undefined && confirmedAmount !== previous) {
    await sdk.products.updateStock(warehouseId, {
      stocks: [{ chrtId, amount: confirmedAmount }]
    });
  }
  return previous;
}
```

---

## Fulfillment models and stock management

| Model | Where products are stored | Who manages stock |
|-------|---------------------------|-------------------|
| **FBW** | WB warehouse | WB tracks stock automatically |
| **FBS** | Seller warehouse | The seller updates stock through the API |
| **DBS** | Seller warehouse | The seller updates stock through the API and delivers orders |

### SDK modules

| Task | Module | Methods |
|------|--------|---------|
| Find a seller warehouse | `sdk.products` | `warehouses()` |
| Manage seller stock by size | `sdk.products` | `getStocks()`, `updateStock()`, `deleteStock()` |
| Request a grouped WB warehouse report | `sdk.reports` | `warehouseRemains()` starts a report task |
| Read the legacy WB stock feed | `sdk.reports` | `getSupplierStocks()` returns a page of records |

---

## Seller warehouses (FBS)

### List seller warehouses

```typescript
/**
 * List all seller warehouses and print their details.
 */
async function getSellerWarehouses(sdk: WildberriesSDK) {
  const warehouses = await sdk.products.warehouses();

  for (const wh of warehouses) {
    console.log(`ID: ${wh.id}`);
    console.log(`  Name: ${wh.name}`);
    console.log(`  WB office ID: ${wh.officeId}`);
    console.log(`  Cargo type: ${wh.cargoType}`);
    console.log(`  Delivery type: ${wh.deliveryType}`);
  }

  return warehouses;
}
```

### Create a seller warehouse

```typescript
/**
 * Create a seller warehouse and return its ID.
 */
async function createWarehouse(
  sdk: WildberriesSDK,
  name: string,
  officeId: number
) {
  const result = await sdk.products.createWarehouse({
    name,
    officeId
  });

  console.log(`Created warehouse with ID: ${result.id}`);
  return result.id;
}
```

### Update or delete a seller warehouse

The examples define two independent functions. Choose the operation you need
and pass the `warehouseId` from the seller warehouse list.

**Update.** Call `updateSellerWarehouse` to change the warehouse name and its
associated WB office. Verify both `warehouseId` and `officeId` before calling it.

```typescript
async function updateSellerWarehouse(
  sdk: WildberriesSDK,
  warehouseId: number,
  name: string,
  officeId: number
) {
  if (!Number.isSafeInteger(warehouseId) || warehouseId <= 0) {
    throw new RangeError('Enter the seller warehouse ID as a positive integer');
  }
  await sdk.products.updateWarehouse(warehouseId, { name, officeId });
}
```

**Delete.** Calling `deleteSellerWarehouse` removes the warehouse itself.
Check the warehouse name and ID in the selected seller account before you call it.

```typescript
async function deleteSellerWarehouse(sdk: WildberriesSDK, warehouseId: number) {
  if (!Number.isSafeInteger(warehouseId) || warehouseId <= 0) {
    throw new RangeError('Enter the seller warehouse ID as a positive integer');
  }
  await sdk.products.deleteWarehouse(warehouseId);
}
```

---

## Stock at a seller warehouse

### Read stock by size ID

```typescript
async function getStocksBySize(
  sdk: WildberriesSDK,
  warehouseId: number,
  chrtIds: number[]
) {
  const stockMap = new Map<number, number>();
  for (let i = 0; i < chrtIds.length; i += 1000) {
    const result = await sdk.products.getStocks(warehouseId, {
      chrtIds: chrtIds.slice(i, i + 1000)
    });
    for (const item of result.stocks ?? []) {
      if (item.chrtId !== undefined && item.amount !== undefined) {
        stockMap.set(item.chrtId, item.amount);
      }
    }
  }
  return stockMap;
}
```

### Update stock in batches

```typescript
interface StockUpdate {
  chrtId: number;
  amount: number;
}

/**
 * Update stock for up to 1,000 sizes per request.
 */
async function updateStocks(
  sdk: WildberriesSDK,
  warehouseId: number,
  updates: StockUpdate[]
) {
  const BATCH_SIZE = 1000;

  for (let i = 0; i < updates.length; i += BATCH_SIZE) {
    const batch = updates.slice(i, i + BATCH_SIZE);

    await sdk.products.updateStock(warehouseId, {
      stocks: batch
    });

    console.log(`Updated ${Math.min(i + BATCH_SIZE, updates.length)} / ${updates.length}`);

    // Wait one second between batches.
    if (i + BATCH_SIZE < updates.length) {
      await new Promise(r => setTimeout(r, 1000));
    }
  }
}
```

### Delete stock records

Deleting a record is irreversible. To keep the record with zero units, send
`{ chrtId: 12345678, amount: 0 }` to `updateStocks` in the updates array instead.

```typescript
async function deleteStocks(
  sdk: WildberriesSDK,
  warehouseId: number,
  chrtIds: number[]
) {
  if (chrtIds.length < 1 || chrtIds.length > 1000) {
    throw new RangeError('Select 1–1,000 size IDs for deletion');
  }
  await sdk.products.deleteStock(warehouseId, { chrtIds });
}
```

---

## Stock reports for WB warehouses (FBW)

### Stock records with `getSupplierStocks`

For current WB warehouse stock, use `sdk.analytics.getWbWarehousesStock()`.
The examples that call `getWBStocks` illustrate the legacy statistics feed
and its 30-minute refresh interval. The helper passes the last row's full
`lastChangeDate` as `dateFrom` for the next page and stops on an empty response.

```typescript
/**
 * Fetch all pages of WB warehouse stock records.
 */
async function getWBStocks(
  sdk: WildberriesSDK,
  dateFrom: string
) {
  const allStocks: StocksItem[] = [];
  let currentDate = dateFrom;
  while (true) {
    const stocks = await sdk.reports.getSupplierStocks({ dateFrom: currentDate });
    if (!stocks.length) break;

    const next = stocks[stocks.length - 1].lastChangeDate;
    if (!next || next === currentDate) throw new Error('Invalid lastChangeDate');
    for (const stock of stocks) allStocks.push(stock);
    currentDate = next;
    await new Promise(resolve => setTimeout(resolve, 61_000));
  }

  return allStocks;
}
```

### `StocksItem` fields

```typescript
interface StocksItem {
  lastChangeDate?: string;    // Last update timestamp
  warehouseName?: string;     // WB warehouse name
  supplierArticle?: string;   // Seller article number
  nmId?: number;              // WB product ID
  barcode?: string;           // Barcode
  quantity?: number;          // Units available for sale
  inWayToClient?: number;     // Units in transit to customers
  inWayFromClient?: number;   // Units in transit from customers
  quantityFull?: number;      // Total unsold units, including those in transit
  category?: string;          // Category
  subject?: string;           // Product type
  brand?: string;             // Brand
  techSize?: string;          // Size
  Price?: number;             // Price
  Discount?: number;          // Discount
  isSupply?: boolean;         // Supply contract flag (internal)
  isRealization?: boolean;    // Sales contract flag (internal)
  SCCode?: string;            // Contract code (internal)
}
```

### Grouped reports with `warehouseRemains`

Create a report task and poll its status every five seconds. This example
requests Russian report labels with `locale: 'ru'` and groups stock by brand,
product type, WB product ID, barcode and size.

In 7.0.0, check the status string. The release after 7.0.0 adds the
`ReportTaskStatus` type. Keep polling while the status is `new` or `processing`.
Download the report only when the status is `done`. Stop if the task is
`purged` or `canceled`.

```typescript
/**
 * Download a grouped stock report for WB warehouses.
 */
async function getDetailedWarehouseRemains(
  sdk: WildberriesSDK
) {
  // 1. Create the report task.
  const task = await sdk.reports.warehouseRemains({
    locale: 'ru',
    groupByBrand: true,
    groupBySubject: true,
    groupByNm: true,
    groupByBarcode: true,
    groupBySize: true
  });

  const taskId = task.data?.taskId;
  if (!taskId) throw new Error('Missing report task ID');

  console.log(`Created report task: ${taskId}`);

  // 2. Poll up to 60 times and download the completed report.
  for (let attempt = 0; attempt < 60; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    const { data } = await sdk.reports.getWarehouseRemainsTaskStatus(taskId);
    const status = data?.status;
    if (status === 'done') {
      return sdk.reports.downloadWarehouseRemainsReport(taskId);
    }
    if (status !== 'new' && status !== 'processing') {
      throw new Error(`Task ${taskId}: ${status ?? 'unknown status'}`);
    }
  }
  throw new Error(`Task ${taskId} timeout`);
}
```

---

## Stock analysis

### Summary by warehouse

The summary ranks warehouses by units available for sale. Each warehouse
counts a distinct `nmId` once in `uniqueProducts`, even across multiple sizes.
Every row contributes to `totalItems` and the unit totals. Rows without an
`nmId` are excluded only from `uniqueProducts`.

```typescript
interface WarehouseStockSummary {
  warehouseName: string;
  totalItems: number;
  totalQuantity: number;
  inWayToClient: number;
  inWayFromClient: number;
  uniqueProducts: number;
}

async function getStockSummaryByWarehouse(
  sdk: WildberriesSDK,
  dateFrom: string
): Promise<WarehouseStockSummary[]> {
  const stocks = await getWBStocks(sdk, dateFrom);

  type WarehouseTotals = Omit<WarehouseStockSummary, 'uniqueProducts'> & {
    productIds: Set<number>;
  };
  const warehouseMap = new Map<string, WarehouseTotals>();

  for (const item of stocks) {
    const whName = item.warehouseName || 'Unknown';

    let summary = warehouseMap.get(whName);
    if (!summary) {
      summary = {
        warehouseName: whName,
        totalItems: 0,
        totalQuantity: 0,
        inWayToClient: 0,
        inWayFromClient: 0,
        productIds: new Set<number>()
      };
      warehouseMap.set(whName, summary);
    }

    summary.totalItems++;
    summary.totalQuantity += item.quantity || 0;
    summary.inWayToClient += item.inWayToClient || 0;
    summary.inWayFromClient += item.inWayFromClient || 0;
    if (item.nmId !== undefined) summary.productIds.add(item.nmId);
  }

  return Array.from(warehouseMap.values())
    .map(({ productIds, ...totals }) => ({ ...totals, uniqueProducts: productIds.size }))
    .sort((a, b) => b.totalQuantity - a.totalQuantity);
}

// Example usage
const summary = await getStockSummaryByWarehouse(sdk, '2024-01-01');

console.log('=== Stock by warehouse ===');
summary.forEach(s => {
  console.log(`${s.warehouseName}:`);
  console.log(`  Units available for sale: ${s.totalQuantity}`);
  console.log(`  Units in transit to customers: ${s.inWayToClient}`);
  console.log(`  Units in transit from customers: ${s.inWayFromClient}`);
  console.log(`  Stock records: ${s.totalItems}`);
  console.log(`  Unique products: ${s.uniqueProducts}`);
});
```

### Low-stock items

```typescript
interface LowStockItem {
  nmId: number;
  supplierArticle: string;
  barcode: string;
  quantity: number;
  brand: string;
  subject: string;
}

async function getLowStockItems(
  sdk: WildberriesSDK,
  dateFrom: string,
  threshold: number = 10
): Promise<LowStockItem[]> {
  const stocks = await getWBStocks(sdk, dateFrom);

  return stocks
    .filter(item => (item.quantity || 0) <= threshold && (item.quantity || 0) > 0)
    .map(item => ({
      nmId: item.nmId || 0,
      supplierArticle: item.supplierArticle || '',
      barcode: item.barcode || '',
      quantity: item.quantity || 0,
      brand: item.brand || '',
      subject: item.subject || ''
    }))
    .sort((a, b) => a.quantity - b.quantity);
}

// Example usage
const lowStock = await getLowStockItems(sdk, '2024-01-01', 5);

console.log('=== Low stock (1–5 units) ===');
lowStock.forEach(item => {
  console.log(`nm_id=${item.nmId} | ${item.supplierArticle} | ${item.quantity} units`);
});
```

### Out-of-stock items

This filter treats a missing quantity as zero.

```typescript
async function getOutOfStockItems(
  sdk: WildberriesSDK,
  dateFrom: string
) {
  const stocks = await getWBStocks(sdk, dateFrom);

  return stocks
    .filter(item => (item.quantity || 0) === 0)
    .map(item => ({
      nmId: item.nmId || 0,
      supplierArticle: item.supplierArticle || '',
      barcode: item.barcode || '',
      brand: item.brand || '',
      subject: item.subject || '',
      warehouseName: item.warehouseName || ''
    }));
}
```

---

## External inventory systems

### Sync with an external system

Map each external item to a numeric `chrtId` first. This example uses
`getStocksBySize` and `updateStocks` above. It skips sizes with unknown stock
and returns the proposed changes by default. Pass `true` as the last argument
only after reviewing the data.

```typescript
interface ExternalStockItem {
  chrtId: number;
  quantity: number;
}

async function syncStocksFromExternalSystem(
  sdk: WildberriesSDK,
  warehouseId: number,
  externalStocks: ExternalStockItem[],
  applyChanges = false
) {
  const updates: StockUpdate[] = [];
  if (externalStocks.length === 0) return updates;

  const chrtIds = externalStocks.map(item => item.chrtId);
  const current = await getStocksBySize(sdk, warehouseId, chrtIds);
  for (const { chrtId, quantity } of externalStocks) {
    const amount = current.get(chrtId);
    if (amount !== undefined && amount !== quantity) {
      updates.push({ chrtId, amount: quantity });
    }
  }

  if (applyChanges && updates.length > 0) {
    await updateStocks(sdk, warehouseId, updates);
  }
  return updates;
}
```

### Update stock from a webhook

```typescript
/**
 * Apply the new quantity from an external stock change event.
 */
async function handleStockChangeWebhook(
  sdk: WildberriesSDK,
  warehouseId: number,
  event: {
    chrtId: number;
    newQuantity: number;
    timestamp: string;
  }
) {
  try {
    await sdk.products.updateStock(warehouseId, {
      stocks: [{
        chrtId: event.chrtId,
        amount: event.newQuantity
      }]
    });

    console.log(`[${event.timestamp}] ${event.chrtId}: updated to ${event.newQuantity}`);
    return { success: true };
  } catch (error) {
    console.error(`Failed to update stock for size ${event.chrtId}:`, error);
    return { success: false, error };
  }
}
```

---

## Rate Limits

| Method | Limit | Period |
|-------|-------|----------|
| `warehouses()` | 300 requests | 1 minute |
| `getStocks()` | 300 requests | 1 minute |
| `updateStock()` | 300 requests | 1 minute |
| `deleteStock()` | 10 requests | 1 minute |
| `getSupplierStocks()` | 1 request | 1 minute |
| `warehouseRemains()` | 1 request | 1 minute |

---

## Best Practices

### 1. Batch stock updates

Pass the full array of `{ chrtId, amount }` items to `updateStocks` above.
It sends every batch of up to 1,000 sizes, including the final partial batch.

### 2. Cache stock records

This cache stores one page per `dateFrom` value for 30 minutes.

```typescript
class StockCache {
  private cache = new Map<string, { data: any; expires: number }>();
  private TTL = 30 * 60 * 1000; // 30 minutes, matching the feed refresh interval

  async getStocks(sdk: WildberriesSDK, dateFrom: string) {
    const key = `stocks_${dateFrom}`;
    const cached = this.cache.get(key);

    if (cached && Date.now() < cached.expires) {
      return cached.data;
    }

    const data = await sdk.reports.getSupplierStocks({ dateFrom });
    this.cache.set(key, { data, expires: Date.now() + this.TTL });

    return data;
  }
}
```

### 3. Handle update errors

```typescript
async function safeUpdateStock(
  sdk: WildberriesSDK,
  warehouseId: number,
  stocks: StockUpdate[]
): Promise<{ success: boolean; error?: string }> {
  try {
    await sdk.products.updateStock(warehouseId, { stocks });
    return { success: true };
  } catch (error) {
    if (!(error instanceof Error && 'statusCode' in error)) throw error;
    if (error.statusCode === 429) {
      // Wait one minute before retrying a rate-limited request.
      await new Promise(r => setTimeout(r, 60000));
      return safeUpdateStock(sdk, warehouseId, stocks);
    }

    if (error.statusCode === 400) {
      // Log the invalid batch and return a validation error.
      console.error('Invalid stock data:', stocks);
      return { success: false, error: 'validation' };
    }

    throw error;
  }
}
```

---

## Related guides and API references

- [Reports Module Guide](./reports-module.md) covers `warehouseRemains` and `paidStorage`.
- [Storage Fees Integration](./storage-fees-integration.md) explains how to work with storage charges.
- [ProductsModule API reference](/api/classes/ProductsModule)
- [ReportsModule API reference](/api/classes/ReportsModule)

---

[← Back to Guides](./index.md)

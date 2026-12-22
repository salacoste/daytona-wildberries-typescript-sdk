# Reports Module Guide

Complete guide to the Reports module (`sdk.reports`): stock levels, orders and sales, and the
async warehouse-remains, paid-acceptance and paid-storage reports.

## Overview

The module exposes 25 methods split across two WB APIs:

- **Statistics API** (`statistics-api.wildberries.ru`) — three synchronous feeds: stock levels,
  orders, sales and returns. Data is refreshed every 30 minutes.
- **Seller Analytics API** (`seller-analytics-api.wildberries.ru`) — reports that WB generates
  on demand (`create task → poll status → download`) plus a set of synchronous analytics reports.

| Group | Methods |
|-------|---------|
| Statistics feeds | `getSupplierStocks()`, `getSupplierOrders()`, `getSupplierSales()` |
| Async reports | `warehouseRemains()`, `paidStorage()`, `acceptanceReport()` — each with a `…TaskStatus()` and a `download…()` method |
| Deductions and penalties | `getAnalyticsAntifraudDetails()`, `getAnalyticsGoodsLabeling()`, `getMeasurementPenalties()`, `getWarehouseMeasurementsV2()`, `getDeductions()` |
| Sales analytics | `getBrandShareBrands()`, `getBrandShareParentSubjects()`, `getAnalyticsBrandShare()`, `getAnalyticsRegionSale()` (deprecated) |
| Catalog status | `getBannedProductsBlocked()`, `getBannedProductsShadowed()` (deprecated) |
| Compliance and returns | `createAnalyticsExciseReport()`, `getAnalyticsV1GoodsReturn()` |

> **Inbound shipments.** WB removed the inbound-shipments statistics endpoint
> (`GET /api/v1/supplier/incomes`) on 11 March 2026, so the SDK has no method for it. For data about
> accepted shipments use the async paid-acceptance report (`acceptanceReport()`), described in
> [section 5](#5-acceptance-report-paid-acceptance). It is not a one-to-one replacement: it carries
> quantities and acceptance amounts per shipment, not the full shipment ledger of the old feed.

---

## Prerequisites

- An API key with access to the report category. Without it the call fails with
  `AuthenticationError` (401/403) — the same error as for an invalid key.
- Statistics feeds keep orders and sales for **90 days** from the order date; older data is no
  longer available.
- The SDK enforces every report's rate limit automatically — a call that would exceed it waits in
  the queue and then proceeds. Plan for a call to take longer than the network round trip.

---

## Quick Start

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Stock levels changed since the given moment
const stocks = await sdk.reports.getSupplierStocks({ dateFrom: '2026-12-01T00:00:00+03:00' });

// Sales and returns since the given moment
const sales = await sdk.reports.getSupplierSales({ dateFrom: '2026-12-01T00:00:00+03:00' });

// Async report: create the task, then poll and download (see section 3)
const task = await sdk.reports.warehouseRemains({ groupByNm: true });
console.log(`Task created: ${task.data?.taskId}`);
```

---

## 1. Stock Levels (`getSupplierStocks()`)

Returns one row per barcode per warehouse with the quantity available for sale.

| Fact | Value |
|------|-------|
| Endpoint | `GET /api/v1/supplier/stocks` |
| Refresh | Every 30 minutes |
| Rows per response | Up to 60,000 — larger catalogues need several requests |
| Rate limit | 1 request per minute, burst 1 |

```typescript
import type { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
import type { StocksItem } from 'daytona-wildberries-typescript-sdk/reports';

async function getAllStocks(sdk: WildberriesSDK): Promise<StocksItem[]> {
  const all: StocksItem[] = [];
  let dateFrom: string | undefined = '2026-12-01T00:00:00+03:00';
  let pages = 0;

  // An empty array means everything is already loaded
  while (pages < 20) {
    const page = await sdk.reports.getSupplierStocks(dateFrom ? { dateFrom } : undefined);
    if (page.length === 0) break;

    all.push(...page);
    pages++;

    // Next page: pass the lastChangeDate of the last row back, in full
    dateFrom = page[page.length - 1].lastChangeDate;
    if (!dateFrom) break;
  }

  return all;
}
```

```typescript
const stocks = await getAllStocks(sdk);

const totalQuantity = stocks.reduce((sum, s) => sum + (s.quantity ?? 0), 0);
console.log(`Rows: ${stocks.length}, units available for sale: ${totalQuantity}`);

// Stock that is reserved or already in transit is listed separately
for (const s of stocks) {
  console.log(
    `${s.supplierArticle} / ${s.techSize} @ ${s.warehouseName}: ` +
      `free ${s.quantity ?? 0}, to client ${s.inWayToClient ?? 0}, ` +
      `from client ${s.inWayFromClient ?? 0}, total ${s.quantityFull ?? 0}`
  );
}
```

Key fields of `StocksItem` — every field is optional, so use `??` when aggregating:

| Field | Meaning |
|-------|---------|
| `lastChangeDate` | When the row was last updated; also the `dateFrom` cursor for the next page |
| `quantity` | Units available for sale (can be added to a cart) |
| `quantityFull` | Everything the warehouse holds for you (`quantity` + in transit) |
| `inWayToClient` / `inWayFromClient` | Units on the way to / from the customer |
| `warehouseName`, `nmId`, `barcode`, `supplierArticle`, `techSize` | Identifiers |
| `Price`, `Discount` | Price and seller discount of the row |

---

## 2. Orders and Sales (`getSupplierOrders()`, `getSupplierSales()`)

Both feeds have the same shape: one row = one order = one assembly task = one unit of goods.

| Fact | Orders | Sales |
|------|--------|-------|
| Endpoint | `GET /api/v1/supplier/orders` | `GET /api/v1/supplier/sales` |
| Refresh | Every 30 minutes | Every 30 minutes |
| Retention | 90 days | 90 days |
| Rows per response | Up to 80,000 | Up to 80,000 |
| Rate limit | 1 request per minute, burst 1 | 1 request per minute, burst 1 |

### The `flag` parameter

| `flag` | Which date `dateFrom` is compared with | Use it for |
|-------|----------------------------------------|------------|
| `0` or omitted | `lastChangeDate` | Incremental sync: everything created, cancelled or changed since the last run |
| `1` | `date` | Reporting by order or sale date |

When no timezone is given in `dateFrom`, Moscow time (UTC+3) is assumed — pass an explicit offset.

```typescript
import type { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
import type { OrdersItem } from 'daytona-wildberries-typescript-sdk/reports';

// Incremental: orders changed since the last sync
const orders: OrdersItem[] = await sdk.reports.getSupplierOrders({
  dateFrom: '2026-12-01T00:00:00+03:00'
});

let cancelled = 0;
const byWarehouse = new Map<string, number>();

for (const order of orders) {
  if (order.isCancel) cancelled++;

  const warehouse = order.warehouseName ?? 'unknown';
  byWarehouse.set(warehouse, (byWarehouse.get(warehouse) ?? 0) + 1);
}

console.log(`Orders: ${orders.length}, cancelled: ${cancelled}`);
for (const [warehouse, count] of byWarehouse) {
  console.log(`  ${warehouse}: ${count}`);
}
```

### Sales and returns

The sales feed lists sales **and** returns. Tell them apart by the `saleID` prefix: `S…` is a sale,
`R…` is a return to a WB warehouse.

```typescript
import type { SalesItem } from 'daytona-wildberries-typescript-sdk/reports';

const sales: SalesItem[] = await sdk.reports.getSupplierSales({
  dateFrom: '2026-12-01T00:00:00+03:00'
});

let salesCount = 0;
let returnsCount = 0;
let totalRevenue = 0;

for (const sale of sales) {
  const isReturn = sale.saleID?.startsWith('R') ?? false;

  if (isReturn) {
    returnsCount++;
  } else {
    salesCount++;
    totalRevenue += sale.forPay ?? 0;
  }
}

console.log(`Sales: ${salesCount}`);
console.log(`Returns: ${returnsCount}`);
console.log(`To be paid out to the seller: ${totalRevenue.toFixed(2)} RUB`);
```

Money fields of `SalesItem`: `totalPrice` (price before discounts), `priceWithDisc` (after the
seller discount), `finishedPrice` (what the customer paid), `forPay` (what WB pays the seller),
`paymentSaleAmount`, `discountPercent`, `spp`.

> **Prefer Order Feed for new work.** WB recommends the real-time `sdk.analytics.getOrderFeed()`
> over both feeds — it returns orders and buyouts with statuses, cancel reasons and a B2B flag.
> `GET /api/v1/supplier/orders` and `/sales` will be disabled in the future (no date announced yet).
>
> Since 2026-11-09 both feeds show ODC shipments across Russia under the dedicated warehouse name
> `Склад WB СГТ РФ`. `warehouseName` is a free-form string — do not match it against a hard-coded list.

---

## 3. Async Reports: Create → Poll → Download

Three reports are generated as a background task. The flow is always the same:

```text
create method({ dateFrom, dateTo })   →  CreateTaskResponse  { data: { taskId } }
get…TaskStatus(taskId)                →  GetTasksResponse    { data: { id, status } }
download…(taskId)                     →  report rows
```

| Step | Methods |
|------|---------|
| Create | `warehouseRemains()`, `paidStorage()`, `acceptanceReport()` |
| Status | `getWarehouseRemainsTaskStatus()`, `getPaidStorageTaskStatus()`, `getAcceptanceReportTaskStatus()` |
| Download | `downloadWarehouseRemainsReport()`, `downloadPaidStorageReport()`, `downloadAcceptanceReport()` |

`ReportTaskStatus` is a union of five values:

| Status | Meaning |
|--------|---------|
| `new` | Task is queued |
| `processing` | WB is generating the report |
| `done` | Report is ready — download it |
| `canceled` | Task was canceled — create a new one |
| `purged` | The finished report was deleted before it was downloaded — create a new one |

### Reusable helper

```typescript
import type { GetTasksResponse, ReportTaskStatus } from 'daytona-wildberries-typescript-sdk';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const FAILED: ReadonlySet<ReportTaskStatus> = new Set<ReportTaskStatus>(['canceled', 'purged']);

async function waitForReport<T>(
  getStatus: () => Promise<GetTasksResponse>,
  download: () => Promise<T>,
  { pollMs = 10_000, maxWaitMs = 10 * 60_000 } = {}
): Promise<T> {
  const deadline = Date.now() + maxWaitMs;

  while (Date.now() < deadline) {
    await sleep(pollMs);
    const status = (await getStatus()).data?.status;

    if (status === 'done') {
      return download();
    }
    if (status !== undefined && FAILED.has(status)) {
      throw new Error(`Report task ended with status "${status}"`);
    }
  }

  throw new Error(`Report task is not ready after ${maxWaitMs} ms`);
}
```

The status endpoints are limited to one request per 5 seconds — keep `pollMs` at 5,000 or higher.
The SDK queues faster polling instead of failing, so the loop only gets slower, never incorrect.

---

## 4. Warehouse Remains (`warehouseRemains()`)

Stock levels per product across all WB warehouses, with grouping and filters you can combine freely
in the same way as the report in the seller cabinet.

```typescript
// Group by NM article; groupBy* and filter* parameters can be combined in any combination
const task = await sdk.reports.warehouseRemains({
  locale: 'ru',
  groupByBrand: false,
  groupBySubject: false,
  groupBySa: false,
  groupByNm: true,
  groupByBarcode: false,
  groupBySize: false
});

const taskId = task.data?.taskId;
if (!taskId) {
  throw new Error('WB did not return a taskId');
}
```

```typescript
async function getWarehouseRemains(sdk: WildberriesSDK) {
  const task = await sdk.reports.warehouseRemains({ groupByNm: true });
  const taskId = task.data?.taskId;
  if (!taskId) throw new Error('WB did not return a taskId');

  return waitForReport(
    () => sdk.reports.getWarehouseRemainsTaskStatus(taskId),
    () => sdk.reports.downloadWarehouseRemainsReport(taskId)
  );
}
```

| Method | Rate limit |
|--------|------------|
| `warehouseRemains()` | 1 request per minute, burst 5 |
| `getWarehouseRemainsTaskStatus()` | 1 request per 5 seconds, burst 5 |
| `downloadWarehouseRemainsReport()` | 1 request per minute, burst 1 |

### Response structure

`downloadWarehouseRemainsReport()` returns `WarehouseRemainsDownloadItem[]`. Every field is optional.

```typescript
interface WarehouseRemainsDownloadItem {
  brand?: string;                    // Brand
  subjectName?: string;              // Subject
  vendorCode?: string;               // Seller article
  nmId?: number;                     // WB article
  barcode?: string;                  // Barcode
  techSize?: string;                 // Size
  volume?: number;                   // Volume, litres
  warehouses?: WarehouseQuantity[];  // Stock per warehouse
}

interface WarehouseQuantity {
  warehouseName?: string;            // Warehouse name
  quantity?: number;                 // Units
}
```

### Example: stock by warehouse

```typescript
const report = await getWarehouseRemains(sdk);

const byWarehouse = new Map<string, number>();
const unitsByProduct = new Map<number, number>();

for (const item of report) {
  let units = 0;

  for (const wh of item.warehouses ?? []) {
    const name = wh.warehouseName ?? 'unknown';
    byWarehouse.set(name, (byWarehouse.get(name) ?? 0) + (wh.quantity ?? 0));
    units += wh.quantity ?? 0;
  }

  if (item.nmId !== undefined) {
    unitsByProduct.set(item.nmId, (unitsByProduct.get(item.nmId) ?? 0) + units);
  }
}

console.log('=== Stock by warehouse ===');
for (const [warehouse, quantity] of byWarehouse) {
  console.log(`${warehouse}: ${quantity} units`);
}

// Products running low: fewer than 10 units left in total
const lowStock = [...unitsByProduct].filter(([, units]) => units < 10);
console.log(`\nProducts with low stock (<10): ${lowStock.length}`);
```

The report carries quantities only — no prices. To value the stock, fetch prices by article with
`sdk.products.createGoodsFilter({ nmList: [...] })` or take `Price` from `getSupplierStocks()`.

---

## 5. Acceptance Report (Paid Acceptance)

Quantities and amounts that WB charged for accepting your goods, per shipment. **Maximum 31 days per
request.** This is the report to use for inbound-shipment data now that the shipments statistics
endpoint is gone (see the note in [Overview](#overview)).

```typescript
async function getAcceptanceReport(
  sdk: WildberriesSDK,
  dateFrom: string,
  dateTo: string
) {
  const task = await sdk.reports.acceptanceReport({ dateFrom, dateTo });
  const taskId = task.data?.taskId;
  if (!taskId) throw new Error('WB did not return a taskId');

  return waitForReport(
    () => sdk.reports.getAcceptanceReportTaskStatus(taskId),
    () => sdk.reports.downloadAcceptanceReport(taskId)
  );
}
```

| Method | Rate limit |
|--------|------------|
| `acceptanceReport()` | 1 request per minute, burst 1 |
| `getAcceptanceReportTaskStatus()` | 1 request per 5 seconds, burst 1 |
| `downloadAcceptanceReport()` | 1 request per minute, burst 1 |

### Response structure

`downloadAcceptanceReport()` returns `AcceptanceReportDownloadItem[]`:

```typescript
interface AcceptanceReportDownloadItem {
  incomeId?: number;      // Shipment ID
  giCreateDate?: string;  // When the acceptance was created
  shkCreateDate?: string; // When the shipment label (ШК) was created
  nmID?: number;          // WB article — note the capital ID in this report
  subjectName?: string;   // Subject
  count?: number;         // Units accepted
  total?: number;         // Acceptance amount
}
```

### Example: accepted units per shipment

```typescript
const rows = await getAcceptanceReport(sdk, '2026-12-01', '2026-12-15');

const byShipment = new Map<number, { count: number; total: number }>();

for (const row of rows) {
  if (row.incomeId === undefined) continue;

  const agg = byShipment.get(row.incomeId) ?? { count: 0, total: 0 };
  agg.count += row.count ?? 0;
  agg.total += row.total ?? 0;
  byShipment.set(row.incomeId, agg);
}

for (const [incomeId, agg] of byShipment) {
  console.log(`Shipment ${incomeId}: ${agg.count} units, acceptance ${agg.total.toFixed(2)} RUB`);
}
```

`incomeId` here is the same number as the `incomeID` field in the orders and sales feeds — join on
it to see which orders arrived in which supply. For the state of a supply itself (planned, being
accepted, accepted) use `sdk.ordersFBW.listSupplies()` and `sdk.ordersFBW.getSupply()`.

---

## 6. Paid Storage (`paidStorage()`)

Line-by-line storage charges per product per warehouse per day. **Maximum 8 days per request.**

```typescript
async function getPaidStorageReport(
  sdk: WildberriesSDK,
  dateFrom: string,
  dateTo: string
) {
  const task = await sdk.reports.paidStorage({ dateFrom, dateTo });
  const taskId = task.data?.taskId;
  if (!taskId) throw new Error('WB did not return a taskId');

  return waitForReport(
    () => sdk.reports.getPaidStorageTaskStatus(taskId),
    () => sdk.reports.downloadPaidStorageReport(taskId)
  );
}
```

| Method | Rate limit |
|--------|------------|
| `paidStorage()` | 1 request per minute, burst 5 |
| `getPaidStorageTaskStatus()` | 1 request per 5 seconds, burst 5 |
| `downloadPaidStorageReport()` | 1 request per minute, burst 1 |

### Response structure

`downloadPaidStorageReport()` returns `ResponsePaidStorage` — a plain array of rows:

```typescript
interface PaidStorageItem {
  date?: string;               // Day the charge was calculated (or recalculated) for
  giId?: number;               // Supply ID
  officeId?: number;           // Warehouse ID
  warehouse?: string;          // Warehouse name
  warehouseCoef?: number;      // Warehouse coefficient
  nmId?: number;               // WB article
  chrtId?: number;             // Size ID of the article
  size?: string;               // Size
  barcode?: string;            // Barcode
  subject?: string;            // Subject
  brand?: string;              // Brand
  vendorCode?: string;         // Seller article
  volume?: number;             // Product volume
  calcType?: string;           // Calculation method
  warehousePrice?: number;     // Storage amount
  barcodesCount?: number;      // Units billed for that day
  palletPlaceCode?: number;    // Pallet slot code
  palletCount?: number;        // Number of pallets
  originalDate?: string;       // First calculation date when the charge was recalculated
  loyaltyDiscount?: number;    // Loyalty programme discount, RUB
}
```

### Example: top products by storage cost

```typescript
const rows = await getPaidStorageReport(sdk, '2026-12-01', '2026-12-07');

const byProduct = new Map<number, { subject: string; amount: number }>();

for (const row of rows) {
  if (row.nmId === undefined) continue;

  const agg = byProduct.get(row.nmId) ?? { subject: row.subject ?? 'unknown', amount: 0 };
  agg.amount += row.warehousePrice ?? 0;
  byProduct.set(row.nmId, agg);
}

const top = [...byProduct].sort((a, b) => b[1].amount - a[1].amount).slice(0, 20);

console.log('=== Top 20 products by storage cost ===');
top.forEach(([nmId, data], index) => {
  console.log(`${index + 1}. nmId=${nmId} | ${data.subject} | ${data.amount.toFixed(2)} RUB`);
});

const total = rows.reduce((sum, row) => sum + (row.warehousePrice ?? 0), 0);
console.log(`\nTOTAL for the period: ${total.toFixed(2)} RUB`);
```

---

## 7. Synchronous Analytics Reports

The remaining methods return data immediately — no task to poll.

| Method | What it returns | Window | Rate limit |
|--------|-----------------|--------|------------|
| `getAnalyticsAntifraudDetails({ date? })` | Deductions for self-purchases (report built weekly) | One week | 10 requests per 100 minutes |
| `getAnalyticsGoodsLabeling({ dateFrom, dateTo })` | Fines for missing mandatory labeling, with photos | Max 31 days | 1 request per minute, burst 10 |
| `createAnalyticsExciseReport({ dateFrom, dateTo }, data?)` | Operations with goods subject to mandatory marking | — | 10 requests per 30 minutes |
| `getBrandShareBrands()` | Brands usable in the brand-share report (sold in the last 90 days and in stock) | — | 1 request per minute, burst 10 |
| `getBrandShareParentSubjects({ locale?, brand, dateFrom, dateTo })` | Parent categories of a brand | Max 365 days | 1 request per 5 seconds, burst 20 |
| `getAnalyticsBrandShare({ parentId, brand, dateFrom, dateTo })` | The seller's brand share in sales | Max 365 days | 1 request per 5 seconds, burst 20 |
| `getBannedProductsBlocked({ sort, order })` | Blocked product cards with block reasons | — | 1 request per 10 seconds, burst 6 |
| `getAnalyticsV1GoodsReturn(params)` | Returns and item movements, paginated | Max 31 days | 1 request per minute, burst 1 |
| `getMeasurementPenalties({ dateTo, limit, dateFrom?, offset? })` | Deductions for understated package dimensions | — | 1 request per minute, burst 1 |
| `getWarehouseMeasurementsV2({ dateTo, limit, dateFrom?, offset? })` | Warehouse measurements of your goods | — | 1 request per minute, burst 1 |
| `getDeductions({ dateTo, limit, dateFrom?, offset?, sort?, order? })` | Deductions for item substitution and incorrect inclusions | — | 1 request per minute, burst 1 |

### Brand share: three calls in order

```typescript
// 1. Which brands can be reported on
const brands = await sdk.reports.getBrandShareBrands();
const brand = brands.data?.[0];
if (!brand) throw new Error('No brands available for the brand-share report');

// 2. Parent categories of that brand
const subjects = await sdk.reports.getBrandShareParentSubjects({
  brand,
  dateFrom: '2026-11-01',
  dateTo: '2026-11-30'
});

// 3. The report itself, one parent category at a time
const firstParentId = subjects.data?.[0]?.parentId;
if (firstParentId !== undefined) {
  const share = await sdk.reports.getAnalyticsBrandShare({
    parentId: firstParentId,
    brand,
    dateFrom: '2026-11-01',
    dateTo: '2026-11-30'
  });
  console.log(share.report);
}
```

### Pagination (`limit` + `offset`)

`getAnalyticsV1GoodsReturn()` and the three deduction reports are paginated with `limit` (up to
1000) and `offset`.

```typescript
// Active returns, first page. An empty window is HTTP 204 — the SDK treats it as an empty page
const page = await sdk.reports.getAnalyticsV1GoodsReturn({
  dateFrom: '2026-12-01',
  dateTo: '2026-12-15',
  status: 'active',   // 'active' or 'archive'
  limit: 1000,
  offset: 0
});

console.log(`Returns in the window: ${page.count}`);
for (const item of page.report) {
  console.log(item.srid, item.sku, item.returnStatus);
}

// Deductions, newest bonuses first
const deductions = await sdk.reports.getDeductions({
  dateTo: '2026-12-15',
  limit: 1000,
  sort: 'dtBonus',
  order: 'desc'
});
console.log(deductions.data?.reports);
```

The returns report replaces the goods-return report WB switched off on 26 October 2026. The details
are in [Returns Module](./returns-module.md).

---

## 8. Deprecated Methods

| Method | Status | Use instead |
|--------|--------|-------------|
| `getAnalyticsRegionSale()` | Disabled by WB on 2026-11-03 | `sdk.analytics.getOrderFeed()` aggregated by delivery geography — see [Region Sale → Order Feed](./region-sale-to-order-feed.md) |
| `getBannedProductsShadowed()` | Scheduled for removal on 2026-07-30 — treat as unavailable | `sdk.analytics.getItemRatingV2({ onlyShadowedNms: true })`; visibility is in `data.items[].isShadowed` |

Calling `getAnalyticsRegionSale()` prints a one-time deprecation warning.

---

## Summary Table of Methods

Limits are the values the SDK enforces (`src/config/reports-rate-limits.ts`).

| Method | Type | Window limit | Rate limit |
|--------|------|--------------|------------|
| `getSupplierStocks()` | Sync | 60,000 rows per response | 1/min, burst 1 |
| `getSupplierOrders()` | Sync | 90 days; 80,000 rows per response | 1/min, burst 1 |
| `getSupplierSales()` | Sync | 90 days; 80,000 rows per response | 1/min, burst 1 |
| `warehouseRemains()` | Async | — | 1/min, burst 5 |
| `acceptanceReport()` | Async | 31 days | 1/min, burst 1 |
| `paidStorage()` | Async | 8 days | 1/min, burst 5 |
| `getAnalyticsAntifraudDetails()` | Sync | 1 week | 10 per 100 min |
| `getAnalyticsGoodsLabeling()` | Sync | 31 days | 1/min, burst 10 |
| `createAnalyticsExciseReport()` | Sync | — | 10 per 30 min |
| `getBrandShareBrands()` | Sync | — | 1/min, burst 10 |
| `getBrandShareParentSubjects()` | Sync | 365 days | 1 per 5 s, burst 20 |
| `getAnalyticsBrandShare()` | Sync | 365 days | 1 per 5 s, burst 20 |
| `getBannedProductsBlocked()` | Sync | — | 1 per 10 s, burst 6 |
| `getAnalyticsV1GoodsReturn()` | Sync | 31 days | 1/min, burst 1 |
| `getMeasurementPenalties()` | Sync | — | 1/min, burst 1 |
| `getWarehouseMeasurementsV2()` | Sync | — | 1/min, burst 1 |
| `getDeductions()` | Sync | — | 1/min, burst 1 |
| `getAnalyticsRegionSale()` | Deprecated | — | 1 per 10 s, burst 5 |
| `getBannedProductsShadowed()` | Deprecated | — | 1 per 10 s, burst 6 |

The three `…TaskStatus()` methods allow 1 request per 5 seconds (burst 5, or burst 1 for the
acceptance report); the three `download…()` methods allow 1 request per minute (burst 1).

---

## Best Practices

### 1. Split long periods before creating a task

Async reports reject windows longer than their limit. Split the range first, then create one task per
chunk — the SDK spaces out the create calls for you.

```typescript
function* dateChunks(
  dateFrom: string,
  dateTo: string,
  chunkDays: number
): Generator<{ from: string; to: string }> {
  const end = new Date(`${dateTo}T00:00:00Z`);
  let current = new Date(`${dateFrom}T00:00:00Z`);

  while (current <= end) {
    const chunkEnd = new Date(current);
    chunkEnd.setUTCDate(chunkEnd.getUTCDate() + chunkDays - 1);

    const to = chunkEnd > end ? end : chunkEnd;

    yield {
      from: current.toISOString().split('T')[0],
      to: to.toISOString().split('T')[0]
    };

    current = new Date(to);
    current.setUTCDate(current.getUTCDate() + 1);
  }
}

// Paid storage allows at most 8 days per task — use 7 to leave a margin
for (const chunk of dateChunks('2026-11-01', '2026-11-30', 7)) {
  const rows = await getPaidStorageReport(sdk, chunk.from, chunk.to);
  console.log(`${chunk.from} – ${chunk.to}: ${rows.length} rows`);
}
```

### 2. Download as soon as the task is `done`

A finished report does not stay available forever — a task you poll too late ends up `purged`.
Create tasks right before you need them and download immediately.

### 3. Use `srid` as the order key

Both the orders and the sales feeds carry `srid`, the unique order ID. It equals `rid` in the
responses of the FBS assembly-task methods, which makes cross-module joins reliable. `gNumber`
groups rows of one customer cart.

### 4. Cache what changes rarely

`getBrandShareBrands()`, `getBannedProductsBlocked()` and the weekly self-purchases report do not
change within minutes. Cache them instead of calling on every request.

---

## Troubleshooting

| Symptom | Cause | Resolution |
|---------|-------|------------|
| `AuthenticationError` (401/403) | Key is invalid, or it has no access to this report category | Check the key and its category permissions in the seller cabinet |
| `RateLimitError` (429) | Another client on the same seller account used the quota | Reduce parallelism; the SDK also queues requests to the documented limit |
| `ValidationError` (400) on a report call | Period longer than the window limit (8 days for paid storage, 31 for the acceptance report) | Split the period into chunks — see Best Practices |
| `Error: WB did not return a taskId` | Response arrived without `data.taskId` | Retry the create call |
| `Report task ended with status "canceled"` or `"purged"` | Task canceled, or finished report deleted before download | Create a new task and download right after `done` |
| `Report task is not ready after … ms` | Generation takes longer than `maxWaitMs` | Raise `maxWaitMs` for large catalogues |
| First `getSupplierStocks()` page is empty | Nothing changed since `dateFrom` | Move `dateFrom` back, or omit it for the full snapshot |
| Same rows on consecutive pages | `lastChangeDate` of the cursor row was truncated | Always pass the full `lastChangeDate` value back as `dateFrom` |
| `nmId` is `undefined` in the acceptance report | The field is spelled `nmID` in that report | Use `nmID` for `AcceptanceReportDownloadItem`, `nmId` everywhere else |
| `TypeError` on `page.count` | An empty window returns HTTP 204, which the SDK treats as an empty page | Check for an empty result before reading fields |

---

## Related Materials

- [Realization Report](./realization-report.md) - Detailed realization report
- [Storage Fees Integration](./storage-fees-integration.md) - Paid storage
- [Stock Management](./stock-management.md) - Managing stock
- [Returns Module](./returns-module.md) - Returns and item-movement report
- [Region Sale → Order Feed](./region-sale-to-order-feed.md) - Migration off the disabled regional-sales report
- [Reports Module reference](/modules/reports) - Method-by-method reference

---

[← Back to Guides](./index.md)

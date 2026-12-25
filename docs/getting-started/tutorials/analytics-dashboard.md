---
title: Analytics Dashboard
description: Track sales performance and analyze customer behavior - sales funnel, search performance, stock history and CSV reports
layout: doc
---

# Tutorial 3: Analytics Dashboard

Learn how to track sales performance, analyze customer behavior, and generate data-driven insights.

## What You'll Build

A complete analytics dashboard that:
- Fetches sales funnel data and conversion metrics
- Analyzes search positions, visibility and top search queries
- Retrieves stock history, turnover and current stock per warehouse
- Exports a CSV report for deeper analysis

**Estimated Time:** 30 minutes
**Difficulty:** Intermediate

---

## Learning Objectives

By the end of this tutorial, you'll be able to:
- ✅ Track sales funnel metrics (card opens → add to cart → orders)
- ✅ Analyze search performance of your products
- ✅ Monitor current stock levels and stock history
- ✅ Export data to CSV for external analysis
- ✅ Build data-driven insights for business decisions

---

## Prerequisites

Before you begin, ensure you have:
- ✅ Node.js ≥ 20.0.0 installed
- ✅ Wildberries API key with analytics access
- ✅ SDK installed (`npm install daytona-wildberries-typescript-sdk`)
- ✅ Completed [Quickstart Guide](../quickstart.md)
- ✅ Some existing products and sales data

---

## Introduction

Analytics are essential for understanding your business performance. The Wildberries seller analytics API covers:

### Sales Funnel Analytics
- **Card Opens:** How many times customers opened your product cards
- **Add to Cart:** How many times products were added to the cart
- **Orders:** How many items were ordered, and for what amount
- **Conversion Rate:** Share of card opens that turned into orders

### Search Analytics
- **Average Position:** Where your products rank in search results
- **Visibility:** Probability that a customer sees your card in search
- **Card Opens from Search:** How often customers open your card from search
- **Search Queries:** The queries that bring customers to a product

### Stock Analytics
- **Current Stock:** Quantity per warehouse, refreshed every 30 minutes
- **Stock History:** Turnover, out-of-stock time and lost orders over a period
- **Availability:** WB's assessment of each product (deficient, balanced, non-liquid and so on)

**This tutorial shows you how to extract and analyze this data.**

---

## Step 1: Fetch Sales Data (10 minutes)

Let's start by retrieving sales funnel metrics for your products.

### Understanding Sales Funnel

The sales funnel shows the customer journey:

```
Card Opens (1000)
    ↓ 25% add to cart
Add to Cart (250)
    ↓ 30% order
Orders (75)

Conversion Rate: 7.5% (75/1000)
```

### Code Example

Create a file `analytics-dashboard.ts`:

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

async function getSalesData() {
  try {
    // Define date range (last 30 days)
    const dateTo = new Date();
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - 30);

    console.log(`Fetching sales data from ${dateFrom.toISOString().split('T')[0]} to ${dateTo.toISOString().split('T')[0]}\n`);

    // Get sales funnel data (v3 API, SDK v2.7.0+)
    const salesFunnel = await sdk.analytics.getSalesFunnelProducts({
      selectedPeriod: {
        start: dateFrom.toISOString().split('T')[0],
        end: dateTo.toISOString().split('T')[0]
      },
      orderBy: { field: 'orderCount', mode: 'desc' },
      limit: 50,
      offset: 0,
    });

    console.log('=== Sales Funnel (Last 30 Days) ===\n');

    salesFunnel.products?.forEach(item => {
      const product = item.product;
      const stats = item.statistic?.selected;
      console.log(`Product: ${product.title}`);
      console.log(`  nmId: ${product.nmId}`);
      console.log(`  Card Opens: ${(stats?.openCount ?? 0).toLocaleString()}`);
      console.log(`  Add to Cart: ${(stats?.cartCount ?? 0).toLocaleString()}`);
      console.log(`  Orders: ${(stats?.orderCount ?? 0).toLocaleString()}`);
      console.log(`  Order Sum: ${(stats?.orderSum ?? 0).toLocaleString()} RUB`);
      console.log(`  Avg Price: ${(stats?.avgPrice ?? 0).toFixed(2)} RUB`);
      console.log('');
    });

    // Calculate totals
    const totals = (salesFunnel.products ?? []).reduce((acc, item) => {
      const stats = item.statistic?.selected;
      return {
        views: acc.views + (stats?.openCount ?? 0),
        orders: acc.orders + (stats?.orderCount ?? 0),
        revenue: acc.revenue + (stats?.orderSum ?? 0)
      };
    }, { views: 0, orders: 0, revenue: 0 });

    console.log('=== Totals ===');
    console.log(`  Total Card Opens: ${totals.views.toLocaleString()}`);
    console.log(`  Total Orders: ${totals.orders.toLocaleString()}`);
    console.log(`  Total Revenue: ${totals.revenue.toLocaleString()} RUB`);
    console.log(`  Overall Conversion: ${totals.views > 0 ? ((totals.orders / totals.views) * 100).toFixed(2) : '0.00'}%`);

    return salesFunnel.products;

  } catch (error) {
    console.error('Error fetching sales data:', error instanceof Error ? error.message : error);
    throw error;
  }
}

getSalesData();
```

### Expected Output

```
Fetching sales data from 2024-09-26 to 2024-10-26

=== Sales Funnel (Last 30 Days) ===

Product: TechBrand Smartphone Pro 15
  nmId: 12345678
  Card Opens: 15,240
  Add to Cart: 1,829
  Orders: 427
  Order Sum: 1,279,273 RUB
  Avg Price: 2996.00 RUB

Product: Phone Case Premium
  nmId: 87654321
  Card Opens: 8,430
  Add to Cart: 952
  Orders: 312
  Order Sum: 155,000 RUB
  Avg Price: 496.79 RUB

=== Totals ===
  Total Card Opens: 23,670
  Total Orders: 739
  Total Revenue: 1,434,273 RUB
  Overall Conversion: 3.12%
```

### Analyzing Top Performers

```typescript
async function getTopPerformers() {
  const dateFrom = new Date();
  dateFrom.setDate(dateFrom.getDate() - 30);

  const salesFunnel = await sdk.analytics.getSalesFunnelProducts({
    selectedPeriod: {
      start: dateFrom.toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0]
    },
    orderBy: { field: 'orderSum', mode: 'desc' },
    limit: 50,
    offset: 0,
  });

  const products = salesFunnel.products ?? [];

  // Sort by order sum (revenue)
  const topByRevenue = [...products]
    .sort((a, b) => (b.statistic?.selected?.orderSum ?? 0) - (a.statistic?.selected?.orderSum ?? 0))
    .slice(0, 5);

  console.log('Top 5 Products by Revenue:\n');
  topByRevenue.forEach((item, i) => {
    const stats = item.statistic?.selected;
    console.log(`${i + 1}. ${item.product.title}`);
    console.log(`   Revenue: ${(stats?.orderSum ?? 0).toLocaleString()} RUB`);
    console.log(`   Orders: ${stats?.orderCount ?? 0}`);
  });

  // Sort by conversion (orders / card opens)
  const topByConversion = [...products]
    .filter(item => (item.statistic?.selected?.openCount ?? 0) > 0)
    .sort((a, b) => {
      const convA = (a.statistic?.selected?.orderCount ?? 0) / (a.statistic?.selected?.openCount ?? 1);
      const convB = (b.statistic?.selected?.orderCount ?? 0) / (b.statistic?.selected?.openCount ?? 1);
      return convB - convA;
    })
    .slice(0, 5);

  console.log('\nTop 5 Products by Conversion Rate:\n');
  topByConversion.forEach((item, i) => {
    const stats = item.statistic?.selected;
    const conversion = (stats?.openCount ?? 0) > 0
      ? ((stats?.orderCount ?? 0) / (stats?.openCount ?? 1)) * 100
      : 0;
    console.log(`${i + 1}. ${item.product.title}`);
    console.log(`   Conversion: ${conversion.toFixed(2)}%`);
    console.log(`   Card Opens: ${(stats?.openCount ?? 0).toLocaleString()}`);
  });
}
```

---

## Step 2: Analyze Search Performance (5 minutes)

Understand how your products rank in search and which products customers find but rarely add to the cart.

### Search Report Metrics

`createSearchReportReport()` returns the main page of the WB search query report:

- **Average / Median Position:** Where your products rank in search results
- **Visibility:** Probability (%) that a customer sees your card in search
- **Card Opens:** How often customers opened your card from search
- **Open → Cart Conversion:** Share of card opens from search that ended in an add to cart
- **Groups:** Per-subject/brand groups, each with the products (`items`) and their metrics

### Code Example

```typescript
async function getSearchPerformance() {
  try {
    const toDate = (d: Date) => d.toISOString().split('T')[0];
    const dateTo = new Date();
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - 7); // Last 7 days

    const report = await sdk.analytics.createSearchReportReport({
      currentPeriod: { start: toDate(dateFrom), end: toDate(dateTo) },
      positionCluster: 'all',
      orderBy: { field: 'openCard', mode: 'desc' },
      includeSearchTexts: true,
      includeSubstitutedSKUs: false,
      limit: 10, // number of product groups
      offset: 0,
    });

    const { positionInfo, visibilityInfo, groups = [] } = report.data;

    console.log('=== Search Performance (Last 7 Days) ===\n');
    console.log(`Average Position: ${positionInfo.average.current}`);
    console.log(`Median Position: ${positionInfo.median.current}`);
    console.log(`Visibility: ${visibilityInfo.visibility.current}%`);
    console.log(`Card Opens from Search: ${visibilityInfo.openCard.current.toLocaleString()}`);
    console.log(`Products in Positions 1-100: ${positionInfo.clusters.firstHundred.current}\n`);

    // Products of all returned groups
    const products = groups.flatMap(group => group.items);

    products.forEach(item => {
      console.log(`Product: ${item.name} (nmId ${item.nmId})`);
      console.log(`  Avg Position: ${item.avgPosition?.current ?? '-'}`);
      console.log(`  Visibility: ${item.visibility?.current ?? 0}%`);
      console.log(`  Card Opens: ${(item.openCard?.current ?? 0).toLocaleString()}`);
      console.log(`  Open → Cart: ${item.openToCart?.current ?? 0}%`);
      console.log('');
    });

    // Products that customers open from search but rarely add to cart (optimization opportunities)
    const lowConversion = products.filter(
      item => (item.openCard?.current ?? 0) > 100 && (item.openToCart?.current ?? 0) < 5
    );

    if (lowConversion.length > 0) {
      console.log('⚠️  Optimization Opportunities (many card opens, low cart conversion):\n');
      lowConversion.forEach(item => {
        console.log(`  - ${item.name} (nmId ${item.nmId})`);
        console.log(`    Card Opens: ${item.openCard?.current}, Open → Cart: ${item.openToCart?.current}%`);
        console.log(`    → Consider improving photos, description or price`);
      });
    }

    return products;

  } catch (error) {
    console.error('Error fetching search report:', error instanceof Error ? error.message : error);
    throw error;
  }
}
```

### Expected Output

```
=== Search Performance (Last 7 Days) ===

Average Position: 24
Median Position: 15
Visibility: 38%
Card Opens from Search: 6,920
Products in Positions 1-100: 42

Product: TechBrand Smartphone Pro 15 (nmId 12345678)
  Avg Position: 12
  Visibility: 61%
  Card Opens: 4,230
  Open → Cart: 11%

Product: Phone Case Premium (nmId 87654321)
  Avg Position: 37
  Visibility: 29%
  Card Opens: 2,450
  Open → Cart: 3%

⚠️  Optimization Opportunities (many card opens, low cart conversion):

  - Phone Case Premium (nmId 87654321)
    Card Opens: 2450, Open → Cart: 3%
    → Consider improving photos, description or price
```

To page through more groups or through all products of one group, use `createTableGroup()` and `createTableDetail()` — see the [Search Queries Analytics guide](../../guides/search-queries-analytics.md).

### Top Search Queries for a Product

`createProductSearchText()` returns the search queries that brought customers to specific products. It requires a Jam subscription, and the maximum `limit` depends on its tier — see [Jam Subscription](../../guides/jam-subscription.md).

```typescript
async function getTopSearchQueries(nmId: number) {
  const toDate = (d: Date) => d.toISOString().split('T')[0];
  const dateTo = new Date();
  const dateFrom = new Date();
  dateFrom.setDate(dateFrom.getDate() - 7);

  const searchTexts = await sdk.analytics.createProductSearchText({
    currentPeriod: { start: toDate(dateFrom), end: toDate(dateTo) },
    nmIds: [nmId],
    topOrderBy: 'openCard', // queries with the most card opens
    orderBy: { field: 'openCard', mode: 'desc' },
    includeSearchTexts: true,
    includeSubstitutedSKUs: false,
    limit: 20,
  });

  console.log(`Top search queries for nmId ${nmId}:`);
  for (const row of searchTexts.data.items) {
    // WB omits empty fields, so every top-level field is optional
    console.log(
      `"${row.text}": ${row.frequency?.current ?? 0} searches, ` +
        `median position ${row.medianPosition?.current ?? '-'}, ` +
        `${row.openCard?.current ?? 0} card opens, ${row.orders?.current ?? 0} orders`
    );
  }
}

// Example usage
getTopSearchQueries(12345678);
```

---

## Step 3: Retrieve Stock History (5 minutes)

Track stock trends to optimize stock levels and prevent stockouts.

### Stock History Metrics

`createProductsProduct()` returns stock report data per product for a period (up to 3 months back):

- **Stock Today:** Units in stock on the current day (`stockCount`)
- **Average Orders per Day:** Sales speed over the period (`avgOrders`)
- **Turnover:** How long the current stock will last (`saleRate`)
- **Out-of-Stock Time:** How long the product was missing from warehouses (`officeMissingTime`)
- **Lost Orders:** Orders missed because of stockouts (`lostOrdersCount`)

WB refreshes this report once every 2 hours.

### Code Example

```typescript
type Duration = { days: number; hours: number };

// WB encodes special cases as negative hours
function formatDuration(d: Duration): string {
  if (d.hours === -1) return 'infinite';
  if (d.hours === -2) return 'none';
  if (d.hours === -3) return 'not calculated';
  if (d.hours === -4) return 'the whole period';
  return `${d.days} d ${d.hours} h`;
}

// -2 means zero, other negative values mean "not calculated"
function formatLost(value: number): string {
  if (value === -2) return '0';
  return value < 0 ? 'not calculated' : String(value);
}

async function getStockHistory(nmIds?: number[]) {
  try {
    const toDate = (d: Date) => d.toISOString().split('T')[0];
    const dateTo = new Date();
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - 30);

    const history = await sdk.analytics.createProductsProduct({
      nmIDs: nmIds, // omit to get the whole report
      currentPeriod: { start: toDate(dateFrom), end: toDate(dateTo) },
      stockType: '', // '' — all warehouses, 'wb' — WB warehouses, 'mp' — seller warehouses
      skipDeletedNm: true,
      availabilityFilters: ['deficient', 'actual', 'balanced', 'nonActual', 'nonLiquid', 'invalidData'],
      orderBy: { field: 'stockCount', mode: 'asc' },
      limit: 100,
      offset: 0,
    });

    console.log('=== Stock History (Last 30 Days) ===\n');

    for (const item of history.data.items) {
      const m = item.metrics;
      console.log(`Product: ${item.name} (nmId ${item.nmID})`);
      console.log(`  Stock Today: ${m.stockCount} units`);
      console.log(`  Avg Orders per Day: ${m.avgOrders.toFixed(1)}`);
      console.log(`  Turnover: ${formatDuration(m.saleRate)}`);
      console.log(`  Out of Stock: ${formatDuration(m.officeMissingTime)}`);
      console.log(`  Lost Orders: ${formatLost(m.lostOrdersCount)}`);
      console.log(`  Availability: ${m.availability}`);
      console.log('');
    }

    return history.data.items;

  } catch (error) {
    console.error('Error fetching stock history:', error instanceof Error ? error.message : error);
    throw error;
  }
}

// Example usage
getStockHistory([12345678, 87654321]);
```

### Expected Output

```
=== Stock History (Last 30 Days) ===

Product: Phone Case Premium (nmId 87654321)
  Stock Today: 23 units
  Avg Orders per Day: 10.4
  Turnover: 2 d 5 h
  Out of Stock: 1 d 3 h
  Lost Orders: 14
  Availability: deficient

Product: TechBrand Smartphone Pro 15 (nmId 12345678)
  Stock Today: 334 units
  Avg Orders per Day: 14.2
  Turnover: 23 d 12 h
  Out of Stock: none
  Lost Orders: 0
  Availability: balanced
```

### Low Stock Alerts

For up-to-date stock, use `getWbWarehousesStock()`: it returns current quantities on WB warehouses (refreshed every 30 minutes), one row per size per warehouse, in a single call. It is available only for Personal and Service tokens. For seller (FBS) warehouses use `getSellerWarehousesStock()`, which returns the same rows without in-transit quantities.

```typescript
async function checkLowStock(nmIds: number[], threshold: number = 30) {
  // One call for all products; an empty nmIds list returns all products
  const stock = await sdk.analytics.getWbWarehousesStock({ nmIds });

  // Sum quantities across sizes and warehouses
  const totals = new Map<number, number>(nmIds.map(id => [id, 0]));
  for (const row of stock.data.items) {
    totals.set(row.nmId, (totals.get(row.nmId) ?? 0) + row.quantity);
  }

  const lowStock = [...totals].filter(([, quantity]) => quantity < threshold);

  if (lowStock.length > 0) {
    console.log('⚠️  Low Stock Alert:\n');
    lowStock.forEach(([nmId, quantity]) => {
      console.log(`  - nmId ${nmId}`);
      console.log(`    Stock: ${quantity} units (below threshold of ${threshold})`);
      stock.data.items
        .filter(row => row.nmId === nmId)
        .forEach(row => console.log(`      ${row.warehouseName} (${row.regionName}): ${row.quantity}`));
    });
  } else {
    console.log('✓ All products have sufficient stock');
  }
}

// Example usage
checkLowStock([12345678, 87654321]);
```

---

## Step 4: Generate CSV Reports (5 minutes)

Export analytics data to CSV for deeper analysis in Excel, Google Sheets, or BI tools.

### CSV Report Types

The seller analytics API generates CSV reports asynchronously: you create a task, poll its status, then download a ZIP archive with the CSV inside. Report types (`reportType`):
- **`DETAIL_HISTORY_REPORT`:** Sales funnel per product, by day, week or month
- **`GROUPED_HISTORY_REPORT`:** Sales funnel grouped by subject, brand and tag
- **`SEARCH_QUERIES_PREMIUM_REPORT_GROUP` / `_PRODUCT` / `_TEXT`:** Search query report
- **`STOCK_HISTORY_REPORT_CSV` / `STOCK_HISTORY_DAILY_CSV`:** Stock history

You can create up to 20 reports per day, and a generated report can be downloaded within 48 hours. Each report type has its own `params` shape — see the [Seller Analytics CSV guide](../../guides/seller-analytics-csv.md).

### Code Example

```typescript
import { randomUUID } from 'crypto';
import { writeFileSync } from 'fs';

async function generateCSVReport() {
  try {
    const toDate = (d: Date) => d.toISOString().split('T')[0];
    const dateTo = new Date();
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - 30);

    console.log('Generating CSV report...');

    // The report ID is a UUID that you generate yourself
    const reportId = randomUUID();

    await sdk.analytics.createNmReportDownload({
      id: reportId,
      reportType: 'DETAIL_HISTORY_REPORT',
      userReportName: 'Sales funnel, last 30 days',
      params: {
        startDate: toDate(dateFrom),
        endDate: toDate(dateTo),
        timezone: 'Europe/Moscow',
        aggregationLevel: 'day',
      },
    });

    console.log(`✓ Report requested`);
    console.log(`  Report ID: ${reportId}`);

    // Poll for completion (the status method allows 3 requests per minute)
    console.log('\nWaiting for report generation...');

    let status: string | undefined;
    const maxAttempts = 20; // about 10 minutes

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 30_000)); // Wait 30 seconds

      const reports = await sdk.analytics.getNmReportDownloads({
        'filter[downloadIds]': [reportId],
      });
      status = reports.data.find(r => r.id === reportId)?.status;
      console.log(`  Attempt ${attempt}: ${status ?? 'not listed yet'}`);

      // WAITING, PROCESSING or RETRY — keep polling
      if (status === 'SUCCESS' || status === 'FAILED') break;
    }

    if (status === 'FAILED') {
      throw new Error('Report generation failed; restart it with createDownloadsRetry()');
    }
    if (status !== 'SUCCESS') {
      throw new Error('Report is not ready yet; check again later');
    }

    // Download the ZIP archive with the CSV file
    console.log('Downloading report...');

    const zip = await sdk.analytics.getDownloadsFile(reportId);
    const fileName = `sales-funnel-${toDate(dateTo)}.zip`;

    writeFileSync(fileName, Buffer.from(zip));

    console.log(`✓ Report saved to ${fileName}`);
    console.log(`  File size: ${(zip.byteLength / 1024).toFixed(2)} KB`);

    return fileName;

  } catch (error) {
    console.error('Error generating report:', error instanceof Error ? error.message : error);
    throw error;
  }
}
```

### Expected Output

```
Generating CSV report...
✓ Report requested
  Report ID: 0f8e2c5a-1b3d-4e6f-9a7b-2c4d6e8f0a1b

Waiting for report generation...
  Attempt 1: PROCESSING
  Attempt 2: SUCCESS
Downloading report...
✓ Report saved to sales-funnel-2024-10-26.zip
  File size: 245.67 KB
```

---

## Complete Example: Analytics Dashboard

Here's a comprehensive analytics dashboard combining all metrics:

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
import { randomUUID } from 'crypto';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

const toDate = (d: Date) => d.toISOString().split('T')[0];

async function runAnalyticsDashboard() {
  try {
    console.log('=== Wildberries Analytics Dashboard ===\n');

    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - 30);
    const dateTo = new Date();

    // 1. Sales Overview (v3 Sales Funnel API)
    console.log('📊 Sales Overview (Last 30 Days)\n');

    const salesFunnel = await sdk.analytics.getSalesFunnelProducts({
      selectedPeriod: { start: toDate(dateFrom), end: toDate(dateTo) },
      orderBy: { field: 'orderCount', mode: 'desc' },
      limit: 50,
      offset: 0,
    });

    const products = salesFunnel.products ?? [];
    const totals = products.reduce((acc, item) => {
      const stats = item.statistic?.selected;
      return {
        views: acc.views + (stats?.openCount ?? 0),
        orders: acc.orders + (stats?.orderCount ?? 0),
        revenue: acc.revenue + (stats?.orderSum ?? 0)
      };
    }, { views: 0, orders: 0, revenue: 0 });

    console.log(`Total Card Opens: ${totals.views.toLocaleString()}`);
    console.log(`Total Orders: ${totals.orders.toLocaleString()}`);
    console.log(`Total Revenue: ${totals.revenue.toLocaleString()} RUB`);
    console.log(`Conversion Rate: ${totals.views > 0 ? ((totals.orders / totals.views) * 100).toFixed(2) : '0.00'}%`);

    // 2. Top Products
    console.log('\n🏆 Top 5 Products by Revenue\n');

    const topProducts = [...products]
      .sort((a, b) => (b.statistic?.selected?.orderSum ?? 0) - (a.statistic?.selected?.orderSum ?? 0))
      .slice(0, 5);

    topProducts.forEach((item, i) => {
      const stats = item.statistic?.selected;
      const conversion = (stats?.openCount ?? 0) > 0
        ? ((stats?.orderCount ?? 0) / (stats?.openCount ?? 1)) * 100
        : 0;
      console.log(`${i + 1}. ${item.product.title}`);
      console.log(`   Revenue: ${(stats?.orderSum ?? 0).toLocaleString()} RUB`);
      console.log(`   Conversion: ${conversion.toFixed(2)}%\n`);
    });

    // 3. Search Performance
    console.log('🔍 Search Performance (Last 7 Days)\n');

    const dateFrom7 = new Date();
    dateFrom7.setDate(dateFrom7.getDate() - 7);

    const search = await sdk.analytics.createSearchReportReport({
      currentPeriod: { start: toDate(dateFrom7), end: toDate(dateTo) },
      positionCluster: 'all',
      orderBy: { field: 'openCard', mode: 'desc' },
      limit: 5,
      offset: 0,
    });

    console.log(`Average Position: ${search.data.positionInfo.average.current}`);
    console.log(`Visibility: ${search.data.visibilityInfo.visibility.current}%`);
    console.log(`Card Opens from Search: ${search.data.visibilityInfo.openCard.current.toLocaleString()}\n`);

    // 4. Stock Alerts
    console.log('📦 Stock Status\n');

    const lowStockThreshold = 50;
    const nmIds = products.map(item => item.product.nmId);
    const stock = await sdk.analytics.getWbWarehousesStock({ nmIds });

    const stockByNmId = new Map<number, number>(nmIds.map(id => [id, 0]));
    for (const row of stock.data.items) {
      stockByNmId.set(row.nmId, (stockByNmId.get(row.nmId) ?? 0) + row.quantity);
    }

    for (const item of products) {
      const totalStock = stockByNmId.get(item.product.nmId) ?? 0;
      if (totalStock < lowStockThreshold) {
        console.log(`⚠️  ${item.product.title} (nmId ${item.product.nmId})`);
        console.log(`   Stock: ${totalStock} units (LOW)\n`);
      }
    }

    // 5. Export Data
    console.log('📄 Generating CSV Report...\n');

    const reportId = randomUUID();
    await sdk.analytics.createNmReportDownload({
      id: reportId,
      reportType: 'DETAIL_HISTORY_REPORT',
      params: {
        startDate: toDate(dateFrom),
        endDate: toDate(dateTo),
        aggregationLevel: 'day',
      },
    });

    // Download it later as shown in Step 4 (reports are kept for 48 hours)
    console.log(`✓ Report requested: ${reportId}`);

    console.log('\n=== Dashboard Complete ===');

  } catch (error) {
    console.error('❌ Dashboard error:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

// Run the dashboard
runAnalyticsDashboard();
```

### Run It

```bash
# Set your API key
export WB_API_KEY='your_api_key_here'

# Run the dashboard
npx tsx analytics-dashboard.ts
```

### Expected Output

```
=== Wildberries Analytics Dashboard ===

📊 Sales Overview (Last 30 Days)

Total Card Opens: 45,230
Total Orders: 1,234
Total Revenue: 3,678,900 RUB
Conversion Rate: 2.73%

🏆 Top 5 Products by Revenue

1. TechBrand Smartphone Pro 15
   Revenue: 1,279,273 RUB
   Conversion: 2.80%

2. Laptop Pro 14
   Revenue: 987,450 RUB
   Conversion: 3.12%

...

🔍 Search Performance (Last 7 Days)

Average Position: 24
Visibility: 38%
Card Opens from Search: 6,920

📦 Stock Status

⚠️  Phone Case Premium (nmId 87654321)
   Stock: 23 units (LOW)

📄 Generating CSV Report...

✓ Report requested: 0f8e2c5a-1b3d-4e6f-9a7b-2c4d6e8f0a1b

=== Dashboard Complete ===
```

---

## Next Steps

Great work! You've built a comprehensive analytics dashboard. Continue learning:

1. **[Tutorial 4: Multi-Module Integration](./multi-module-integration.md)** - Connect all modules together
2. **[Search Queries Analytics Guide](../../guides/search-queries-analytics.md)** - Search report pagination and query-level data
3. **[Seller Analytics CSV Guide](../../guides/seller-analytics-csv.md)** - All CSV report types and their parameters
4. **[Best Practices Guide](../../guides/best-practices.md)** - Production analytics patterns
5. **[API Reference](../../api/)** - Complete analytics module documentation

---

## Key Takeaways

✅ Sales funnel shows conversion from card opens → orders
✅ The search report reveals positions, visibility and products that need better cards
✅ Stock history shows turnover, out-of-stock time and lost orders
✅ Current stock per warehouse comes in a single call and drives low-stock alerts
✅ CSV reports are generated asynchronously and downloaded as a ZIP archive
✅ Dashboard combines multiple metrics for holistic view
✅ Conversion rate is key metric for product performance

---

[← Back to Getting Started](../index.md) | [Next Tutorial: Multi-Module Integration →](./multi-module-integration.md)

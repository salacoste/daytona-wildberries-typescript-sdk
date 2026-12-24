/**
 * Analytics Dashboard - Complete Sales Performance Analytics
 *
 * This comprehensive example demonstrates building production-ready analytics dashboards
 * on top of the real Wildberries seller-analytics endpoints:
 * - Sales funnel analysis with conversion metrics (v3: views → cart → orders → purchases)
 * - Product performance comparison across multiple SKUs
 * - Search performance analysis (search-report table: high-traffic, low-conversion groups)
 * - Category performance analysis with top performers (sales funnel filtered by subject)
 * - Product history time-series data for trend analysis (v3, per product and grouped)
 * - Inventory analysis: current WB warehouse stock + sales velocity → restock prediction
 * - CSV report generation for BI tools (create → poll → download ZIP)
 * - Complete dashboard data aggregation with KPIs
 *
 * **Complexity**: 🟡 Intermediate
 * **Estimated Time**: 25 minutes
 *
 * **Prerequisites:**
 * - Valid Wildberries API key set in WB_API_KEY environment variable
 * - Analytics module permissions enabled
 * - Active seller account with sales history
 * - Products with sufficient data for analysis (at least 30 days)
 * - Understanding of conversion funnel metrics
 * - Optional: BI tool for CSV import (Excel, Tableau, Power BI)
 *
 * **What This Example Covers:**
 * - **Sales Funnel**: Conversion rates from views to purchases with growth dynamics
 * - **Performance Comparison**: Revenue, units sold, conversion rates across products
 * - **Search Optimization**: Identify high-traffic low-conversion product groups
 * - **Category Analysis**: Top products and revenue distribution by subject (category)
 * - **Time-Series Data**: Daily performance trends with 7-day history
 * - **Stock Velocity**: Current stock + sales history → restock date prediction
 * - **CSV Export**: Create a report, poll its status, download the ZIP with CSV
 * - **Complete Dashboard**: Aggregated KPIs with parallel data fetching
 *
 * **Expected Output:**
 * ```
 * === Sales Funnel Analysis (v3) ===
 * Total Products Analyzed: 47
 *
 * 1. Brand Name (ID: 12345)
 *    Category: Electronics
 *    Views: 15,234
 *    Add to Cart: 3,456 (22.7%)
 *    Orders: 1,234 (35.7%)
 *    Purchases: 987 (80.0%)
 *    Revenue: 1,234,567 RUB
 *    Growth vs Previous Period:
 *      Views: +15.3%
 *      Revenue: +23.5%
 *
 * === Complete Analytics Dashboard ===
 * Period: 2026-01-01 to 2026-01-31
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * KEY PERFORMANCE INDICATORS
 *   Total Views: 234,567
 *   Total Purchases: 12,345
 *   Total Revenue: 15,678,900 RUB
 *   Conversion Rate: 5.27%
 * ```
 *
 * **Usage:**
 * ```bash
 * export WB_API_KEY="your_api_key_here"
 * tsx examples/analytics-dashboard.ts
 * ```
 *
 * **Related Examples:**
 * - reports-analytics.ts - Stock and order reports
 * - business-dashboard.ts - Business metrics integration
 * - export-to-bi.ts - Advanced BI integration workflows
 *
 * **Common Issues:**
 * - "No data available": Products need at least 30 days of sales history
 * - "Report still processing": WB allows 3 report requests/minute and 20 reports/day per
 *   seller — poll with an interval of 20 seconds or more
 * - "Stock velocity calculation error": Need sufficient history for predictions
 * - "Search data missing": Search report row limits depend on your seller tariff
 *   (standard vs. advanced); the report is built from organic search traffic
 *
 * @see {@link https://dev.wildberries.ru/openapi/seller-analytics} - Official Analytics API
 */

import { randomUUID } from 'node:crypto';
import {
  WildberriesSDK,
  RateLimitError,
  AuthenticationError,
  ValidationError,
  NetworkError,
  WBAPIError,
} from '../src';
import type {
  InventoryHistoryReportReq,
  NmReportGetReportsResponse,
  SalesFunnelGroupedHistoryResponse as GroupRows,
  SalesFunnelHistory,
  SalesFunnelProductReq,
  SearchReportTextReq,
  TableGroupItem,
} from '../src/modules/analytics';

// Example periods (YYYY-MM-DD). WB keeps sales-funnel history for a limited window —
// adjust to recent dates before running.
const MONTH = { start: '2026-01-01', end: '2026-01-31' };
const PREVIOUS_MONTH = { start: '2025-12-01', end: '2025-12-31' };
const WEEK = { start: '2026-01-01', end: '2026-01-07' };

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Signed percentage for the `*Dynamic` fields of a v3 comparison, e.g. `+15.3%`. */
function formatDynamic(value: number): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
}

/** Human-readable name of a search-report group (subject, brand or tag). */
function describeSearchGroup(group: TableGroupItem): string {
  return group.subjectName ?? group.brandName ?? group.tagName ?? 'Unnamed group';
}

/** One row of `getNmReportDownloads()` — a report generation task. */
type ReportRecord = NmReportGetReportsResponse['data'][number];

/**
 * Poll `getNmReportDownloads()` until the report is ready.
 *
 * Statuses: `WAITING` → `PROCESSING` → `SUCCESS` (or `RETRY` / `FAILED`).
 * WB rate-limits report requests to 3/minute, so keep `intervalMs` ≥ 20 000 in production.
 */
async function waitForReport(
  sdk: WildberriesSDK,
  reportId: string,
  maxAttempts = 30,
  intervalMs = 5000
): Promise<ReportRecord> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const { data } = await sdk.analytics.getNmReportDownloads({
      'filter[downloadIds]': [reportId],
    });
    const report = data.find((item) => item.id === reportId);

    if (report) {
      console.log(`  [${attempt}/${maxAttempts}] Status: ${report.status}`);

      if (report.status === 'FAILED') {
        throw new Error(`Report ${reportId} failed — re-run it with createDownloadsRetry()`);
      }
      if (report.status === 'SUCCESS') {
        return report;
      }
    } else {
      console.log(`  [${attempt}/${maxAttempts}] Status: not listed yet`);
    }

    await sleep(intervalMs);
  }

  throw new Error(`Report ${reportId} is still processing — check again later`);
}

/**
 * Example 1: Sales Funnel Analysis
 *
 * Get conversion metrics showing the journey from views to purchases (v3).
 * Conversions live in `statistic.selected.conversions`; growth vs. the past period
 * lives in `statistic.comparison` as `*Dynamic` percentages.
 */
async function analyzeSalesFunnel(sdk: WildberriesSDK): Promise<void> {
  console.log('\n=== Sales Funnel Analysis (v3) ===\n');

  try {
    // Get sales funnel for a month, compared against the previous month
    const funnel = await sdk.analytics.getSalesFunnelProducts({
      selectedPeriod: MONTH,
      pastPeriod: PREVIOUS_MONTH,
      orderBy: { field: 'orderCount', mode: 'desc' },
      limit: 100,
      offset: 0,
    });

    console.log(`Total Products Analyzed: ${funnel.products.length}\n`);

    // Display funnel metrics for each product
    funnel.products.forEach((entry, index) => {
      const { product } = entry;
      const stats = entry.statistic.selected;
      const comparison = entry.statistic.comparison;

      console.log(`${index + 1}. ${product.brandName} (ID: ${product.nmId})`);
      console.log(`   Category: ${product.subjectName}`);
      console.log(`   Views: ${stats.openCount.toLocaleString()}`);
      console.log(
        `   Add to Cart: ${stats.cartCount.toLocaleString()} (${stats.conversions.addToCartPercent.toFixed(1)}%)`
      );
      console.log(
        `   Orders: ${stats.orderCount.toLocaleString()} (${stats.conversions.cartToOrderPercent.toFixed(1)}%)`
      );
      console.log(
        `   Purchases: ${stats.buyoutCount.toLocaleString()} (${stats.conversions.buyoutPercent.toFixed(1)}%)`
      );
      console.log(`   Revenue: ${stats.buyoutSum.toLocaleString()} ${funnel.currency ?? 'RUB'}`);

      // Show growth vs previous period (only present when `pastPeriod` was requested)
      if (comparison) {
        console.log('   Growth vs Previous Period:');
        console.log(`     Views: ${formatDynamic(comparison.openCountDynamic)}`);
        console.log(`     Revenue: ${formatDynamic(comparison.buyoutSumDynamic)}`);
      }
      console.log('');
    });
  } catch (error) {
    console.error('Error analyzing sales funnel:', error);
  }
}

/**
 * Example 2: Product Performance Comparison (v3)
 *
 * Compare performance metrics across multiple products using v3 Sales Funnel
 */
async function compareProductPerformance(sdk: WildberriesSDK): Promise<void> {
  console.log('\n=== Product Performance Comparison (v3) ===\n');

  try {
    // Compare top 5 products using v3 Sales Funnel endpoint
    const productIds = [12345, 67890, 11111, 22222, 33333];

    const performance = await sdk.analytics.getSalesFunnelProducts({
      selectedPeriod: MONTH,
      nmIds: productIds,
      orderBy: { field: 'buyoutSum', mode: 'desc' },
      limit: 5,
      offset: 0,
    });

    console.log('Products ranked by revenue:\n');
    performance.products.forEach((entry, index) => {
      const { product } = entry;
      const stats = entry.statistic.selected;

      console.log(`${index + 1}. ${product.title || `Product ${product.nmId}`}`);
      console.log(`   Revenue: ${stats.buyoutSum.toLocaleString()} RUB`);
      console.log(`   Orders: ${stats.orderCount.toLocaleString()}`);
      console.log(`   Cart to Order: ${stats.conversions.cartToOrderPercent.toFixed(2)}%`);
      console.log(`   Buyout Rate: ${stats.conversions.buyoutPercent.toFixed(2)}%`);
      console.log(`   Vendor Code: ${product.vendorCode}`);
      console.log('');
    });

    // Calculate aggregate metrics
    const totalRevenue = performance.products.reduce(
      (sum, e) => sum + e.statistic.selected.buyoutSum,
      0
    );
    const totalOrders = performance.products.reduce(
      (sum, e) => sum + e.statistic.selected.orderCount,
      0
    );
    const avgConversion =
      performance.products.reduce(
        (sum, e) => sum + e.statistic.selected.conversions.cartToOrderPercent,
        0
      ) / performance.products.length;

    console.log('Aggregate Metrics:');
    console.log(`  Total Revenue: ${totalRevenue.toLocaleString()} RUB`);
    console.log(`  Total Orders: ${totalOrders.toLocaleString()}`);
    console.log(`  Average Cart-to-Order Conversion: ${avgConversion.toFixed(2)}%`);
    console.log(
      `  Average Revenue per Product: ${(totalRevenue / performance.products.length).toLocaleString()} RUB`
    );
  } catch (error) {
    console.error('Error comparing product performance:', error);
  }
}

/**
 * Example 3: Search Performance Optimization
 *
 * Identify high-traffic, low-conversion product groups in Wildberries search.
 *
 * WB does not expose raw query strings as JSON; the search report ranks product
 * groups (by subject, brand or tag) by traffic and conversions that came from search.
 * The CSV report `SEARCH_QUERIES_PREMIUM_REPORT_TEXT` (see exportAnalyticsToCSV)
 * returns per-query rows.
 */
async function optimizeSearchQueries(sdk: WildberriesSDK): Promise<void> {
  console.log('\n=== Search Performance Optimization ===\n');

  try {
    const searchReport = await sdk.analytics.createTableGroup({
      currentPeriod: MONTH,
      orderBy: { field: 'openCard', mode: 'desc' },
      positionCluster: 'all',
      limit: 50,
      offset: 0,
    });
    const groups = searchReport.data.groups;

    console.log(`Total Search Groups Analyzed: ${groups.length}\n`);

    // Top groups by traffic from search (already sorted by `openCard` desc)
    const topByTraffic = groups.slice(0, 10);

    console.log('Top 10 Groups by Search Traffic:\n');
    topByTraffic.forEach((group, index) => {
      const { metrics } = group;
      console.log(`${index + 1}. "${describeSearchGroup(group)}"`);
      console.log(`   Card Opens from Search: ${metrics.openCard.current.toLocaleString()}`);
      console.log(`   Open-to-Cart Conversion: ${metrics.openToCart.current.toFixed(2)}%`);
      console.log(`   Cart-to-Order Conversion: ${metrics.cartToOrder.current.toFixed(2)}%`);
      console.log(`   Orders: ${metrics.orders.current.toLocaleString()}`);
      console.log(`   Avg Position: ${metrics.avgPosition.current}`);
      console.log('');
    });

    // Identify optimization opportunities (high traffic, low conversion to cart)
    const opportunities = groups
      .filter((g) => g.metrics.openCard.current > 1000 && g.metrics.openToCart.current < 2)
      .sort((a, b) => b.metrics.openCard.current - a.metrics.openCard.current);

    if (opportunities.length > 0) {
      console.log('\nOptimization Opportunities (High Traffic, Low Conversion):\n');
      opportunities.slice(0, 5).forEach((group, index) => {
        console.log(`${index + 1}. "${describeSearchGroup(group)}"`);
        console.log(
          `   Card Opens from Search: ${group.metrics.openCard.current.toLocaleString()}`
        );
        console.log(`   Open-to-Cart Conversion: ${group.metrics.openToCart.current.toFixed(2)}%`);
        console.log('   Potential: Optimize product titles/descriptions for this query');
        console.log('');
      });
    }
  } catch (error) {
    console.error('Error optimizing search performance:', error);
  }
}

/**
 * Example 4: Category Performance Analysis
 *
 * Analyze performance at category (subject) level with top performers.
 * There is no dedicated category endpoint — filter the v3 sales funnel by `subjectIds`
 * and aggregate the product rows.
 */
async function analyzeCategoryPerformance(sdk: WildberriesSDK): Promise<void> {
  console.log('\n=== Category Performance Analysis ===\n');

  try {
    const subjectId = 447; // Example subject (category) ID

    const funnel = await sdk.analytics.getSalesFunnelProducts({
      selectedPeriod: MONTH,
      subjectIds: [subjectId],
      orderBy: { field: 'buyoutSum', mode: 'desc' },
      limit: 100,
      offset: 0,
    });
    const products = funnel.products;

    const categoryName = products[0]?.product.subjectName ?? `Subject ${subjectId}`;
    const totalRevenue = products.reduce((sum, e) => sum + e.statistic.selected.buyoutSum, 0);
    const totalUnits = products.reduce((sum, e) => sum + e.statistic.selected.buyoutCount, 0);

    console.log(`Category: ${categoryName} (ID: ${subjectId})`);
    console.log(`Total Products: ${products.length}`);
    console.log(`Total Revenue: ${totalRevenue.toLocaleString()} RUB`);
    console.log(`Total Units Sold: ${totalUnits.toLocaleString()}`);
    console.log(
      `Avg Revenue per Product: ${(products.length > 0 ? totalRevenue / products.length : 0).toLocaleString()} RUB\n`
    );

    console.log('Top 10 Products in Category:\n');
    products.slice(0, 10).forEach((entry, index) => {
      const { product } = entry;
      const revenue = entry.statistic.selected.buyoutSum;
      const unitsSold = entry.statistic.selected.buyoutCount;
      const share = totalRevenue > 0 ? (revenue / totalRevenue) * 100 : 0;

      console.log(
        `${index + 1}. ${product.title || `Product ${product.nmId}`} (ID: ${product.nmId})`
      );
      console.log(`   Revenue: ${revenue.toLocaleString()} RUB`);
      console.log(`   Units Sold: ${unitsSold.toLocaleString()}`);
      console.log(`   % of Category Revenue: ${share.toFixed(2)}%`);
      console.log('');
    });
  } catch (error) {
    console.error('Error analyzing category performance:', error);
  }
}

/**
 * Example 5: Product History Time-Series Data (v3)
 *
 * Analyze daily performance trends using v3 Sales Funnel history
 */
async function analyzeProductHistory(sdk: WildberriesSDK): Promise<void> {
  console.log('\n=== Product History Analysis (v3) ===\n');

  try {
    const history = await sdk.analytics.getSalesFunnelProductsHistory({
      selectedPeriod: WEEK,
      nmIds: [12345, 67890],
      aggregationLevel: 'day',
    });

    history.forEach((entry) => {
      console.log(`Product: ${entry.product.brandName} (ID: ${entry.product.nmId})`);
      console.log(`Category: ${entry.product.subjectName}\n`);

      console.log('Daily Performance:');
      entry.history.forEach((day) => {
        console.log(`  ${day.date}:`);
        console.log(`    Views: ${day.openCount.toLocaleString()}`);
        console.log(`    Add to Cart: ${day.cartCount.toLocaleString()}`);
        console.log(`    Orders: ${day.orderCount.toLocaleString()}`);
        console.log(`    Purchases: ${day.buyoutCount.toLocaleString()}`);
        console.log(`    Revenue: ${day.buyoutSum.toLocaleString()} RUB`);
        console.log(`    Buyout Rate: ${day.buyoutPercent.toFixed(2)}%`);
      });
      console.log('');
    });
  } catch (error) {
    console.error('Error analyzing product history:', error);
  }
}

/**
 * WB wraps grouped rows in data. Existing 7.x fixtures can return the array directly.
 * Validate all displayed fields before printing the first group.
 * This example update ships in the release after 7.0.0.
 * @since task-349
 */
function readGroups(body: GroupRows | { data: GroupRows } | null): GroupRows {
  const rows = Array.isArray(body) ? body : body?.data;
  if (
    !Array.isArray(rows) ||
    !rows.every(
      (row: Partial<GroupRows[number]> | null) =>
        typeof row?.product?.brandName === 'string' &&
        typeof row.product.subjectName === 'string' &&
        Number.isFinite(row.product.nmId) &&
        Array.isArray(row.history) &&
        row.history.every(
          (day: SalesFunnelHistory | null) =>
            typeof day?.date === 'string' &&
            Number.isFinite(day.openCount) &&
            Number.isFinite(day.cartCount) &&
            Number.isFinite(day.orderCount) &&
            Number.isFinite(day.buyoutCount) &&
            Number.isFinite(day.buyoutSum)
        )
    )
  ) {
    throw new TypeError('Invalid grouped history response');
  }
  return rows;
}

/**
 * Example 5b: Grouped History Analysis (v3)
 *
 * Analyze aggregated performance trends by brand/category/tag using v3 Sales Funnel
 */
async function analyzeGroupedHistory(sdk: Pick<WildberriesSDK, 'analytics'>): Promise<void> {
  console.log('\n=== Grouped History Analysis (v3) ===\n');

  try {
    const grouped = await sdk.analytics.getSalesFunnelGroupedHistory({
      selectedPeriod: WEEK,
      brandNames: ['BrandA', 'BrandB'],
      subjectIds: [100, 200],
      tagIds: [],
      aggregationLevel: 'day',
      skipDeletedNm: true,
    });

    readGroups(grouped).forEach((entry) => {
      console.log(`Group: ${entry.product.brandName} — ${entry.product.subjectName}`);
      console.log(`  Product ID: ${entry.product.nmId}\n`);

      console.log('  Daily Grouped Performance:');
      entry.history.forEach((day) => {
        // History rows carry sums and counts, not the average price — derive it
        const avgPrice = day.buyoutCount > 0 ? day.buyoutSum / day.buyoutCount : 0;

        console.log(`    ${day.date}:`);
        console.log(`      Views: ${day.openCount.toLocaleString()}`);
        console.log(`      Cart: ${day.cartCount.toLocaleString()}`);
        console.log(`      Orders: ${day.orderCount.toLocaleString()}`);
        console.log(`      Revenue: ${day.buyoutSum.toLocaleString()} RUB`);
        console.log(`      Avg Price: ${avgPrice.toLocaleString()} RUB`);
      });
      console.log('');
    });
  } catch (error) {
    console.error('Error analyzing grouped history:', error);
  }
}

/**
 * Example 6: Generate and Download Analytics Report
 *
 * Create a CSV report (DETAIL_HISTORY_REPORT = sales funnel per product/day),
 * poll its status and download the ZIP archive with the CSV inside.
 *
 * Flow: `createNmReportDownload()` → `getNmReportDownloads()` → `getDownloadsFile()`.
 * The report `id` is a UUID you generate yourself; WB echoes it back.
 */
async function generateAnalyticsReport(sdk: WildberriesSDK): Promise<void> {
  console.log('\n=== Generate Analytics Report ===\n');

  try {
    // Initiate report generation
    console.log('Generating sales funnel CSV report...');
    const reportId = randomUUID();
    const request: SalesFunnelProductReq = {
      id: reportId,
      reportType: 'DETAIL_HISTORY_REPORT',
      userReportName: 'sales-funnel-january',
      params: {
        startDate: MONTH.start,
        endDate: MONTH.end,
        aggregationLevel: 'day',
      },
    };
    const reportGen = await sdk.analytics.createNmReportDownload(request);

    console.log(`Report ID: ${reportId}`);
    console.log(`Status: ${reportGen.data}`);
    console.log('');

    // Poll for completion (WB: 3 requests/minute — keep the interval ≥ 20 s in production)
    console.log('Checking report status...');
    const report = await waitForReport(sdk, reportId);

    console.log(`\nReport Status: ${report.status}`);
    console.log(`Report Name: ${report.name}`);
    console.log(`File Size: ${(report.size / 1024).toFixed(2)} KB`);
    console.log(`Period: ${report.startDate} → ${report.endDate}`);

    // Download: the SDK returns the ZIP archive as an ArrayBuffer
    const archive = await sdk.analytics.getDownloadsFile(report.id);
    console.log(`Downloaded ZIP with CSV: ${(archive.byteLength / 1024).toFixed(2)} KB`);
  } catch (error) {
    console.error('Error generating analytics report:', error);
  }
}

/**
 * Example 7: Complete Dashboard Data Aggregation (v3)
 *
 * Combine multiple analytics endpoints to build a complete dashboard
 */
async function buildCompleteDashboard(sdk: WildberriesSDK): Promise<void> {
  console.log('\n=== Building Complete Analytics Dashboard (v3) ===\n');

  try {
    const period = MONTH;

    console.log('Fetching dashboard data...\n');

    // Fetch all data in parallel for performance
    const [funnel, searchReport] = await Promise.all([
      sdk.analytics.getSalesFunnelProducts({
        selectedPeriod: period,
        orderBy: { field: 'buyoutSum', mode: 'desc' },
        limit: 100,
        offset: 0,
      }),
      sdk.analytics.createTableGroup({
        currentPeriod: period,
        orderBy: { field: 'openCard', mode: 'desc' },
        positionCluster: 'all',
        limit: 10,
        offset: 0,
      }),
    ]);

    // Calculate KPIs from v3 response
    const totalViews = funnel.products.reduce((sum, e) => sum + e.statistic.selected.openCount, 0);
    const totalPurchases = funnel.products.reduce(
      (sum, e) => sum + e.statistic.selected.buyoutCount,
      0
    );
    const totalRevenue = funnel.products.reduce(
      (sum, e) => sum + e.statistic.selected.buyoutSum,
      0
    );
    const overallConversion = totalViews > 0 ? (totalPurchases / totalViews) * 100 : 0;

    // Display Dashboard
    console.log('='.repeat(60));
    console.log('                   ANALYTICS DASHBOARD');
    console.log('='.repeat(60));
    console.log(`Period: ${period.start} to ${period.end}`);
    console.log('='.repeat(60));
    console.log('');

    console.log('KEY PERFORMANCE INDICATORS');
    console.log('-'.repeat(60));
    console.log(`Total Views:           ${totalViews.toLocaleString()}`);
    console.log(`Total Purchases:       ${totalPurchases.toLocaleString()}`);
    console.log(`Total Revenue:         ${totalRevenue.toLocaleString()} RUB`);
    console.log(`Conversion Rate:       ${overallConversion.toFixed(2)}%`);
    console.log(
      `Avg Revenue per Sale:  ${totalPurchases > 0 ? (totalRevenue / totalPurchases).toLocaleString() : 0} RUB`
    );
    console.log('');

    console.log('TOP 3 PRODUCTS BY REVENUE');
    console.log('-'.repeat(60));
    funnel.products
      .slice(0, 3) // already sorted by buyoutSum desc
      .forEach((e, i) => {
        console.log(
          `${i + 1}. ${e.product.title || `Product ${e.product.nmId}`}: ${e.statistic.selected.buyoutSum.toLocaleString()} RUB`
        );
      });
    console.log('');

    console.log('TOP 3 SEARCH GROUPS BY TRAFFIC');
    console.log('-'.repeat(60));
    searchReport.data.groups
      .slice(0, 3) // already sorted by openCard desc
      .forEach((g, i) => {
        console.log(
          `${i + 1}. "${describeSearchGroup(g)}": ${g.metrics.openCard.current.toLocaleString()} card opens (${g.metrics.cartToOrder.current.toFixed(2)}% cart-to-order)`
        );
      });
    console.log('');

    console.log('='.repeat(60));
    console.log('Dashboard data successfully aggregated!');
    console.log('='.repeat(60));
  } catch (error) {
    console.error('Error building dashboard:', error);
  }
}

/**
 * Example 8: Stock and Inventory Analysis
 *
 * Demonstrates:
 * - Current stock on WB warehouses per product/warehouse (`getWbWarehousesStock`)
 * - Sales velocity from the daily sales-funnel history
 * - Predicting restock dates
 *
 * Change-level stock history is only available as the `STOCK_HISTORY_DAILY_CSV`
 * report (see exportAnalyticsToCSV).
 */
async function analyzeStockHistory(sdk: WildberriesSDK): Promise<void> {
  console.log('\n📦 Stock & Inventory Analysis\n');

  try {
    const nmId = 12345;

    // Current stock on WB warehouses (updated every 30 minutes; 1 row = 1 size × 1 warehouse)
    const stock = await sdk.analytics.getWbWarehousesStock({ nmIds: [nmId] });

    // Daily purchases for the last week → average daily velocity
    const history = await sdk.analytics.getSalesFunnelProductsHistory({
      selectedPeriod: WEEK,
      nmIds: [nmId],
      aggregationLevel: 'day',
    });

    const items = stock.data.items;
    const onHand = items.reduce((sum, item) => sum + item.quantity, 0);
    const inTransitToClient = items.reduce((sum, item) => sum + item.inWayToClient, 0);
    const inTransitFromClient = items.reduce((sum, item) => sum + item.inWayFromClient, 0);

    const days = history[0]?.history ?? [];
    const unitsSold = days.reduce((sum, day) => sum + day.buyoutCount, 0);
    const velocity = days.length > 0 ? unitsSold / days.length : 0;

    console.log(`Product: ${nmId}`);
    console.log(`\n📊 Summary:`);
    console.log(`  On Hand (WB warehouses): ${onHand} units`);
    console.log(`  In Transit to Client: ${inTransitToClient} units`);
    console.log(`  In Transit from Client (returns): ${inTransitFromClient} units`);
    console.log(`  Purchases (${days.length} days): ${unitsSold} units`);
    console.log(`  Avg Daily Velocity: ${velocity.toFixed(2)} units/day`);

    // Stock by warehouse and region
    console.log(`\n📋 Stock by Warehouse:`);
    const byWarehouse = new Map<string, number>();
    for (const item of items) {
      const key = `${item.warehouseName} (${item.regionName})`;
      byWarehouse.set(key, (byWarehouse.get(key) ?? 0) + item.quantity);
    }
    for (const [warehouse, quantity] of byWarehouse) {
      console.log(`  ${warehouse}: ${quantity} units`);
    }

    // Daily purchases
    console.log(`\n📅 Daily Purchases (last ${days.length} days):`);
    days.slice(-7).forEach((day) => {
      console.log(`  ${day.date}: ${day.buyoutCount} bought / ${day.orderCount} ordered`);
    });

    // Calculate stock velocity and predict restock
    if (velocity > 0 && onHand > 0) {
      const daysUntilZero = onHand / velocity;
      const restockDate = new Date();
      restockDate.setDate(restockDate.getDate() + Math.ceil(daysUntilZero));

      console.log(`\n⚠️  Stock Velocity Alert:`);
      console.log(`  Current velocity: ${velocity.toFixed(2)} units/day`);
      console.log(`  Days until stockout: ${Math.ceil(daysUntilZero)} days`);
      console.log(`  Recommended restock date: ${restockDate.toLocaleDateString()}`);
    } else if (velocity > 0 && onHand === 0) {
      console.log(`\n🚨 Out of stock while sales continue — restock immediately`);
    } else {
      console.log(`\n✅ No purchases in the selected period — stock is stable`);
    }
  } catch (error) {
    console.error('Error analyzing stock history:', error);
    throw error;
  }
}

/**
 * Example 9: CSV Export for BI Tools
 *
 * Demonstrates:
 * - Creating CSV reports of different types (stock history, sales funnel, search queries)
 * - Polling for completion
 * - Downloading the finished report (ZIP with CSV inside)
 *
 * Every report needs a seller-generated UUID `id` and a `reportType`; WB has no
 * delimiter/encoding options — the CSV inside the ZIP is ready for Excel, Tableau, Power BI.
 * Daily limit: 20 reports per seller account.
 */
async function exportAnalyticsToCSV(sdk: WildberriesSDK): Promise<void> {
  console.log('\n📥 CSV Export for BI Tools\n');

  try {
    // Example 1: Daily stock history report (window up to 3 months)
    console.log('Creating stock history CSV report (STOCK_HISTORY_DAILY_CSV)...');

    const stockReportId = randomUUID();
    const stockReportRequest: InventoryHistoryReportReq = {
      id: stockReportId,
      reportType: 'STOCK_HISTORY_DAILY_CSV',
      userReportName: 'stock-history-q1',
      params: {
        currentPeriod: { start: '2026-01-01', end: '2026-03-31' },
        stockType: 'wb',
        skipDeletedNm: true,
      },
    };
    const stockExport = await sdk.analytics.createNmReportDownload(stockReportRequest);

    console.log(`✅ CSV export initiated`);
    console.log(`  Report ID: ${stockReportId}`);
    console.log(`  Status: ${stockExport.data}`);

    // Poll for completion (WB: 3 requests/minute)
    console.log('\nPolling for CSV completion...');
    const csvReport = await waitForReport(sdk, stockReportId);

    // Download completed report
    console.log('\n✅ CSV export completed!');
    console.log(`  Report Name: ${csvReport.name}`);
    console.log(`  File size: ${(csvReport.size / 1024).toFixed(2)} KB`);
    console.log(`  Period: ${csvReport.startDate} → ${csvReport.endDate}`);

    // Example 2: Sales funnel per product, grouped by week
    console.log('\n\nCreating sales funnel CSV report (DETAIL_HISTORY_REPORT)...');

    const funnelRequest: SalesFunnelProductReq = {
      id: randomUUID(),
      reportType: 'DETAIL_HISTORY_REPORT',
      userReportName: 'sales-funnel-weekly',
      params: {
        startDate: MONTH.start,
        endDate: MONTH.end,
        aggregationLevel: 'week',
      },
    };
    const funnelExport = await sdk.analytics.createNmReportDownload(funnelRequest);

    console.log(`✅ Sales funnel export initiated: ${funnelExport.data}`);

    // Example 3: Search queries by text (per-query rows, sorted by orders)
    console.log('\nCreating search queries CSV report (SEARCH_QUERIES_PREMIUM_REPORT_TEXT)...');

    const searchRequest: SearchReportTextReq = {
      id: randomUUID(),
      reportType: 'SEARCH_QUERIES_PREMIUM_REPORT_TEXT',
      userReportName: 'search-queries-january',
      params: {
        currentPeriod: MONTH,
        topOrderBy: 'orders',
        orderBy: { field: 'orders', mode: 'desc' },
        limit: 1000, // Max rows depends on your seller tariff (standard / advanced)
      },
    };
    const searchExport = await sdk.analytics.createNmReportDownload(searchRequest);

    console.log(`✅ Search queries export initiated: ${searchExport.data}`);

    // Download with getDownloadsFile() — returns the ZIP archive as an ArrayBuffer;
    // extract the CSV with any ZIP library before importing into a BI tool
    console.log('\n\nDownloading report with getDownloadsFile()...');
    try {
      const archive = await sdk.analytics.getDownloadsFile(stockReportId);
      console.log('✅ Report downloaded');
      console.log(`  ZIP archive: ${(archive.byteLength / 1024).toFixed(2)} KB`);
    } catch (error) {
      console.log('⏳ Report not ready yet - poll getNmReportDownloads() until status is SUCCESS');
      throw error;
    }

    // BI Tool integration notes
    console.log('\n\n📊 BI Tool Integration Tips:');
    console.log('  • Reports are ZIP archives with UTF-8 CSV inside — unzip first');
    console.log('  • Excel (European locales): import as UTF-8 CSV, delimiter ","');
    console.log('  • Tableau / Power BI: connect to the extracted CSV file');
    console.log('  • Python/R: pandas.read_csv() / read.csv() on the extracted file');
    console.log('  • Google Sheets: File → Import → Upload the CSV');
    console.log('  • Finished reports are available for 48 hours - download promptly!');
  } catch (error) {
    console.error('Error exporting analytics to CSV:', error);
    throw error;
  }
}

/**
 * Main function - Run all analytics examples
 */
async function main(): Promise<void> {
  const apiKey = process.env.WB_API_KEY;
  const sdk = new WildberriesSDK({
    apiKey: apiKey?.length ? apiKey : 'your-api-key-here',
  });

  console.log('🚀 Wildberries Analytics Dashboard Examples\n');
  console.log('='.repeat(60));

  try {
    // Run all analytics examples
    await analyzeSalesFunnel(sdk);
    await compareProductPerformance(sdk);
    await optimizeSearchQueries(sdk);
    await analyzeCategoryPerformance(sdk);
    await analyzeProductHistory(sdk);
    await analyzeGroupedHistory(sdk);
    await generateAnalyticsReport(sdk);

    // Story 3.4: Stock History and CSV Export examples
    await analyzeStockHistory(sdk);
    await exportAnalyticsToCSV(sdk);

    await buildCompleteDashboard(sdk);

    console.log('\n' + '='.repeat(60));
    console.log('✅ All analytics examples completed successfully!');
  } catch (error) {
    console.error('\n❌ Error running analytics examples:');

    if (error instanceof RateLimitError) {
      console.error(`⏱️  Rate limit exceeded: ${error.message}`);
      console.error(`   Retry after: ${error.retryAfter}ms`);
      console.error(
        `   Analytics API: 3 req/min for funnel & search, 3 req/min + 20/day for reports`
      );
    } else if (error instanceof AuthenticationError) {
      console.error(`🔐 Authentication failed: ${error.message}`);
      console.error(`   Verify API key and analytics permissions`);
    } else if (error instanceof ValidationError) {
      console.error(`❌ Validation error: ${error.message}`);
      console.error(`   Check date format and period ranges`);
    } else if (error instanceof NetworkError) {
      console.error(`🌐 Network error: ${error.message}`);
    } else if (error instanceof WBAPIError) {
      console.error(`⚠️  API error (${error.statusCode}): ${error.message}`);
    } else {
      console.error('Unexpected error:', error);
    }
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch(console.error);
}

// Export functions for use in other modules
export {
  analyzeSalesFunnel,
  compareProductPerformance,
  optimizeSearchQueries,
  analyzeCategoryPerformance,
  analyzeProductHistory,
  analyzeGroupedHistory,
  generateAnalyticsReport,
  buildCompleteDashboard,
  analyzeStockHistory,
  exportAnalyticsToCSV,
};

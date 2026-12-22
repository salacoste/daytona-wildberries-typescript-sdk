/**
 * Reports and Analytics - Comprehensive Reporting Workflows
 *
 * This comprehensive example demonstrates complete reporting workflows for operational analytics:
 * - Inbound shipments tracking via the async paid acceptance report (create → poll → download)
 * - Real-time stock level monitoring and low-stock alerts
 * - Customer order tracking with regional and warehouse analysis
 * - Sales revenue analysis with category performance breakdowns
 * - Compliance/excise reports for regulated goods (alcohol, tobacco)
 * - Async report generation (warehouse remains) with polling workflow
 * - Multi-locale report support (Russian, English, Chinese)
 *
 * **Complexity**: 🟡 Intermediate
 * **Estimated Time**: 20 minutes
 *
 * **Prerequisites:**
 * - Valid Wildberries API key set in WB_API_KEY environment variable
 * - Reports module permissions enabled
 * - Active seller account with transaction history
 * - Warehouse operations data (acceptance, stocks, orders, sales)
 * - Understanding of async report tasks (create → poll → download)
 * - Optional: Excise goods for compliance reporting
 *
 * **What This Example Covers:**
 * - **Inbound Shipments**: Acceptance report task with per-shipment aggregation
 * - **Stock Monitoring**: Low-stock alerts, out-of-stock detection, transit tracking
 * - **Order Analytics**: Regional distribution, warehouse performance, cancellation rates
 * - **Sales Analysis**: Revenue metrics, category breakdown, discount distribution
 * - **Excise Reporting**: Compliance reports for regulated goods by country
 * - **Async Reports**: 3-step workflow (create → poll → download)
 * - **Locale Support**: Generate reports in ru/en/zh for international teams
 *
 * **Expected Output:**
 * ```
 * === Fetching Inbound Shipments ===
 *   ✓ Task created: a1b2c3d4-e5f6
 *   Attempt 1: Status = processing
 *   Attempt 5: Status = done
 *   ✓ Received 45,234 records
 *
 * Total records fetched: 45,234
 * Summary:
 *   Total items received: 567,890
 *   Unique shipments: 12
 *
 * === Monitoring Stock Levels ===
 * Total SKUs in stock: 3,456
 * ⚠️  Low stock items (< 5 units): 47
 * 🚨 Out of stock items: 12
 * 🚚 Items in transit: 234
 *   To customers: 456 units
 *   From customers (returns): 89 units
 *
 * === Generating Warehouse Remains Report (async) ===
 * Step 1: Creating report task...
 * ✓ Task created: a1b2c3d4-e5f6
 *
 * Step 2: Polling task status...
 *   Attempt 1: Status = queue
 *   Attempt 5: Status = done
 * ✓ Report ready (status = done)
 *
 * Step 3: Downloading report...
 * ✓ Report downloaded: 3,456 rows
 * ```
 *
 * **Usage:**
 * ```bash
 * export WB_API_KEY="your_api_key_here"
 * tsx examples/reports-analytics.ts
 * ```
 *
 * **Related Examples:**
 * - analytics-dashboard.ts - Sales funnel and performance analytics
 * - business-dashboard.ts - Integrated business metrics
 * - finances-reports-payouts.ts - Financial reporting workflows
 *
 * **Common Issues:**
 * - "Truncated results": stocks/orders/sales cap rows per response — re-request with the last row's lastChangeDate as dateFrom
 * - "Async report timeout": Large reports may take 5+ minutes
 * - "Stock data delayed": Stock updates may have 15-minute lag
 * - "Excise report empty": No regulated goods or wrong date range
 * - "Locale not supported": Only ru/en/zh available for reports
 *
 * @see {@link https://dev.wildberries.ru/openapi/statistics-api} - Official Reports API
 */

import {
  WildberriesSDK,
  RateLimitError,
  AuthenticationError,
  ValidationError,
  NetworkError,
  WBAPIError,
} from '../src';
import type {
  AcceptanceReportDownloadItem,
  CreateTaskResponse,
  ExciseReportResponse,
  GetTasksResponse,
  ModelsExciseReportResponseData,
  OrdersItem,
  SalesItem,
  StocksItem,
  WarehouseRemainsDownloadItem,
} from '../src/types/reports.types';

// ============================================================================
// Setup
// ============================================================================

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  timeout: 60000, // 60 seconds for long operations
  logLevel: 'info',
});

/** Wait before the next polling attempt. */
const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Extract the task ID from a "create report task" response.
 *
 * `data.taskId` is optional in the response — fail fast instead of polling with `undefined`.
 */
function requireTaskId(response: CreateTaskResponse, reportName: string): string {
  const taskId = response.data?.taskId;
  if (!taskId) {
    throw new Error(`WB did not return a task ID for the ${reportName} report`);
  }
  return taskId;
}

/**
 * Poll a report task until WB finishes generating it.
 *
 * Statuses returned by WB: `new` → `processing` → `done`
 * (`canceled` and `purged` are terminal failures). Returns the final status.
 *
 * @param taskId - ID returned by the "create task" method
 * @param pollStatus - One of the `get*TaskStatus()` methods, wrapped in an arrow function to keep `this` bound
 */
async function waitForReportTask(
  taskId: string,
  pollStatus: (id: string) => Promise<GetTasksResponse>,
  maxAttempts = 60, // 5 minutes max (5s interval)
  intervalMs = 5000
): Promise<string> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const statusResponse = await pollStatus(taskId);
    const status = statusResponse.data?.status ?? 'unknown';

    console.log(`  Attempt ${attempt}: Status = ${status}`);

    if (status === 'done') {
      return status;
    }
    if (status === 'canceled' || status === 'purged') {
      throw new Error(`Report generation failed (status = ${status})`);
    }

    await sleep(intervalMs);
  }

  throw new Error('Report generation timeout');
}

// ============================================================================
// Example 1: Fetch Inbound Shipments (Paid Acceptance Report)
// ============================================================================

/**
 * Fetch inbound shipments for a period using the paid acceptance report.
 *
 * The old `GET /api/v1/supplier/incomes` endpoint (and the SDK's `getIncomes()`)
 * was removed in SDK v3.0.0. WB now serves inbound data as an async report, so
 * the flow is the same 3-step workflow as Example 6: create a task → poll → download.
 * Each downloaded row belongs to one shipment (`incomeId`) and one article (`nmID`).
 */
async function fetchInboundShipments(): Promise<AcceptanceReportDownloadItem[]> {
  console.log('📦 Fetching inbound shipments...\n');

  // Step 1: Create a report task for the period
  const task = await sdk.reports.acceptanceReport({
    dateFrom: '2024-01-01',
    dateTo: '2024-01-07',
  });
  const taskId = requireTaskId(task, 'acceptance');
  console.log(`  ✓ Task created: ${taskId}`);

  // Step 2: Poll status until done
  await waitForReportTask(taskId, (id) => sdk.reports.getAcceptanceReportTaskStatus(id));

  // Step 3: Download the report rows
  const rows = await sdk.reports.downloadAcceptanceReport(taskId);
  console.log(`  ✓ Received ${rows.length} records\n`);

  console.log(`Total records fetched: ${rows.length}\n`);

  // Analyze the data (numeric fields are optional — WB omits them when empty)
  const totalQuantity = rows.reduce((sum, row) => sum + (row.count ?? 0), 0);
  const shipments = new Set(
    rows.map((row) => row.incomeId).filter((incomeId): incomeId is number => incomeId !== undefined)
  );

  console.log('Summary:');
  console.log(`  Total items received: ${totalQuantity}`);
  console.log(`  Unique shipments: ${shipments.size}\n`);

  return rows;
}

// ============================================================================
// Example 2: Monitor Stock Levels and Inventory
// ============================================================================

/**
 * Stock row with the numeric fields defaulted to 0.
 *
 * Every field in {@link StocksItem} is optional (WB omits empty values), so
 * normalize once before filtering / summing instead of repeating `?? 0`.
 */
interface StockLevel {
  supplierArticle: string;
  subject: string;
  warehouseName: string;
  /** Items available for sale */
  quantity: number;
  /** Items being delivered to customers */
  inWayToClient: number;
  /** Items being returned by customers */
  inWayFromClient: number;
  /** Total unsold quantity registered at the warehouse */
  quantityFull: number;
}

/** Normalize a raw stock row into a {@link StockLevel}. */
function toStockLevel(stock: StocksItem): StockLevel {
  return {
    supplierArticle: stock.supplierArticle ?? 'unknown',
    subject: stock.subject ?? 'unknown',
    warehouseName: stock.warehouseName ?? 'unknown',
    quantity: stock.quantity ?? 0,
    inWayToClient: stock.inWayToClient ?? 0,
    inWayFromClient: stock.inWayFromClient ?? 0,
    quantityFull: stock.quantityFull ?? 0,
  };
}

/**
 * Fetch current stock levels for all products and analyze inventory distribution.
 *
 * Stock data includes:
 * - quantity: Items in warehouse
 * - inWayToClient: Items being delivered to customers
 * - inWayFromClient: Items being returned by customers
 * - quantityFull: Total (quantity + inWayToClient + inWayFromClient)
 */
async function monitorStockLevels(): Promise<StockLevel[]> {
  console.log('📊 Monitoring stock levels...\n');

  // Fetch stocks (use old date to get all records)
  const stocks = await sdk.reports.getSupplierStocks({
    dateFrom: '2019-01-01T00:00:00+03:00',
  });
  const levels = stocks.map(toStockLevel);

  console.log(`Total SKUs in stock: ${levels.length}\n`);

  // Find low stock items (less than 5 units available)
  const lowStock = levels.filter((stock) => stock.quantity < 5 && stock.quantity > 0);
  console.log(`⚠️  Low stock items (< 5 units): ${lowStock.length}`);
  if (lowStock.length > 0) {
    console.log('Top 5 low stock items:');
    lowStock.slice(0, 5).forEach((stock) => {
      console.log(
        `  - ${stock.supplierArticle} (${stock.subject}): ${stock.quantity} units at ${stock.warehouseName}`
      );
    });
    console.log();
  }

  // Find out-of-stock items
  const outOfStock = levels.filter((stock) => stock.quantity === 0);
  console.log(`🚨 Out of stock items: ${outOfStock.length}\n`);

  // Analyze items in transit
  const inTransit = levels.filter((stock) => stock.inWayToClient > 0 || stock.inWayFromClient > 0);
  console.log(`🚚 Items in transit: ${inTransit.length}`);
  if (inTransit.length > 0) {
    const toClient = inTransit.reduce((sum, stock) => sum + stock.inWayToClient, 0);
    const fromClient = inTransit.reduce((sum, stock) => sum + stock.inWayFromClient, 0);
    console.log(`  To customers: ${toClient} units`);
    console.log(`  From customers (returns): ${fromClient} units\n`);
  }

  // Warehouse distribution
  const warehouseStats = new Map<string, { count: number; totalQty: number }>();
  levels.forEach((stock) => {
    const stats = warehouseStats.get(stock.warehouseName) ?? { count: 0, totalQty: 0 };
    stats.count++;
    stats.totalQty += stock.quantityFull;
    warehouseStats.set(stock.warehouseName, stats);
  });

  console.log('Warehouse distribution:');
  Array.from(warehouseStats.entries())
    .sort((a, b) => b[1].totalQty - a[1].totalQty)
    .slice(0, 5)
    .forEach(([warehouse, stats]) => {
      console.log(`  ${warehouse}: ${stats.count} SKUs, ${stats.totalQty} total units`);
    });
  console.log();

  return levels;
}

// ============================================================================
// Example 3: Track Customer Orders
// ============================================================================

/**
 * Fetch and analyze customer orders.
 *
 * Use flag parameter to control data filtering:
 * - flag=0 or undefined: All changes (new orders + status updates)
 * - flag=1: Only new orders
 */
async function trackCustomerOrders(): Promise<OrdersItem[]> {
  console.log('🛒 Tracking customer orders...\n');

  const dateFrom = '2024-01-01T00:00:00+03:00';

  // Get only new orders (flag=1)
  const newOrders = await sdk.reports.getSupplierOrders({ dateFrom, flag: 1 });
  console.log(`New orders: ${newOrders.length}\n`);

  if (newOrders.length > 0) {
    // Calculate order statistics (finishedPrice is optional — default to 0)
    const totalRevenue = newOrders.reduce((sum, order) => sum + (order.finishedPrice ?? 0), 0);
    const averageOrderValue = totalRevenue / newOrders.length;

    console.log('Order Statistics:');
    console.log(`  Total orders: ${newOrders.length}`);
    console.log(`  Total revenue: ${totalRevenue.toFixed(2)} RUB`);
    console.log(`  Average order value: ${averageOrderValue.toFixed(2)} RUB\n`);

    // Analyze by warehouse
    const warehouseOrders = new Map<string, number>();
    newOrders.forEach((order) => {
      const warehouse = order.warehouseName ?? 'unknown';
      const count = warehouseOrders.get(warehouse) || 0;
      warehouseOrders.set(warehouse, count + 1);
    });

    console.log('Orders by warehouse:');
    Array.from(warehouseOrders.entries())
      .sort((a, b) => b[1] - a[1])
      .forEach(([warehouse, count]) => {
        console.log(`  ${warehouse}: ${count} orders`);
      });
    console.log();

    // Analyze by region
    const regionOrders = new Map<string, number>();
    newOrders.forEach((order) => {
      const region = order.regionName ?? 'unknown';
      const count = regionOrders.get(region) || 0;
      regionOrders.set(region, count + 1);
    });

    console.log('Top 5 regions by order count:');
    Array.from(regionOrders.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .forEach(([region, count]) => {
        console.log(`  ${region}: ${count} orders`);
      });
    console.log();

    // Check for canceled orders
    const canceledOrders = newOrders.filter((order) => order.isCancel);
    if (canceledOrders.length > 0) {
      console.log(`⚠️  Canceled orders: ${canceledOrders.length}\n`);
    }
  }

  return newOrders;
}

// ============================================================================
// Example 4: Analyze Sales and Returns
// ============================================================================

/**
 * Fetch and analyze sales data including returns and revenue metrics.
 */
async function analyzeSalesAndReturns(): Promise<SalesItem[]> {
  console.log('💰 Analyzing sales and returns...\n');

  const dateFrom = '2024-01-01T00:00:00+03:00';

  const sales = await sdk.reports.getSupplierSales({ dateFrom });
  console.log(`Total sales records: ${sales.length}\n`);

  if (sales.length > 0) {
    // Calculate revenue metrics
    // Money / percent fields are optional — default to 0
    const totalSaleAmount = sales.reduce((sum, sale) => sum + (sale.paymentSaleAmount ?? 0), 0);
    const totalForPay = sales.reduce((sum, sale) => sum + (sale.forPay ?? 0), 0);

    console.log('Revenue Metrics:');
    console.log(`  Total sale amount: ${totalSaleAmount.toFixed(2)} RUB`);
    console.log(`  Total for payout: ${totalForPay.toFixed(2)} RUB`);
    console.log(`  Commission: ${(totalSaleAmount - totalForPay).toFixed(2)} RUB\n`);

    // Analyze by category (category is optional — group missing ones under a label)
    const categoryRevenue = new Map<string, { count: number; revenue: number }>();
    sales.forEach((sale) => {
      const category = sale.category ?? 'unknown';
      const stats = categoryRevenue.get(category) || { count: 0, revenue: 0 };
      stats.count++;
      stats.revenue += sale.forPay ?? 0;
      categoryRevenue.set(category, stats);
    });

    console.log('Top 5 categories by revenue:');
    Array.from(categoryRevenue.entries())
      .sort((a, b) => b[1].revenue - a[1].revenue)
      .slice(0, 5)
      .forEach(([category, stats]) => {
        console.log(`  ${category}: ${stats.count} sales, ${stats.revenue.toFixed(2)} RUB`);
      });
    console.log();

    // Analyze discount distribution
    const avgDiscount =
      sales.reduce((sum, sale) => sum + (sale.discountPercent ?? 0), 0) / sales.length;
    const avgSPP = sales.reduce((sum, sale) => sum + (sale.spp ?? 0), 0) / sales.length;

    console.log('Discount Analysis:');
    console.log(`  Average discount: ${avgDiscount.toFixed(2)}%`);
    console.log(`  Average SPP (seller promo): ${avgSPP.toFixed(2)}%\n`);
  }

  return sales;
}

// ============================================================================
// Example 5: Generate Excise/Compliance Report
// ============================================================================

/**
 * Generate excise report for compliance purposes.
 *
 * This report is useful for tracking excise goods (alcohol, tobacco, etc.)
 * for tax and regulatory compliance.
 */
async function generateExciseReport(): Promise<ExciseReportResponse> {
  console.log('📋 Generating excise report...\n');

  const dateFrom = '2024-01-01';
  const dateTo = '2024-01-31';

  // Generate report for all countries
  const report = await sdk.reports.createAnalyticsExciseReport({ dateFrom, dateTo });

  // `response` and `data` are optional — default to an empty list.
  // `ModelsExciseReportResponseData` is the array type; index it to get one row.
  const records: ModelsExciseReportResponseData = report.response?.data ?? [];
  console.log(`Excise records: ${records.length}\n`);

  if (records.length > 0) {
    const currency = records[0].currency_name_short ?? '';

    // Analyze by country (name / price are optional in each record)
    const countryStats = new Map<string, { count: number; totalPrice: number }>();
    records.forEach((record) => {
      const country = record.name ?? 'unknown';
      const stats = countryStats.get(country) ?? { count: 0, totalPrice: 0 };
      stats.count++;
      stats.totalPrice += record.price ?? 0;
      countryStats.set(country, stats);
    });

    console.log('Excise by country:');
    Array.from(countryStats.entries()).forEach(([country, stats]) => {
      console.log(
        `  ${country}: ${stats.count} operations, ${stats.totalPrice.toFixed(2)} ${currency}`
      );
    });
    console.log();

    // Analyze by operation type: 1 — withdrawn from circulation, 2 — returned to circulation
    const operationTypes = new Map<number, number>();
    records.forEach((record) => {
      const typeId = record.operation_type_id;
      if (typeId === undefined) {
        return;
      }
      const count = operationTypes.get(typeId) ?? 0;
      operationTypes.set(typeId, count + 1);
    });

    console.log('Operations by type:');
    operationTypes.forEach((count, typeId) => {
      console.log(`  Type ${typeId}: ${count} operations`);
    });
    console.log();
  }

  // Generate report filtered by specific countries
  const filteredReport = await sdk.reports.createAnalyticsExciseReport(
    { dateFrom, dateTo },
    { countries: ['RU', 'BY'] }
  );
  const filteredRecords: ModelsExciseReportResponseData = filteredReport.response?.data ?? [];

  console.log(`Filtered report (RU, BY): ${filteredRecords.length} records\n`);

  return report;
}

// ============================================================================
// Example 6: Async Report Generation (Warehouse Remains)
// ============================================================================

/**
 * Create, poll, and download an async warehouse remains report.
 *
 * This demonstrates the three-step async report workflow:
 * 1. Create report task
 * 2. Poll status until done
 * 3. Download the report file
 */
async function generateWarehouseRemainsReport(): Promise<WarehouseRemainsDownloadItem[]> {
  console.log('📊 Generating warehouse remains report (async)...\n');

  // Step 1: Create report task
  console.log('Step 1: Creating report task...');
  const task = await sdk.reports.warehouseRemains({
    locale: 'ru',
    groupByBrand: true,
    groupBySubject: true,
  });

  const taskId = requireTaskId(task, 'warehouse remains');
  console.log(`✓ Task created: ${taskId}\n`);

  // Step 2: Poll status until done
  console.log('Step 2: Polling task status...');
  const status = await waitForReportTask(taskId, (id) =>
    sdk.reports.getWarehouseRemainsTaskStatus(id)
  );
  console.log(`✓ Report ready (status = ${status})\n`);

  // Step 3: Download report
  // The SDK returns the parsed report rows (not a file / Blob). Rows are grouped
  // by the `groupBy*` flags from step 1 — brand + subject here.
  console.log('Step 3: Downloading report...');
  const report = await sdk.reports.downloadWarehouseRemainsReport(taskId);

  console.log(`✓ Report downloaded: ${report.length} rows\n`);

  const sumWarehouses = (item: WarehouseRemainsDownloadItem): number =>
    (item.warehouses ?? []).reduce((sum, w) => sum + (w.quantity ?? 0), 0);

  const totalUnits = report.reduce((sum, item) => sum + sumWarehouses(item), 0);
  console.log(`Total units across all warehouses: ${totalUnits}`);
  console.log('Top 5 brand / subject groups:');
  report
    .slice(0, 5)
    .forEach((item) =>
      console.log(
        `  - ${item.brand ?? '?'} / ${item.subjectName ?? '?'}: ${sumWarehouses(item)} units`
      )
    );
  console.log();

  return report;
}

// ============================================================================
// Example 7: Locale Support in Reports
// ============================================================================

/**
 * Generate reports in different locales for international teams.
 */
async function generateReportsInDifferentLocales(): Promise<void> {
  console.log('🌍 Generating reports in different locales...\n');

  const locales = ['ru', 'en', 'zh'];

  for (const locale of locales) {
    console.log(`Generating report in ${locale.toUpperCase()}...`);

    const task = await sdk.reports.warehouseRemains({ locale });

    console.log(`  Task ID: ${task.data?.taskId ?? 'N/A'}\n`);

    // In production, you would poll and download each report (see Example 6)
  }
}

// ============================================================================
// Main Execution
// ============================================================================

async function main() {
  try {
    console.log('🚀 Wildberries Reports & Analytics Examples\n');
    console.log('='.repeat(60));
    console.log();

    // Run examples (comment out as needed)
    await fetchInboundShipments();
    await monitorStockLevels();
    await trackCustomerOrders();
    await analyzeSalesAndReturns();
    await generateExciseReport();
    await generateWarehouseRemainsReport();
    await generateReportsInDifferentLocales();

    console.log('='.repeat(60));
    console.log('\n✅ All examples completed successfully!');
  } catch (error) {
    console.error('\n❌ Error in reports workflow:');

    if (error instanceof RateLimitError) {
      console.error(`⏱️  Rate limit exceeded: ${error.message}`);
      console.error(`   Retry after: ${error.retryAfter}ms`);
    } else if (error instanceof AuthenticationError) {
      console.error(`🔐 Authentication failed: ${error.message}`);
      console.error(`   Verify API key and reports permissions`);
    } else if (error instanceof ValidationError) {
      console.error(`❌ Validation error: ${error.message}`);
      console.error(`   Check date cursors and pagination parameters`);
    } else if (error instanceof NetworkError) {
      console.error(`🌐 Network error: ${error.message}`);
      console.error(`   Large reports may timeout - increase SDK timeout setting`);
    } else if (error instanceof WBAPIError) {
      console.error(`⚠️  API error (${error.statusCode}): ${error.message}`);
    } else {
      console.error('Unexpected error:', error);
    }
    process.exit(1);
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

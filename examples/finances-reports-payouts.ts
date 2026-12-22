/**
 * Financial Reports and Payouts - Finances Module Complete Example
 *
 * This example demonstrates comprehensive financial reporting and payout management:
 * - Async financial report generation (paid storage) with create → poll → download
 * - Downloading WB-generated financial documents (acts, invoices, ...) in several formats
 * - Retrieving payout history (sales reports) with date filtering and pagination
 * - Getting a detailed payout breakdown with fees and deductions
 * - Filtering reports by period (weekly / daily) and type
 * - Reconciling payouts against detailed rows and acquiring reports
 *
 * **Complexity**: 🟡 Intermediate
 * **Estimated Time**: 20 minutes
 *
 * **Prerequisites:**
 * - Valid Wildberries API key set in WB_API_KEY environment variable
 * - Finances module permissions enabled on your API key
 * - Personal or Service token — sales/acquiring report endpoints reject Basic and Test tokens
 * - Active seller account with transaction history
 * - Sales report lists are available from 2025-01-01 (detailed rows from 2024-01-29)
 *
 * **What This Example Covers:**
 * - **Report Generation**: Create an async paid storage report task, poll status, download
 * - **Report Download**: Base64 documents via `getDocumentsDownload()`
 * - **Payout History**: `getSalesReportsList()` — one report = one payout period
 * - **Payout Details**: `getSalesReportsDetailedByReportId()` with fee aggregation
 * - **Money Handling**: all v1 amounts are strings — `parseMoneyAmount()` for math
 * - Error handling for report generation failures and timeouts
 *
 * **Expected Output:**
 * ```
 * === Generate and Download Paid Storage Report ===
 * Step 1: Creating report task...
 * ✓ Task created: a1b2c3d4-e5f6
 * Step 2: Polling task status...
 *   Attempt 1: Status = processing
 *   Attempt 5: Status = done
 * Step 3: Downloading report...
 * ✅ Report downloaded: 128 rows
 *
 * === Get Payout History ===
 * Found 4 payouts
 *
 * 1. Payout 307401554
 *    Period: 2026-01-12 → 2026-01-18
 *    Amount: 125450.50 RUB
 *
 * === Get Payout Details with Fee Breakdown ===
 * Fee Breakdown:
 *   Gross Amount: 150000.00 RUB
 *   WB Commission: -15000.00 RUB
 *   Logistics Fees: -7500.00 RUB
 *   Storage & Acceptance: -2049.50 RUB
 *   ───────────────────
 *   Net Amount: 125450.50 RUB
 * ```
 *
 * **Usage:**
 * ```bash
 * # Set your API key
 * export WB_API_KEY="your_api_key_here"
 *
 * # Run the example
 * tsx examples/finances-reports-payouts.ts
 * ```
 *
 * **Related Examples:**
 * - finances-balance-transactions.ts - Account balance and document management
 * - finances-loyalty-discount-analysis.ts - Loyalty program analysis on report rows
 * - financial-reconciliation.ts - Complete financial reconciliation workflow
 * - integration-product-order-finance.ts - Multi-module financial tracking
 *
 * **Common Issues:**
 * - "Report generation timeout": Large reports may take 5-10 minutes to generate
 * - "No payouts found": Reports are published weekly — use a past period (data from 2025-01-01)
 * - "401/403 on reports": Basic and Test tokens are not accepted — use a Personal or Service token
 * - "NaN amounts": Money comes as strings — always parse with `parseMoneyAmount()` before math
 *
 * @see {@link https://dev.wildberries.ru/docs/openapi/financial-reports-and-accounting} - Official Finances API documentation
 */

import {
  WildberriesSDK,
  RateLimitError,
  AuthenticationError,
  ValidationError,
  NetworkError,
  WBAPIError,
  parseMoneyAmount,
} from '../src';
import type {
  CreateTaskResponse,
  GetTasksResponse,
  ResponsePaidStorage,
} from '../src/types/reports.types';
import type {
  SalesReportDetailedField,
  SalesReportDetailedItem,
  SalesReportListItem,
} from '../src/types/finances.types';

// Initialize SDK with API key
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY || 'your-api-key-here',
});

/** Example period — sales report lists are available from 2025-01-01. */
const DATE_FROM = '2026-01-12';
const DATE_TO = '2026-02-08';

/** Wait before the next polling attempt. */
const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Sum a string money field across detailed report rows.
 *
 * WB v1 report endpoints return amounts as strings to keep precision —
 * `parseMoneyAmount()` turns them into numbers (missing fields count as 0).
 */
function sumMoney(
  rows: readonly SalesReportDetailedItem[],
  field: (row: SalesReportDetailedItem) => string | undefined
): number {
  return rows.reduce((sum, row) => sum + parseMoneyAmount(field(row)), 0);
}

/**
 * Print a readable message for the SDK error types and rethrow.
 *
 * Every example funnels its `catch` through this helper so the error-handling
 * branches are documented once instead of six times.
 */
function rethrowFormatted(context: string, error: unknown): never {
  if (error instanceof RateLimitError) {
    console.error('⚠️ Rate Limit Error:', error.message);
    console.log(`   Retry after: ${error.retryAfter}ms`);
  } else if (error instanceof AuthenticationError) {
    console.error('🔐 Authentication Error:', error.message);
    console.log('   Verify API key has Finances module permissions (Personal/Service token)');
  } else if (error instanceof ValidationError) {
    console.error('❌ Validation Error:', error.message);
    console.log('   Check date range format (YYYY-MM-DD)');
  } else if (error instanceof NetworkError) {
    console.error('🌐 Network Error:', error.message);
  } else if (error instanceof WBAPIError) {
    console.error('⚠️ API Error:', error.statusCode, error.message);
  } else {
    console.error(`Error ${context}:`, error);
  }
  throw error;
}

// ============================================================================
// Example 1: Generate and Download a Financial Report (async)
// ============================================================================

/**
 * Poll a paid storage report task until WB finishes generating it.
 *
 * Statuses returned by WB: `new` → `processing` → `done`
 * (`canceled` and `purged` are terminal failures). Returns the final status.
 *
 * @param taskId - ID returned by `sdk.reports.paidStorage()`
 */
async function waitForReportTask(taskId: string): Promise<string> {
  const maxAttempts = 60; // Max 5 minutes (5s interval)

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const response: GetTasksResponse = await sdk.reports.getPaidStorageTaskStatus(taskId);
    const status = response.data?.status ?? 'unknown';

    console.log(`  Attempt ${attempt}: Status = ${status}`);

    if (status === 'done') {
      return status;
    }
    if (status === 'canceled' || status === 'purged') {
      throw new Error(`Report generation failed (status = ${status})`);
    }

    await sleep(5000);
  }

  throw new Error('Report generation timeout after 5 minutes');
}

/**
 * The finances module has no async "generate report" task — sales and acquiring
 * reports are queried directly (Examples 3-6). The financial report WB *does*
 * build asynchronously is paid storage, exposed on the reports module:
 *
 * 1. `paidStorage()` — create a report task (max 8 days per request)
 * 2. `getPaidStorageTaskStatus()` — poll until the status is `done`
 * 3. `downloadPaidStorageReport()` — download the finished rows
 */
async function generateAndDownloadReport(): Promise<ResponsePaidStorage> {
  console.log('\n=== Generate and Download Paid Storage Report ===\n');

  try {
    // Step 1: Initiate report generation
    console.log('Step 1: Creating report task...');
    const reportGen: CreateTaskResponse = await sdk.reports.paidStorage({
      dateFrom: '2026-01-05',
      dateTo: '2026-01-11',
    });

    // `data.taskId` is optional — fail fast instead of polling with `undefined`
    const taskId = reportGen.data?.taskId;
    if (!taskId) {
      throw new Error('WB did not return a task ID for the paid storage report');
    }
    console.log(`✓ Task created: ${taskId}\n`);

    // Step 2: Poll for completion (check every 5 seconds)
    console.log('Step 2: Polling task status...');
    const status = await waitForReportTask(taskId);
    console.log(`Report completed (status = ${status})!\n`);

    // Step 3: Download completed report
    console.log('Step 3: Downloading report...');
    const report = await sdk.reports.downloadPaidStorageReport(taskId);

    const totalStorageCost = report.reduce((sum, row) => sum + (row.warehousePrice ?? 0), 0);
    const totalLoyaltyDiscount = report.reduce((sum, row) => sum + (row.loyaltyDiscount ?? 0), 0);
    console.log(`✅ Report downloaded: ${report.length} rows`);
    console.log(`   Total storage cost: ${totalStorageCost.toFixed(2)} RUB`);
    console.log(`   Loyalty discount: ${totalLoyaltyDiscount.toFixed(2)} RUB\n`);

    return report;
  } catch (error) {
    console.error('Error generating report:', error);
    throw error;
  }
}

// ============================================================================
// Example 2: Download Financial Documents in Different Formats
// ============================================================================

/**
 * Download the most recent financial document in every format WB offers for it.
 *
 * Acts, invoices and other documents are generated by WB itself (not on request).
 * The flow is: list documents with `getDocumentsList()`, then fetch the base64
 * content with `getDocumentsDownload()` — one call per format (`extension`).
 */
async function downloadDocumentsInFormats(): Promise<void> {
  console.log('\n=== Download Financial Documents in Different Formats ===\n');

  try {
    const documents = await sdk.finances.getDocumentsList({
      locale: 'ru',
      sort: 'date',
      order: 'desc',
      limit: 10,
    });

    // `data` and `documents` are optional in the response
    const available = documents.data?.documents ?? [];
    console.log(`Found ${available.length} recent documents`);

    if (available.length === 0) {
      console.log('No financial documents available yet\n');
      return;
    }

    const target = available[0];
    const serviceName = target.serviceName;
    const extensions = target.extensions ?? [];
    if (!serviceName || extensions.length === 0) {
      console.log('Most recent document has no downloadable formats\n');
      return;
    }

    console.log(`Downloading "${target.name ?? serviceName}" (${target.category ?? 'unknown'})...`);
    for (const extension of extensions) {
      const download = await sdk.finances.getDocumentsDownload({ serviceName, extension });

      // The document arrives as a base64 string
      const content = download.data?.document;
      const sizeBytes = content ? Buffer.from(content, 'base64').length : 0;
      console.log(`  ✓ ${serviceName}.${extension} (${sizeBytes} bytes)`);
      // To save to disk:
      // fs.writeFileSync(`${serviceName}.${extension}`, Buffer.from(content ?? '', 'base64'));
    }

    console.log('\n✅ All documents downloaded successfully!');
  } catch (error) {
    rethrowFormatted('downloading documents', error);
  }
}

// ============================================================================
// Example 3: Get Payout History
// ============================================================================

/**
 * List sales reports for a period — WB settles sellers per report, so one
 * weekly report corresponds to one payout.
 *
 * Demonstrates retrieving payout history with date filtering and pagination.
 */
async function getPayoutHistory(): Promise<SalesReportListItem[]> {
  console.log('\n=== Get Payout History ===\n');

  try {
    console.log(`Fetching weekly payouts from ${DATE_FROM} to ${DATE_TO}...`);
    const limit = 50;

    const payouts = await sdk.finances.getSalesReportsList({
      dateFrom: DATE_FROM,
      dateTo: DATE_TO,
      period: 'weekly',
      limit,
      offset: 0,
    });

    // The endpoint returns a plain array — "has more" is inferred from the page size
    const hasMore = payouts.length === limit;
    console.log(`\nFound ${payouts.length} payouts`);
    console.log(`Has more: ${hasMore}\n`);

    // Display payout summary (amounts are strings — parse before formatting)
    payouts.forEach((payout, index) => {
      const amount = parseMoneyAmount(payout.forPaySum);
      const retail = parseMoneyAmount(payout.retailAmountSum);
      console.log(`${index + 1}. Payout ${payout.reportId ?? 'N/A'}`);
      console.log(`   Period: ${payout.dateFrom ?? '?'} → ${payout.dateTo ?? '?'}`);
      console.log(`   Amount: ${amount.toFixed(2)} ${payout.currency ?? 'RUB'}`);
      console.log(`   Retail amount: ${retail.toFixed(2)}`);
      console.log(`   Created: ${payout.createDate ?? 'N/A'}\n`);
    });

    // Pagination example
    if (hasMore) {
      console.log('Fetching next page...');
      const nextPage = await sdk.finances.getSalesReportsList({
        dateFrom: DATE_FROM,
        dateTo: DATE_TO,
        period: 'weekly',
        limit,
        offset: limit,
      });

      console.log(`Next page: ${nextPage.length} payouts\n`);
    }

    console.log('✅ Payout history retrieved successfully!');
    return payouts;
  } catch (error) {
    rethrowFormatted('fetching payout history', error);
  }
}

// ============================================================================
// Example 4: Get Payout Details with Fee Breakdown
// ============================================================================

/** Columns needed for the fee breakdown — load only these instead of all ~70 fields. */
const FEE_BREAKDOWN_FIELDS: SalesReportDetailedField[] = [
  'reportId',
  'dateFrom',
  'dateTo',
  'currency',
  'rrdId',
  'nmId',
  'retailAmount',
  'ppvzSalesCommission',
  'deliveryService',
  'paidStorage',
  'paidAcceptance',
  'penalty',
  'deduction',
  'acquiringFee',
  'forPay',
];

/**
 * Get the detailed rows of one payout report and aggregate them into a fee breakdown.
 *
 * Demonstrates retrieving detailed payout information including fees.
 */
async function getPayoutDetails(): Promise<SalesReportDetailedItem[]> {
  console.log('\n=== Get Payout Details with Fee Breakdown ===\n');

  try {
    // Use a reportId from getPayoutHistory()
    const reportId = 307401554;
    console.log(`Fetching details for report: ${reportId}...`);

    const rows = await sdk.finances.getSalesReportsDetailedByReportId(reportId, {
      fields: FEE_BREAKDOWN_FIELDS,
    });

    if (rows.length === 0) {
      console.log('No rows found for this report\n');
      return rows;
    }

    // Display payout summary (all rows of a report share the same header fields)
    const header = rows[0];
    const currency = header.currency ?? 'RUB';
    console.log('=== Payout Summary ===');
    console.log(`ID: ${header.reportId ?? reportId}`);
    console.log(`Period: ${header.dateFrom ?? '?'} → ${header.dateTo ?? '?'}`);
    console.log(`Currency: ${currency}\n`);

    // Display fee breakdown (fee columns may be signed — print absolute values)
    const gross = sumMoney(rows, (row) => row.retailAmount);
    const commission = Math.abs(sumMoney(rows, (row) => row.ppvzSalesCommission));
    const logistics = Math.abs(sumMoney(rows, (row) => row.deliveryService));
    const storage = Math.abs(
      sumMoney(rows, (row) => row.paidStorage) + sumMoney(rows, (row) => row.paidAcceptance)
    );
    const penalties = Math.abs(
      sumMoney(rows, (row) => row.penalty) + sumMoney(rows, (row) => row.deduction)
    );
    const acquiring = Math.abs(sumMoney(rows, (row) => row.acquiringFee));
    const totalFees = commission + logistics + storage + penalties + acquiring;
    const net = sumMoney(rows, (row) => row.forPay);

    console.log('=== Fee Breakdown ===');
    console.log(`Gross Amount: ${gross.toFixed(2)} ${currency}`);
    console.log(`WB Commission: -${commission.toFixed(2)} ${currency}`);
    console.log(`Logistics Fees: -${logistics.toFixed(2)} ${currency}`);
    console.log(`Storage & Acceptance: -${storage.toFixed(2)} ${currency}`);
    console.log(`Penalties & Deductions: -${penalties.toFixed(2)} ${currency}`);
    console.log(`Acquiring Fees: -${acquiring.toFixed(2)} ${currency}`);
    console.log(`Total Fees: -${totalFees.toFixed(2)} ${currency}`);
    console.log('───────────────────');
    console.log(`Net Amount: ${net.toFixed(2)} ${currency}\n`);

    // Display transaction info
    console.log('=== Transactions ===');
    console.log(`Transaction Count: ${rows.length}`);
    console.log(
      `Row IDs: ${rows
        .slice(0, 5)
        .map((row) => row.rrdId ?? '?')
        .join(', ')}${rows.length > 5 ? '...' : ''}`
    );

    console.log('\n✅ Payout details retrieved successfully!');
    return rows;
  } catch (error) {
    rethrowFormatted('fetching payout details', error);
  }
}

// ============================================================================
// Example 5: Filter Reports by Period and Type
// ============================================================================

/** `reportType` meaning in sales reports. */
const REPORT_TYPE_LABELS: Record<1 | 2 | 3, string> = {
  1: 'standard',
  2: 'buyout notification',
  3: 'buyout notification (Georgia)',
};

/**
 * Demonstrates filtering reports by period (weekly / daily) and grouping by type.
 *
 * WB reports have no "status" — they are published per period. Use the `period`
 * request parameter to switch between weekly and daily reports.
 */
async function filterReportsByPeriod(): Promise<void> {
  console.log('\n=== Filter Reports by Period and Type ===\n');

  const periods = ['weekly', 'daily'] as const;

  try {
    for (const period of periods) {
      console.log(`Fetching ${period} reports...`);

      const reports = await sdk.finances.getSalesReportsList({
        dateFrom: DATE_FROM,
        dateTo: DATE_TO,
        period,
      });

      console.log(`  Found ${reports.length} ${period} reports`);

      // Group by report type (client-side — not a request filter)
      const byType = new Map<string, number>();
      for (const report of reports) {
        const label =
          report.reportType === undefined ? 'unknown' : REPORT_TYPE_LABELS[report.reportType];
        byType.set(label, (byType.get(label) ?? 0) + 1);
      }
      byType.forEach((count, label) => console.log(`    ${label}: ${count}`));
      console.log();
    }

    console.log('✅ Period filtering completed successfully!');
  } catch (error) {
    rethrowFormatted('filtering reports', error);
  }
}

// ============================================================================
// Example 6: Complete Workflow - Reports and Payouts Together
// ============================================================================

/**
 * Demonstrates a complete financial reconciliation workflow:
 * 1. List payout reports for a period and total them
 * 2. Reconcile the first report's total against its detailed rows
 * 3. Add the acquiring (payment processing) fees for the same period
 */
async function completeFinancialWorkflow(): Promise<void> {
  console.log('\n=== Complete Financial Workflow ===\n');

  try {
    // Step 1: Get payout reports for the period
    console.log(`Step 1: Fetching weekly payouts from ${DATE_FROM} to ${DATE_TO}...`);
    const payouts = await sdk.finances.getSalesReportsList({
      dateFrom: DATE_FROM,
      dateTo: DATE_TO,
      period: 'weekly',
    });
    console.log(`  ✓ Found ${payouts.length} payouts\n`);

    // Step 2: Calculate total payout amounts
    console.log('Step 2: Calculating total payout amounts...');
    const totalGross = payouts.reduce((sum, p) => sum + parseMoneyAmount(p.retailAmountSum), 0);
    const totalNet = payouts.reduce((sum, p) => sum + parseMoneyAmount(p.forPaySum), 0);
    console.log(`  Total Gross: ${totalGross.toFixed(2)} RUB`);
    console.log(`  Total Net:   ${totalNet.toFixed(2)} RUB\n`);

    // Step 3: Reconcile the first payout against its detailed rows
    const firstPayout = payouts[0];
    const firstReportId = firstPayout?.reportId;
    if (firstReportId !== undefined) {
      console.log(`Step 3: Reconciling report ${firstReportId} against detailed rows...`);
      const rows = await sdk.finances.getSalesReportsDetailedByReportId(firstReportId, {
        fields: ['rrdId', 'forPay', 'deliveryService', 'acquiringFee'],
      });

      const reportNet = parseMoneyAmount(firstPayout.forPaySum);
      const detailedNet = sumMoney(rows, (row) => row.forPay);
      const logistics = sumMoney(rows, (row) => row.deliveryService);
      const acquiring = sumMoney(rows, (row) => row.acquiringFee);
      const reconciled = Math.abs(detailedNet - reportNet) < 0.01;

      console.log(`  Rows: ${rows.length}`);
      console.log(`  Logistics fees: ${logistics.toFixed(2)} RUB`);
      console.log(`  Acquiring fees: ${acquiring.toFixed(2)} RUB`);
      console.log(`  Report total:   ${reportNet.toFixed(2)} RUB`);
      console.log(`  Sum of rows:    ${detailedNet.toFixed(2)} RUB`);
      console.log(`  ${reconciled ? '✅ Reconciled' : '⚠️  Mismatch — check for corrections'}\n`);
    }

    // Step 4: Add acquiring (payment processing) fees for the same period.
    // Available only to Russian sellers.
    console.log('Step 4: Fetching acquiring fees for the same period...');
    const acquiringReports = await sdk.finances.getAcquiringReportsList({
      dateFrom: DATE_FROM,
      dateTo: DATE_TO,
    });
    const totalAcquiring = acquiringReports.reduce(
      (sum, r) => sum + parseMoneyAmount(r.acquiringFeeSum),
      0
    );
    console.log(`  ✓ Found ${acquiringReports.length} acquiring reports`);
    console.log(`  Total acquiring fees: ${totalAcquiring.toFixed(2)} RUB\n`);

    console.log('✅ Complete financial workflow executed successfully!');
  } catch (error) {
    rethrowFormatted('in financial workflow', error);
  }
}

/**
 * Main function - Run all examples
 */
async function main() {
  console.log('Wildberries SDK - Financial Reports and Payouts Examples');
  console.log('=======================================================');

  try {
    // Uncomment the examples you want to run:

    await generateAndDownloadReport();
    // await downloadDocumentsInFormats();
    // await getPayoutHistory();
    // await getPayoutDetails();
    // await filterReportsByPeriod();
    // await completeFinancialWorkflow();

    console.log('\n🎉 All examples completed successfully!');
  } catch (error) {
    if (error instanceof RateLimitError) {
      console.error('\n⚠️ Rate Limit Error:', error.message);
      console.log(`   Retry after: ${error.retryAfter}ms`);
    } else if (error instanceof AuthenticationError) {
      console.error('\n🔐 Authentication Error:', error.message);
      console.log('   Verify WB_API_KEY environment variable');
      console.log('   Ensure API key has Finances module permissions');
    } else if (error instanceof NetworkError) {
      console.error('\n🌐 Network Error:', error.message);
      console.log('   Check internet connection and API status');
    } else if (error instanceof WBAPIError) {
      console.error('\n⚠️ API Error:', error.statusCode, error.message);
    } else {
      console.error('\n❌ Example failed:', error);
    }
    process.exit(1);
  }
}

// Run examples if this file is executed directly
if (require.main === module) {
  main();
}

// Export functions for use in other files
export {
  generateAndDownloadReport,
  downloadDocumentsInFormats,
  getPayoutHistory,
  getPayoutDetails,
  filterReportsByPeriod,
  completeFinancialWorkflow,
};

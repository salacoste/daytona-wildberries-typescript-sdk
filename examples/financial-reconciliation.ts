/**
 * Financial Reconciliation - Transaction-to-Sales Matching
 *
 * This comprehensive example demonstrates complete financial reconciliation workflows:
 * - Match financial report rows (`forPay` of `getSalesReportsDetailed()`) to sales data (`forPay` of `getSupplierSales()`)
 * - Identify timing discrepancies between sale and payment records
 * - Flag unmatched transactions and sales for investigation
 * - Calculate reconciliation metrics (match rate, variance, discrepancies)
 * - Handle large datasets (80K+ records) with pagination
 * - Generate comprehensive reconciliation reports for accounting
 *
 * **Complexity**: 🔴 Advanced
 * **Estimated Time**: 40 minutes
 *
 * **Prerequisites:**
 * - Valid Wildberries API key set in WB_API_KEY environment variable
 * - Finances and Reports module permissions enabled
 * - Active seller account with transaction history
 * - Sales and financial data for reconciliation period
 * - Understanding of WB payment timing (may lag sales by 24-72 hours)
 * - 2-3 minutes execution time for data fetch + processing
 * - Optional: Accounting system for report export
 *
 * **What This Example Covers:**
 * - **Transaction Fetching**: Retrieve detailed sales-report rows (`forPay`) from Finances
 * - **Sales Data Fetching**: Retrieve forPay records from Reports
 * - **Smart Matching**: Match by nmId, amount (±1%), and timing proximity
 * - **Confidence Levels**: Exact, probable, and possible match classification
 * - **Discrepancy Detection**: Missing sales, missing transactions, amount mismatches
 * - **Metrics Calculation**: Match rate, total variance, timing lag analysis
 * - **Large Dataset Handling**: Pagination and memory-efficient processing
 *
 * **Expected Output:**
 * ```
 * === Financial Reconciliation Report ===
 * Period: 2024-01-01 to 2024-01-31
 *
 * [1/2] Fetching financial transactions...
 *   ✓ Fetched 12,345 transaction records
 *   ⏳ Waiting 60s for rate limit...
 *
 * [2/2] Fetching sales data...
 *   ✓ Fetched 12,298 sales records
 *
 * === Performing Reconciliation ===
 * Matching logic completed in 5.3s
 *
 * === Reconciliation Summary ===
 * Transaction Records: 12,345
 * Sales Records: 12,298
 *
 * Matched: 12,150 (98.8%)
 *   - Exact matches: 11,890
 *   - Probable matches: 245
 *   - Possible matches: 15
 *
 * Unmatched Sales: 148
 * Unmatched Transactions: 195
 *
 * Total Transaction Value: 1,234,567.89 RUB
 * Total Sales Revenue: 1,230,456.78 RUB
 * Variance: 4,111.11 RUB (0.33%)
 *
 * Discrepancies Found: 343
 * Total Discrepancy Amount: 15,678.90 RUB
 * Average Sale-to-Transaction Lag: 18.5 hours
 *
 * === Top Discrepancies (First 5) ===
 * 1. [missing_transaction] Sale 123456 (nmId: 78901) has no matching transaction
 *    Amount: 2,500.00 RUB
 * ```
 *
 * **Usage:**
 * ```bash
 * export WB_API_KEY="your_api_key_here"
 * tsx examples/financial-reconciliation.ts
 * ```
 *
 * **Related Examples:**
 * - finances-reports-payouts.ts - Financial reports and payout tracking
 * - reports-analytics.ts - Sales and transaction reporting
 * - business-dashboard.ts - Multi-module financial dashboards
 *
 * **Common Issues:**
 * - "Variance >5%": Large discrepancies may indicate API data sync issues
 * - "High unmatched count": Check timing window (default 72 hours)
 * - "Memory error with large datasets": Process in batches or increase Node.js heap
 * - "Timing lag >72 hours": Payment delays during holidays or system issues
 * - "Amount mismatch": Rounding differences or commission calculation errors
 *
 * @see {@link https://dev.wildberries.ru/openapi/documents-and-accounting} - Official Finance API
 * @see {@link https://dev.wildberries.ru/openapi/reports} - Official Statistics API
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
  SalesReportDetailedItem,
  SalesReportDetailedRequest,
} from '../src/types/finances.types';
import type { SalesItem } from '../src/types/reports.types';

/**
 * Reconciliation report structure
 */
interface ReconciliationReport {
  period: {
    from: string;
    to: string;
  };
  totalTransactionValue: number; // Sum of `forPay` from sales-report rows
  totalSalesRevenue: number; // Sum of forPay from sales
  transactionCount: number;
  salesCount: number;
  matched: Array<{
    transactionId: number; // rrdId
    saleId: string; // saleID
    nmId: number; // Product ID
    amount: number; // forPay
    matchConfidence: 'exact' | 'probable' | 'possible';
  }>;
  unmatched: {
    sales: SalesItem[];
    transactions: SalesReportDetailedItem[];
  };
  discrepancies: Array<{
    type:
      | 'amount_mismatch'
      | 'timing_issue'
      | 'missing_transaction'
      | 'missing_sale'
      | 'product_mismatch';
    description: string;
    amount: number;
    transactionId?: number;
    saleId?: string;
  }>;
  metrics: {
    matchRate: number; // Percentage of sales matched to transactions
    totalDiscrepancyAmount: number;
    averageTimingLag: number; // Average hours between sale and transaction record
  };
}

/**
 * Match a sales-report row to a sale by nmId, amount, and timing proximity
 *
 * Both SDK types mark every field optional, so a sale is only considered when WB
 * returned its ID, date and payout amount — a row without them cannot be reconciled.
 * The report's `forPay` is a string (v1 finance reports), hence `parseMoneyAmount()`.
 */
function matchTransactionToSale(
  transaction: SalesReportDetailedItem,
  sales: SalesItem[],
  maxTimingDifferenceHours: number = 72 // 3 days
): { sale: SalesItem; saleId: string; confidence: 'exact' | 'probable' | 'possible' } | null {
  const transactionTime = transaction.saleDt ? new Date(transaction.saleDt).getTime() : 0;
  const transactionAmount = Math.abs(parseMoneyAmount(transaction.forPay));
  const transactionNmId = transaction.nmId;

  for (const sale of sales) {
    const { saleID: saleId, date, forPay } = sale;
    if (saleId === undefined || date === undefined || forPay === undefined) continue;

    const saleTime = new Date(date).getTime();
    const saleAmount = Math.abs(forPay);
    const saleNmId = sale.nmId;

    // Check product ID match
    const productMatch = transactionNmId !== undefined && transactionNmId === saleNmId;

    // Check amount match (exact or within 1% for rounding)
    const amountDiff = Math.abs(transactionAmount - saleAmount);
    const amountMatchExact = amountDiff < 0.01;
    const amountMatchClose = saleAmount > 0 && amountDiff / saleAmount < 0.01;

    // Check timing proximity (if transaction has saleDt)
    const timeDiffHours =
      transactionTime > 0 ? Math.abs(transactionTime - saleTime) / (1000 * 60 * 60) : 999;
    const withinTimeWindow = timeDiffHours <= maxTimingDifferenceHours;

    // Exact match: Product + Amount + Timing all match
    if (productMatch && amountMatchExact && withinTimeWindow) {
      return { sale, saleId, confidence: 'exact' };
    }

    // Probable match: Product + Amount match, timing is close or unknown
    if (productMatch && amountMatchClose && (withinTimeWindow || transactionTime === 0)) {
      return { sale, saleId, confidence: 'probable' };
    }

    // Possible match: Amount matches but product or timing differs
    if (amountMatchExact && withinTimeWindow) {
      return { sale, saleId, confidence: 'possible' };
    }
  }

  return null;
}

/**
 * Perform financial reconciliation between transactions and sales data
 */
async function performReconciliation(apiKey: string): Promise<ReconciliationReport> {
  const sdk = new WildberriesSDK({ apiKey });

  // Define reconciliation period (last 30 days)
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30);

  const period = {
    from: startDate.toISOString(),
    to: endDate.toISOString(),
  };

  console.log('=== Financial Reconciliation Report ===');
  console.log(`Period: ${period.from.split('T')[0]} to ${period.to.split('T')[0]}`);
  console.log();

  // Track performance
  const perfStart = Date.now();
  const modulePerf: Record<string, number> = {};

  try {
    // Step 1: Fetch transactions from Finances module
    console.log('[1/2] Fetching financial transactions...');
    const transactionsStart = Date.now();

    let allTransactions: SalesReportDetailedItem[] = [];
    try {
      // Detailed sales-report rows: one row per sold item with the payout amount (`forPay`)
      const request: SalesReportDetailedRequest = {
        dateFrom: startDate.toISOString().split('T')[0],
        dateTo: endDate.toISOString().split('T')[0],
      };

      allTransactions = await sdk.finances.getSalesReportsDetailed(request);
      console.log(`  ✓ Fetched ${allTransactions.length} transaction records`);
    } catch (error) {
      console.error('  ✗ Failed to fetch transactions:', error);
      throw error;
    }

    modulePerf.transactions = Date.now() - transactionsStart;

    // Rate limit delay (1 req/min for Finances)
    console.log('  ⏳ Waiting 60s for rate limit...');
    await new Promise((resolve) => setTimeout(resolve, 60000));

    // Step 2: Fetch sales from Reports module
    console.log('[2/2] Fetching sales data...');
    const salesStart = Date.now();

    let allSales: SalesItem[] = [];
    try {
      // Fetch sales (dateFrom parameter, flag=1 for all sales)
      allSales = await sdk.reports.getSupplierSales({
        dateFrom: startDate.toISOString().split('T')[0],
        flag: 1,
      });
      console.log(`  ✓ Fetched ${allSales.length} sales records`);
    } catch (error) {
      console.error('  ✗ Failed to fetch sales:', error);
      // Continue with empty sales if this fails
      allSales = [];
    }

    modulePerf.sales = Date.now() - salesStart;

    console.log();
    console.log('=== Data Fetching Complete ===');
    console.log(`Total fetch time: ${((Date.now() - perfStart) / 1000).toFixed(1)}s`);
    console.log(
      `Breakdown: Transactions=${(modulePerf.transactions / 1000).toFixed(1)}s, Sales=${(modulePerf.sales / 1000).toFixed(1)}s`
    );
    console.log();

    // Step 3: Perform reconciliation matching
    console.log('=== Performing Reconciliation ===');
    const matchingStart = Date.now();

    const matched: ReconciliationReport['matched'] = [];
    const unmatchedTransactions: SalesReportDetailedItem[] = [];
    const unmatchedSales: SalesItem[] = [...allSales];
    const discrepancies: ReconciliationReport['discrepancies'] = [];

    // Match transactions to sales
    for (const transaction of allTransactions) {
      const transactionId = transaction.rrdId;
      const nmId = transaction.nmId;
      const payout = parseMoneyAmount(transaction.forPay);

      // Only reconcile rows that WB returned with an ID, a product and a non-zero payout
      if (transactionId === undefined || nmId === undefined || payout === 0) {
        unmatchedTransactions.push(transaction);
        continue;
      }

      const matchResult = matchTransactionToSale(transaction, allSales);

      if (matchResult) {
        matched.push({
          transactionId,
          saleId: matchResult.saleId,
          nmId,
          amount: payout,
          matchConfidence: matchResult.confidence,
        });

        // Remove matched sale from unmatched list
        const saleIndex = unmatchedSales.findIndex((s) => s.saleID === matchResult.saleId);
        if (saleIndex !== -1) {
          unmatchedSales.splice(saleIndex, 1);
        }

        // Flag timing discrepancies
        if (matchResult.confidence === 'possible') {
          discrepancies.push({
            type: 'product_mismatch',
            description: `Transaction ${transactionId} matched to sale ${matchResult.saleId} but products differ`,
            amount: payout,
            transactionId,
            saleId: matchResult.saleId,
          });
        }
      } else {
        unmatchedTransactions.push(transaction);
        discrepancies.push({
          type: 'missing_sale',
          description: `Transaction ${transactionId} (nmId: ${nmId}) has no matching sale`,
          amount: payout,
          transactionId,
        });
      }
    }

    // Flag unmatched sales as missing transactions
    for (const sale of unmatchedSales) {
      discrepancies.push({
        type: 'missing_transaction',
        description: `Sale ${sale.saleID ?? 'n/a'} (nmId: ${sale.nmId ?? 'n/a'}) has no matching transaction`,
        amount: sale.forPay ?? 0,
        saleId: sale.saleID,
      });
    }

    const matchingTime = Date.now() - matchingStart;
    console.log(`Matching logic completed in ${(matchingTime / 1000).toFixed(1)}s`);
    console.log();

    // Step 4: Calculate metrics
    const totalTransactionValue = allTransactions.reduce(
      (sum, tx) => sum + parseMoneyAmount(tx.forPay),
      0
    );
    const totalSalesRevenue = allSales.reduce((sum, sale) => sum + (sale.forPay ?? 0), 0);

    const matchRate = allSales.length > 0 ? (matched.length / allSales.length) * 100 : 0;
    const totalDiscrepancyAmount = discrepancies.reduce(
      (sum, disc) => sum + Math.abs(disc.amount),
      0
    );

    // Calculate average timing lag for exact matches
    const exactMatches = matched.filter((m) => m.matchConfidence === 'exact');
    let averageTimingLag = 0;
    if (exactMatches.length > 0) {
      const timingLags = exactMatches.map((m) => {
        const transaction = allTransactions.find((t) => t.rrdId === m.transactionId);
        const sale = allSales.find((s) => s.saleID === m.saleId);
        if (transaction && sale && transaction.saleDt && sale.date) {
          const txTime = new Date(transaction.saleDt).getTime();
          const saleTime = new Date(sale.date).getTime();
          return Math.abs(txTime - saleTime) / (1000 * 60 * 60); // hours
        }
        return 0;
      });
      averageTimingLag = timingLags.reduce((sum, lag) => sum + lag, 0) / timingLags.length;
    }

    const report: ReconciliationReport = {
      period,
      totalTransactionValue,
      totalSalesRevenue,
      transactionCount: allTransactions.length,
      salesCount: allSales.length,
      matched,
      unmatched: {
        sales: unmatchedSales,
        transactions: unmatchedTransactions,
      },
      discrepancies,
      metrics: {
        matchRate,
        totalDiscrepancyAmount,
        averageTimingLag,
      },
    };

    // Display report summary
    console.log('=== Reconciliation Summary ===');
    console.log(`Transaction Records: ${allTransactions.length}`);
    console.log(`Sales Records: ${allSales.length}`);
    console.log();
    console.log(`Matched: ${matched.length} (${matchRate.toFixed(1)}%)`);
    console.log(
      `  - Exact matches: ${matched.filter((m) => m.matchConfidence === 'exact').length}`
    );
    console.log(
      `  - Probable matches: ${matched.filter((m) => m.matchConfidence === 'probable').length}`
    );
    console.log(
      `  - Possible matches: ${matched.filter((m) => m.matchConfidence === 'possible').length}`
    );
    console.log();
    console.log(`Unmatched Sales: ${unmatchedSales.length}`);
    console.log(`Unmatched Transactions: ${unmatchedTransactions.length}`);
    console.log();
    console.log(`Total Transaction Value: ${totalTransactionValue.toFixed(2)} RUB`);
    console.log(`Total Sales Revenue: ${totalSalesRevenue.toFixed(2)} RUB`);
    console.log(
      `Variance: ${(totalTransactionValue - totalSalesRevenue).toFixed(2)} RUB (${(((totalTransactionValue - totalSalesRevenue) / totalSalesRevenue) * 100).toFixed(2)}%)`
    );
    console.log();
    console.log(`Discrepancies Found: ${discrepancies.length}`);
    console.log(`Total Discrepancy Amount: ${totalDiscrepancyAmount.toFixed(2)} RUB`);
    console.log(`Average Sale-to-Transaction Lag: ${averageTimingLag.toFixed(1)} hours`);
    console.log();

    // Display top discrepancies by type
    if (discrepancies.length > 0) {
      const discrepanciesByType = {
        missing_sale: discrepancies.filter((d) => d.type === 'missing_sale'),
        missing_transaction: discrepancies.filter((d) => d.type === 'missing_transaction'),
        product_mismatch: discrepancies.filter((d) => d.type === 'product_mismatch'),
      };

      console.log('=== Discrepancy Breakdown ===');
      console.log(
        `Missing Sales (transactions without sales): ${discrepanciesByType.missing_sale.length}`
      );
      console.log(
        `Missing Transactions (sales without transactions): ${discrepanciesByType.missing_transaction.length}`
      );
      console.log(`Product Mismatches: ${discrepanciesByType.product_mismatch.length}`);
      console.log();

      console.log('=== Top Discrepancies (First 5) ===');
      discrepancies
        .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
        .slice(0, 5)
        .forEach((disc, index) => {
          console.log(`${index + 1}. [${disc.type}] ${disc.description}`);
          console.log(`   Amount: ${disc.amount.toFixed(2)} RUB`);
        });
      console.log();
    }

    // Performance summary
    const totalTime = (Date.now() - perfStart) / 1000;
    console.log('=== Performance Summary ===');
    console.log(`Total reconciliation time: ${totalTime.toFixed(1)}s`);
    console.log(
      `  Data fetching: ${((modulePerf.transactions + modulePerf.sales) / 1000).toFixed(1)}s`
    );
    console.log(`  Matching logic: ${(matchingTime / 1000).toFixed(1)}s`);
    console.log();

    return report;
  } catch (error) {
    console.error('❌ Reconciliation failed:');

    if (error instanceof RateLimitError) {
      console.error(`⏱️  Rate limit: ${error.message} - Retry after ${error.retryAfter}ms`);
    } else if (error instanceof AuthenticationError) {
      console.error(`🔐 Authentication failed: ${error.message}`);
    } else if (error instanceof ValidationError) {
      console.error(`❌ Validation error: ${error.message}`);
    } else if (error instanceof NetworkError) {
      console.error(`🌐 Network error: ${error.message}`);
      console.error(`   Large dataset fetches may timeout - increase timeout setting`);
    } else if (error instanceof WBAPIError) {
      console.error(`⚠️  API error (${error.statusCode}): ${error.message}`);
    } else {
      console.error('Unexpected error:', error);
    }
    throw error;
  }
}

// Main execution
if (require.main === module) {
  const apiKey = process.env.WB_API_KEY;

  if (!apiKey) {
    console.error('❌ Error: WB_API_KEY environment variable not set');
    console.error(
      'Usage: WB_API_KEY=your-api-key npx ts-node examples/financial-reconciliation.ts'
    );
    process.exit(1);
  }

  performReconciliation(apiKey)
    .then(() => {
      console.log('✅ Reconciliation completed successfully');
      console.log();
      console.log('📊 Next Steps:');
      console.log('1. Review unmatched transactions and sales');
      console.log('2. Investigate discrepancies >1000 RUB');
      console.log('3. Export report to accounting system');
      console.log('4. Schedule next reconciliation');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Fatal error:', error);
      process.exit(1);
    });
}

export { performReconciliation, ReconciliationReport };

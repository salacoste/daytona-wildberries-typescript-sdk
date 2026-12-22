/**
 * Verify Storage Fees using SDK methods (not raw API)
 * W49 2025: Dec 1-7, 2025
 */

import * as dotenv from 'dotenv';
dotenv.config();

import { WildberriesSDK, parseMoneyAmount } from '../src';
import type { SalesReportDetailedItem } from '../src/types/finances.types';
import type { ResponsePaidStorage } from '../src/types/reports.types';

const API_KEY = process.env.WB_API_KEY;

if (!API_KEY) {
  console.error('ERROR: Set WB_API_KEY in .env file');
  process.exit(1);
}

const sdk = new WildberriesSDK({ apiKey: API_KEY });

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  console.log('🔎 SDK Storage Fees Verification - W49 2025');
  console.log('Period: 2025-12-01 to 2025-12-07');
  console.log('=' .repeat(60));

  // ========== 1. Weekly Report ==========
  console.log('\n📊 METHOD 1: sdk.finances.getSalesReportsDetailed()');
  console.log('-'.repeat(60));

  // v1 financial report (replaces the removed v5 `getSupplierReportdetailbyperiod`).
  // Only the fields we need are requested; money amounts are strings -> parseMoneyAmount().
  const weeklyReport = await sdk.finances.getSalesReportsDetailed({
    dateFrom: '2025-12-01',
    dateTo: '2025-12-07',
    fields: ['rrdId', 'rrDate', 'sellerOperName', 'paidStorage'],
  });

  console.log(`Total rows: ${weeklyReport.length}`);

  // Calculate paid storage (was `storage_fee` in v5)
  const weeklyStorageFee = weeklyReport.reduce(
    (sum, row: SalesReportDetailedItem) => sum + parseMoneyAmount(row.paidStorage),
    0
  );

  // Storage rows only
  const storageRows = weeklyReport.filter(row => row.sellerOperName === 'Хранение');
  console.log(`Storage rows (sellerOperName='Хранение'): ${storageRows.length}`);

  console.log(`\n✅ Weekly Report paidStorage: ${weeklyStorageFee.toFixed(2)}₽`);

  // By day
  console.log('\nBy day:');
  const byDay = new Map<string, number>();
  for (const row of weeklyReport) {
    const fee = parseMoneyAmount(row.paidStorage);
    if (fee !== 0 && row.rrDate) {
      const day = row.rrDate.split('T')[0];
      byDay.set(day, (byDay.get(day) || 0) + fee);
    }
  }
  for (const [day, total] of [...byDay.entries()].sort()) {
    console.log(`  ${day}: ${total.toFixed(2)}₽`);
  }

  // ========== 2. Paid Storage API ==========
  console.log('\n💰 METHOD 2: sdk.reports.paidStorage() → getPaidStorageTaskStatus() → downloadPaidStorageReport()');
  console.log('-'.repeat(60));

  // Step 1: Create task
  console.log('Step 1: Creating task...');
  const taskResponse = await sdk.reports.paidStorage({
    dateFrom: '2025-12-01',
    dateTo: '2025-12-07'
  });

  const taskId = taskResponse.data?.taskId;
  if (!taskId) {
    console.error('No taskId received:', taskResponse);
    return;
  }
  console.log(`TaskId: ${taskId}`);

  // Step 2: Poll status
  console.log('Step 2: Waiting for task completion...');
  let status = '';
  let attempts = 0;
  while (status !== 'done' && attempts < 60) {
    await sleep(5000);
    const statusResponse = await sdk.reports.getPaidStorageTaskStatus(taskId);
    status = statusResponse.data?.status || '';
    process.stdout.write('.');
    attempts++;

    if (status === 'canceled' || status === 'purged') {
      console.error(`\nTask failed: ${status}`);
      return;
    }
  }
  if (status !== 'done') {
    console.error(`\nTask did not finish in time (last status: '${status || 'unknown'})`);
    return;
  }
  console.log(` ${status}`);

  // Step 3: Download data
  console.log('Step 3: Downloading data...');
  const paidStorageData: ResponsePaidStorage = await sdk.reports.downloadPaidStorageReport(taskId);

  console.log(`Total rows: ${paidStorageData.length}`);

  // Calculate warehousePrice (NO abs!)
  const paidStorageTotal = paidStorageData.reduce(
    (sum, row) => sum + (row.warehousePrice || 0),
    0
  );

  console.log(`\n✅ Paid Storage warehousePrice: ${paidStorageTotal.toFixed(2)}₽`);

  // By day
  console.log('\nBy day:');
  const psByDay = new Map<string, number>();
  for (const row of paidStorageData) {
    const day = row.date?.split('T')[0] || 'unknown';
    psByDay.set(day, (psByDay.get(day) || 0) + (row.warehousePrice || 0));
  }
  for (const [day, total] of [...psByDay.entries()].sort()) {
    console.log(`  ${day}: ${total.toFixed(2)}₽`);
  }

  // By calcType
  console.log('\nBy calcType:');
  const byCalcType = new Map<string, { count: number; total: number }>();
  for (const row of paidStorageData) {
    const type = row.calcType || 'unknown';
    const existing = byCalcType.get(type) || { count: 0, total: 0 };
    existing.count++;
    existing.total += row.warehousePrice || 0;
    byCalcType.set(type, existing);
  }
  for (const [type, stats] of byCalcType.entries()) {
    console.log(`  ${type}: ${stats.count} rows, ${stats.total.toFixed(2)}₽`);
  }

  // ========== 3. Comparison ==========
  console.log('\n🔍 COMPARISON');
  console.log('=' .repeat(60));

  const diff = Math.abs(weeklyStorageFee - paidStorageTotal);
  const diffPercent = weeklyStorageFee > 0 ? (diff / weeklyStorageFee) * 100 : 0;

  console.log(`Weekly Report paidStorage:     ${weeklyStorageFee.toFixed(2)}₽`);
  console.log(`Paid Storage warehousePrice:  ${paidStorageTotal.toFixed(2)}₽`);
  console.log(`Difference:                   ${diff.toFixed(2)}₽ (${diffPercent.toFixed(4)}%)`);

  if (diff < 1) {
    console.log('\n✅ DATA MATCHES! Difference < 1₽');
  } else {
    console.log('\n❌ DATA DOES NOT MATCH!');
  }
}

main().catch(console.error);

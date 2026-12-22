/**
 * Test SDK Storage Methods - W49 2025
 * Using actual SDK methods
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
  console.log('🔎 SDK Storage Test - W49 2025 (Dec 1-7)');
  console.log('=' .repeat(60));

  // ========== 1. Weekly Report via SDK ==========
  console.log('\n📊 METHOD: sdk.finances.getSupplierReportdetailbyperiod()');
  console.log('-'.repeat(60));

  try {
    // v1 financial report (replaces the removed v5 `getSupplierReportdetailbyperiod`).
    // Money amounts are strings -> parseMoneyAmount().
    const weeklyReport = await sdk.finances.getSalesReportsDetailed({
      dateFrom: '2025-12-01',
      dateTo: '2025-12-07',
      fields: ['sellerOperName', 'paidStorage'],
    });

    console.log(`Total rows: ${weeklyReport.length}`);

    const weeklyStorageFee = weeklyReport.reduce(
      (sum, row: SalesReportDetailedItem) => sum + parseMoneyAmount(row.paidStorage),
      0
    );

    const storageRows = weeklyReport.filter(row => row.sellerOperName === 'Хранение');
    console.log(`Storage rows: ${storageRows.length}`);
    console.log(`✅ paidStorage: ${weeklyStorageFee.toFixed(2)}₽`);

    // ========== 2. Paid Storage via SDK ==========
    console.log('\n💰 METHOD: sdk.reports.paidStorage() → getPaidStorageTaskStatus() → downloadPaidStorageReport()');
    console.log('-'.repeat(60));

    // Create task
    console.log('Creating task...');
    const taskResponse = await sdk.reports.paidStorage({
      dateFrom: '2025-12-01',
      dateTo: '2025-12-07'
    });

    const taskId = taskResponse.data?.taskId;
    if (!taskId) {
      throw new Error('No taskId received for the paid storage report');
    }
    console.log(`TaskId: ${taskId}`);

    // Poll status
    console.log('Waiting for task...');
    let status = '';
    let attempts = 0;
    while (status !== 'done' && attempts < 60) {
      await sleep(5000);
      const statusResponse = await sdk.reports.getPaidStorageTaskStatus(taskId);
      status = statusResponse.data?.status || '';
      process.stdout.write('.');
      attempts++;

      if (status === 'canceled' || status === 'purged') {
        throw new Error(`Task failed: ${status}`);
      }
    }
    if (status !== 'done') {
      throw new Error(`Task did not finish in time (last status: '${status || 'unknown'})`);
    }
    console.log(` ${status}`);

    // Download
    console.log('Downloading...');
    const paidStorageData: ResponsePaidStorage = await sdk.reports.downloadPaidStorageReport(taskId);
    console.log(`Total rows: ${paidStorageData.length}`);

    const paidStorageTotal = paidStorageData.reduce(
      (sum, row) => sum + (row.warehousePrice || 0),
      0
    );
    console.log(`✅ warehousePrice: ${paidStorageTotal.toFixed(2)}₽`);

    // ========== 3. Comparison ==========
    console.log('\n🔍 COMPARISON');
    console.log('=' .repeat(60));

    const diff = Math.abs(weeklyStorageFee - paidStorageTotal);
    const diffPercent = weeklyStorageFee > 0 ? (diff / weeklyStorageFee) * 100 : 0;

    console.log(`Weekly Report paidStorage:     ${weeklyStorageFee.toFixed(2)}₽`);
    console.log(`Paid Storage warehousePrice:  ${paidStorageTotal.toFixed(2)}₽`);
    console.log(`Difference:                   ${diff.toFixed(2)}₽ (${diffPercent.toFixed(4)}%)`);

    if (diff < 1) {
      console.log('\n✅ SDK РАБОТАЕТ! Данные совпадают!');
    } else {
      console.log('\n⚠️ Есть расхождение');
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

main();

import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import type { BaseClient } from '../../src/client/base-client';
import { reportsRateLimits } from '../../src/config/reports-rate-limits';
import { ReportsModule } from '../../src/modules/reports';

const period = { dateFrom: '2026-01-01', dateTo: '2026-01-07' };
const page = { ...period, limit: 10, offset: 0 };
const brand = { ...period, brand: 'Brand' };

// Include both deprecated reports while they remain available in 7.x.
const requests: {
  [K in keyof ReportsModule]: [rateLimitKey: string, ...args: Parameters<ReportsModule[K]>];
} = {
  getSupplierStocks: ['reports.supplierStocks', { dateFrom: period.dateFrom }],
  getSupplierOrders: ['reports.supplierOrders', { dateFrom: period.dateFrom }],
  getSupplierSales: ['reports.supplierSales', { dateFrom: period.dateFrom }],
  createAnalyticsExciseReport: ['reports.postAnalyticsExciseReport', period, { countries: ['RU'] }],
  warehouseRemains: ['reports.warehouse_remains', { groupByBrand: true }],
  getWarehouseRemainsTaskStatus: ['reports.warehouse_remainsTasksStatus', 'task-1'],
  downloadWarehouseRemainsReport: ['reports.warehouse_remainsTasksDownload', 'task-1'],
  getAnalyticsAntifraudDetails: ['reports.analyticsAntifraudDetails', { date: period.dateFrom }],
  getAnalyticsGoodsLabeling: ['reports.analyticsGoodsLabeling', period],
  acceptanceReport: ['reports.acceptance_report', period],
  getAcceptanceReportTaskStatus: ['reports.acceptance_reportTasksStatus', 'task-2'],
  downloadAcceptanceReport: ['reports.acceptance_reportTasksDownload', 'task-2'],
  paidStorage: ['reports.paid_storage', period],
  getPaidStorageTaskStatus: ['reports.paid_storageTasksStatus', 'task-3'],
  downloadPaidStorageReport: ['reports.paid_storageTasksDownload', 'task-3'],
  getAnalyticsRegionSale: ['reports.analyticsRegionSale', period],
  getBrandShareBrands: ['reports.analyticsBrandShareBrands'],
  getBrandShareParentSubjects: ['reports.analyticsBrandShareParentSubjects', brand],
  getAnalyticsBrandShare: ['reports.analyticsBrandShare', { ...brand, parentId: 1 }],
  getBannedProductsBlocked: [
    'reports.analyticsBannedProductsBlocked',
    { sort: 'reason', order: 'asc' },
  ],
  getBannedProductsShadowed: [
    'reports.analyticsBannedProductsShadowed',
    { sort: 'nmRating', order: 'desc' },
  ],
  getAnalyticsV1GoodsReturn: ['reports.analyticsGoodsReturnV1', { ...page, status: 'active' }],
  getMeasurementPenalties: ['reports.measurementPenalties', page],
  getWarehouseMeasurementsV2: ['reports.warehouseMeasurementsV2', page],
  getDeductions: ['reports.deductions', page],
};

describe('EPIC 45: Reports JSDoc examples', () => {
  const path = 'src/modules/reports/index.ts';
  const source = ts.createSourceFile(
    path,
    readFileSync(path, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );
  const methods = source.statements
    .filter(ts.isClassDeclaration)
    .find((declaration) => declaration.name?.text === 'ReportsModule')
    ?.members.filter(ts.isMethodDeclaration);

  it.each(Object.keys(requests))('documents sdk.reports.%s in its own examples', (name) => {
    const method = methods?.find((member) => member.name.getText(source) === name);
    if (!method) throw new Error(`Missing ReportsModule.${name}`);
    const examples = ts.getJSDocTags(method).filter((tag) => tag.tagName.text === 'example');
    expect(examples.length).toBeGreaterThan(0);
    for (const example of examples) {
      const text = example.getText(source);
      expect(text).toContain(`sdk.reports.${name}(`);
      expect(text).not.toContain('sdk.general.');
    }
  });
});

describe('EPIC 45: Reports rate limits', () => {
  it('keeps the regional sales quota and burst limit', () => {
    expect(reportsRateLimits['reports.analyticsRegionSale']).toMatchObject({
      requestsPerMinute: 6,
      intervalSeconds: 10,
      burstLimit: 5,
    });
  });

  const names = Object.keys(requests) as (keyof ReportsModule)[];
  it.each(names)('passes the configured rate limit key for %s', async (name) => {
    const get = vi.fn<BaseClient['get']>();
    const post = vi.fn<BaseClient['post']>();
    const client = { get, post };
    const reports = new ReportsModule(client as unknown as BaseClient);
    const [rateLimitKey, ...args] = requests[name];
    expect(reportsRateLimits[rateLimitKey]).toBeDefined();
    await Reflect.apply(reports[name], reports, args);
    if (name === 'createAnalyticsExciseReport') {
      expect(post).toHaveBeenCalledWith(expect.any(String), args[1], {
        params: args[0],
        rateLimitKey,
      });
    } else {
      expect(get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey })
      );
    }
  });
});

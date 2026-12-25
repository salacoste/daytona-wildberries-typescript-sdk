import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BaseClient } from '../../src/client/base-client';
import { operationMetadata } from '../../src/config/operation-metadata';
import { ReportsModule } from '../../src/modules/reports';

const statistics = 'https://statistics-api.wildberries.ru/api/v1/supplier';
const seller = 'https://seller-analytics-api.wildberries.ru/api';
const analytics = `${seller}/v1/analytics`;
const reportsV1 = `${seller}/analytics/v1`;
const period = { dateFrom: '2026-01-01', dateTo: '2026-01-07' };
const page = { ...period, limit: 10, offset: 20 };
const brand = { ...period, brand: 'Brand' };

type GetMethod = Exclude<keyof ReportsModule, 'createAnalyticsExciseReport'>;
const routes: {
  [K in GetMethod]: [url: string, ...args: Parameters<ReportsModule[K]>];
} = {
  getSupplierStocks: [`${statistics}/stocks`, { dateFrom: period.dateFrom }],
  getSupplierOrders: [`${statistics}/orders`, { dateFrom: period.dateFrom, flag: 1 }],
  getSupplierSales: [`${statistics}/sales`, { dateFrom: period.dateFrom, flag: 1 }],
  warehouseRemains: [`${seller}/v1/warehouse_remains`, { groupByNm: true }],
  getWarehouseRemainsTaskStatus: [`${seller}/v1/warehouse_remains/tasks/w1/status`, 'w1'],
  downloadWarehouseRemainsReport: [`${seller}/v1/warehouse_remains/tasks/w1/download`, 'w1'],
  acceptanceReport: [`${seller}/v1/acceptance_report`, period],
  getAcceptanceReportTaskStatus: [`${seller}/v1/acceptance_report/tasks/a2/status`, 'a2'],
  downloadAcceptanceReport: [`${seller}/v1/acceptance_report/tasks/a2/download`, 'a2'],
  paidStorage: [`${seller}/v1/paid_storage`, period],
  getPaidStorageTaskStatus: [`${seller}/v1/paid_storage/tasks/p3/status`, 'p3'],
  downloadPaidStorageReport: [`${seller}/v1/paid_storage/tasks/p3/download`, 'p3'],
  getAnalyticsAntifraudDetails: [`${analytics}/antifraud-details`, { date: period.dateFrom }],
  getAnalyticsGoodsLabeling: [`${analytics}/goods-labeling`, period],
  getAnalyticsRegionSale: [`${analytics}/region-sale`, period],
  getBrandShareBrands: [`${analytics}/brand-share/brands`],
  getBrandShareParentSubjects: [`${analytics}/brand-share/parent-subjects`, brand],
  getAnalyticsBrandShare: [`${analytics}/brand-share`, { ...brand, parentId: 1 }],
  getBannedProductsBlocked: [
    `${analytics}/banned-products/blocked`,
    { sort: 'reason', order: 'asc' },
  ],
  getBannedProductsShadowed: [
    `${analytics}/banned-products/shadowed`,
    { sort: 'nmRating', order: 'desc' },
  ],
  getAnalyticsV1GoodsReturn: [`${reportsV1}/item-returns`, { ...page, status: 'active' }],
  getMeasurementPenalties: [`${reportsV1}/measurement-penalties`, page],
  getWarehouseMeasurementsV2: [`${reportsV1}/warehouse-measurements`, page],
  getDeductions: [`${reportsV1}/deductions`, { ...page, sort: 'dtBonus', order: 'desc' }],
};

describe('EPIC 44: Reports endpoints in 7.x', () => {
  const get = vi.fn<BaseClient['get']>();
  const post = vi.fn<BaseClient['post']>();
  const reports = new ReportsModule({ get, post } as unknown as BaseClient);

  beforeEach(() => {
    get.mockReset();
    post.mockReset();
  });

  it.each(Object.keys(routes) as GetMethod[])(
    'routes %s to the correct GET endpoint',
    async (name) => {
      const [url, ...args] = routes[name];
      const query = typeof args[0] === 'object' ? { ...args[0] } : undefined;
      await Reflect.apply(reports[name], reports, args);
      expect(post).not.toHaveBeenCalled();
      expect(get).toHaveBeenCalledTimes(1);
      const [target, options] = get.mock.calls[0];
      expect(target).toBe(url);
      expect(options?.params).toStrictEqual(query);
    }
  );

  it('posts excise countries in the body and dates in the query', async () => {
    await reports.createAnalyticsExciseReport({ ...period }, { countries: ['AM', 'RU'] });
    expect(get).not.toHaveBeenCalled();
    expect(post).toHaveBeenCalledExactlyOnceWith(
      `${analytics}/excise-report`,
      { countries: ['AM', 'RU'] },
      expect.objectContaining({ params: period })
    );
  });

  it.each([
    'getSupplierIncomes',
    'getTasksStatu',
    'getTasksDownload',
    'getTasksStatu2',
    'getTasksDownload2',
    'getTasksStatu3',
    'getTasksDownload3',
    'getWarehouseMeasurements',
    'getSubstitution',
    'getIncorrectAttachment',
    'getAnalyticsWarehouseMeasurements',
    'getAnalyticsIncorrectAttachments',
    'getAnalyticsCharacteristicsChange',
    'getAnalyticsGoodsReturn',
  ])('does not expose the retired %s method', (name) => {
    expect(reports).not.toHaveProperty(name);
  });

  it('exposes read-only regional sales metadata with the matching rate limit key', () => {
    expect(operationMetadata['reports.getAnalyticsRegionSale']).toMatchObject({
      readonly: true,
      category: 'contentanalytics',
      rateLimitKey: 'reports.analyticsRegionSale',
    });
  });

  function deprecationGuidance(name: GetMethod) {
    const path = 'src/modules/reports/index.ts';
    const source = ts.createSourceFile(
      path,
      readFileSync(path, 'utf8'),
      ts.ScriptTarget.Latest,
      true
    );
    const method = source.statements
      .filter(ts.isClassDeclaration)
      .find((declaration) => declaration.name?.text === 'ReportsModule')
      ?.members.filter(ts.isMethodDeclaration)
      .find((member) => member.name.getText(source) === name);
    if (!method) throw new Error(`Missing ReportsModule.${name}`);
    return ts.getJSDocDeprecatedTag(method)?.getText(source);
  }

  it('documents regional aggregation and the limits of the Order Feed migration', () => {
    const guidance = deprecationGuidance('getAnalyticsRegionSale');
    expect(guidance).toContain('2026-11-03');
    expect(guidance).toContain('sdk.analytics.getOrderFeed()');
    expect(guidance).toContain('delivery geography');
    expect(guidance).toContain('not a drop-in replacement');
    expect(guidance).toContain('regional money/share metrics');
  });

  it('documents the item rating replacement for the deprecated shadowed report', () => {
    const guidance = deprecationGuidance('getBannedProductsShadowed');
    expect(guidance).toContain('sdk.analytics.getItemRatingV2(');
    expect(guidance).toMatch(/onlyShadowedNms:\s*true/);
    expect(guidance).toContain('data.items[].isShadowed');
  });
});

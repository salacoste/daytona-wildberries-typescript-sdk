import { beforeEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import type { BaseClient } from '../../src/client/base-client';
import { ReportsModule } from '../../src/modules/reports';
import type {
  AcceptanceReportDownloadItem,
  AntifraudDetailsResponse,
  BannedProductsBlockedResponse,
  BannedProductsShadowedResponse,
  BrandShareBrandsResponse,
  BrandShareParentSubjectsResponse,
  BrandShareResponse,
  DeductionsResponse,
  ExciseReportRequest,
  ExciseReportResponse,
  GoodsLabelingResponse,
  GoodsReturnV1Response,
  MeasurementPenaltiesResponse,
  RegionSaleResponse,
  WarehouseMeasurementsV2Response,
  WarehouseRemainsDownloadItem,
} from '../../src/types/reports.types';

const period = { dateFrom: '2026-01-01', dateTo: '2026-01-07' };
const page = { ...period, limit: 10, offset: 0 };

describe('EPIC 43: Reports response schemas', () => {
  const get = vi.fn<BaseClient['get']>();
  const post = vi.fn<BaseClient['post']>();
  const client = { get, post };
  const reports = new ReportsModule(client as unknown as BaseClient);

  beforeEach(() => {
    get.mockReset();
    post.mockReset();
  });

  it('downloads warehouse quantities grouped by product', async () => {
    const rows = [
      { nmId: 123, warehouses: [{ warehouseName: 'North', quantity: 5 }] },
    ] satisfies WarehouseRemainsDownloadItem[];
    get.mockResolvedValueOnce(rows);
    const result = await reports.downloadWarehouseRemainsReport('task-1');
    expectTypeOf(result).toEqualTypeOf<WarehouseRemainsDownloadItem[]>();
    expect(result).toStrictEqual(rows);
  });

  it('downloads acceptance counts by shipment', async () => {
    const rows = [{ nmID: 123, incomeId: 1, count: 5 }] satisfies AcceptanceReportDownloadItem[];
    get.mockResolvedValueOnce(rows);
    const result = await reports.downloadAcceptanceReport('task-2');
    expectTypeOf(result).toEqualTypeOf<AcceptanceReportDownloadItem[]>();
    expect(result).toStrictEqual(rows);
  });

  it.each([
    [
      'getBannedProductsBlocked',
      { report: [{ nmId: 123, reason: 'Blocked' }] } satisfies BannedProductsBlockedResponse,
    ],
    [
      'getBannedProductsShadowed',
      { report: [{ nmId: 456, nmRating: 3 }] } satisfies BannedProductsShadowedResponse,
    ],
  ] as const)('preserves the catalog fields for %s', async (method, response) => {
    get.mockResolvedValueOnce(response);
    const result = await reports[method]({ sort: 'nmId', order: 'asc' });
    expectTypeOf(result).toEqualTypeOf<
      BannedProductsBlockedResponse | BannedProductsShadowedResponse
    >();
    expect(result).toStrictEqual(response);
  });

  it('preserves the total on an empty page of item returns', async () => {
    const response = { count: 10, report: [] } satisfies GoodsReturnV1Response;
    get.mockResolvedValueOnce(response);
    const result = await reports.getAnalyticsV1GoodsReturn({
      ...page,
      status: 'archive',
      offset: 10,
    });
    expectTypeOf(result).toEqualTypeOf<GoodsReturnV1Response>();
    expect(result).toStrictEqual(response);
  });

  it('returns antifraud details with the currency', async () => {
    const response = {
      details: [{ nmID: 123, sum: 25, currency: 'RUB' }],
    } satisfies AntifraudDetailsResponse;
    get.mockResolvedValueOnce(response);
    const result = await reports.getAnalyticsAntifraudDetails({ date: period.dateFrom });
    expectTypeOf(result).toEqualTypeOf<AntifraudDetailsResponse>();
    expect(result).toStrictEqual(response);
  });

  it('returns old and new SKUs in paginated deductions', async () => {
    const response = {
      data: { reports: [{ oldSku: 'A', newSku: 'B', bonusSumm: 15 }], total: 1 },
    } satisfies DeductionsResponse;
    get.mockResolvedValueOnce(response);
    const result = await reports.getDeductions(page);
    expectTypeOf(result).toEqualTypeOf<DeductionsResponse>();
    expect(result).toStrictEqual(response);
  });

  it.each([
    [
      'getAnalyticsGoodsLabeling',
      { report: [{ nmID: 123, sku: 'A', amount: 5 }] } satisfies GoodsLabelingResponse,
    ],
    [
      'getAnalyticsRegionSale',
      {
        report: [
          {
            regionName: 'North',
            saleItemInvoiceQty: 3,
            saleInvoiceCostPrice: 125,
            saleInvoiceCostPricePerc: 12.5,
          },
        ],
      } satisfies RegionSaleResponse,
    ],
  ] as const)('preserves report rows for %s', async (method, response) => {
    get.mockResolvedValueOnce(response);
    const result = await reports[method](period);
    expect(result).toStrictEqual(response);
  });

  it('distinguishes the goods labeling and regional sales response types', () => {
    expectTypeOf<ReturnType<ReportsModule['getAnalyticsGoodsLabeling']>>().toEqualTypeOf<
      Promise<GoodsLabelingResponse>
    >();
    expectTypeOf<ReturnType<ReportsModule['getAnalyticsRegionSale']>>().toEqualTypeOf<
      Promise<RegionSaleResponse>
    >();
  });

  it('returns brand names under data', async () => {
    const response = { data: ['Brand'] } satisfies BrandShareBrandsResponse;
    get.mockResolvedValueOnce(response);
    const result = await reports.getBrandShareBrands();
    expectTypeOf(result).toEqualTypeOf<BrandShareBrandsResponse>();
    expect(result).toStrictEqual(response);
  });

  it('returns brand parent subjects under data', async () => {
    const response = {
      data: [{ parentId: 1, parentName: 'Shoes' }],
    } satisfies BrandShareParentSubjectsResponse;
    get.mockResolvedValueOnce(response);
    const result = await reports.getBrandShareParentSubjects({ ...period, brand: 'Brand' });
    expectTypeOf(result).toEqualTypeOf<BrandShareParentSubjectsResponse>();
    expect(result).toStrictEqual(response);
  });

  it('returns brand shares under report', async () => {
    const response = { report: [{ brandRating: 1, qtyPercent: 12 }] } satisfies BrandShareResponse;
    get.mockResolvedValueOnce(response);
    const result = await reports.getAnalyticsBrandShare({ ...period, brand: 'Brand', parentId: 1 });
    expectTypeOf(result).toEqualTypeOf<BrandShareResponse>();
    expect(result).toStrictEqual(response);
  });

  it('returns penalty amounts and the total for measurement penalties', async () => {
    const response = {
      data: { reports: [{ subjectName: 'Shoes', penaltyAmount: 15 }], total: 1 },
    } satisfies MeasurementPenaltiesResponse;
    get.mockResolvedValueOnce(response);
    const result = await reports.getMeasurementPenalties(page);
    expectTypeOf(result).toEqualTypeOf<MeasurementPenaltiesResponse>();
    expect(result).toStrictEqual(response);
  });

  it('returns measured dimensions and the total for warehouse measurements', async () => {
    const response = {
      data: { reports: [{ subjectName: 'Shoes', width: 10, height: 5, length: 20 }], total: 1 },
    } satisfies WarehouseMeasurementsV2Response;
    get.mockResolvedValueOnce(response);
    const result = await reports.getWarehouseMeasurementsV2(page);
    expectTypeOf(result).toEqualTypeOf<WarehouseMeasurementsV2Response>();
    expect(result).toStrictEqual(response);
  });

  it('accepts multiple excise countries and returns nested transactions', async () => {
    const body = { countries: ['AM', 'RU'] } satisfies ExciseReportRequest;
    const response = {
      response: { data: [{ nm_id: 123, price: 250 }] },
    } satisfies ExciseReportResponse;
    post.mockResolvedValueOnce(response);
    const result = await reports.createAnalyticsExciseReport(period, body);
    expectTypeOf(result).toEqualTypeOf<ExciseReportResponse>();
    expect(result).toStrictEqual(response);
    expect(post).toHaveBeenCalledWith(
      expect.any(String),
      body,
      expect.objectContaining({ params: period })
    );
  });
});

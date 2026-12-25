/**
 * Unit Tests for Reports Module (EPIC 43, 44 & 45)
 *
 * Tests cover:
 * - rateLimitKey wiring for active methods
 * - Type fixes (response types properly typed)
 * - New endpoints (measurement-penalties, warehouse-measurements, deductions)
 * - Absence of the retired regional sales report
 * - Async task workflows (create/poll/download)
 *
 * @see {@link docs/epics/EPIC_43_REPORTS_TYPE_SCHEMA_FIXES.md}
 * @see {@link docs/epics/EPIC_44_REPORTS_NEW_REMOVED_ENDPOINTS.md}
 * @see {@link docs/epics/EPIC_45_REPORTS_CODE_QUALITY.md}
 */

/* eslint-disable @typescript-eslint/no-deprecated */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { describe, it, expect, expectTypeOf, vi, beforeEach, afterEach } from 'vitest';
import { ReportsModule } from '../../../src/modules/reports';
import { reportsRateLimits } from '../../../src/config/reports-rate-limits';
import { resetDeprecationWarnings } from '../../../src/utils/deprecation';
import type { BaseClient } from '../../../src/client/base-client';
import type {
  GetAnalyticsV1GoodsReturnParams,
  GoodsReturnLocale,
  GoodsReturnV1Item,
  GoodsReturnV1Response,
} from '../../../src/types/reports.types';

const STATISTICS_URL = 'https://statistics-api.wildberries.ru';
const ANALYTICS_URL = 'https://seller-analytics-api.wildberries.ru';

describe('ReportsModule', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let module: ReportsModule;

  beforeEach(() => {
    mockClient = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    module = new ReportsModule(mockClient as unknown as BaseClient);
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  // ==========================================================================
  // EPIC 43: Type & Schema Fixes
  // ==========================================================================

  describe('EPIC 43: Type & Schema Fixes', () => {
    describe('Response types properly typed', () => {
      it('getBannedProductsBlocked returns BannedProductsBlockedResponse', async () => {
        const mockResponse = { data: [{ nmId: 123, reason: 'test' }] };
        mockClient.get.mockResolvedValue(mockResponse);

        const result = await module.getBannedProductsBlocked({ sort: 'nmId', order: 'desc' });

        expect(result).toEqual(mockResponse);
      });
    });
  });

  // ==========================================================================
  // EPIC 44: New & Removed Endpoints
  // ==========================================================================

  describe('EPIC 44: New & Removed Endpoints', () => {
    describe('New endpoints', () => {
      it('getMeasurementPenalties calls correct URL with params', async () => {
        mockClient.get.mockResolvedValue({ data: { reports: [] } });

        await module.getMeasurementPenalties({
          dateTo: '2026-02-06',
          limit: 100,
        });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/analytics/v1/measurement-penalties`,
          expect.objectContaining({
            params: { dateTo: '2026-02-06', limit: 100 },
            rateLimitKey: 'reports.measurementPenalties',
          })
        );
      });

      it('getMeasurementPenalties returns coefficient validity dates (task-195)', async () => {
        const report = {
          nmId: 123456789,
          subjectName: 'Костюмы спортивные',
          penaltyAmount: 449.83,
          dateStart: '2025-05-09T13:35:57Z',
          dateEnd: '2025-05-29T13:35:57Z',
        } satisfies import('../../../src/types/reports.types').Penalty;

        mockClient.get.mockResolvedValue({ data: { reports: [report], total: 1 } });

        const result = await module.getMeasurementPenalties({
          dateTo: '2026-02-06',
          limit: 100,
        });

        expect(result.data?.reports?.[0]?.dateStart).toBe('2025-05-09T13:35:57Z');
        expect(result.data?.reports?.[0]?.dateEnd).toBe('2025-05-29T13:35:57Z');
      });

      it('getWarehouseMeasurementsV2 calls correct URL with params', async () => {
        mockClient.get.mockResolvedValue({ data: { reports: [] } });

        await module.getWarehouseMeasurementsV2({
          dateTo: '2026-02-06',
          limit: 100,
        });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/analytics/v1/warehouse-measurements`,
          expect.objectContaining({
            params: { dateTo: '2026-02-06', limit: 100 },
            rateLimitKey: 'reports.warehouseMeasurementsV2',
          })
        );
      });

      it('getDeductions calls correct URL with params', async () => {
        mockClient.get.mockResolvedValue({ data: { reports: [] } });

        await module.getDeductions({
          dateTo: '2026-02-06',
          limit: 100,
        });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/analytics/v1/deductions`,
          expect.objectContaining({
            params: { dateTo: '2026-02-06', limit: 100 },
            rateLimitKey: 'reports.deductions',
          })
        );
      });
    });
  });

  // ==========================================================================
  // EPIC 45: Rate Limit Key Wiring
  // ==========================================================================

  describe('EPIC 45: Rate Limit Key Wiring', () => {
    describe('Statistics API methods', () => {
      it('getSupplierStocks passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue([]);
        await module.getSupplierStocks({ dateFrom: '2026-01-01' });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${STATISTICS_URL}/api/v1/supplier/stocks`,
          expect.objectContaining({ rateLimitKey: 'reports.supplierStocks' })
        );
      });

      it('getSupplierOrders passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue([]);
        await module.getSupplierOrders({ dateFrom: '2026-01-01' });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${STATISTICS_URL}/api/v1/supplier/orders`,
          expect.objectContaining({ rateLimitKey: 'reports.supplierOrders' })
        );
      });

      it('getSupplierSales passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue([]);
        await module.getSupplierSales({ dateFrom: '2026-01-01' });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${STATISTICS_URL}/api/v1/supplier/sales`,
          expect.objectContaining({ rateLimitKey: 'reports.supplierSales' })
        );
      });
    });

    describe('Excise report', () => {
      it('createAnalyticsExciseReport passes rateLimitKey', async () => {
        mockClient.post.mockResolvedValue({});
        await module.createAnalyticsExciseReport(
          { dateFrom: '2026-01-01', dateTo: '2026-01-31' },
          { countries: ['RU'] }
        );

        expect(mockClient.post).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/v1/analytics/excise-report`,
          expect.anything(),
          expect.objectContaining({ rateLimitKey: 'reports.postAnalyticsExciseReport' })
        );
      });
    });

    describe('Warehouse remains workflow', () => {
      it('warehouseRemains passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({ data: { taskId: 'uuid' } });
        await module.warehouseRemains({});

        expect(mockClient.get).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/v1/warehouse_remains`,
          expect.objectContaining({ rateLimitKey: 'reports.warehouse_remains' })
        );
      });

      it('getWarehouseRemainsTaskStatus passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({ data: { status: 'done' } });
        await module.getWarehouseRemainsTaskStatus('task-uuid');

        expect(mockClient.get).toHaveBeenCalledWith(
          expect.stringContaining('warehouse_remains/tasks/task-uuid/status'),
          expect.objectContaining({ rateLimitKey: 'reports.warehouse_remainsTasksStatus' })
        );
      });

      it('downloadWarehouseRemainsReport passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue([]);
        await module.downloadWarehouseRemainsReport('task-uuid');

        expect(mockClient.get).toHaveBeenCalledWith(
          expect.stringContaining('warehouse_remains/tasks/task-uuid/download'),
          expect.objectContaining({ rateLimitKey: 'reports.warehouse_remainsTasksDownload' })
        );
      });
    });

    describe('Acceptance report workflow', () => {
      it('acceptanceReport passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({ data: { taskId: 'uuid' } });
        await module.acceptanceReport({ dateFrom: '2026-01-01', dateTo: '2026-01-31' });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/v1/acceptance_report`,
          expect.objectContaining({ rateLimitKey: 'reports.acceptance_report' })
        );
      });

      it('getAcceptanceReportTaskStatus passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({ data: { status: 'done' } });
        await module.getAcceptanceReportTaskStatus('task-uuid');

        expect(mockClient.get).toHaveBeenCalledWith(
          expect.stringContaining('acceptance_report/tasks/task-uuid/status'),
          expect.objectContaining({ rateLimitKey: 'reports.acceptance_reportTasksStatus' })
        );
      });

      it('downloadAcceptanceReport passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue([]);
        await module.downloadAcceptanceReport('task-uuid');

        expect(mockClient.get).toHaveBeenCalledWith(
          expect.stringContaining('acceptance_report/tasks/task-uuid/download'),
          expect.objectContaining({ rateLimitKey: 'reports.acceptance_reportTasksDownload' })
        );
      });
    });

    describe('Paid storage workflow', () => {
      it('paidStorage passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({ data: { taskId: 'uuid' } });
        await module.paidStorage({ dateFrom: '2026-01-01', dateTo: '2026-01-08' });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/v1/paid_storage`,
          expect.objectContaining({ rateLimitKey: 'reports.paid_storage' })
        );
      });

      it('getPaidStorageTaskStatus passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({ data: { status: 'done' } });
        await module.getPaidStorageTaskStatus('task-uuid');

        expect(mockClient.get).toHaveBeenCalledWith(
          expect.stringContaining('paid_storage/tasks/task-uuid/status'),
          expect.objectContaining({ rateLimitKey: 'reports.paid_storageTasksStatus' })
        );
      });

      it('downloadPaidStorageReport passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({});
        await module.downloadPaidStorageReport('task-uuid');

        expect(mockClient.get).toHaveBeenCalledWith(
          expect.stringContaining('paid_storage/tasks/task-uuid/download'),
          expect.objectContaining({ rateLimitKey: 'reports.paid_storageTasksDownload' })
        );
      });
    });

    describe('Analytics reports', () => {
      it('getAnalyticsAntifraudDetails passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({});
        await module.getAnalyticsAntifraudDetails({ date: '2026-01-15' });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/v1/analytics/antifraud-details`,
          expect.objectContaining({ rateLimitKey: 'reports.analyticsAntifraudDetails' })
        );
      });

      it('getAnalyticsGoodsLabeling passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({});
        await module.getAnalyticsGoodsLabeling({ dateFrom: '2026-01-01', dateTo: '2026-01-31' });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/v1/analytics/goods-labeling`,
          expect.objectContaining({ rateLimitKey: 'reports.analyticsGoodsLabeling' })
        );
      });
    });

    // ==========================================================================
    // Goods-return report v1 (analytics) — task-212, WB news 2026-09-24 (#16)
    // ==========================================================================

    describe('Goods-return report v1 (task-212)', () => {
      beforeEach(() => {
        resetDeprecationWarnings();
      });

      describe('getAnalyticsV1GoodsReturn (new endpoint)', () => {
        it('uses the shared one-request-per-minute limiter without a burst', () => {
          expect(reportsRateLimits['reports.analyticsGoodsReturnV1']).toEqual({
            requestsPerMinute: 1,
            intervalSeconds: 60,
            burstLimit: 1,
          });
        });

        it('calls the new item-returns path with all required params and rateLimitKey', async () => {
          mockClient.get.mockResolvedValue({ count: 0, report: [] });
          await module.getAnalyticsV1GoodsReturn({
            dateFrom: '2026-09-01',
            dateTo: '2026-09-24',
            status: 'active',
            limit: 1000,
            offset: 0,
          });

          expect(mockClient.get).toHaveBeenCalledWith(
            `${ANALYTICS_URL}/api/analytics/v1/item-returns`,
            {
              params: {
                dateFrom: '2026-09-01',
                dateTo: '2026-09-24',
                status: 'active',
                limit: 1000,
                offset: 0,
              },
              rateLimitKey: 'reports.analyticsGoodsReturnV1',
            }
          );
        });

        it('returns the typed count + report response', async () => {
          const response = {
            count: 2,
            report: [
              {
                sku: '1680063403480',
                brand: 'dub',
                completedDt: null,
                dstOfficeAddress: 'Жуковский Улица Маяковского 19',
                dstOfficeId: 310105,
                expiredDt: null,
                kiz: null,
                nmId: 12862181,
                orderDt: '2026-09-20',
                orderId: 2034240826,
                readyToReturnDt: null,
                returnType: 'Возврат заблокированного товара',
                shkId: 23411783472,
                srid: 'mp.123130940efa4d67af77f901594c7d2c.r',
                returnStatus: 'В пути в пвз',
                stickerId: '33811984302',
                subjectName: 'Багажные бирки',
                techSize: '0',
              },
            ],
          };
          mockClient.get.mockResolvedValue(response);

          const result = await module.getAnalyticsV1GoodsReturn({
            dateFrom: '2026-09-01',
            dateTo: '2026-09-24',
            status: 'active',
            limit: 1000,
            offset: 0,
          });

          expect(result).toEqual(response);
          expect(result.count).toBe(2);
          expect(result.report[0].returnStatus).toBe('В пути в пвз');
        });

        // task-265 — WB news 2026-12-21 (#reports): locale + cross-border fields
        it('forwards every supported locale as a query param (task-265)', async () => {
          const locales: GoodsReturnLocale[] = [
            'ru',
            'en',
            'zh',
            'hy',
            'ka',
            'kk',
            'tg',
            'tr',
            'uz',
          ];
          mockClient.get.mockResolvedValue({ count: 0, report: [] });

          for (const locale of locales) {
            mockClient.get.mockClear();
            await module.getAnalyticsV1GoodsReturn({
              dateFrom: '2026-12-01',
              dateTo: '2026-12-21',
              status: 'active',
              limit: 100,
              offset: 0,
              locale,
            });

            expect(mockClient.get).toHaveBeenCalledTimes(1);
            const [url, options] = mockClient.get.mock.calls[0] as [
              string,
              { params: Record<string, unknown>; rateLimitKey: string },
            ];
            expect(url).toBe(`${ANALYTICS_URL}/api/analytics/v1/item-returns`);
            expect(options.params.locale).toBe(locale);
            expect(options.rateLimitKey).toBe('reports.analyticsGoodsReturnV1');
          }
        });

        it('omits locale from the query when not passed (WB default is ru)', async () => {
          mockClient.get.mockResolvedValue({ count: 0, report: [] });
          await module.getAnalyticsV1GoodsReturn({
            dateFrom: '2026-12-01',
            dateTo: '2026-12-21',
            status: 'active',
            limit: 100,
            offset: 0,
          });

          const [, options] = mockClient.get.mock.calls[0] as [
            string,
            { params: Record<string, unknown> },
          ];
          expect(options.params).not.toHaveProperty('locale');
        });

        it('returns cross-border items with repaymentMethod + trackingNumber (task-265)', async () => {
          const crossBorderItem: GoodsReturnV1Item = {
            sku: '1680063403480',
            brand: 'dub',
            completedDt: null,
            dstOfficeAddress: 'Pickup point, Al Quoz 3, 12A St',
            dstOfficeId: 310105,
            expiredDt: null,
            kiz: null,
            nmId: 12862181,
            orderDt: '2026-12-15',
            orderId: 2034240826,
            readyToReturnDt: null,
            repaymentMethod: "I'll pick it up from a pickup point in Russia",
            returnType: 'Return of blocked goods',
            shkId: 23411783472,
            srid: 'mp.123130940efa4d67af77f901594c7d2c.r',
            returnStatus: 'On the way to the pickup point',
            stickerId: '33811984302',
            subjectName: 'Luggage tags',
            techSize: '0',
            trackingNumber: 'LP123456789CN',
          };
          const response: GoodsReturnV1Response = { count: 1, report: [crossBorderItem] };
          mockClient.get.mockResolvedValue(response);

          const params: GetAnalyticsV1GoodsReturnParams = {
            dateFrom: '2026-12-01',
            dateTo: '2026-12-21',
            status: 'active',
            limit: 100,
            offset: 0,
            locale: 'en',
          };
          const result = await module.getAnalyticsV1GoodsReturn(params);

          expect(mockClient.get).toHaveBeenCalledWith(
            `${ANALYTICS_URL}/api/analytics/v1/item-returns`,
            {
              params: { ...params },
              rateLimitKey: 'reports.analyticsGoodsReturnV1',
            }
          );
          expect(result).toEqual(response);
          expect(result.report[0]).toBe(crossBorderItem);
          expect(result.report[0].repaymentMethod).toBe(
            "I'll pick it up from a pickup point in Russia"
          );
          expect(result.report[0].trackingNumber).toBe('LP123456789CN');
        });

        it('keeps domestic items valid without the cross-border fields (task-265)', async () => {
          const domesticItem: GoodsReturnV1Item = {
            sku: '1680063403480',
            brand: 'dub',
            completedDt: null,
            dstOfficeAddress: 'Жуковский Улица Маяковского 19',
            dstOfficeId: 310105,
            expiredDt: null,
            kiz: null,
            nmId: 12862181,
            orderDt: '2026-12-15',
            orderId: 2034240826,
            readyToReturnDt: null,
            returnType: 'Возврат заблокированного товара',
            shkId: 23411783472,
            srid: 'mp.123130940efa4d67af77f901594c7d2c.r',
            returnStatus: 'В пути в пвз',
            stickerId: '33811984302',
            subjectName: 'Багажные бирки',
            techSize: '0',
          };
          const response: GoodsReturnV1Response = { count: 1, report: [domesticItem] };
          mockClient.get.mockResolvedValue(response);

          const result = await module.getAnalyticsV1GoodsReturn({
            dateFrom: '2026-12-01',
            dateTo: '2026-12-21',
            status: 'active',
            limit: 100,
            offset: 0,
          });

          expect(result.report[0]).not.toHaveProperty('repaymentMethod');
          expect(result.report[0]).not.toHaveProperty('trackingNumber');
        });

        it('does not emit a deprecation warning', async () => {
          const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
          try {
            mockClient.get.mockResolvedValue({ count: 0, report: [] });
            await module.getAnalyticsV1GoodsReturn({
              dateFrom: '2026-09-01',
              dateTo: '2026-09-24',
              status: 'archive',
              limit: 100,
              offset: 100,
            });

            expect(warnSpy).not.toHaveBeenCalled();
          } finally {
            warnSpy.mockRestore();
          }
        });
      });
    });

    describe('Brand share reports', () => {
      it('getBrandShareBrands passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({});
        await module.getBrandShareBrands();

        expect(mockClient.get).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/v1/analytics/brand-share/brands`,
          expect.objectContaining({ rateLimitKey: 'reports.analyticsBrandShareBrands' })
        );
      });

      it('getBrandShareParentSubjects passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({});
        await module.getBrandShareParentSubjects({
          brand: 'TestBrand',
          dateFrom: '2026-01-01',
          dateTo: '2026-01-31',
        });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/v1/analytics/brand-share/parent-subjects`,
          expect.objectContaining({ rateLimitKey: 'reports.analyticsBrandShareParentSubjects' })
        );
      });

      it('getAnalyticsBrandShare passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({});
        await module.getAnalyticsBrandShare({
          parentId: 123,
          brand: 'TestBrand',
          dateFrom: '2026-01-01',
          dateTo: '2026-01-31',
        });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/v1/analytics/brand-share`,
          expect.objectContaining({ rateLimitKey: 'reports.analyticsBrandShare' })
        );
      });
    });

    describe('Banned products reports', () => {
      it('getBannedProductsBlocked passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({});
        await module.getBannedProductsBlocked({ sort: 'nmId', order: 'desc' });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/v1/analytics/banned-products/blocked`,
          expect.objectContaining({ rateLimitKey: 'reports.analyticsBannedProductsBlocked' })
        );
      });

      it('getBannedProductsShadowed passes rateLimitKey', async () => {
        mockClient.get.mockResolvedValue({});
        // WB disabled the endpoint (task-415); the method stays callable until the next major.
        // eslint-disable-next-line @typescript-eslint/no-deprecated
        await module.getBannedProductsShadowed({ sort: 'nmId', order: 'desc' });

        expect(mockClient.get).toHaveBeenCalledWith(
          `${ANALYTICS_URL}/api/v1/analytics/banned-products/shadowed`,
          expect.objectContaining({ rateLimitKey: 'reports.analyticsBannedProductsShadowed' })
        );
      });

      it('getBannedProductsShadowed warns once that WB disabled the endpoint (task-415)', async () => {
        resetDeprecationWarnings();
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        try {
          mockClient.get.mockResolvedValue({});
          // eslint-disable-next-line @typescript-eslint/no-deprecated
          await module.getBannedProductsShadowed({ sort: 'nmId', order: 'desc' });
          // eslint-disable-next-line @typescript-eslint/no-deprecated
          await module.getBannedProductsShadowed({ sort: 'nmId', order: 'asc' });

          expect(warnSpy).toHaveBeenCalledTimes(1);
          expect(String(warnSpy.mock.calls[0][0])).toContain(
            'getItemRatingV2({ onlyShadowedNms: true })'
          );

          resetDeprecationWarnings();
          // eslint-disable-next-line @typescript-eslint/no-deprecated
          await module.getBannedProductsShadowed({ sort: 'nmId', order: 'desc' });
          expect(warnSpy).toHaveBeenCalledTimes(2);
        } finally {
          warnSpy.mockRestore();
        }
      });

      it('getBannedProductsBlocked does not warn', async () => {
        resetDeprecationWarnings();
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
        try {
          mockClient.get.mockResolvedValue({});
          await module.getBannedProductsBlocked({ sort: 'nmId', order: 'desc' });
          expect(warnSpy).not.toHaveBeenCalled();
        } finally {
          warnSpy.mockRestore();
        }
      });
    });
  });

  // ==========================================================================
  // Async Task Workflow Tests
  // ==========================================================================

  describe('Async Task Workflows', () => {
    describe('Warehouse Remains create/poll/download', () => {
      it('complete workflow: create task → poll status → download report', async () => {
        // Step 1: Create task
        mockClient.get.mockResolvedValueOnce({ data: { taskId: 'wr-task-123' } });
        const createResult = await module.warehouseRemains({ groupByBrand: true });
        expect(createResult.data?.taskId).toBe('wr-task-123');

        // Step 2: Poll status
        mockClient.get.mockResolvedValueOnce({ data: { status: 'done' } });
        const statusResult = await module.getWarehouseRemainsTaskStatus('wr-task-123');
        expect(statusResult.data?.status).toBe('done');

        // Step 3: Download report
        mockClient.get.mockResolvedValueOnce([{ nmId: 123, brand: 'Test' }]);
        const downloadResult = await module.downloadWarehouseRemainsReport('wr-task-123');
        expect(downloadResult).toHaveLength(1);
      });
    });

    describe('Acceptance Report create/poll/download', () => {
      it('complete workflow: create task → poll status → download report', async () => {
        // Step 1: Create task
        mockClient.get.mockResolvedValueOnce({ data: { taskId: 'ar-task-456' } });
        const createResult = await module.acceptanceReport({
          dateFrom: '2026-01-01',
          dateTo: '2026-01-31',
        });
        expect(createResult.data?.taskId).toBe('ar-task-456');

        // Step 2: Poll status
        mockClient.get.mockResolvedValueOnce({ data: { status: 'done' } });
        const statusResult = await module.getAcceptanceReportTaskStatus('ar-task-456');
        expect(statusResult.data?.status).toBe('done');

        // Step 3: Download report
        mockClient.get.mockResolvedValueOnce([{ nmId: 456 }]);
        const downloadResult = await module.downloadAcceptanceReport('ar-task-456');
        expect(downloadResult).toHaveLength(1);
      });
    });

    describe('Paid Storage create/poll/download', () => {
      it('complete workflow: create task → poll status → download report', async () => {
        // Step 1: Create task
        mockClient.get.mockResolvedValueOnce({ data: { taskId: 'ps-task-789' } });
        const createResult = await module.paidStorage({
          dateFrom: '2026-01-01',
          dateTo: '2026-01-08',
        });
        expect(createResult.data?.taskId).toBe('ps-task-789');

        // Step 2: Poll status
        mockClient.get.mockResolvedValueOnce({ data: { status: 'done' } });
        const statusResult = await module.getPaidStorageTaskStatus('ps-task-789');
        expect(statusResult.data?.status).toBe('done');

        // Step 3: Download report (ResponsePaidStorage is an array type)
        mockClient.get.mockResolvedValueOnce([{ date: '2026-01-01', nmId: 789 }]);
        const downloadResult = await module.downloadPaidStorageReport('ps-task-789');
        expect(downloadResult).toHaveLength(1);
      });
    });
  });

  // ==========================================================================
  // All Methods Exist
  // ==========================================================================

  describe('All module methods exist', () => {
    it('omits the retired regional sales method and limiter in 8.x (task-223)', () => {
      expectTypeOf<ReportsModule>().not.toHaveProperty('getAnalyticsRegionSale');
      expect(module).not.toHaveProperty('getAnalyticsRegionSale');
      expect('reports.analyticsRegionSale' in reportsRateLimits).toBe(false);
    });

    it('exposes the 24 supported methods', () => {
      // Statistics API (3)
      expect(typeof module.getSupplierStocks).toBe('function');
      expect(typeof module.getSupplierOrders).toBe('function');
      expect(typeof module.getSupplierSales).toBe('function');

      // Excise report (1)
      expect(typeof module.createAnalyticsExciseReport).toBe('function');

      // Warehouse remains (3)
      expect(typeof module.warehouseRemains).toBe('function');
      expect(typeof module.getWarehouseRemainsTaskStatus).toBe('function');
      expect(typeof module.downloadWarehouseRemainsReport).toBe('function');

      // Active analytics (2)
      expect(typeof module.getAnalyticsAntifraudDetails).toBe('function');
      expect(typeof module.getAnalyticsGoodsLabeling).toBe('function');

      // Acceptance report (3)
      expect(typeof module.acceptanceReport).toBe('function');
      expect(typeof module.getAcceptanceReportTaskStatus).toBe('function');
      expect(typeof module.downloadAcceptanceReport).toBe('function');

      // Paid storage (3)
      expect(typeof module.paidStorage).toBe('function');
      expect(typeof module.getPaidStorageTaskStatus).toBe('function');
      expect(typeof module.downloadPaidStorageReport).toBe('function');

      // Brand share (3)
      expect(typeof module.getBrandShareBrands).toBe('function');
      expect(typeof module.getBrandShareParentSubjects).toBe('function');
      expect(typeof module.getAnalyticsBrandShare).toBe('function');

      // Banned products (2)
      expect(typeof module.getBannedProductsBlocked).toBe('function');
      expect(typeof module.getBannedProductsShadowed).toBe('function');

      // Goods return v1 (1)
      expect(typeof module.getAnalyticsV1GoodsReturn).toBe('function');

      // New EPIC 44 endpoints (3)
      expect(typeof module.getMeasurementPenalties).toBe('function');
      expect(typeof module.getWarehouseMeasurementsV2).toBe('function');
      expect(typeof module.getDeductions).toBe('function');
    });
  });
});

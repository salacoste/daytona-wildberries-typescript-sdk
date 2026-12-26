/**
 * Unit tests for PromotionModule
 *
 * Tests the PromotionModule class with mocked BaseClient to verify:
 * - All promotion campaign management methods
 * - Finance/budget operations
 * - Statistics methods
 * - Calendar promotion methods
 * - Search cluster (NormQuery) methods
 * - V2 API replacement methods (getAdvertsV2 is deprecated — WB disables it 2027-01-10)
 * - V3 API: getAdvertsV3 with limit/next pagination
 * - V4 fullstats: getAdvV4Fullstats (flat rows; migration target for the v3 getAdvFullstats)
 * - Autobidder: getAutobidSettings / manageAutobidder (task-264)
 * - Search positions: getV0Positions (task-256)
 * - WB Media stats: getMediaCampaignsStats / getMediaGroupsStats / getMediaCreativesStats
 *   (createAdvStat is deprecated — WB disables POST /adv/v1/stats on 2027-02-15)
 */

import axios from 'axios';
import { describe, it, expect, expectTypeOf, vi, beforeEach, afterEach } from 'vitest';
import { PromotionModule } from '../../../src/modules/promotion';
import type { BaseClient } from '../../../src/client/base-client';
import type { RequestOptions } from '../../../src/config/sdk-config';
import { AuthenticationError } from '../../../src/errors/auth-error';
import { RateLimitError } from '../../../src/errors/rate-limit-error';
import { ValidationError } from '../../../src/errors/validation-error';
import { operationMetadata } from '../../../src/config/operation-metadata';
import {
  getOperationCategory,
  getOperationRateLimitKey,
  getWriteOperations,
  isOperationReadonly,
} from '../../../src/config/operation-metadata';
import { getOperationEffect } from '../../../src/client/operation-effect';
import { basicRateLimits, promotionRateLimits } from '../../../src/config/token-quota-policy';
import { resetDeprecationWarnings } from '../../../src/utils/deprecation';
// task-295: imported from the package root on purpose — the root re-exports types through an
// allowlist, so this import stops compiling if one of the names is dropped from it.
import type {
  AdvAdvertItem,
  AdvAdvertResponse,
  AdvBalanceCashback,
  AdvBalanceResponse,
  AdvCountResponse,
  AdvIdParams,
  AdvPaymentItem,
  AdvPaymentsResponse,
  AdvRenameRequest,
  AdvUpdItem,
  BidsMinItem,
  BidsMinPlacementBid,
  BidsMinRequest,
  BidsMinResponse,
  BudgetDepositParams,
  BudgetDepositRequest,
  GetAdvAdvertsParams,
  GetAdvFullstatsParams,
  GetAdvPaymentsParams,
  GetAdvUpdParams,
  GetAdvertsV2Params,
  GetAdvertsV2Response,
  GetCalendarPromotionsParams,
  GetPromotionsDetailsParams,
  GetPromotionsDetailsQuery,
  GetPromotionsNomenclaturesParams,
  PromotionDetailItem,
  PromotionItem,
  PromotionRangingItem,
  PromotionsListResponse,
  PromotionsListResponseData,
  PromotionsNomenclaturesResponse,
  PromotionsNomenclaturesResponseData,
  ResponseFullStats,
  UpdateAuctionNmRequest,
  UpdateAuctionNmResponse,
  UpdateAuctionPlacementRequest,
  PromotionSupplierTaskRequest as RootPromotionSupplierTaskRequest,
  PromotionSupplierTaskRequestData,
  PromotionUploadResponse as RootPromotionUploadResponse,
  PromotionUploadResponseData,
  PromotionsDetailsResponse,
  PromotionsDetailsResponseData,
  PromotionsGoodsList,
  V0BidsRecommendationsWireResponse,
  V0GetNormQueryListWireResponse,
  V1GetNormQueryStatsWireResponse,
  GetV4FullStatsParams as RootGetV4FullStatsParams,
  V4FullStatsConversionType as RootV4FullStatsConversionType,
  V4FullStatsPlacement as RootV4FullStatsPlacement,
  V4FullStatsResponse as RootV4FullStatsResponse,
  V4FullStatsRow as RootV4FullStatsRow,
} from '../../../src';
import type {
  MediaCampaignStats,
  MediaCreativesStatsRequest,
  MediaGroupsStatsRequest,
  MediaStatsBaseRequest,
  PromotionSupplierTaskRequest,
  PromotionUploadResponse,
  V0AutobidSetting,
  V0GetAutobidResponse,
  V0PutAutobidRequest,
  V0PutAutobidSetting,
  V2GetConfigResponse,
  V4FullStatsRow,
  V0PositionsRangeBucket,
  V0PositionsResponse,
  V0PositionsRow,
} from '../../../src/types/promotion.types';

/* eslint-disable @typescript-eslint/no-deprecated -- intentionally testing deprecated methods */

describe('PromotionModule', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  let module: PromotionModule;

  beforeEach(() => {
    mockClient = {
      get: vi.fn().mockResolvedValue({}),
      post: vi.fn().mockResolvedValue({}),
      put: vi.fn().mockResolvedValue({}),
      patch: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({}),
    };
    module = new PromotionModule(mockClient as unknown as BaseClient);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Campaign Management Methods', () => {
    it('getAdvDelete - should delete campaign', async () => {
      await module.getAdvDelete({ id: 12345 });
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/delete',
        expect.objectContaining({ params: { id: 12345 }, rateLimitKey: 'promotion.advDelete' })
      );
    });

    it('createAdvRename - should rename campaign', async () => {
      await module.createAdvRename({ advertId: 123, name: 'New Name' });
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/rename',
        { advertId: 123, name: 'New Name' },
        expect.objectContaining({ rateLimitKey: 'promotion.postAdvRename' })
      );
    });

    it('getAdvStop - should stop campaign', async () => {
      await module.getAdvStop({ id: 12345 });
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/stop',
        expect.objectContaining({ params: { id: 12345 }, rateLimitKey: 'promotion.advStop' })
      );
    });

    it('updateAuctionPlacement - should update placements', async () => {
      const data = {
        placements: [{ advert_id: 123, placements: { search: true, recommendations: false } }],
      };
      await module.updateAuctionPlacement(data);
      expect(mockClient.put).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/auction/placements',
        data,
        expect.objectContaining({ rateLimitKey: 'promotion.putAdvAuctionPlacements' })
      );
    });

    it('updateAuctionNm - should update product list', async () => {
      mockClient.patch.mockResolvedValue({ nms: [] });
      const data = { nms: [{ advert_id: 123, nms: { add: [456], delete: [789] } }] };
      await module.updateAuctionNm(data);
      expect(mockClient.patch).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/auction/nms',
        data,
        expect.objectContaining({ rateLimitKey: 'promotion.patchAdvAuctionNms' })
      );
    });
  });

  describe('Finance Methods', () => {
    it('getAdvBalance - should get balance', async () => {
      mockClient.get.mockResolvedValue({ balance: 1000, net: 500, bonus: 100 });
      const result = await module.getAdvBalance();
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v1/balance',
        expect.objectContaining({ rateLimitKey: 'promotion.advBalance' })
      );
      expect(result).toEqual({ balance: 1000, net: 500, bonus: 100 });
    });

    it('postV2Budget - should post campaign IDs and return budget balances', async () => {
      const adverts = [
        { advertId: 1234567, currency: 'RUB', total: 6000 },
        { advertId: 63453471, currency: 'RUB', total: 1500 },
      ];
      mockClient.post.mockResolvedValue({ adverts });

      const result = await module.postV2Budget({ advertIds: [1234567, 63453471] });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v2/budget',
        { advertIds: [1234567, 63453471] },
        expect.objectContaining({ rateLimitKey: 'promotion.v2Budget' })
      );
      expect(result).toEqual({ adverts });
    });

    it('postV2Budget - should keep null entries for campaigns without budget data', async () => {
      mockClient.post.mockResolvedValue({
        adverts: [{ advertId: 1234567, currency: 'RUB', total: 6000 }, null],
      });

      const result = await module.postV2Budget({ advertIds: [1234567, 999] });

      expect(result.adverts).toHaveLength(2);
      expect(result.adverts[1]).toBeNull();
    });

    it('createBudgetDeposit - should deposit to budget', async () => {
      await module.createBudgetDeposit({ sum: 1000, type: 1 }, { id: 123 });
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v1/budget/deposit',
        { sum: 1000, type: 1 },
        expect.objectContaining({
          params: { id: 123 },
          rateLimitKey: 'promotion.postAdvBudgetDeposit',
        })
      );
    });

    it('getAdvUpd - should get expense history', async () => {
      mockClient.get.mockResolvedValue([{ updNum: 1, updSum: 100 }]);
      await module.getAdvUpd({ from: '2025-01-01', to: '2025-01-31' });
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v1/upd',
        expect.objectContaining({
          params: { from: '2025-01-01', to: '2025-01-31' },
          rateLimitKey: 'promotion.advUpd',
        })
      );
    });

    it('getAdvPayments - preserves payment items with and without currency', async () => {
      mockClient.get.mockResolvedValue([
        { id: 1, sum: 500, currency: 'UZS' },
        { id: 2, sum: 100 },
      ]);
      const payments = await module.getAdvPayments({ from: '2025-01-01', to: '2025-01-31' });
      if (!Array.isArray(payments)) throw new Error('Expected payment history');
      expect(payments[0].currency).toBe('UZS');
      expect(payments[1]).not.toHaveProperty('currency');
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v1/payments',
        expect.objectContaining({
          params: { from: '2025-01-01', to: '2025-01-31' },
          rateLimitKey: 'promotion.advPayments',
        })
      );
    });
  });

  describe('Media Campaign Methods', () => {
    it('getAdvCount - should get media campaign count', async () => {
      mockClient.get.mockResolvedValue({ all: 10, adverts: { type: 1, status: 9, count: 5 } });
      await module.getAdvCount();
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-media-api.wildberries.ru/adv/v1/count',
        expect.objectContaining({ rateLimitKey: 'promotion.advCount' })
      );
    });

    it('getAdvAdverts - should get media campaign list', async () => {
      mockClient.get.mockResolvedValue([{ advertId: 123, name: 'Campaign' }]);
      await module.getAdvAdverts({ status: 9, limit: 10 });
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-media-api.wildberries.ru/adv/v1/adverts',
        expect.objectContaining({
          params: { status: 9, limit: 10 },
          rateLimitKey: 'promotion.advAdverts',
        })
      );
    });

    it('getAdvAdvert - should get single media campaign', async () => {
      mockClient.get.mockResolvedValue({ advertId: 123, name: 'Campaign', status: 9 });
      await module.getAdvAdvert({ id: 123 });
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-media-api.wildberries.ru/adv/v1/advert',
        expect.objectContaining({ params: { id: 123 }, rateLimitKey: 'promotion.advAdvert' })
      );
    });
  });

  describe('Statistics Methods', () => {
    it('getAdvFullstats - should get campaign statistics', async () => {
      resetDeprecationWarnings();
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        mockClient.get.mockResolvedValue([]);
        await module.getAdvFullstats({
          ids: '123,456',
          beginDate: '2025-01-01',
          endDate: '2025-01-31',
        });
        // Deprecated in task-263: WB disables GET /adv/v3/fullstats on 2027-02-08
        expect(warnSpy).toHaveBeenCalledTimes(1);
      } finally {
        warnSpy.mockRestore();
      }
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v3/fullstats',
        expect.objectContaining({
          params: { ids: '123,456', beginDate: '2025-01-01', endDate: '2025-01-31' },
          rateLimitKey: 'promotion.advFullstats',
        })
      );
    });

    it('createAdvStat - should get media campaign statistics', async () => {
      resetDeprecationWarnings();
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        mockClient.post.mockResolvedValue([]);
        await module.createAdvStat({ dates: ['2025-01-01'], id: 123 });
        expect(mockClient.post).toHaveBeenCalledWith(
          'https://advert-media-api.wildberries.ru/adv/v1/stats',
          { dates: ['2025-01-01'], id: 123 },
          expect.objectContaining({ rateLimitKey: 'promotion.postAdvStats' })
        );
        // Deprecated in task-262: WB disables POST /adv/v1/stats on 2027-02-15
        expect(warnSpy).toHaveBeenCalledTimes(1);
      } finally {
        warnSpy.mockRestore();
      }
    });
  });

  describe('Calendar Promotions Methods', () => {
    it('getCalendarPromotions - should get promotions list', async () => {
      await module.getCalendarPromotions({
        startDateTime: '2025-01-01',
        endDateTime: '2025-01-31',
        allPromo: true,
      });
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://dp-calendar-api.wildberries.ru/api/v1/calendar/promotions',
        expect.objectContaining({
          params: { startDateTime: '2025-01-01', endDateTime: '2025-01-31', allPromo: true },
          rateLimitKey: 'promotion.calendarPromotions',
        })
      );
    });

    it('getCalendarPromotions - returns the typed WB envelope and forwards the query as is (task-295)', async () => {
      const apiResponse: PromotionsListResponse = {
        data: {
          promotions: [
            {
              id: 123,
              name: 'скидки',
              startDateTime: '2023-06-05T21:00:00Z',
              endDateTime: '2023-06-12T21:00:00Z',
              type: 'regular',
            },
          ],
        },
      };
      mockClient.get.mockResolvedValue(apiResponse);
      const options: GetCalendarPromotionsParams = {
        startDateTime: '2023-06-01T00:00:00Z',
        endDateTime: '2023-06-30T23:59:59Z',
        allPromo: false,
        limit: 10,
        offset: 0,
      };

      const result = await module.getCalendarPromotions(options);

      expect(mockClient.get).toHaveBeenCalledTimes(1);
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://dp-calendar-api.wildberries.ru/api/v1/calendar/promotions',
        { params: options, rateLimitKey: 'promotion.calendarPromotions' }
      );
      // Same objects in both directions: the query is not copied, the response is not rebuilt.
      expect(mockClient.get.mock.calls[0]?.[1].params).toBe(options);
      expect(result).toBe(apiResponse);

      // Compile-time: none of these accesses type-check on the former `Promise<unknown>`.
      const first = result.data?.promotions[0];
      const id: number | undefined = first?.id;
      const type: 'regular' | 'auto' | undefined = first?.type;
      expect(id).toBe(123);
      expect(type).toBe('regular');
      expectTypeOf(result).toEqualTypeOf<PromotionsListResponse>();
      expectTypeOf<PromotionsListResponse['data']>().toEqualTypeOf<
        PromotionsListResponseData | undefined
      >();
      expectTypeOf<PromotionsListResponseData['promotions']>().toEqualTypeOf<PromotionItem[]>();
    });

    it('exposes the named promotion signatures from the package root', () => {
      expectTypeOf<PromotionModule['getAdvDelete']>().toEqualTypeOf<
        (options?: AdvIdParams) => Promise<void>
      >();
      expectTypeOf<PromotionModule['createAdvRename']>().toEqualTypeOf<
        (data?: AdvRenameRequest) => Promise<void>
      >();
      expectTypeOf<PromotionModule['getAdvStop']>().toEqualTypeOf<
        (options?: AdvIdParams) => Promise<void>
      >();
      expectTypeOf<PromotionModule['updateAuctionPlacement']>().toEqualTypeOf<
        (data: UpdateAuctionPlacementRequest) => Promise<void>
      >();
      expectTypeOf<PromotionModule['updateAuctionNm']>().toEqualTypeOf<
        (data: UpdateAuctionNmRequest) => Promise<UpdateAuctionNmResponse>
      >();
      expectTypeOf<PromotionModule['getAdvCount']>().toEqualTypeOf<
        () => Promise<AdvCountResponse>
      >();
      expectTypeOf<PromotionModule['getAdvAdverts']>().toEqualTypeOf<
        (options?: GetAdvAdvertsParams) => Promise<AdvAdvertItem[]>
      >();
      expectTypeOf<PromotionModule['getAdvAdvert']>().toEqualTypeOf<
        (options?: AdvIdParams) => Promise<AdvAdvertResponse>
      >();
      expectTypeOf<PromotionModule['getAdvFullstats']>().toEqualTypeOf<
        (options?: GetAdvFullstatsParams) => Promise<ResponseFullStats>
      >();
      expectTypeOf<GetPromotionsDetailsParams>().toEqualTypeOf<{ promotionIDs: string }>();
      expectTypeOf<PromotionModule['getPromotionsDetails']>().toEqualTypeOf<
        (options?: GetPromotionsDetailsQuery) => Promise<PromotionsDetailsResponse>
      >();
      expectTypeOf<PromotionModule['getPromotionsNomenclatures']>().toEqualTypeOf<
        (options?: GetPromotionsNomenclaturesParams) => Promise<PromotionsNomenclaturesResponse>
      >();
      expectTypeOf<PromotionModule['getAdvertsV2']>().toEqualTypeOf<
        (options?: GetAdvertsV2Params) => Promise<GetAdvertsV2Response>
      >();
    });

    it('exposes the getAdvV4Fullstats types from the package root (task-418)', () => {
      expectTypeOf<PromotionModule['getAdvV4Fullstats']>().toEqualTypeOf<
        (options: RootGetV4FullStatsParams) => Promise<RootV4FullStatsResponse>
      >();
      expectTypeOf<RootV4FullStatsResponse['rows']>().toEqualTypeOf<RootV4FullStatsRow[]>();
      expectTypeOf<RootV4FullStatsRow>().toEqualTypeOf<V4FullStatsRow>();
      expectTypeOf<RootV4FullStatsRow['placement']>().toEqualTypeOf<RootV4FullStatsPlacement>();
      expectTypeOf<
        RootV4FullStatsRow['conversionType']
      >().toEqualTypeOf<RootV4FullStatsConversionType>();
      expectTypeOf<RootV4FullStatsPlacement>().toEqualTypeOf<'search' | 'recommendation'>();
      expectTypeOf<RootV4FullStatsConversionType>().toEqualTypeOf<
        'direct' | 'multicard' | 'associated'
      >();
    });

    it.each([
      { input: [3, 1, 64], expected: ['3', '1', '64'] },
      { input: [42], expected: ['42'] },
      { input: '1,3,64', expected: ['1,3,64'] },
      { input: '001', expected: ['001'] },
    ])(
      'getPromotionsDetails serializes $input without bracket keys',
      async ({ input, expected }) => {
        await module.getPromotionsDetails({ promotionIDs: input });
        const [url, options] = mockClient.get.mock.calls[0] as [string, RequestOptions];
        const uri = new URL(axios.getUri({ url, params: options.params }));
        expect(uri.origin + uri.pathname).toBe(
          'https://dp-calendar-api.wildberries.ru/api/v1/calendar/promotions/details'
        );
        expect([...uri.searchParams]).toEqual(expected.map((id) => ['promotionIDs', id]));
        expect(options.rateLimitKey).toBe('promotion.calendarPromotionsDetails');
      }
    );

    it('getPromotionsDetails accepts 100 distinct IDs without mutating the input', async () => {
      const promotionIDs = Object.freeze(Array.from({ length: 100 }, (_, i) => i + 1));
      await module.getPromotionsDetails({ promotionIDs });
      const [url, options] = mockClient.get.mock.calls[0] as [string, RequestOptions];
      const uri = new URL(axios.getUri({ url, params: options.params }));
      expect(uri.searchParams.getAll('promotionIDs')).toEqual(promotionIDs.map(String));
    });

    it.each([
      { ids: [] },
      { ids: Array.from({ length: 101 }, (_, i) => i + 1) },
      { ids: [1, 1] },
      { ids: [1.5] },
      { ids: [Number.MAX_SAFE_INTEGER + 1] },
    ])('getPromotionsDetails rejects invalid ID arrays before dispatch ($#)', async ({ ids }) => {
      await expect(module.getPromotionsDetails({ promotionIDs: ids })).rejects.toBeInstanceOf(
        ValidationError
      );
      expect(mockClient.get).not.toHaveBeenCalled();
    });

    it('getPromotionsDetails preserves calls without options', async () => {
      await module.getPromotionsDetails();
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://dp-calendar-api.wildberries.ru/api/v1/calendar/promotions/details',
        { params: undefined, rateLimitKey: 'promotion.calendarPromotionsDetails' }
      );
    });

    it('getPromotionsDetails - should get promotion details', async () => {
      const response: PromotionsDetailsResponse = {
        data: { promotions: [{ type: 'auto', ranging: [{ condition: 'allProducts', boost: 7 }] }] },
      };
      mockClient.get.mockResolvedValueOnce(response);
      const result = await module.getPromotionsDetails({ promotionIDs: '123,456' });
      expect(result).toBe(response);
      expect(result.data?.promotions?.[0].ranging?.[0].boost).toBe(7);
      expectTypeOf<PromotionsDetailsResponse>().toEqualTypeOf<{
        data?: PromotionsDetailsResponseData;
      }>();
      expectTypeOf<PromotionsDetailsResponseData>().toEqualTypeOf<{
        promotions?: PromotionDetailItem[];
      }>();
      expectTypeOf<PromotionDetailItem>().toEqualTypeOf<{
        id?: number;
        name?: string;
        description?: string;
        advantages?: string[];
        startDateTime?: string;
        endDateTime?: string;
        inPromoActionLeftovers?: number;
        inPromoActionTotal?: number;
        notInPromoActionLeftovers?: number;
        notInPromoActionTotal?: number;
        participationPercentage?: number;
        type?: 'auto' | 'regular';
        exceptionProductsCount?: number;
        ranging?: PromotionRangingItem[];
      }>();
      expectTypeOf<PromotionRangingItem>().toEqualTypeOf<{
        condition?: string;
        participationRate?: number;
        boost?: number;
      }>();
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://dp-calendar-api.wildberries.ru/api/v1/calendar/promotions/details',
        expect.objectContaining({
          params: { promotionIDs: '123,456' },
          rateLimitKey: 'promotion.calendarPromotionsDetails',
        })
      );
    });

    it('getPromotionsNomenclatures - should get promotion products', async () => {
      const response: PromotionsNomenclaturesResponse = {
        data: { nomenclatures: [{ id: 42, inAction: true, planPrice: 1000, currencyCode: 'RUB' }] },
      };
      mockClient.get.mockResolvedValueOnce(response);
      const result = await module.getPromotionsNomenclatures({ promotionID: 123, inAction: true });
      expect(result).toBe(response);
      expect(result.data?.nomenclatures?.[0].id).toBe(42);
      expectTypeOf<PromotionsNomenclaturesResponse>().toEqualTypeOf<{
        data?: PromotionsNomenclaturesResponseData;
      }>();
      expectTypeOf<PromotionsNomenclaturesResponseData>().toEqualTypeOf<{
        nomenclatures?: PromotionsGoodsList[];
      }>();
      expectTypeOf<PromotionsGoodsList>().toEqualTypeOf<{
        id?: number;
        inAction?: boolean;
        price?: number;
        currencyCode?: string;
        planPrice?: number;
        discount?: number;
        planDiscount?: number;
      }>();
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://dp-calendar-api.wildberries.ru/api/v1/calendar/promotions/nomenclatures',
        expect.objectContaining({
          params: { promotionID: 123, inAction: true },
          rateLimitKey: 'promotion.calendarPromotionsNomenclatures',
        })
      );
    });

    describe('Calendar uploads (task-392)', () => {
      const uploadUrl = 'https://dp-calendar-api.wildberries.ru/api/v1/calendar/promotions/upload';

      it('requires the typed body for createPromotionsUpload in 8.x', async () => {
        expectTypeOf<PromotionModule['createPromotionsUpload']>().toEqualTypeOf<
          (data: PromotionSupplierTaskRequest) => Promise<PromotionUploadResponse>
        >();
        const body = { data: { promotionID: 1, nomenclatures: [2] } };
        const response = { data: { uploadID: 1 } };
        mockClient.post.mockResolvedValue(response);
        expect(await module.createPromotionsUpload(body)).toBe(response);
        expect(mockClient.post).toHaveBeenCalledTimes(1);
        expect(mockClient.post).toHaveBeenCalledWith(uploadUrl, body, {
          rateLimitKey: 'promotion.postCalendarPromotionsUpload',
        });
        // @ts-expect-error 8.x removes the zero-argument 7.x signature
        await expect(module.createPromotionsUpload()).rejects.toThrow(TypeError);
        expect(mockClient.post).toHaveBeenCalledTimes(1);
      });

      it('forwards the request body unchanged with the calendar upload rateLimitKey', async () => {
        const body: PromotionSupplierTaskRequest = {
          data: {
            promotionID: 1854,
            uploadNow: true,
            nomenclatures: [75632091, 31322455, 642080796],
          },
        };
        const snapshot = structuredClone(body);

        await module.uploadPromotionProducts(body);

        expect(mockClient.post).toHaveBeenCalledTimes(1);
        expect(mockClient.post).toHaveBeenCalledWith(uploadUrl, body, {
          rateLimitKey: 'promotion.postCalendarPromotionsUpload',
        });
        // Same object, not a rebuilt copy — and not mutated on the way out.
        expect(mockClient.post.mock.calls[0]?.[1]).toBe(body);
        expect(body).toEqual(snapshot);
      });

      it('does not add uploadNow when the caller omits it', async () => {
        await module.uploadPromotionProducts({
          data: { promotionID: 1854, nomenclatures: [75632091] },
        });

        expect(mockClient.post.mock.calls[0]?.[1]).toStrictEqual({
          data: { promotionID: 1854, nomenclatures: [75632091] },
        });
      });

      it('returns the typed WB response', async () => {
        const apiResponse: PromotionUploadResponse = {
          data: { alreadyExists: false, uploadID: 11 },
        };
        mockClient.post.mockResolvedValue(apiResponse);

        const result = await module.uploadPromotionProducts({
          data: { promotionID: 1854, uploadNow: false, nomenclatures: [75632091] },
        });

        expect(result).toBe(apiResponse);
        // Compile-time check of the declared return type (optional envelope and fields).
        const uploadID: number | undefined = result.data?.uploadID;
        const alreadyExists: boolean | undefined = result.data?.alreadyExists;
        expect(uploadID).toBe(11);
        expect(alreadyExists).toBe(false);
      });

      it('requires the typed body and rejects missing input before dispatch', async () => {
        expectTypeOf<PromotionModule['uploadPromotionProducts']>().toEqualTypeOf<
          (data: PromotionSupplierTaskRequest) => Promise<PromotionUploadResponse>
        >();
        // @ts-expect-error the new method must require a body
        await expect(module.uploadPromotionProducts()).rejects.toThrow(TypeError);
        // @ts-expect-error JavaScript callers can also pass null
        await expect(module.uploadPromotionProducts(null)).rejects.toThrow(TypeError);
        // @ts-expect-error a request without the WB envelope cannot be dispatched
        await expect(module.uploadPromotionProducts({})).rejects.toThrow(TypeError);
        expect(mockClient.post).not.toHaveBeenCalled();
      });
    });
  });

  describe('Named request / response types (task-295)', () => {
    it('method signatures use the named types exported from the package root', () => {
      expectTypeOf<PromotionModule['getAdvBalance']>().toEqualTypeOf<
        () => Promise<AdvBalanceResponse>
      >();
      expectTypeOf<Parameters<PromotionModule['createBudgetDeposit']>>().toEqualTypeOf<
        [data: BudgetDepositRequest, options?: BudgetDepositParams]
      >();
      expectTypeOf<PromotionModule['getAdvUpd']>().toEqualTypeOf<
        (options?: GetAdvUpdParams) => Promise<AdvUpdItem[]>
      >();
      expectTypeOf<PromotionModule['getAdvPayments']>().toEqualTypeOf<
        (options?: GetAdvPaymentsParams) => Promise<AdvPaymentsResponse>
      >();
      expectTypeOf<PromotionModule['getBidsMinV2']>().toEqualTypeOf<
        (data: BidsMinRequest) => Promise<BidsMinResponse>
      >();
      expectTypeOf<PromotionModule['getCalendarPromotions']>().toEqualTypeOf<
        (options?: GetCalendarPromotionsParams) => Promise<PromotionsListResponse>
      >();
      expectTypeOf<NonNullable<AdvBalanceResponse['cashbacks']>>().toEqualTypeOf<
        AdvBalanceCashback[]
      >();
      expectTypeOf<BidsMinResponse['bids']>().toEqualTypeOf<BidsMinItem[]>();
      expectTypeOf<BidsMinItem['bids']>().toEqualTypeOf<BidsMinPlacementBid[]>();

      // The uploadPromotionProducts types (task-293) are the same types under the root names.
      expectTypeOf<RootPromotionSupplierTaskRequest>().toEqualTypeOf<PromotionSupplierTaskRequest>();
      expectTypeOf<RootPromotionUploadResponse>().toEqualTypeOf<PromotionUploadResponse>();
      expectTypeOf<
        RootPromotionSupplierTaskRequest['data']
      >().toEqualTypeOf<PromotionSupplierTaskRequestData>();
      expectTypeOf<RootPromotionUploadResponse['data']>().toEqualTypeOf<
        PromotionUploadResponseData | undefined
      >();
    });

    it('the named types are exact replacements for the former inline shapes', () => {
      // Field-for-field copies of the anonymous types the signatures declared before task-295.
      expectTypeOf<AdvBalanceResponse>().toEqualTypeOf<{
        balance?: number;
        net?: number;
        bonus?: number;
        currency?: string;
        cashbacks?: { sum?: number; percent?: number; expiration_date?: string }[];
      }>();
      expectTypeOf<BudgetDepositRequest>().toEqualTypeOf<{
        sum?: number;
        cashback_sum?: number;
        cashback_percent?: number;
        type?: number;
        return?: boolean;
      }>();
      expectTypeOf<BudgetDepositParams>().toEqualTypeOf<{ id: number }>();
      expectTypeOf<GetAdvUpdParams>().toEqualTypeOf<{ from: string; to: string }>();
      expectTypeOf<AdvUpdItem>().toEqualTypeOf<{
        updNum?: number;
        updTime?: string;
        updSum?: number;
        advertId?: number;
        campName?: string;
        advertType?: number;
        paymentType?: string;
        advertStatus?: number;
      }>();
      expectTypeOf<GetAdvPaymentsParams>().toEqualTypeOf<{ from?: string; to?: string }>();
      expectTypeOf<AdvPaymentItem>().toEqualTypeOf<{
        id?: number;
        date?: string;
        sum?: number;
        type?: number;
        statusId?: number;
        cardStatus?: string;
        currency?: string;
      }>();
      expectTypeOf<BidsMinRequest>().toEqualTypeOf<{
        advert_id: number;
        nm_ids: number[];
        payment_type: 'cpm' | 'cpc';
        placement_types: ('combined' | 'search' | 'recommendation')[];
      }>();
      expectTypeOf<BidsMinResponse>().toEqualTypeOf<{
        bids: {
          nm_id: number;
          bids: {
            type: 'combined' | 'search' | 'recommendation';
            value: number;
            currency?: string;
          }[];
        }[];
      }>();
      expectTypeOf<GetCalendarPromotionsParams>().toEqualTypeOf<{
        startDateTime: string;
        endDateTime: string;
        allPromo: boolean;
        limit?: number;
        offset?: number;
      }>();
    });

    it('results stay assignable to an index-signature type, as the inline shapes were', async () => {
      // The named types are aliases, not interfaces: an interface has no implicit index
      // signature, so each of these assignments would stop compiling.
      mockClient.get.mockResolvedValueOnce({ balance: 1000 });
      const balance: Record<string, unknown> = await module.getAdvBalance();
      mockClient.get.mockResolvedValueOnce([{ updNum: 1 }]);
      const upd: Record<string, unknown>[] = await module.getAdvUpd({
        from: '2025-01-01',
        to: '2025-01-31',
      });
      mockClient.get.mockResolvedValueOnce([{ id: 1 }]);
      const body = await module.getAdvPayments();
      const payments: Record<string, unknown>[] = Array.isArray(body) ? body : [];
      mockClient.post.mockResolvedValueOnce({ bids: [] });
      const minBids: Record<string, unknown> = await module.getBidsMinV2({
        advert_id: 123,
        nm_ids: [456],
        payment_type: 'cpc',
        placement_types: ['search'],
      });

      expect(balance).toEqual({ balance: 1000 });
      expect(upd).toEqual([{ updNum: 1 }]);
      expect(payments).toEqual([{ id: 1 }]);
      expect(minBids).toEqual({ bids: [] });
    });

    it('passes request bodies and query objects through by identity', async () => {
      const deposit: BudgetDepositRequest = { sum: 1000, type: 1, return: true };
      const depositParams: BudgetDepositParams = { id: 123 };
      await module.createBudgetDeposit(deposit, depositParams);
      expect(mockClient.post.mock.calls[0]?.[1]).toBe(deposit);
      expect(mockClient.post.mock.calls[0]?.[2].params).toBe(depositParams);

      const updParams: GetAdvUpdParams = { from: '2025-01-01', to: '2025-01-31' };
      await module.getAdvUpd(updParams);
      expect(mockClient.get.mock.calls[0]?.[1].params).toBe(updParams);

      const paymentsParams: GetAdvPaymentsParams = { from: '2025-01-01' };
      await module.getAdvPayments(paymentsParams);
      expect(mockClient.get.mock.calls[1]?.[1].params).toBe(paymentsParams);

      const minBidsRequest: BidsMinRequest = {
        advert_id: 123,
        nm_ids: [456, 789],
        payment_type: 'cpm',
        placement_types: ['combined', 'search', 'recommendation'],
      };
      await module.getBidsMinV2(minBidsRequest);
      expect(mockClient.post.mock.calls[1]?.[1]).toBe(minBidsRequest);
    });
  });

  describe('Search Clusters (NormQuery) Methods', () => {
    it('getNormqueryStats - should get search cluster statistics', async () => {
      mockClient.post.mockResolvedValue({ stats: [] });
      await module.getNormqueryStats({
        from: '2025-01-01',
        to: '2025-01-07',
        items: [{ advert_id: 123, nm_id: 456 }],
      });
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/normquery/stats',
        { from: '2025-01-01', to: '2025-01-07', items: [{ advert_id: 123, nm_id: 456 }] },
        expect.objectContaining({ rateLimitKey: 'promotion.normqueryStats' })
      );
    });

    it('getNormqueryList preserves archived clusters and nullable active lists', async () => {
      const body: V0GetNormQueryListWireResponse = {
        items: [
          {
            advertId: 123,
            nmId: 456,
            normQueries: { active: null, excluded: ['blue'], archived: ['red', 'green'] },
          },
          {
            advertId: 123,
            nmId: 789,
            normQueries: { active: ['yellow'], excluded: [], archived: [] },
          },
        ],
      };
      mockClient.post.mockResolvedValue(body);
      const request = {
        items: [
          { advertId: 123, nmId: 456 },
          { advertId: 123, nmId: 789 },
        ],
      };
      const result = await module.getNormqueryList(request);
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/normquery/list',
        request,
        expect.objectContaining({ rateLimitKey: 'promotion.getNormqueryList' })
      );
      expect(result).toBe(body);
      expect(result.items?.[0]?.normQueries.active).toBeNull();
      expect(result.items?.map((row) => row.normQueries.active ?? [])).toEqual([[], ['yellow']]);
      expect(result.items?.map((row) => row.normQueries.archived)).toEqual([['red', 'green'], []]);
    });

    it.each<V0GetNormQueryListWireResponse>([{ items: null }, { items: [] }])(
      'getNormqueryList handles %j',
      async (body) => {
        mockClient.post.mockResolvedValue(body);
        const result = await module.getNormqueryList({
          items: [{ advertId: 123, nmId: 456 }],
        });
        expect(result.items).toBe(body.items);
        expect((result.items ?? []).flatMap((row) => row.normQueries.archived)).toEqual([]);
      }
    );

    it('getNormqueryStatsV1 - should get daily search cluster statistics (v1)', async () => {
      mockClient.post.mockResolvedValue({ items: [] });
      await module.getNormqueryStatsV1({
        from: '2026-01-01',
        to: '2026-01-30',
        items: [{ advertId: 123, nmId: 456 }],
      });
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v1/normquery/stats',
        { from: '2026-01-01', to: '2026-01-30', items: [{ advertId: 123, nmId: 456 }] },
        expect.objectContaining({ rateLimitKey: 'promotion.getNormqueryStatsV1' })
      );
    });

    it('getNormqueryStatsV1 preserves sparse days, CPC nulls and numeric CPM metrics', async () => {
      const items = [456, 457, 458].map((nmId) => ({ advertId: 123, nmId }));
      const metrics = {
        normQuery: 'blue',
        clicks: 0,
        atbs: 0,
        orders: 0,
        cpc: 0,
        avgPos: 4,
        shks: 0,
        spend: 0,
      };
      const body: V1GetNormQueryStatsWireResponse = {
        items: [
          items[0],
          {
            ...items[1],
            dailyStats: [
              { date: '2026-01-01' },
              { date: '2026-01-02', stat: metrics },
              { date: '2026-01-03', stat: { ...metrics, views: null, ctr: null, cpm: null } },
            ],
          },
          {
            ...items[2],
            dailyStats: [
              { date: '2026-01-03', stat: { ...metrics, views: 100, ctr: 0, cpm: 60, spend: 6 } },
            ],
          },
        ],
      };
      mockClient.post.mockResolvedValue(body);
      const result = await module.getNormqueryStatsV1({
        from: '2026-01-01',
        to: '2026-01-03',
        items,
      });
      expect(result).toBe(body);
      expect(result.items[0]).not.toHaveProperty('dailyStats');
      const days = result.items.flatMap((item) => item.dailyStats ?? []);
      expect(days[0]).not.toHaveProperty('stat');
      expect(days[1].stat).not.toHaveProperty('views');
      expect(days[2].stat).toMatchObject({
        views: null,
        ctr: null,
        cpm: null,
        clicks: 0,
        spend: 0,
      });
      expect(
        days.flatMap(({ stat }) =>
          stat ? [[stat.views ?? 'N/A', stat.ctr ?? 'N/A', stat.cpm ?? 'N/A']] : []
        )
      ).toEqual([
        ['N/A', 'N/A', 'N/A'],
        ['N/A', 'N/A', 'N/A'],
        [100, 0, 60],
      ]);
    });

    it('getNormqueryBids - should get search cluster bids', async () => {
      mockClient.post.mockResolvedValue({ bids: [] });
      await module.getNormqueryBids({ items: [{ advert_id: 123, nm_id: 456 }] });
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/normquery/get-bids',
        { items: [{ advert_id: 123, nm_id: 456 }] },
        expect.objectContaining({ rateLimitKey: 'promotion.normqueryGetBids' })
      );
    });

    it('setNormqueryBids - should set search cluster bids', async () => {
      await module.setNormqueryBids({
        bids: [{ advert_id: 123, nm_id: 456, norm_query: 'test', bid: 100 }],
      });
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/normquery/bids',
        { bids: [{ advert_id: 123, nm_id: 456, norm_query: 'test', bid: 100 }] },
        expect.objectContaining({ rateLimitKey: 'promotion.normquerySetBids' })
      );
    });

    it('deleteNormqueryBids - should delete search cluster bids', async () => {
      await module.deleteNormqueryBids({
        bids: [{ advert_id: 123, nm_id: 456, norm_query: 'test', bid: 100 }],
      });
      expect(mockClient.delete).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/normquery/bids',
        { bids: [{ advert_id: 123, nm_id: 456, norm_query: 'test' }] },
        expect.objectContaining({ rateLimitKey: 'promotion.normqueryDeleteBids' })
      );
    });

    it('getNormqueryMinus - should get minus phrases', async () => {
      mockClient.post.mockResolvedValue({ items: [] });
      await module.getNormqueryMinus({ items: [{ advert_id: 123, nm_id: 456 }] });
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/normquery/get-minus',
        { items: [{ advert_id: 123, nm_id: 456 }] },
        expect.objectContaining({ rateLimitKey: 'promotion.normqueryGetMinus' })
      );
    });

    it('setNormqueryMinus - should set minus phrases', async () => {
      await module.setNormqueryMinus({
        advert_id: 123,
        nm_id: 456,
        norm_queries: ['phrase1', 'phrase2'],
      });
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/normquery/set-minus',
        { advert_id: 123, nm_id: 456, norm_queries: ['phrase1', 'phrase2'] },
        expect.objectContaining({ rateLimitKey: 'promotion.normquerySetMinus' })
      );
    });

    it('getV1Config - should get account currency and allowed bid steps', async () => {
      const mockResponse = {
        cpcStep: 500,
        cpmStep: 100000,
        currency: 'UZS',
        currencyCode: 860,
        minDailyLimit: 100000,
        minTopUp: 10000,
      };
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await module.getV1Config();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v1/config',
        expect.objectContaining({ rateLimitKey: 'promotion.v1Config' })
      );
      expect(result).toEqual(mockResponse);
      expect(result.currency).toBe('UZS');
      expect(result.currencyCode).toBe(860);
      expect(result.cpmStep).toBe(100000);
      expect(result.cpcStep).toBe(500);
      expect(result.minDailyLimit).toBe(100000);
      expect(result.minTopUp).toBe(10000);
    });

    it('postV1NormqueryBids - should set search-cluster bids in account currency', async () => {
      const mockResponse = {
        success: [
          {
            advertId: 1825035,
            nmId: 983512347,
            normQuery: 'Фраза 1',
            currency: 'RUB',
          },
        ],
        failed: [],
      };
      mockClient.post.mockResolvedValue(mockResponse);

      const requestBody = {
        bids: [
          {
            advertId: 1825035,
            nmId: 983512347,
            normQuery: 'Фраза 1',
            bidMinorUnits: 1000,
          },
        ],
      };
      const result = await module.postV1NormqueryBids(requestBody);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v1/normquery/bids',
        requestBody,
        expect.objectContaining({ rateLimitKey: 'promotion.v1NormqueryBids' })
      );
      expect(result.success).toHaveLength(1);
      expect(result.success[0].currency).toBe('RUB');
      expect(result.failed).toEqual([]);
    });
  });

  describe('V2 API Methods', () => {
    it('getAdvertsV2 - should get campaigns with V2 API', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const mockResponse = {
        adverts: [
          {
            id: 567456457,
            bid_type: 'manual' as const,
            status: 9 as const,
            timestamps: {
              created: '2024-06-28T15:49:02Z',
              updated: '2025-07-30T10:23:55Z',
              started: '2024-07-01T23:32:09Z',
              deleted: '2099-01-01T00:00:00Z',
            },
            settings: {
              name: 'Campaign 34',
              payment_type: 'cpc' as const,
              placements: { recommendations: false, search: true },
            },
            nm_settings: [
              {
                bids_kopecks: { search: 15000, recommendations: 0 },
                nm_id: 139312996,
                subject: { id: 69, name: 'платья' },
              },
            ],
          },
        ],
      };
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await module.getAdvertsV2({
        ids: '123,456',
        statuses: '9,11',
        payment_type: 'cpm',
      });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v2/adverts',
        expect.objectContaining({
          params: { ids: '123,456', statuses: '9,11', payment_type: 'cpm' },
          rateLimitKey: 'promotion.advertsV2',
        })
      );
      expect(result.adverts).toHaveLength(1);
      expect(result.adverts[0].bid_type).toBe('manual');
      expect(result.adverts[0].nm_settings[0].bids_kopecks.search).toBe(15000);
      expect(warnSpy).toHaveBeenCalledTimes(1);
      warnSpy.mockRestore();
    });

    it('getBidsMinV2 - preserves the currency on each placement bid', async () => {
      mockClient.post.mockResolvedValue({
        bids: [{ nm_id: 456, bids: [{ type: 'search', value: 250, currency: 'UZS' }] }],
      });
      const result = await module.getBidsMinV2({
        advert_id: 123,
        nm_ids: [456, 789],
        payment_type: 'cpm',
        placement_types: ['combined', 'search'],
      });
      expect(result.bids[0].bids[0].currency).toBe('UZS');
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v1/bids/min',
        {
          advert_id: 123,
          nm_ids: [456, 789],
          payment_type: 'cpm',
          placement_types: ['combined', 'search'],
        },
        expect.objectContaining({ rateLimitKey: 'promotion.bidsMinV1' })
      );
    });

    // ================================================================
    // getBidsRecommendations
    // ================================================================

    it('getBidsRecommendations - should return recommended bids for cpm campaign', async () => {
      const mockResponse = {
        advertId: 29081652,
        nmId: 148190095,
        paymentType: 'cpm',
        base: {
          competitiveBid: { bidKopecks: 50000 },
          leadersBid: { bidKopecks: 75000 },
          top2: { bidKopecks: 90000 },
        },
        normQueries: [
          {
            normQuery: 'жидкость для дым машины',
            reachMax: { bidKopecks: 89000 },
            reachMedium: { bidKopecks: 40500 },
            reachMin: { bidKopecks: 70800 },
          },
        ],
      } satisfies V0BidsRecommendationsWireResponse;
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await module.getBidsRecommendations({ advertId: 29081652, nmId: 148190095 });

      expect(result).toBe(mockResponse);
      if (result.paymentType !== 'cpm') throw new Error('Expected CPM recommendations');
      expect(result.advertId).toBe(29081652);
      expect(result.nmId).toBe(148190095);
      expect(result.base?.competitiveBid?.bidKopecks).toBe(50000);
      expect(result.normQueries).toHaveLength(1);
      expect(result.normQueries[0]?.normQuery).toBe('жидкость для дым машины');
      expect(result.normQueries[0]?.reachMax?.bidKopecks).toBe(89000);
    });

    it('getBidsRecommendations - should return CPC variant with levels (task-200)', async () => {
      const mockResponse = {
        advertId: 29081652,
        nmId: 148190095,
        paymentType: 'cpc',
        levels: [
          {
            range1To2: { bidKopecks: 1500 },
            range3To10: { bidKopecks: 1200 },
            range11To34: { bidKopecks: 900 },
          },
        ],
      } satisfies V0BidsRecommendationsWireResponse;

      mockClient.get.mockResolvedValue(mockResponse);

      const result = await module.getBidsRecommendations({ advertId: 29081652, nmId: 148190095 });

      expect(result).toBe(mockResponse);
      if (result.paymentType !== 'cpc') throw new Error('Expected CPC recommendations');
      expect(result.levels).toHaveLength(1);
      expect(result.levels[0]?.range1To2.bidKopecks).toBe(1500);
      expect(result.levels[0]?.range11To34.bidKopecks).toBe(900);
      expect(result).not.toHaveProperty('normQueries');
    });

    it('preserves missing CPM reach levels, minimum-only bids and zero', async () => {
      const ids = { advertId: 123, nmId: 456 };
      const body: V0BidsRecommendationsWireResponse = {
        ...ids,
        paymentType: 'cpm',
        base: { competitiveBid: {}, top2: { bidKopecks: 0 } },
        normQueries: [
          { normQuery: 'blue' },
          {
            normQuery: 'green',
            reachMin: { bidKopecksMin: 5 },
            reachMedium: {},
            reachMax: { bidKopecks: 10 },
          },
        ],
      };
      mockClient.get.mockResolvedValue(body);
      const result = await module.getBidsRecommendations(ids);
      expect(result).toBe(body);
      if (result.paymentType !== 'cpm') throw new Error('Expected CPM recommendations');
      expect(result.normQueries[0]).not.toHaveProperty('reachMin');
      expect(result.normQueries[1]?.reachMin).toStrictEqual({ bidKopecksMin: 5 });
      expect(result.base?.competitiveBid?.bidKopecks ?? 'N/A').toBe('N/A');
      expect(result.base?.top2?.bidKopecks ?? 'N/A').toBe(0);
      expect(
        result.normQueries.map(({ reachMin, reachMedium, reachMax }) => [
          reachMin?.bidKopecks ?? 'N/A',
          reachMedium?.bidKopecks ?? 'N/A',
          reachMax?.bidKopecks ?? 'N/A',
        ])
      ).toEqual([
        ['N/A', 'N/A', 'N/A'],
        ['N/A', 'N/A', 10],
      ]);
    });

    it('preserves required CPC range objects without filling missing amounts', async () => {
      const ids = { advertId: 123, nmId: 456 };
      const body: V0BidsRecommendationsWireResponse = {
        ...ids,
        paymentType: 'cpc',
        levels: [{ range1To2: {}, range3To10: { bidKopecks: 0 }, range11To34: {} }],
      };
      mockClient.get.mockResolvedValue(body);
      const result = await module.getBidsRecommendations(ids);
      expect(result).toBe(body);
      if (result.paymentType !== 'cpc') throw new Error('Expected CPC recommendations');
      expect(result.levels[0]?.range1To2).not.toHaveProperty('bidKopecks');
      expect(
        result.levels.map(({ range1To2, range3To10, range11To34 }) => [
          range1To2.bidKopecks ?? 'N/A',
          range3To10.bidKopecks ?? 'N/A',
          range11To34.bidKopecks ?? 'N/A',
        ])
      ).toEqual([['N/A', 0, 'N/A']]);
    });

    it.each([
      { advertId: 123, nmId: 456, paymentType: 'cpm', normQueries: [] },
      { advertId: 123, nmId: 456, paymentType: 'cpc', levels: [] },
    ] satisfies V0BidsRecommendationsWireResponse[])(
      'preserves empty $paymentType recommendations',
      async (body) => {
        mockClient.get.mockResolvedValue(body);
        expect(await module.getBidsRecommendations({ advertId: 123, nmId: 456 })).toBe(body);
      }
    );

    it('getBidsRecommendations - should call correct URL with query params', async () => {
      mockClient.get.mockResolvedValue({
        advertId: 123,
        nmId: 456,
        paymentType: 'cpm',
        normQueries: [],
      } satisfies V0BidsRecommendationsWireResponse);

      await module.getBidsRecommendations({ advertId: 123, nmId: 456 });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v0/bids/recommendations',
        expect.objectContaining({
          params: { advertId: 123, nmId: 456 },
          rateLimitKey: 'promotion.getBidsRecommendations',
        })
      );
    });

    it('getBidsRecommendations - should propagate AuthenticationError', async () => {
      mockClient.get.mockRejectedValue(new AuthenticationError('Invalid API key'));
      await expect(module.getBidsRecommendations({ advertId: 123, nmId: 456 })).rejects.toThrow(
        AuthenticationError
      );
    });

    it('getBidsRecommendations - should propagate RateLimitError', async () => {
      mockClient.get.mockRejectedValue(new RateLimitError('Rate limit exceeded', 5000));
      await expect(module.getBidsRecommendations({ advertId: 123, nmId: 456 })).rejects.toThrow(
        RateLimitError
      );
    });

    it('getBidsRecommendations - should handle response without base field', async () => {
      const mockResponse = {
        advertId: 29081652,
        nmId: 148190095,
        paymentType: 'cpm',
        normQueries: [
          {
            normQuery: 'test query',
            reachMax: { bidKopecks: 10000 },
            reachMedium: { bidKopecks: 5000 },
            reachMin: { bidKopecks: 7000 },
          },
        ],
      } satisfies V0BidsRecommendationsWireResponse;
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await module.getBidsRecommendations({ advertId: 29081652, nmId: 148190095 });

      if (result.paymentType !== 'cpm') throw new Error('Expected CPM recommendations');
      expect(result.base).toBeUndefined();
      expect(result.normQueries).toHaveLength(1);
    });

    it('getBidsRecommendations - should propagate ValidationError for invalid nm', async () => {
      mockClient.get.mockRejectedValue(new ValidationError('nm does not belong to advert'));
      await expect(module.getBidsRecommendations({ advertId: 123, nmId: 999 })).rejects.toThrow(
        ValidationError
      );
      await expect(module.getBidsRecommendations({ advertId: 123, nmId: 999 })).rejects.toThrow(
        'nm does not belong to advert'
      );
    });
  });

  describe('getAdvertsV3 (task-251)', () => {
    const v3Advert = {
      advertId: 567456457,
      status: 9 as const,
      timestamps: {
        created: '2024-06-28T15:49:02Z',
        updated: '2025-07-30T10:23:55Z',
        started: '2024-07-01T23:32:09Z',
        deleted: '2099-01-01T00:00:00Z',
      },
      settings: {
        name: 'Campaign 34',
        paymentType: 'cpc' as const,
        placements: ['search', 'recommendations'],
      },
      nms: [
        {
          nmId: 139312996,
          subject: { id: 69, name: 'платья' },
          bids: [
            { type: 'search' as const, value: 15000 },
            { type: 'recommendations' as const, value: 0 },
          ],
        },
      ],
      currency: 'RUB',
      restrictions: { canChangeNms: true },
    };

    beforeEach(() => {
      resetDeprecationWarnings();
    });

    it('should request the v3 endpoint and pass camelCase params with the v3 rate-limit key', async () => {
      mockClient.get.mockResolvedValue({ adverts: [v3Advert], next: '' });

      const result = await module.getAdvertsV3({
        advertIds: '123,456',
        statuses: '9,11',
        paymentType: 'cpm',
        next: 'cursor-abc',
        limit: 50,
      });

      expect(mockClient.get).toHaveBeenCalledTimes(1);
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v3/adverts',
        {
          params: {
            advertIds: '123,456',
            statuses: '9,11',
            paymentType: 'cpm',
            next: 'cursor-abc',
            limit: 50,
          },
          rateLimitKey: 'promotion.advertsV3',
        }
      );
      expect(result).toEqual({ adverts: [v3Advert], next: '' });
    });

    it('should work without options (server defaults: limit 50, next empty)', async () => {
      mockClient.get.mockResolvedValue({ adverts: [v3Advert], next: 'page-2' });

      const result = await module.getAdvertsV3();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v3/adverts',
        { params: undefined, rateLimitKey: 'promotion.advertsV3' }
      );
      expect(result.adverts).toHaveLength(1);
      expect(result.next).toBe('page-2');
    });

    it('should expose camelCase response fields (advertId, settings.paymentType, nms[].bids[type,value])', async () => {
      mockClient.get.mockResolvedValue({ adverts: [v3Advert], next: '' });

      const { adverts } = await module.getAdvertsV3({ limit: 1 });

      expect(adverts[0].advertId).toBe(567456457);
      expect(adverts[0].status).toBe(9);
      expect(adverts[0].settings.paymentType).toBe('cpc');
      expect(adverts[0].settings.name).toBe('Campaign 34');
      expect(adverts[0].nms[0].nmId).toBe(139312996);
      expect(adverts[0].nms[0].subject.name).toBe('платья');
      expect(adverts[0].settings.placements).toEqual(['search', 'recommendations']);
      expect(adverts[0].nms[0].bids).toEqual([
        { type: 'search', value: 15000 },
        { type: 'recommendations', value: 0 },
      ]);
      expect(adverts[0].currency).toBe('RUB');
      expect(adverts[0].restrictions.canChangeNms).toBe(true);
    });

    it('should follow the next cursor until an empty string (all campaigns received)', async () => {
      mockClient.get
        .mockResolvedValueOnce({ adverts: [{ ...v3Advert, advertId: 1 }], next: 'page-2' })
        .mockResolvedValueOnce({ adverts: [{ ...v3Advert, advertId: 2 }], next: 'page-3' })
        .mockResolvedValueOnce({ adverts: [{ ...v3Advert, advertId: 3 }], next: '' });

      const collected: number[] = [];
      let next = '';
      let requests = 0;
      do {
        const page = await module.getAdvertsV3({ limit: 50, next });
        collected.push(...page.adverts.map((advert) => advert.advertId));
        next = page.next;
        requests += 1;
      } while (next !== '');

      expect(requests).toBe(3);
      expect(collected).toEqual([1, 2, 3]);
      const cursors = mockClient.get.mock.calls.map(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (call: any[]) => call[1].params.next
      );
      expect(cursors).toEqual(['', 'page-2', 'page-3']);
    });

    it('should accept statuses without the removed v2 values (-1, 8)', async () => {
      mockClient.get.mockResolvedValue({ adverts: [], next: '' });

      await module.getAdvertsV3({ statuses: '4,7,9,11' });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v3/adverts',
        expect.objectContaining({ params: { statuses: '4,7,9,11' } })
      );
    });

    it('does not emit a deprecation warning', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        mockClient.get.mockResolvedValue({ adverts: [], next: '' });
        await module.getAdvertsV3();

        expect(warnSpy).not.toHaveBeenCalled();
      } finally {
        warnSpy.mockRestore();
      }
    });

    it('registers the readonly operation with the v3 rate-limit key', () => {
      expect(operationMetadata['promotion.getAdvertsV3']).toEqual({
        readonly: true,
        category: 'advert',
        rateLimitKey: 'promotion.advertsV3',
      });
    });

    it('publishes 5 req/s for Personal/Service tokens and 1 req/hour for the Base token class', () => {
      // Personal / Service / Base-with-secret: 5 requests per second, burst 5
      expect(promotionRateLimits['promotion.advertsV3'].window).toEqual({
        requests: 5,
        seconds: 1,
      });
      expect(promotionRateLimits['promotion.advertsV3'].burstLimit).toBe(5);
      expect(promotionRateLimits['promotion.advertsV3'].intervalSeconds).toBe(0.2);

      // Base token class without secret: 1 request per hour, burst 1
      const [basic, basicWithSecret] = basicRateLimits.get('promotion.advertsV3') ?? [];
      expect(basic?.window).toEqual({ requests: 1, seconds: 3600 });
      expect(basic?.burstLimit).toBe(1);
      expect(basicWithSecret?.window).toEqual({ requests: 5, seconds: 1 });
    });
  });

  describe('getAdvV4Fullstats (task-255)', () => {
    const v4Row: V4FullStatsRow = {
      advertId: 1234567,
      nmId: 139312996,
      date: '2026-12-20',
      placement: 'search',
      conversionType: 'direct',
      currency: 'RUB',
      views: 1200,
      clicks: 34,
      ctr: 2.83,
      cpc: 12.5,
      sum: 425,
      atbs: 9,
      orders: 4,
      cr: 11.76,
      shks: 5,
      sumPrice: 6800.5,
      canceled: 1,
      avgPos: 7.4,
    };

    beforeEach(() => {
      resetDeprecationWarnings();
    });

    it('should request the advert-api v4 endpoint with the v4 rate-limit key', async () => {
      mockClient.get.mockResolvedValue({ rows: [v4Row] });

      const result = await module.getAdvV4Fullstats({
        advertIds: [1234567],
        beginDate: '2026-12-01',
        endDate: '2026-12-21',
      });

      expect(mockClient.get).toHaveBeenCalledTimes(1);
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v4/fullstats',
        {
          params: { advertIds: '1234567', beginDate: '2026-12-01', endDate: '2026-12-21' },
          rateLimitKey: 'promotion.advV4Fullstats',
        }
      );
      expect(result).toEqual({ rows: [v4Row] });
    });

    it('serializes advertIds comma-separated (form, explode=false), not as repeated params', async () => {
      mockClient.get.mockResolvedValue({ rows: [] });

      await module.getAdvV4Fullstats({
        advertIds: [1, 22, 333],
        beginDate: '2026-12-01',
        endDate: '2026-12-31',
      });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v4/fullstats',
        expect.objectContaining({
          params: { advertIds: '1,22,333', beginDate: '2026-12-01', endDate: '2026-12-31' },
        })
      );
      const [, options] = mockClient.get.mock.calls[0];
      expect(Object.keys(options.params)).toEqual(['beginDate', 'endDate', 'advertIds']);
      expect(options.params.advertIds).not.toEqual(expect.any(Array));
    });

    it('accepts up to 50 advert ids and passes the dates through untouched', async () => {
      mockClient.get.mockResolvedValue({ rows: [] });
      const advertIds = Array.from({ length: 50 }, (_, i) => i + 1);

      await module.getAdvV4Fullstats({ advertIds, beginDate: '2026-11-01', endDate: '2026-12-01' });

      const [, options] = mockClient.get.mock.calls[0];
      expect(options.params.advertIds.split(',')).toHaveLength(50);
      expect(options.params.beginDate).toBe('2026-11-01');
      expect(options.params.endDate).toBe('2026-12-01');
    });

    it('does not mutate the caller options object', async () => {
      mockClient.get.mockResolvedValue({ rows: [] });
      const options = { advertIds: [1, 2], beginDate: '2026-12-01', endDate: '2026-12-21' };

      await module.getAdvV4Fullstats(options);

      expect(options).toEqual({
        advertIds: [1, 2],
        beginDate: '2026-12-01',
        endDate: '2026-12-21',
      });
    });

    it('returns typed flat rows with numeric money fields and the placement / conversionType enums', async () => {
      // avgPos is optional: rows without it are valid V4FullStatsRow
      const { avgPos: _avgPos, ...rowWithoutAvgPos } = v4Row;
      const multicardRow: V4FullStatsRow = {
        ...rowWithoutAvgPos,
        placement: 'recommendation',
        conversionType: 'multicard',
        views: 0,
        clicks: 0,
        sum: 0,
      };
      const associatedRow: V4FullStatsRow = { ...multicardRow, conversionType: 'associated' };
      mockClient.get.mockResolvedValue({ rows: [v4Row, multicardRow, associatedRow] });

      const { rows } = await module.getAdvV4Fullstats({
        advertIds: [1234567],
        beginDate: '2026-12-01',
        endDate: '2026-12-21',
      });

      expect(rows).toHaveLength(3);
      expect(rows[0].placement).toBe('search');
      expect(rows[0].conversionType).toBe('direct');
      expect(rows[0].avgPos).toBe(7.4);
      expect(typeof rows[0].sum).toBe('number');
      expect(rows[0].sum).toBe(425);
      expect(rows[0].cpc).toBe(12.5);
      expect(rows[0].sumPrice).toBe(6800.5);
      expect(rows[0].currency).toBe('RUB');
      expect(rows[0].nmId).toBe(139312996);
      expect(rows[0].date).toBe('2026-12-20');
      expect(rows[0].views).toBe(1200);
      expect(rows[0].clicks).toBe(34);
      expect(rows[0].ctr).toBe(2.83);
      expect(rows[0].atbs).toBe(9);
      expect(rows[0].orders).toBe(4);
      expect(rows[0].cr).toBe(11.76);
      expect(rows[0].shks).toBe(5);
      expect(rows[0].canceled).toBe(1);
      expect(rows[1].placement).toBe('recommendation');
      expect(rows[1].conversionType).toBe('multicard');
      expect(rows[1].views).toBe(0);
      expect(rows[2].conversionType).toBe('associated');
      expect(rows[1].avgPos).toBeUndefined();
      expect(rows[2].avgPos).toBeUndefined();
      expect('avgPos' in rows[1]).toBe(false);
    });

    it('propagates errors thrown by the client (e.g. 400 StandardizedBatchError → ValidationError)', async () => {
      mockClient.get.mockRejectedValue(new ValidationError('Invalid Params'));

      await expect(
        module.getAdvV4Fullstats({
          advertIds: [1234567],
          beginDate: '2026-12-01',
          endDate: '2026-12-21',
        })
      ).rejects.toThrow(ValidationError);
    });

    it('does not emit a deprecation warning (v4 is the current fullstats endpoint)', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        mockClient.get.mockResolvedValue({ rows: [] });
        await module.getAdvV4Fullstats({
          advertIds: [1234567],
          beginDate: '2026-12-01',
          endDate: '2026-12-21',
        });

        expect(warnSpy).not.toHaveBeenCalled();
      } finally {
        warnSpy.mockRestore();
      }
    });

    it('registers the readonly operation with the v4 rate-limit key', () => {
      expect(operationMetadata['promotion.getAdvV4Fullstats']).toEqual({
        readonly: true,
        category: 'advert',
        rateLimitKey: 'promotion.advV4Fullstats',
      });
    });

    it('publishes 3 req/min, 20 s interval, burst 1 for Personal/Service tokens and 1 req/hour for the Base token class', () => {
      // Personal / Service / Base-with-secret: 3 requests per minute, 20 s interval, burst 1
      expect(promotionRateLimits['promotion.advV4Fullstats'].window).toEqual({
        requests: 3,
        seconds: 60,
      });
      expect(promotionRateLimits['promotion.advV4Fullstats'].burstLimit).toBe(1);
      expect(promotionRateLimits['promotion.advV4Fullstats'].intervalSeconds).toBe(20);

      // Base token class without secret: 1 request per hour, 1 h interval, burst 1
      const [basic, basicWithSecret] = basicRateLimits.get('promotion.advV4Fullstats') ?? [];
      expect(basic?.window).toEqual({ requests: 1, seconds: 3600 });
      expect(basic?.burstLimit).toBe(1);
      expect(basic?.intervalSeconds).toBe(3600);
      expect(basicWithSecret?.window).toEqual({ requests: 3, seconds: 60 });
      expect(basicWithSecret?.burstLimit).toBe(1);
    });

    it('keeps the deprecated v3 fullstats method, its rate-limit key and config entry (removal is a separate task)', () => {
      expect(operationMetadata['promotion.getAdvFullstats']).toEqual({
        readonly: true,
        category: 'advert',
        rateLimitKey: 'promotion.advFullstats',
      });
      expect(promotionRateLimits['promotion.advFullstats'].window).toEqual({
        requests: 3,
        seconds: 60,
      });
    });
  });

  describe('getAdvFullstats deprecation (task-263)', () => {
    beforeEach(() => {
      resetDeprecationWarnings();
    });

    it('warns once per process that WB disables the endpoint on 2027-02-08 and points to getAdvV4Fullstats', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        const options = { ids: '123,456', beginDate: '2026-12-01', endDate: '2026-12-21' };
        await module.getAdvFullstats(options);
        await module.getAdvFullstats(options);

        expect(warnSpy).toHaveBeenCalledTimes(1);
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('getAdvFullstats'));
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('/adv/v3/fullstats'));
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('2027-02-08'));
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('getAdvV4Fullstats'));
      } finally {
        warnSpy.mockRestore();
      }
    });

    it('still calls the v3 endpoint with its original params and rate-limit key, returning the response untouched', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        const response = [
          {
            advertId: 123,
            views: 10,
            clicks: 2,
            ctr: 20,
            cpc: 11.5,
            sum: 23,
            atbs: 1,
            orders: 1,
            cr: 50,
            shks: 1,
            sum_price: 1000,
            canceled: 0,
            days: [],
            boosterStats: [],
          },
        ];
        mockClient.get.mockResolvedValue(response);

        const result = await module.getAdvFullstats({
          ids: '123,456',
          beginDate: '2026-12-01',
          endDate: '2026-12-21',
        });

        expect(mockClient.get).toHaveBeenCalledTimes(1);
        expect(mockClient.get).toHaveBeenCalledWith(
          'https://advert-api.wildberries.ru/adv/v3/fullstats',
          {
            params: { ids: '123,456', beginDate: '2026-12-01', endDate: '2026-12-21' },
            rateLimitKey: 'promotion.advFullstats',
          }
        );
        expect(result).toEqual(response);
      } finally {
        warnSpy.mockRestore();
      }
    });

    it('getAdvV4Fullstats (the migration target) emits no deprecation warning', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        mockClient.get.mockResolvedValue({ rows: [] });

        await module.getAdvV4Fullstats({
          advertIds: [123, 456],
          beginDate: '2026-12-01',
          endDate: '2026-12-21',
        });

        expect(warnSpy).not.toHaveBeenCalled();
        expect(mockClient.get).toHaveBeenCalledWith(
          'https://advert-api.wildberries.ru/api/advert/v4/fullstats',
          {
            params: { beginDate: '2026-12-01', endDate: '2026-12-21', advertIds: '123,456' },
            rateLimitKey: 'promotion.advV4Fullstats',
          }
        );
      } finally {
        warnSpy.mockRestore();
      }
    });
  });

  describe('getAdvertsV2 deprecation (task-251)', () => {
    beforeEach(() => {
      resetDeprecationWarnings();
    });

    it('warns once per process that WB disables the endpoint on 2027-01-10 and points to getAdvertsV3', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        await module.getAdvertsV2({ statuses: '9' });
        await module.getAdvertsV2({ statuses: '9' });

        expect(warnSpy).toHaveBeenCalledTimes(1);
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('getAdvertsV2'));
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('2027-01-10'));
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('getAdvertsV3'));
      } finally {
        warnSpy.mockRestore();
      }
    });

    it('still calls the v2 endpoint with its original params and rate-limit key', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        await module.getAdvertsV2({ ids: '123', payment_type: 'cpc' });

        expect(mockClient.get).toHaveBeenCalledWith(
          'https://advert-api.wildberries.ru/api/advert/v2/adverts',
          expect.objectContaining({
            params: { ids: '123', payment_type: 'cpc' },
            rateLimitKey: 'promotion.advertsV2',
          })
        );
      } finally {
        warnSpy.mockRestore();
      }
    });
  });

  // ==========================================================================
  // WB Media stats (task-262) — replacement for POST /adv/v1/stats
  // ==========================================================================

  describe('WB Media stats: getMedia*Stats (task-262)', () => {
    const period = { dateFrom: '2026-12-01', dateTo: '2026-12-21' };

    /** Money fields are STRINGS in this API family ("5000.00"), unlike fullstats. */
    const campaignRow = {
      campaignId: 1234567,
      views: 10000,
      clicks: 250,
      ctr: 2.5,
      reach: 8200,
      attribution: {
        postClick: { orders: 12, atbs: 40, drr: 8.1 },
        postView: { orders: 3, atbs: 9, drr: 2.4 },
      },
      sum: '5000.00',
      currency: 'RUB',
      cpc: '20.00',
      cpm: '500.00',
      paymentType: 'cpm' as const,
      campaignType: 'video' as const,
      video: {
        videoStarted: 4000,
        vp25: 3000,
        vp50: 2100,
        vp75: 1200,
        vp100: 800,
        completionRate: 0.2,
      },
    };

    const groupRow = {
      groupId: 987654,
      views: 5000,
      clicks: 100,
      ctr: 2,
      reach: 4100,
      campaignId: 1234567,
      attribution: {
        postClick: { orders: 5, atbs: 20 },
        postView: { orders: 1, atbs: 4 },
      },
    };

    const creativeRow = { ...groupRow, creativeId: 555, groupId: 987654 };

    beforeEach(() => {
      resetDeprecationWarnings();
    });

    const mediaStatsCases: readonly {
      level: 'campaigns' | 'groups' | 'creatives';
      method: 'getMediaCampaignsStats' | 'getMediaGroupsStats' | 'getMediaCreativesStats';
      rateLimitKey: string;
      body: MediaStatsBaseRequest & MediaGroupsStatsRequest & MediaCreativesStatsRequest;
      row: unknown;
    }[] = [
      {
        level: 'campaigns',
        method: 'getMediaCampaignsStats',
        rateLimitKey: 'promotion.mediaCampaignsStats',
        body: { ...period, campaignIds: [1234567] },
        row: campaignRow,
      },
      {
        level: 'groups',
        method: 'getMediaGroupsStats',
        rateLimitKey: 'promotion.mediaGroupsStats',
        body: { ...period, campaignIds: [1234567], groupIds: [987654] },
        row: groupRow,
      },
      {
        level: 'creatives',
        method: 'getMediaCreativesStats',
        rateLimitKey: 'promotion.mediaCreativesStats',
        body: { ...period, campaignIds: [1234567], creativeIds: [555] },
        row: creativeRow,
      },
    ];

    it.each(mediaStatsCases)(
      '$method posts the body to /advert/v1/media/$level/stats with next/limit query params',
      async ({ level, method, rateLimitKey, body, row }) => {
        mockClient.post.mockResolvedValue({ data: [row], next: 'cursor-abc' });

        const result = await module[method]({ ...body }, { next: '', limit: 50 });

        expect(mockClient.post).toHaveBeenCalledTimes(1);
        expect(mockClient.post).toHaveBeenCalledWith(
          `https://advert-media-api.wildberries.ru/advert/v1/media/${level}/stats`,
          body,
          { params: { next: '', limit: 50 }, rateLimitKey }
        );
        expect(result).toEqual({ data: [row], next: 'cursor-abc' });
      }
    );

    it.each(mediaStatsCases)(
      '$method sends no query params without options (server defaults: next "", limit 20)',
      async ({ method, body }) => {
        mockClient.post.mockResolvedValue({ data: [], next: '' });

        const result = await module[method](body);

        expect(mockClient.post).toHaveBeenCalledWith(
          expect.stringMatching(
            /^https:\/\/advert-media-api\.wildberries\.ru\/advert\/v1\/media\/[a-z]+\/stats$/
          ),
          body,
          {
            params: undefined,
            rateLimitKey: expect.stringMatching(/^promotion\.media[A-Za-z]+Stats$/),
          }
        );
        expect(result).toEqual({ data: [], next: '' });
      }
    );

    it('forwards the response next cursor unchanged until it is empty, keeping the same body', async () => {
      mockClient.post
        .mockResolvedValueOnce({ data: [{ ...campaignRow, campaignId: 1 }], next: 'page-2' })
        .mockResolvedValueOnce({ data: [{ ...campaignRow, campaignId: 2 }], next: 'page-3' })
        .mockResolvedValueOnce({ data: [{ ...campaignRow, campaignId: 3 }], next: '' });

      const request = { dateFrom: '2026-12-01', dateTo: '2026-12-21' };
      const collected: number[] = [];
      let next = '';
      let requests = 0;
      do {
        const page = await module.getMediaCampaignsStats(request, { next, limit: 50 });
        collected.push(...page.data.map((item) => item.campaignId));
        next = page.next;
        requests += 1;
      } while (next !== '');

      expect(requests).toBe(3);
      expect(collected).toEqual([1, 2, 3]);
      expect(mockClient.post).toHaveBeenCalledTimes(3);
      for (const call of mockClient.post.mock.calls) {
        expect(call[1]).toEqual({ dateFrom: '2026-12-01', dateTo: '2026-12-21' });
      }
      const cursors = mockClient.post.mock.calls.map((call) => call[2].params.next);
      expect(cursors).toEqual(['', 'page-2', 'page-3']);
      const limits = mockClient.post.mock.calls.map((call) => call[2].params.limit);
      expect(limits).toEqual([50, 50, 50]);
    });

    it('returns campaign rows with string money fields, drr in attribution and video stats', async () => {
      const cpcBannerRow: MediaCampaignStats = {
        campaignId: 7654321,
        views: 0,
        clicks: 40,
        ctr: 2,
        reach: 900,
        attribution: campaignRow.attribution,
        sum: '40.00',
        currency: 'RUB',
        cpc: '1.00',
        paymentType: 'cpc',
        campaignType: 'brand_shelf',
      };
      mockClient.post.mockResolvedValue({ data: [campaignRow, cpcBannerRow], next: '' });

      const { data, next } = await module.getMediaCampaignsStats(period);

      const row = data[0];
      // Money is typed and delivered as strings — never numbers
      const sum: string = row.sum;
      const cpc: string = row.cpc;
      const cpm: string | undefined = row.cpm;
      expect(sum).toBe('5000.00');
      expect(cpc).toBe('20.00');
      expect(cpm).toBe('500.00');
      expect(row.currency).toBe('RUB');
      expect(row.paymentType).toBe('cpm');
      expect(row.campaignType).toBe('video');
      expect(row.attribution.postClick.drr).toBe(8.1);
      expect(row.attribution.postView.orders).toBe(3);
      expect(row.video?.completionRate).toBe(0.2);
      expect(row.video?.vp100).toBe(800);
      expect(next).toBe('');

      // CPM-only / video-only fields are optional
      expect(data[1].cpm).toBeUndefined();
      expect(data[1].video).toBeUndefined();
      expect(data[1].paymentType).toBe('cpc');
      expect(data[1].campaignType).toBe('brand_shelf');
    });

    it('returns group and creative rows with attribution without drr', async () => {
      mockClient.post
        .mockResolvedValueOnce({ data: [groupRow], next: '' })
        .mockResolvedValueOnce({ data: [creativeRow], next: '' });

      const groups = await module.getMediaGroupsStats(period);
      const creatives = await module.getMediaCreativesStats(period);

      const group = groups.data[0];
      expect(group.groupId).toBe(987654);
      expect(group.campaignId).toBe(1234567);
      expect(group.attribution.postClick.orders).toBe(5);
      expect(group.attribution.postView.atbs).toBe(4);
      // Attribution has no drr — only CampaignAttribution does
      // @ts-expect-error drr exists on campaign attribution only
      expect(group.attribution.postClick.drr).toBeUndefined();

      const creative = creatives.data[0];
      expect(creative.creativeId).toBe(555);
      expect(creative.groupId).toBe(987654);
      expect(creative.campaignId).toBe(1234567);
      expect(creative.video).toBeUndefined();
    });

    it('does not emit a deprecation warning from the new methods', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        mockClient.post.mockResolvedValue({ data: [], next: '' });
        await module.getMediaCampaignsStats(period);
        await module.getMediaGroupsStats(period);
        await module.getMediaCreativesStats(period);

        expect(warnSpy).not.toHaveBeenCalled();
      } finally {
        warnSpy.mockRestore();
      }
    });

    it.each(mediaStatsCases)(
      'registers $method as a readonly operation with its own rate-limit key',
      ({ method, rateLimitKey }) => {
        expect(operationMetadata[`promotion.${method}`]).toEqual({
          readonly: true,
          category: 'advert',
          rateLimitKey,
        });
      }
    );

    it.each(mediaStatsCases.map((testCase) => [testCase.rateLimitKey, testCase.level] as const))(
      'publishes 10 req/min with a 6 s interval and burst 10 for %s (%s)',
      (rateLimitKey) => {
        expect(promotionRateLimits[rateLimitKey].requestsPerMinute).toBe(10);
        expect(promotionRateLimits[rateLimitKey].intervalSeconds).toBe(6);
        expect(promotionRateLimits[rateLimitKey].burstLimit).toBe(10);
        expect(promotionRateLimits[rateLimitKey].window).toEqual({ requests: 10, seconds: 60 });
        // No published Basic-token row: falls back to the reduced estimate
        expect(basicRateLimits.get(rateLimitKey)).toBeUndefined();
      }
    );
  });

  describe('createAdvStat deprecation (task-262)', () => {
    beforeEach(() => {
      resetDeprecationWarnings();
    });

    it('warns once per process that WB disables the endpoint on 2027-02-15 and points to the media stats methods', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        mockClient.post.mockResolvedValue([]);
        await module.createAdvStat([{ id: 123 }]);
        await module.createAdvStat([{ id: 123 }]);

        expect(warnSpy).toHaveBeenCalledTimes(1);
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('createAdvStat'));
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('2027-02-15'));
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('getMediaCampaignsStats'));
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('getMediaGroupsStats'));
        expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('getMediaCreativesStats'));
      } finally {
        warnSpy.mockRestore();
      }
    });

    it('accepts the array of mixed request items described by the WB spec (task-295)', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        mockClient.post.mockResolvedValue([]);
        // Before task-295 the parameter type rejected `dates` / `interval` inside the array.
        const body: Parameters<PromotionModule['createAdvStat']>[0] = [
          { id: 1, dates: ['2026-12-01', '2026-12-02'] },
          { id: 2, interval: { begin: '2026-12-01', end: '2026-12-21' } },
          { id: 3 },
        ];

        await module.createAdvStat(body);

        expect(mockClient.post.mock.calls[0]?.[1]).toBe(body);
      } finally {
        warnSpy.mockRestore();
      }
    });

    it('still calls POST /adv/v1/stats with the body and its original rate-limit key', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        mockClient.post.mockResolvedValue([]);
        await module.createAdvStat({
          id: 123,
          interval: { begin: '2026-12-01', end: '2026-12-21' },
        });

        expect(mockClient.post).toHaveBeenCalledWith(
          'https://advert-media-api.wildberries.ru/adv/v1/stats',
          { id: 123, interval: { begin: '2026-12-01', end: '2026-12-21' } },
          expect.objectContaining({ rateLimitKey: 'promotion.postAdvStats' })
        );
      } finally {
        warnSpy.mockRestore();
      }
    });
  });

  // ==========================================================================
  // Campaign Count Tests
  // ==========================================================================

  describe('getCampaignCount()', () => {
    const mockResponse = {
      adverts: [
        {
          type: 9,
          status: 9,
          count: 3,
          advert_list: [{ advertId: 123, changeTime: '2025-01-01' }],
        },
      ],
      all: 3,
    };

    it('should call correct endpoint with GET method', async () => {
      mockClient.get.mockResolvedValue(mockResponse);

      await module.getCampaignCount();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v1/promotion/count',
        { rateLimitKey: 'promotion.getCampaignCount' }
      );
    });

    it('should return campaign groups', async () => {
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await module.getCampaignCount();

      expect(result.all).toBe(3);
      expect(result.adverts).toHaveLength(1);
    });
  });

  // ==========================================================================
  // Create Campaign Tests
  // ==========================================================================

  describe('createCampaign()', () => {
    it('should call correct endpoint with POST method', async () => {
      mockClient.post.mockResolvedValue(1234567);

      const request = {
        name: 'Test Campaign',
        nms: [146168367, 200425104],
        bid_type: 'manual' as const,
        placement_types: ['search' as const, 'recommendation' as const],
      };

      await module.createCampaign(request);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v2/seacat/save-ad',
        request,
        { rateLimitKey: 'promotion.createCampaign' }
      );
    });

    it('should return campaign ID', async () => {
      mockClient.post.mockResolvedValue(1234567);

      const result = await module.createCampaign({ name: 'Test', nms: [123] });

      expect(result).toBe(1234567);
    });

    it('should propagate AuthenticationError', async () => {
      mockClient.post.mockRejectedValue(new AuthenticationError('Invalid API key'));

      await expect(module.createCampaign({ name: 'Test', nms: [123] })).rejects.toThrow(
        AuthenticationError
      );
    });
  });

  // ==========================================================================
  // Supplier Subjects Tests
  // ==========================================================================

  describe('getSupplierSubjects()', () => {
    const mockResponse = [{ id: 2560, name: '3D очки', count: 1899 }];

    it('should call correct endpoint with GET method', async () => {
      mockClient.get.mockResolvedValue(mockResponse);

      await module.getSupplierSubjects();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v1/supplier/subjects',
        { rateLimitKey: 'promotion.getSupplierSubjects' }
      );
    });

    it('should pass payment_type param', async () => {
      mockClient.get.mockResolvedValue(mockResponse);

      await module.getSupplierSubjects({ payment_type: 'cpm' });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v1/supplier/subjects',
        { params: { payment_type: 'cpm' }, rateLimitKey: 'promotion.getSupplierSubjects' }
      );
    });

    it('should return subjects array', async () => {
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await module.getSupplierSubjects();

      expect(result).toHaveLength(1);
      expect(result![0].name).toBe('3D очки');
    });

    it('should return null when no subjects', async () => {
      mockClient.get.mockResolvedValue(null);

      const result = await module.getSupplierSubjects();

      expect(result).toBeNull();
    });
  });

  // ==========================================================================
  // Supplier NMs Tests
  // ==========================================================================

  describe('getSupplierNms()', () => {
    const mockResponse = [{ title: 'Плед', nm: 146168367, subjectId: 765 }];

    it('should call correct endpoint with POST method', async () => {
      mockClient.post.mockResolvedValue(mockResponse);

      await module.getSupplierNms([123, 456]);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v2/supplier/nms',
        [123, 456],
        { rateLimitKey: 'promotion.getSupplierNms' }
      );
    });

    it('should return product cards', async () => {
      mockClient.post.mockResolvedValue(mockResponse);

      const result = await module.getSupplierNms([765]);

      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('Плед');
    });
  });

  // ==========================================================================
  // Start/Pause Campaign Tests
  // ==========================================================================

  describe('startCampaign()', () => {
    it('should call correct endpoint with GET method', async () => {
      mockClient.get.mockResolvedValue(undefined);

      await module.startCampaign(1234);

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/start',
        {
          params: { id: 1234 },
          rateLimitKey: 'promotion.startCampaign',
        }
      );
    });

    it('should propagate RateLimitError', async () => {
      mockClient.get.mockRejectedValue(new RateLimitError('Rate limit exceeded', 5000));

      await expect(module.startCampaign(1234)).rejects.toThrow(RateLimitError);
    });
  });

  describe('pauseCampaign()', () => {
    it('should call correct endpoint with GET method', async () => {
      mockClient.get.mockResolvedValue(undefined);

      await module.pauseCampaign(1234);

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/pause',
        {
          params: { id: 1234 },
          rateLimitKey: 'promotion.pauseCampaign',
        }
      );
    });

    it('should propagate AuthenticationError', async () => {
      mockClient.get.mockRejectedValue(new AuthenticationError('Invalid API key'));

      await expect(module.pauseCampaign(1234)).rejects.toThrow(AuthenticationError);
    });
  });

  describe('Seller Recommendations Methods', () => {
    it('getRecommendationsList - should call content-api endpoint with filter body', async () => {
      mockClient.post.mockResolvedValue({ data: [], errors: [], additionalErrors: null });

      await module.getRecommendationsList({ nmIDs: [12345678] });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/api/content/v1/recommendations/list',
        { nmIDs: [12345678] },
        expect.objectContaining({ rateLimitKey: 'promotion.getRecommendationsList' })
      );
    });

    it('getRecommendationsList - should pass through response entries', async () => {
      const resp = {
        data: [{ nmID: 12345678, tagsIDs: [111, 222] }],
        errors: [],
        additionalErrors: null,
      };
      mockClient.post.mockResolvedValue(resp);

      const result = await module.getRecommendationsList({ nmIDs: [12345678] });

      expect(result).toEqual(resp);
      expect(result.data?.[0].tagsIDs).toEqual([111, 222]);
    });

    it('setRecommendations - should call content-api endpoint with assignments array', async () => {
      mockClient.post.mockResolvedValue({ data: null, errors: [], additionalErrors: null });

      const body = [{ nmID: 12345678, tagsIDs: [11111111, 22222222] }];
      await module.setRecommendations(body);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/api/content/v1/recommendations/set',
        body,
        expect.objectContaining({ rateLimitKey: 'promotion.setRecommendations' })
      );
    });

    it('setRecommendations - should surface partial-success errors array on HTTP 200', async () => {
      const resp = {
        data: null,
        errors: [{ nmID: 12345678, error: 'Товар не найден' }],
        additionalErrors: null,
      };
      mockClient.post.mockResolvedValue(resp);

      const result = await module.setRecommendations([{ nmID: 12345678, tagsIDs: [11111111] }]);

      expect(result.data).toBeNull();
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toEqual({ nmID: 12345678, error: 'Товар не найден' });
    });
  });

  it('postV2Budget does not emit a deprecation warning', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      await module.postV2Budget({ advertIds: [1234567] });

      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      warnSpy.mockRestore();
    }
  });

  describe('V0 Daily Limits (task-186)', () => {
    it('getV0DailyLimits - should join advert IDs array with commas and return daily limit settings', async () => {
      const adverts = [
        {
          advertId: 12346,
          enabled: true,
          dailyLimit: 100000,
          spentToday: 35000,
          currency: 'RUB',
          carryOverEnabled: true,
          valid: true,
          requiredLimit: 3001,
        },
      ];
      mockClient.get.mockResolvedValue({ adverts });

      const result = await module.getV0DailyLimits([12346, 987654321]);

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v0/daily-limits',
        expect.objectContaining({
          params: { advertIds: '12346,987654321' },
          rateLimitKey: 'promotion.getV0DailyLimits',
        })
      );
      expect(result).toEqual({ adverts });
      expect(result.adverts[0].dailyLimit).toBe(100000);
      expect(result.adverts[0].spentToday).toBe(35000);
      expect(result.adverts[0].requiredLimit).toBe(3001);
    });

    it('getV0DailyLimits - should pass a pre-joined advert IDs string through unchanged', async () => {
      mockClient.get.mockResolvedValue({ adverts: [] });

      await module.getV0DailyLimits('12346567,987654321');

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v0/daily-limits',
        expect.objectContaining({
          params: { advertIds: '12346567,987654321' },
          rateLimitKey: 'promotion.getV0DailyLimits',
        })
      );
    });

    it('putV0DailyLimits - should PUT the daily limit settings and return per-campaign results', async () => {
      const adverts = [
        { advertId: 1234, belowMinLimit: false, requiredLimit: 0 },
        { advertId: 5603, belowMinLimit: true, requiredLimit: 3001 },
      ];
      mockClient.put.mockResolvedValue({ adverts });

      const result = await module.putV0DailyLimits({
        advertIds: [1234, 5603],
        enabled: true,
        dailyLimit: 1000,
        carryOverEnabled: true,
      });

      expect(mockClient.put).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v0/daily-limits',
        {
          advertIds: [1234, 5603],
          enabled: true,
          dailyLimit: 1000,
          carryOverEnabled: true,
        },
        expect.objectContaining({ rateLimitKey: 'promotion.putV0DailyLimits' })
      );
      expect(result).toEqual({ adverts });
      expect(result.adverts[1].belowMinLimit).toBe(true);
      expect(result.adverts[1].requiredLimit).toBe(3001);
    });

    it('putV0DailyLimits - should allow disabling the limit without dailyLimit/carryOverEnabled', async () => {
      mockClient.put.mockResolvedValue({ adverts: [] });

      await module.putV0DailyLimits({ advertIds: [1234], enabled: false });

      expect(mockClient.put).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v0/daily-limits',
        { advertIds: [1234], enabled: false },
        expect.objectContaining({ rateLimitKey: 'promotion.putV0DailyLimits' })
      );
    });
  });

  describe('Autobidder (task-264)', () => {
    const autobidUrl = 'https://advert-api.wildberries.ru/api/advert/v0/autobid';

    const settings: V0AutobidSetting[] = [
      {
        advertId: 123456789,
        nmId: 9876543231,
        enabled: true,
        maxBid: 350,
        currency: 'RUB',
        positionRange: { from: 3, to: 10 },
      },
      {
        advertId: 123456789,
        nmId: 5555555,
        enabled: false,
        maxBid: 0,
        currency: 'RUB',
      },
    ];

    it('getAutobidSettings - should GET the autobidder settings with CSV advertIds and return typed settings', async () => {
      mockClient.get.mockResolvedValue({ settings });

      const result: V0GetAutobidResponse = await module.getAutobidSettings('123456789,9876543231');

      expect(mockClient.get).toHaveBeenCalledTimes(1);
      expect(mockClient.get).toHaveBeenCalledWith(
        autobidUrl,
        expect.objectContaining({
          params: { advertIds: '123456789,9876543231' },
          rateLimitKey: 'promotion.getV0Autobid',
        })
      );
      expect(result).toEqual({ settings });
      expect(result.settings).toHaveLength(2);
      // positionRange is optional — present when the autobidder is on
      expect(result.settings[0].positionRange).toEqual({ from: 3, to: 10 });
      expect(result.settings[0].maxBid).toBe(350);
      expect(result.settings[1].enabled).toBe(false);
      expect(result.settings[1].positionRange).toBeUndefined();
    });

    it('getAutobidSettings - should pass a single advert ID string through unchanged', async () => {
      mockClient.get.mockResolvedValue({ settings: [] });

      await module.getAutobidSettings('123456789');

      expect(mockClient.get).toHaveBeenCalledWith(
        autobidUrl,
        expect.objectContaining({
          params: { advertIds: '123456789' },
          rateLimitKey: 'promotion.getV0Autobid',
        })
      );
    });

    it('getAutobidSettings - should not use any other HTTP verb', async () => {
      mockClient.get.mockResolvedValue({ settings: [] });

      await module.getAutobidSettings('123456789');

      expect(mockClient.put).not.toHaveBeenCalled();
      expect(mockClient.post).not.toHaveBeenCalled();
      expect(mockClient.patch).not.toHaveBeenCalled();
      expect(mockClient.delete).not.toHaveBeenCalled();
    });

    it.each([
      [400, 'ValidationError — invalid advertIds', () => new ValidationError('autobid failed')],
      [
        401,
        'AuthenticationError — invalid token',
        () => new AuthenticationError('autobid failed', 401),
      ],
      [
        403,
        'AuthenticationError — autobidder not activated / token category',
        () => new AuthenticationError('autobid failed', 403),
      ],
      [429, 'RateLimitError — 5 req/s exceeded', () => new RateLimitError('autobid failed', 1)],
    ])(
      'getAutobidSettings - should propagate the %i error (%s)',
      async (_status, _label, makeError) => {
        mockClient.get.mockRejectedValue(makeError());

        await expect(module.getAutobidSettings('123456789')).rejects.toThrow(makeError());
      }
    );

    it('manageAutobidder - should PUT the autobidder request body and resolve without a response body', async () => {
      const request: V0PutAutobidRequest = {
        advertId: 123456789,
        settings: [
          { nmId: 9876543231, enabled: true, positionRange: { from: 3, to: 10 }, maxBid: 350 },
        ],
      };
      mockClient.put.mockResolvedValue(undefined);

      await module.manageAutobidder(request);

      expect(mockClient.put).toHaveBeenCalledTimes(1);
      expect(mockClient.put).toHaveBeenCalledWith(
        autobidUrl,
        {
          advertId: 123456789,
          settings: [
            { nmId: 9876543231, enabled: true, positionRange: { from: 3, to: 10 }, maxBid: 350 },
          ],
        },
        expect.objectContaining({ rateLimitKey: 'promotion.putV0Autobid' })
      );
      // 200 carries no response body (Promise<void> is enforced by the signature)
      await expect(mockClient.put.mock.results[0]?.value).resolves.toBeUndefined();
      // The write goes through PUT only
      expect(mockClient.get).not.toHaveBeenCalled();
      expect(mockClient.post).not.toHaveBeenCalled();
      expect(mockClient.patch).not.toHaveBeenCalled();
    });

    it('manageAutobidder - should send positionRange and maxBid for every allowed range', async () => {
      mockClient.put.mockResolvedValue(undefined);

      for (const positionRange of [
        { from: 1, to: 2 },
        { from: 3, to: 10 },
        { from: 11, to: 34 },
      ]) {
        const setting: V0PutAutobidSetting = {
          nmId: 9876543231,
          enabled: true,
          positionRange,
          maxBid: 350,
        };
        await module.manageAutobidder({ advertId: 123456789, settings: [setting] });

        expect(mockClient.put).toHaveBeenLastCalledWith(
          autobidUrl,
          { advertId: 123456789, settings: [setting] },
          expect.objectContaining({ rateLimitKey: 'promotion.putV0Autobid' })
        );
      }
      expect(mockClient.put).toHaveBeenCalledTimes(3);
    });

    it('manageAutobidder - should allow disabling without positionRange/maxBid (settings are kept for a restart)', async () => {
      mockClient.put.mockResolvedValue(undefined);

      await module.manageAutobidder({
        advertId: 123456789,
        settings: [{ nmId: 9876543231, enabled: false }],
      });

      expect(mockClient.put).toHaveBeenCalledWith(
        autobidUrl,
        { advertId: 123456789, settings: [{ nmId: 9876543231, enabled: false }] },
        expect.objectContaining({ rateLimitKey: 'promotion.putV0Autobid' })
      );
    });

    it('manageAutobidder - should send several item settings in one request', async () => {
      mockClient.put.mockResolvedValue(undefined);
      const body: V0PutAutobidRequest = {
        advertId: 123456789,
        settings: [
          { nmId: 9876543231, enabled: true, positionRange: { from: 1, to: 2 }, maxBid: 350 },
          { nmId: 5555555, enabled: true, positionRange: { from: 11, to: 34 }, maxBid: 200 },
        ],
      };

      await module.manageAutobidder(body);

      expect(mockClient.put).toHaveBeenCalledWith(
        autobidUrl,
        body,
        expect.objectContaining({ rateLimitKey: 'promotion.putV0Autobid' })
      );
    });

    it.each([
      [
        400,
        'ValidationError — invalid position range / body / nmId / maxBid / advertId',
        () => new ValidationError('autobid write failed'),
      ],
      [
        401,
        'AuthenticationError — invalid token',
        () => new AuthenticationError('autobid write failed', 401),
      ],
      [
        403,
        'AuthenticationError — problem+json (autobidder not activated, wrong campaign status)',
        () => new AuthenticationError('autobid write failed', 403),
      ],
      [
        429,
        'RateLimitError — 1 req/s exceeded',
        () => new RateLimitError('autobid write failed', 1),
      ],
    ])(
      'manageAutobidder - should propagate the %i error (%s)',
      async (_status, _label, makeError) => {
        mockClient.put.mockRejectedValue(makeError());

        await expect(
          module.manageAutobidder({
            advertId: 123456789,
            settings: [{ nmId: 9876543231, enabled: false }],
          })
        ).rejects.toThrow(makeError());
        expect(mockClient.put).toHaveBeenCalledTimes(1);
      }
    );

    it('registers the GET as readonly and the PUT as a non-readonly write operation', () => {
      expect(operationMetadata['promotion.getV0Autobid']).toEqual({
        readonly: true,
        category: 'advert',
        rateLimitKey: 'promotion.getV0Autobid',
      });
      expect(operationMetadata['promotion.putV0Autobid']).toEqual({
        readonly: false,
        category: 'advert',
        rateLimitKey: 'promotion.putV0Autobid',
      });
      expect(isOperationReadonly('promotion.getV0Autobid')).toBe(true);
      expect(isOperationReadonly('promotion.putV0Autobid')).toBe(false);
      expect(getOperationRateLimitKey('promotion.getV0Autobid')).toBe('promotion.getV0Autobid');
      expect(getOperationRateLimitKey('promotion.putV0Autobid')).toBe('promotion.putV0Autobid');
      expect(getOperationCategory('promotion.getV0Autobid')).toBe('advert');
      expect(getOperationCategory('promotion.putV0Autobid')).toBe('advert');
      expect(getWriteOperations()).toContain('promotion.putV0Autobid');
      expect(getWriteOperations()).not.toContain('promotion.getV0Autobid');
    });

    it('classifies the autobidder PUT as a write and the GET as a read by rate-limit key alone', () => {
      // Module methods pass rateLimitKey, not operationKey — classification must work from the key.
      expect(
        getOperationEffect('GET', autobidUrl, { rateLimitKey: 'promotion.getV0Autobid' })
      ).toBe('read');
      expect(
        getOperationEffect('PUT', autobidUrl, { rateLimitKey: 'promotion.putV0Autobid' })
      ).toBe('write');
      expect(
        getOperationEffect('PUT', autobidUrl, { operationKey: 'promotion.putV0Autobid' })
      ).toBe('write');
    });

    it('publishes 5 req/s (200 ms interval, burst 1) for the GET and 1 req/s (1 s interval, burst 1) for the PUT', () => {
      expect(promotionRateLimits['promotion.getV0Autobid'].window).toEqual({
        requests: 5,
        seconds: 1,
      });
      expect(promotionRateLimits['promotion.getV0Autobid'].requestsPerMinute).toBe(300);
      expect(promotionRateLimits['promotion.getV0Autobid'].intervalSeconds).toBe(0.2);
      expect(promotionRateLimits['promotion.getV0Autobid'].burstLimit).toBe(1);

      expect(promotionRateLimits['promotion.putV0Autobid'].window).toEqual({
        requests: 1,
        seconds: 1,
      });
      expect(promotionRateLimits['promotion.putV0Autobid'].requestsPerMinute).toBe(60);
      expect(promotionRateLimits['promotion.putV0Autobid'].intervalSeconds).toBe(1);
      expect(promotionRateLimits['promotion.putV0Autobid'].burstLimit).toBe(1);
    });

    it('models no Basic-without-secret quota for the autobidder methods (Personal/Service/Base-with-secret only)', () => {
      expect(basicRateLimits.has('promotion.getV0Autobid')).toBe(false);
      expect(basicRateLimits.has('promotion.putV0Autobid')).toBe(false);
    });

    it('does not apply a penalty multiplier to the autobidder keys (none published by WB)', () => {
      expect(promotionRateLimits['promotion.getV0Autobid'].penaltyMultiplier).toBeUndefined();
      expect(promotionRateLimits['promotion.putV0Autobid'].penaltyMultiplier).toBeUndefined();
    });

    it('exposes the optional cpcMaxBid / cpmMaxBid config fields (task-264)', () => {
      const config: V2GetConfigResponse = {
        currency: 'RUB',
        currencyCode: 643,
        cpmStep: 100,
        cpcStep: 100,
        minTopUp: 10000,
        minDailyLimit: 100000,
        cpcMaxBid: 50000,
        cpmMaxBid: 50000,
      };

      expect(config.cpcMaxBid).toBe(50000);
      expect(config.cpmMaxBid).toBe(50000);
      // Both fields are optional in the WB spec — older responses stay valid
      const legacy: V2GetConfigResponse = { ...config, cpcMaxBid: undefined, cpmMaxBid: undefined };
      expect(legacy.cpcMaxBid).toBeUndefined();
      expect(legacy.cpmMaxBid).toBeUndefined();
    });
  });

  describe('getV0Positions (task-256)', () => {
    const positionsUrl = 'https://advert-api.wildberries.ru/api/advert/v0/positions';
    const params = {
      advertIds: [1234567, 2345678],
      beginDate: '2026-12-01',
      endDate: '2026-12-07',
    };

    const cpmRow: V0PositionsRow = {
      advertId: 1234567,
      nmId: 9876543231,
      date: '2026-12-01',
      posMedian: 4,
      posNoboostMedian: 27,
      posMedianDiff: 23,
      ranges: [
        {
          range: '1-2',
          clicks: 12,
          clicksShare: 20.5,
          ctr: 3.1,
          views: 900,
          viewsShare: 15.25,
          viewsNoBoost: 100,
        },
        {
          range: '3-10',
          clicks: 30,
          clicksShare: 51.2,
          ctr: 2.4,
          views: 2000,
          viewsShare: 33.8,
          viewsNoBoost: 250,
        },
        {
          range: '11-34',
          clicks: 10,
          clicksShare: 17.1,
          ctr: 1.2,
          views: 1500,
          viewsShare: 25.35,
          viewsNoBoost: 600,
        },
        {
          range: '35-50',
          clicks: 4,
          clicksShare: 6.8,
          ctr: 0.8,
          views: 700,
          viewsShare: 11.85,
          viewsNoBoost: 400,
        },
        {
          range: '51-100',
          clicks: 2,
          clicksShare: 3.4,
          ctr: 0.5,
          views: 500,
          viewsShare: 8.45,
          viewsNoBoost: 350,
        },
        {
          range: '101-300',
          clicks: 1,
          clicksShare: 0.85,
          ctr: 0.3,
          views: 180,
          viewsShare: 3.05,
          viewsNoBoost: 120,
        },
        {
          range: '301+',
          clicks: 0,
          clicksShare: 0,
          ctr: 0,
          views: 70,
          viewsShare: 1.2,
          viewsNoBoost: 50,
        },
      ],
    };

    const cpcRow: V0PositionsRow = {
      advertId: 2345678,
      nmId: 5555555,
      date: '2026-12-01',
      posMedian: 12,
      posNoboostMedian: 12,
      posMedianDiff: 0,
      // CPC campaign: views / viewsShare / viewsNoBoost are absent
      ranges: [{ range: '3-10', clicks: 7, clicksShare: 100, ctr: 2.2 }],
    };

    it('should GET the positions endpoint with comma-joined advertIds, dates and the rate-limit key', async () => {
      mockClient.get.mockResolvedValue({ rows: [cpmRow] });

      const result: V0PositionsResponse = await module.getV0Positions(params);

      expect(mockClient.get).toHaveBeenCalledTimes(1);
      expect(mockClient.get).toHaveBeenCalledWith(
        positionsUrl,
        expect.objectContaining({
          params: { advertIds: '1234567,2345678', beginDate: '2026-12-01', endDate: '2026-12-07' },
          rateLimitKey: 'promotion.getV0Positions',
        })
      );
      expect(result).toEqual({ rows: [cpmRow] });
    });

    it('should serialize the optional nmIds filter comma-joined and keep it out of the query when omitted', async () => {
      mockClient.get.mockResolvedValue({ rows: [cpcRow] });

      await module.getV0Positions({ ...params, nmIds: [9876543231, 5555555] });

      expect(mockClient.get).toHaveBeenCalledWith(
        positionsUrl,
        expect.objectContaining({
          params: {
            advertIds: '1234567,2345678',
            nmIds: '9876543231,5555555',
            beginDate: '2026-12-01',
            endDate: '2026-12-07',
          },
        })
      );

      mockClient.get.mockClear();
      await module.getV0Positions({ ...params, nmIds: undefined });

      expect(mockClient.get).toHaveBeenCalledTimes(1);
      // No `nmIds[]=` / `nmIds=` key at all — an empty array would be sent as `nmIds=`
      const query = mockClient.get.mock.calls[0]?.[1]?.params as Record<string, unknown>;
      expect(Object.keys(query).sort()).toEqual(['advertIds', 'beginDate', 'endDate']);
      expect(query).not.toHaveProperty('nmIds');
    });

    it('should pass a single advert ID through as a plain value', async () => {
      mockClient.get.mockResolvedValue({ rows: [] });

      await module.getV0Positions({ ...params, advertIds: [1234567] });

      expect(mockClient.get).toHaveBeenCalledWith(
        positionsUrl,
        expect.objectContaining({
          params: { advertIds: '1234567', beginDate: '2026-12-01', endDate: '2026-12-07' },
        })
      );
    });

    it('should not mutate the caller options object', async () => {
      mockClient.get.mockResolvedValue({ rows: [] });
      const options = { ...params, nmIds: [9876543231] };
      const snapshot = structuredClone(options);

      await module.getV0Positions(options);

      expect(options).toEqual(snapshot);
    });

    it('should not use any other HTTP verb', async () => {
      mockClient.get.mockResolvedValue({ rows: [] });

      await module.getV0Positions(params);

      expect(mockClient.post).not.toHaveBeenCalled();
      expect(mockClient.put).not.toHaveBeenCalled();
      expect(mockClient.patch).not.toHaveBeenCalled();
      expect(mockClient.delete).not.toHaveBeenCalled();
    });

    it('should return typed rows: medians, their diff and every fixed position range for a CPM campaign', async () => {
      mockClient.get.mockResolvedValue({ rows: [cpmRow, cpcRow] });

      const { rows } = await module.getV0Positions(params);

      expect(rows).toHaveLength(2);
      const [cpm, cpc] = rows;
      expect(cpm.posMedian).toBe(4);
      expect(cpm.posNoboostMedian).toBe(27);
      // posMedianDiff = posNoboostMedian - posMedian
      expect(cpm.posMedianDiff).toBe(cpm.posNoboostMedian - cpm.posMedian);
      // All seven fixed buckets are members of the range enum, and rows carry exactly them
      const buckets: V0PositionsRangeBucket[] = [
        '1-2',
        '3-10',
        '11-34',
        '35-50',
        '51-100',
        '101-300',
        '301+',
      ];
      const rowBuckets: V0PositionsRangeBucket[] = cpm.ranges.map((entry) => entry.range);
      expect(rowBuckets).toEqual(buckets);
      expect(cpm.ranges.map((entry) => entry.range)).toEqual([
        '1-2',
        '3-10',
        '11-34',
        '35-50',
        '51-100',
        '101-300',
        '301+',
      ]);
      // CPM-only optional fields are present for a CPM campaign
      expect(cpm.ranges[0].views).toBe(900);
      expect(cpm.ranges[0].viewsShare).toBe(15.25);
      expect(cpm.ranges[0].viewsNoBoost).toBe(100);
      expect(cpm.ranges[0].clicksShare).toBe(20.5);
      expect(cpm.ranges[0].ctr).toBe(3.1);
      // ...and absent for a CPC campaign
      expect(cpc.ranges[0].views).toBeUndefined();
      expect(cpc.ranges[0].viewsShare).toBeUndefined();
      expect(cpc.ranges[0].viewsNoBoost).toBeUndefined();
      expect(cpc.posMedianDiff).toBe(0);
    });

    it('should accept an empty rows array', async () => {
      mockClient.get.mockResolvedValue({ rows: [] });

      await expect(module.getV0Positions(params)).resolves.toEqual({ rows: [] });
    });

    it.each([
      [
        400,
        'ValidationError — StandardizedBatchError',
        () => new ValidationError('positions failed'),
      ],
      [
        401,
        'AuthenticationError — invalid token',
        () => new AuthenticationError('positions failed', 401),
      ],
      [
        403,
        'AuthenticationError — problem+json (Base token category / token type)',
        () => new AuthenticationError('positions failed', 403),
      ],
      [
        429,
        'RateLimitError — 10 req/min exceeded',
        () => new RateLimitError('positions failed', 1),
      ],
    ])('should propagate the %i error (%s)', async (_status, _label, makeError) => {
      mockClient.get.mockRejectedValue(makeError());

      await expect(module.getV0Positions(params)).rejects.toThrow(makeError());
      expect(mockClient.get).toHaveBeenCalledTimes(1);
    });

    it('registers the operation as readonly with category advert', () => {
      expect(operationMetadata['promotion.getV0Positions']).toEqual({
        readonly: true,
        category: 'advert',
        rateLimitKey: 'promotion.getV0Positions',
      });
      expect(isOperationReadonly('promotion.getV0Positions')).toBe(true);
      expect(getOperationRateLimitKey('promotion.getV0Positions')).toBe('promotion.getV0Positions');
      expect(getOperationCategory('promotion.getV0Positions')).toBe('advert');
      expect(getWriteOperations()).not.toContain('promotion.getV0Positions');
    });

    it('classifies the operation as a read by rate-limit key alone', () => {
      // Module methods pass rateLimitKey, not operationKey — classification must work from the key.
      expect(
        getOperationEffect('GET', positionsUrl, { rateLimitKey: 'promotion.getV0Positions' })
      ).toBe('read');
      expect(
        getOperationEffect('GET', positionsUrl, { operationKey: 'promotion.getV0Positions' })
      ).toBe('read');
    });

    it('publishes 10 req/min (6 s interval, burst 1) for the positions read', () => {
      expect(promotionRateLimits['promotion.getV0Positions'].window).toEqual({
        requests: 10,
        seconds: 60,
      });
      expect(promotionRateLimits['promotion.getV0Positions'].requestsPerMinute).toBe(10);
      expect(promotionRateLimits['promotion.getV0Positions'].intervalSeconds).toBe(6);
      expect(promotionRateLimits['promotion.getV0Positions'].burstLimit).toBe(1);
    });

    it('models no Basic token quota — Personal / Service tokens only', () => {
      expect(basicRateLimits.has('promotion.getV0Positions')).toBe(false);
    });

    it('does not apply a penalty multiplier to the positions key (none published by WB)', () => {
      expect(promotionRateLimits['promotion.getV0Positions'].penaltyMultiplier).toBeUndefined();
    });
  });
});

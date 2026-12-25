/**
 * TDD RED-PHASE Tests for EPIC 35: Promotion Code Quality
 *
 * Tests verify: JSDoc @example blocks use sdk.promotion.*, rate limit keys
 * wired for all methods, and @see links to official documentation are present.
 *
 * Re-aligned to the current surface (task-294): the RED phase listed the method names of
 * the v2 module. 17 of them were removed in v3.0.0 and `getAdvBudget` in v7.0.0 (CHANGELOG.md),
 * so the method list now pins the current public surface, and the rateLimitKey tests that
 * called a removed method are re-pointed to its documented successor with the exact key:
 *   getPromotionCount -> getCampaignCount  (GET /adv/v1/promotion/count)
 *   getAdvConfig      -> getV1Config       (GET /api/advert/v1/config)
 *   createAdvSaveAd   -> createCampaign    (POST /adv/v2/seacat/save-ad)
 *   getAdvBudget      -> postV2Budget      (POST /api/advert/v2/budget)
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { PromotionModule } from '../../src/modules/promotion';
import { promotionRateLimits } from '../../src/config/promotion-rate-limits';
import type { BaseClient } from '../../src/client/base-client';

/**
 * Public async methods of the module source with their JSDoc and body (task-397).
 * Structural checks only: TypeScript erases JSDoc, so the source file is the contract.
 */
function readPromotionMethods(): { name: string; doc: string; body: string }[] {
  const source = readFileSync(resolve(__dirname, '../../src/modules/promotion/index.ts'), 'utf8');
  const methodPattern =
    /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*\n\s*(?:public\s+)?async\s+([a-zA-Z0-9_]+)\s*(?:<[^(]*>)?\(/g;
  const matches = [...source.matchAll(methodPattern)];
  return matches.map((match, index) => {
    const bodyStart = (match.index ?? 0) + match[0].length;
    const bodyEnd = matches[index + 1]?.index ?? source.length;
    return { name: match[2] ?? '', doc: match[1] ?? '', body: source.slice(bodyStart, bodyEnd) };
  });
}

describe('EPIC 35: Promotion Code Quality', () => {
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

  describe('AC #1: JSDoc @example blocks use sdk.promotion.*', () => {
    it('all public methods should be callable functions', () => {
      const expectedMethods = [
        // Campaign management
        'getCampaignCount',
        'createCampaign',
        'getSupplierSubjects',
        'getSupplierNms',
        'getAdvDelete',
        'createAdvRename',
        'startCampaign',
        'pauseCampaign',
        'getAdvStop',
        'updateAuctionPlacement',
        'updateAuctionNm',
        'updateCampaignProducts',
        'getAdvCount',
        'getAdvAdverts',
        'getAdvAdvert',
        'getAdvertsV2',
        'getAdvertsV3',
        // Bids
        'getV1Config',
        'getBidsMinV2',
        'getBidsRecommendations',
        'updateBids',
        'getRecommendationsList',
        'setRecommendations',
        'getAutobidSettings',
        'manageAutobidder',
        'getV0Positions',
        // Finance
        'getAdvBalance',
        'postV2Budget',
        'createBudgetDeposit',
        'getAdvUpd',
        'getAdvPayments',
        'getV0DailyLimits',
        'putV0DailyLimits',
        // Search clusters and minus phrases
        'getNormqueryStats',
        'getNormqueryList',
        'getNormqueryStatsV1',
        'getNormqueryBids',
        'setNormqueryBids',
        'deleteNormqueryBids',
        'postV1NormqueryBids',
        'getNormqueryMinus',
        'setNormqueryMinus',
        'getMinusPhrases',
        'setMinusPhrases',
        'getSearchClusterStats',
        // Statistics
        'getAdvFullstats',
        'getAdvV4Fullstats',
        'createAdvStat',
        'getMediaCampaignsStats',
        'getMediaGroupsStats',
        'getMediaCreativesStats',
        // WB promotions calendar
        'getCalendarPromotions',
        'getPromotionsDetails',
        'getPromotionsNomenclatures',
        'createPromotionsUpload',
        'uploadPromotionProducts',
      ];

      for (const method of expectedMethods) {
        expect(typeof (module as unknown as Record<string, unknown>)[method], method).toBe(
          'function'
        );
      }
    });

    it('methods removed in v3.0.0 / v7.0.0 are no longer on the module', () => {
      const removedMethods = [
        // v3.0.0
        'getPromotionCount',
        'createPromotionAdvert',
        'getAdvConfig',
        'createBidsMin',
        'createAdvSaveAd',
        'createSeacatSaveAd',
        'createSupplierNm',
        'getAdvStart',
        'getAdvPause',
        'updateAdvBid',
        'getSearchSetPlus',
        'createSearchSetPlu',
        'createSearchSetExcluded',
        'getAutoGetnmtoadd',
        'createAdvFullstat',
        'getAutoStatWords',
        'getStatWords',
        // v7.0.0
        'getAdvBudget',
      ];

      for (const method of removedMethods) {
        expect((module as unknown as Record<string, unknown>)[method], method).toBeUndefined();
      }
    });

    it('all @example blocks reference sdk.promotion.* not sdk.general.*', () => {
      const methods = readPromotionMethods();
      expect(methods.length).toBeGreaterThan(50);
      for (const { name, doc } of methods) {
        if (!doc.includes('@example')) continue;
        const example = doc.slice(doc.indexOf('@example'));
        expect(example, name).not.toMatch(/sdk\.general\./);
        expect(example, name).toContain(`sdk.promotion.${name}(`);
      }
    });
  });

  describe('AC #2: Rate limit keys wired for all methods', () => {
    it('should pass rateLimitKey for getCampaignCount()', async () => {
      mockClient.get.mockResolvedValue({ adverts: null, all: 0 });
      await module.getCampaignCount();
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v1/promotion/count',
        { rateLimitKey: 'promotion.getCampaignCount' }
      );
      expect(promotionRateLimits).toHaveProperty(['promotion.getCampaignCount']);
    });

    it('should pass rateLimitKey for getV1Config()', async () => {
      mockClient.get.mockResolvedValue({});
      await module.getV1Config();
      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v1/config',
        { rateLimitKey: 'promotion.v1Config' }
      );
      expect(promotionRateLimits).toHaveProperty(['promotion.v1Config']);
    });

    it('should pass rateLimitKey for createCampaign()', async () => {
      const request = {
        name: 'My Campaign',
        nms: [12345678, 87654321],
        bid_type: 'manual' as const,
        payment_type: 'cpm' as const,
        placement_types: ['search' as const, 'recommendation' as const],
      };
      mockClient.post.mockResolvedValue(1234567);
      await module.createCampaign(request);
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v2/seacat/save-ad',
        request,
        { rateLimitKey: 'promotion.createCampaign' }
      );
      expect(promotionRateLimits).toHaveProperty(['promotion.createCampaign']);
    });

    it('should pass rateLimitKey for getAdvBalance()', async () => {
      mockClient.get.mockResolvedValue({});
      await module.getAdvBalance();
      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });

    it('should pass rateLimitKey for postV2Budget()', async () => {
      const request = { advertIds: [1234567, 7654321] };
      mockClient.post.mockResolvedValue({ adverts: [] });
      await module.postV2Budget(request);
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v2/budget',
        request,
        { rateLimitKey: 'promotion.v2Budget' }
      );
      expect(promotionRateLimits).toHaveProperty(['promotion.v2Budget']);
    });

    it('should pass rateLimitKey for getAdvUpd()', async () => {
      mockClient.get.mockResolvedValue([]);
      await module.getAdvUpd();
      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });

    it('should pass rateLimitKey for getAdvPayments()', async () => {
      mockClient.get.mockResolvedValue([]);
      await module.getAdvPayments();
      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });

    it('should pass rateLimitKey for getCalendarPromotions()', async () => {
      mockClient.get.mockResolvedValue({});
      await module.getCalendarPromotions({
        startDateTime: '2025-01-01',
        endDateTime: '2025-01-31',
        allPromo: true,
      });
      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });

    it('all promotion methods pass rateLimitKey to BaseClient', () => {
      let calls = 0;
      for (const { name, body } of readPromotionMethods()) {
        const segments = body.split(/this\.client\.(?:get|post|put|patch|delete)\b/).slice(1);
        for (const segment of segments) {
          calls++;
          const key = /rateLimitKey:\s*'([^']+)'/.exec(segment)?.[1];
          expect(key, name).toBeDefined();
          expect(promotionRateLimits, `${name}: ${String(key)}`).toHaveProperty([key ?? '']);
        }
      }
      expect(calls).toBeGreaterThan(50);
    });
  });

  describe('AC #3: @see links to official documentation', () => {
    it('all methods have @see links to dev.wildberries.ru documentation', () => {
      const methods = readPromotionMethods();
      const missing = methods
        .filter(({ doc }) => !/@see \{@link https:\/\/dev\.wildberries\.ru\//.test(doc))
        .map(({ name }) => name);
      expect(missing).toEqual([]);
    });
  });
});

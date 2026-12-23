/**
 * TDD RED-PHASE Tests for EPIC 34: Promotion New Endpoints
 *
 * Tests verify: the search cluster ("Поисковые кластеры") endpoints are implemented,
 * statistics endpoints from split YAML files are consolidated,
 * and all new Swagger paths have corresponding SDK methods.
 *
 * Re-aligned to the current surface (task-294): the RED phase guessed a single
 * `getSearchClusters()` on `/adv/v2/search-clusters`. That method and URL never existed —
 * EPIC 34 shipped the search cluster endpoints as six `/adv/v0/normquery/*` methods
 * (docs/epics/EPIC_34_PROMOTION_NEW_ENDPOINTS.md), which AC #1 now pins.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PromotionModule } from '../../src/modules/promotion';
import type { BaseClient } from '../../src/client/base-client';

describe('EPIC 34: Promotion New Endpoints', () => {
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

  describe('AC #1: Search cluster (normquery) methods', () => {
    const cluster = { advert_id: 1825035, nm_id: 983512347, norm_query: 'Фраза 1' };
    const item = { advert_id: 1825035, nm_id: 983512347 };

    /** method, HTTP verb, URL path, rateLimitKey, argument, request body the client must receive */
    const searchClusterEndpoints = [
      {
        method: 'getNormqueryStats',
        verb: 'post',
        path: '/adv/v0/normquery/stats',
        rateLimitKey: 'promotion.normqueryStats',
        input: { from: '2026-02-01', to: '2026-02-09', items: [item] },
        body: { from: '2026-02-01', to: '2026-02-09', items: [item] },
      },
      {
        method: 'getNormqueryBids',
        verb: 'post',
        path: '/adv/v0/normquery/get-bids',
        rateLimitKey: 'promotion.normqueryGetBids',
        input: { items: [item] },
        body: { items: [item] },
      },
      {
        method: 'setNormqueryBids',
        verb: 'post',
        path: '/adv/v0/normquery/bids',
        rateLimitKey: 'promotion.normquerySetBids',
        input: { bids: [{ ...cluster, bid: 700 }] },
        body: { bids: [{ ...cluster, bid: 700 }] },
      },
      {
        method: 'deleteNormqueryBids',
        verb: 'delete',
        path: '/adv/v0/normquery/bids',
        rateLimitKey: 'promotion.normqueryDeleteBids',
        // a `bid` carried over from a set-bids payload is dropped: delete identifies clusters only
        input: { bids: [{ ...cluster, bid: 700 }] },
        body: { bids: [cluster] },
      },
      {
        method: 'getNormqueryMinus',
        verb: 'post',
        path: '/adv/v0/normquery/get-minus',
        rateLimitKey: 'promotion.normqueryGetMinus',
        input: { items: [item] },
        body: { items: [item] },
      },
      {
        method: 'setNormqueryMinus',
        verb: 'post',
        path: '/adv/v0/normquery/set-minus',
        rateLimitKey: 'promotion.normquerySetMinus',
        input: { advert_id: 1825035, nm_id: 983512347, norm_queries: ['Фраза 1', 'Фраза 2'] },
        body: { advert_id: 1825035, nm_id: 983512347, norm_queries: ['Фраза 1', 'Фраза 2'] },
      },
    ] as const;

    it('should have the six search cluster (normquery) methods', () => {
      const moduleRecord = module as unknown as Record<string, unknown>;
      for (const { method } of searchClusterEndpoints) {
        expect(typeof moduleRecord[method], method).toBe('function');
      }
    });

    it.each(searchClusterEndpoints)(
      'should call correct URL for search clusters: $method -> $verb $path',
      async ({ method, verb, path, rateLimitKey, input, body }) => {
        const moduleRecord = module as unknown as Record<
          string,
          (data: unknown) => Promise<unknown>
        >;

        await moduleRecord[method](input);

        expect(mockClient[verb]).toHaveBeenCalledTimes(1);
        expect(mockClient[verb]).toHaveBeenCalledWith(
          `https://advert-api.wildberries.ru${path}`,
          body,
          { rateLimitKey }
        );
      }
    );
  });

  describe('AC #2: New statistics endpoints consolidated', () => {
    it('should have getAdvFullstats (v3) method', () => {
      // This method already exists but should use consolidated statistics YAML
      expect(typeof module.getAdvFullstats).toBe('function');
    });

    it('getAdvFullstats should call GET /adv/v3/fullstats', async () => {
      mockClient.get.mockResolvedValue([]);
      await module.getAdvFullstats({
        ids: '123',
        beginDate: '2025-01-01',
        endDate: '2025-01-31',
      });
      expect(mockClient.get).toHaveBeenCalledWith(
        expect.stringContaining('/adv/v3/fullstats'),
        expect.anything()
      );
    });

    it.todo(
      'statistics endpoints from split YAML files are consolidated into single statistika.yaml'
    );
  });

  describe('AC #3: New poiskovye-klastery endpoints', () => {
    it.todo('search cluster endpoints from poiskovye-klastery.yaml are implemented');
  });

  describe('AC #4: Total endpoint count matches Swagger', () => {
    it('should have all promotion methods from consolidated Swagger', () => {
      const methods = Object.getOwnPropertyNames(Object.getPrototypeOf(module)).filter(
        (m) =>
          m !== 'constructor' &&
          typeof (module as unknown as Record<string, unknown>)[m] === 'function'
      );
      // The consolidated Swagger should have more endpoints than currently implemented
      // After adding search clusters and consolidating statistics
      expect(methods.length).toBeGreaterThanOrEqual(35);
    });
  });
});

/**
 * Promotion: retry classification of every current method, pinned (task-297).
 *
 * The transport decides whether a failed request may be retried from three independent
 * lists: the `operationMetadata` registry (looked up by `rateLimitKey`), the read-only
 * POST allowlist and the mutating GET path list. This file pins the result for each
 * `PromotionModule` method and guards the registry against drifting away from the module:
 * a method added, renamed or removed without a registry decision fails here.
 */
import { readFileSync } from 'node:fs';
import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { beforeAll, afterAll, describe, expect, it, vi } from 'vitest';
import { BaseClient } from '../../../src/client/base-client';
import {
  getOperationEffect,
  type HttpMethod,
  type OperationEffect,
} from '../../../src/client/operation-effect';
import type { RateLimiter } from '../../../src/client/rate-limiter';
import { isOperationReadonly, operationMetadata } from '../../../src/config/operation-metadata';
import { RATE_LIMIT_ALIASES } from '../../../src/config/rate-limits';
import { promotionRateLimits } from '../../../src/config/promotion-rate-limits';
import { NetworkError } from '../../../src/errors';
import { PromotionModule } from '../../../src/modules/promotion';

interface Row {
  /** `PromotionModule` method name */
  method: string;
  verb: HttpMethod;
  path: string;
  /** Key the method passes to the client */
  rateLimitKey: string;
  /** Registry key whose entry carries that `rateLimitKey` */
  registryKey: string;
  effect: OperationEffect;
  /** Smallest argument list that gets the method to its HTTP call */
  args: unknown[];
}

function row(
  method: string,
  verb: HttpMethod,
  path: string,
  rateLimitKey: string,
  effect: OperationEffect,
  args: unknown[] = [],
  registryMethod: string = method
): Row {
  return {
    method,
    verb,
    path,
    rateLimitKey: `promotion.${rateLimitKey}`,
    registryKey: `promotion.${registryMethod}`,
    effect,
    args,
  };
}

const period = { beginDate: '2026-01-01', endDate: '2026-01-02' };
const cluster = { advert_id: 1, nm_id: 1 };

/** Every public method of `PromotionModule`, in source order. */
const METHODS: Row[] = [
  row('getAdvDelete', 'GET', '/adv/v0/delete', 'advDelete', 'write', [{ id: 1 }]),
  row('createAdvRename', 'POST', '/adv/v0/rename', 'postAdvRename', 'write', [
    { advertId: 1, name: 'x' },
  ]),
  row('getAdvStop', 'GET', '/adv/v0/stop', 'advStop', 'write', [{ id: 1 }]),
  row(
    'updateAuctionPlacement',
    'PUT',
    '/adv/v0/auction/placements',
    'putAdvAuctionPlacements',
    'write',
    [{ placements: [] }]
  ),
  row('getAdvBalance', 'GET', '/adv/v1/balance', 'advBalance', 'read'),
  row('postV2Budget', 'POST', '/api/advert/v2/budget', 'v2Budget', 'read', [{ ids: [1] }]),
  row('createBudgetDeposit', 'POST', '/adv/v1/budget/deposit', 'postAdvBudgetDeposit', 'write', [
    { sum: 1000, type: 1, return: false },
    { id: 1 },
  ]),
  row('getAdvUpd', 'GET', '/adv/v1/upd', 'advUpd', 'read', [
    { from: '2026-01-01', to: '2026-01-02' },
  ]),
  row('getAdvPayments', 'GET', '/adv/v1/payments', 'advPayments', 'read', [
    { from: '2026-01-01', to: '2026-01-02' },
  ]),
  row('updateAuctionNm', 'PATCH', '/adv/v0/auction/nms', 'patchAdvAuctionNms', 'write', [
    { nms: [] },
  ]),
  row('getAdvCount', 'GET', '/adv/v1/count', 'advCount', 'read'),
  row('getAdvAdverts', 'GET', '/adv/v1/adverts', 'advAdverts', 'read'),
  row('getAdvAdvert', 'GET', '/adv/v1/advert', 'advAdvert', 'read', [{ id: 1 }]),
  row('getAdvV4Fullstats', 'GET', '/api/advert/v4/fullstats', 'advV4Fullstats', 'read', [
    { advertIds: [1], nmIds: [1], ...period },
  ]),
  row(
    'getMediaCampaignsStats',
    'POST',
    '/advert/v1/media/campaigns/stats',
    'mediaCampaignsStats',
    'read',
    [{ advertIds: [1], ...period }]
  ),
  row('getMediaGroupsStats', 'POST', '/advert/v1/media/groups/stats', 'mediaGroupsStats', 'read', [
    { advertIds: [1], ...period },
  ]),
  row(
    'getMediaCreativesStats',
    'POST',
    '/advert/v1/media/creatives/stats',
    'mediaCreativesStats',
    'read',
    [{ advertIds: [1], ...period }]
  ),
  row('getCalendarPromotions', 'GET', '/api/v1/calendar/promotions', 'calendarPromotions', 'read', [
    { startDateTime: '2026-01-01T00:00:00Z', endDateTime: '2026-01-02T00:00:00Z', allPromo: true },
  ]),
  row(
    'getPromotionsDetails',
    'GET',
    '/api/v1/calendar/promotions/details',
    'calendarPromotionsDetails',
    'read',
    [{ promotionIDs: '1' }]
  ),
  row(
    'getPromotionsNomenclatures',
    'GET',
    '/api/v1/calendar/promotions/nomenclatures',
    'calendarPromotionsNomenclatures',
    'read',
    [{ promotionID: 1, inAction: true }]
  ),
  row(
    'createPromotionsUpload',
    'POST',
    '/api/v1/calendar/promotions/upload',
    'postCalendarPromotionsUpload',
    'write',
    [{ data: { promotionID: 1, uploadNow: true, nomenclatures: [1] } }]
  ),
  row(
    'uploadPromotionProducts',
    'POST',
    '/api/v1/calendar/promotions/upload',
    'postCalendarPromotionsUpload',
    'write',
    [{ data: { promotionID: 1, uploadNow: true, nomenclatures: [1] } }]
  ),
  row('getNormqueryStats', 'POST', '/adv/v0/normquery/stats', 'normqueryStats', 'read', [
    { from: '2026-01-01', to: '2026-01-02', items: [cluster] },
  ]),
  row('getNormqueryList', 'POST', '/adv/v0/normquery/list', 'getNormqueryList', 'read', [
    { items: [{ advertId: 1, nmId: 1 }] },
  ]),
  row('getNormqueryStatsV1', 'POST', '/adv/v1/normquery/stats', 'getNormqueryStatsV1', 'read', [
    { from: '2026-01-01', to: '2026-01-02', items: [{ advertId: 1, nmId: 1 }] },
  ]),
  row('getNormqueryBids', 'POST', '/adv/v0/normquery/get-bids', 'normqueryGetBids', 'read', [
    { items: [cluster] },
  ]),
  row('setNormqueryBids', 'POST', '/adv/v0/normquery/bids', 'normquerySetBids', 'write', [
    { bids: [{ ...cluster, norm_query: 'x', bid: 1000 }] },
  ]),
  row('deleteNormqueryBids', 'DELETE', '/adv/v0/normquery/bids', 'normqueryDeleteBids', 'write', [
    { bids: [{ ...cluster, norm_query: 'x', bid: 1000 }] },
  ]),
  row('getV1Config', 'GET', '/api/advert/v1/config', 'v1Config', 'read'),
  row('postV1NormqueryBids', 'POST', '/api/advert/v1/normquery/bids', 'v1NormqueryBids', 'write', [
    { bids: [{ advertId: 1, nmId: 1, normQuery: 'x', bidMinorUnits: 1000 }] },
  ]),
  row('getNormqueryMinus', 'POST', '/adv/v0/normquery/get-minus', 'normqueryGetMinus', 'read', [
    { items: [cluster] },
  ]),
  row('setNormqueryMinus', 'POST', '/adv/v0/normquery/set-minus', 'normquerySetMinus', 'write', [
    { ...cluster, norm_queries: ['x'] },
  ]),
  row('getAdvertsV3', 'GET', '/api/advert/v3/adverts', 'advertsV3', 'read'),
  row('getBidsMinV2', 'POST', '/api/advert/v1/bids/min', 'bidsMinV1', 'read', [
    { advert_id: 1, nm_ids: [1], payment_type: 'cpm', placement_types: ['search'] },
  ]),
  row(
    'getBidsRecommendations',
    'GET',
    '/api/advert/v0/bids/recommendations',
    'getBidsRecommendations',
    'read',
    [{ advertId: 1, nmId: 1 }]
  ),
  row('getCampaignCount', 'GET', '/adv/v1/promotion/count', 'getCampaignCount', 'read'),
  row('createCampaign', 'POST', '/adv/v2/seacat/save-ad', 'createCampaign', 'write', [
    { name: 'x', nms: [1], bid_type: 'manual', payment_type: 'cpm' },
  ]),
  row('getSupplierSubjects', 'GET', '/adv/v1/supplier/subjects', 'getSupplierSubjects', 'read'),
  row('getSupplierNms', 'POST', '/adv/v2/supplier/nms', 'getSupplierNms', 'read', [[1]]),
  row('startCampaign', 'GET', '/adv/v0/start', 'startCampaign', 'write', [1]),
  row('pauseCampaign', 'GET', '/adv/v0/pause', 'pauseCampaign', 'write', [1]),
  row('getMinusPhrases', 'POST', '/adv/v0/normquery/get-minus', 'getMinusPhrases', 'read', [
    { items: [cluster] },
  ]),
  row('setMinusPhrases', 'POST', '/adv/v0/normquery/set-minus', 'setMinusPhrases', 'write', [
    { ...cluster, norm_queries: ['x'] },
  ]),
  row('getSearchClusterStats', 'POST', '/adv/v0/normquery/stats', 'getSearchClusterStats', 'read', [
    { from: '2026-01-01', to: '2026-01-02', items: [cluster] },
  ]),
  row('updateBids', 'PATCH', '/api/advert/v1/bids', 'updateBids', 'write', [{ bids: [] }]),
  row('updateCampaignProducts', 'PATCH', '/adv/v0/auction/nms', 'updateCampaignProducts', 'write', [
    { campaigns: [{ advert_id: 1, add_nms: [1], delete_nms: [] }] },
  ]),
  row(
    'getRecommendationsList',
    'POST',
    '/api/content/v1/recommendations/list',
    'getRecommendationsList',
    'read',
    [{ nmIds: [1] }]
  ),
  row(
    'setRecommendations',
    'POST',
    '/api/content/v1/recommendations/set',
    'setRecommendations',
    'write',
    [{ data: [] }]
  ),
  row('getV0DailyLimits', 'GET', '/api/advert/v0/daily-limits', 'getV0DailyLimits', 'read', [[1]]),
  row('putV0DailyLimits', 'PUT', '/api/advert/v0/daily-limits', 'putV0DailyLimits', 'write', [
    { dailyLimits: [{ advertId: 1, dailyLimit: 100000 }] },
  ]),
  // The two autobidder entries are keyed by the rate limit name, not by the method name.
  row(
    'getAutobidSettings',
    'GET',
    '/api/advert/v0/autobid',
    'getV0Autobid',
    'read',
    ['1'],
    'getV0Autobid'
  ),
  row(
    'manageAutobidder',
    'PUT',
    '/api/advert/v0/autobid',
    'putV0Autobid',
    'write',
    [{ settings: [{ advertId: 1, enabled: false }] }],
    'putV0Autobid'
  ),
  row('getV0Positions', 'GET', '/api/advert/v0/positions', 'getV0Positions', 'read', [
    { advertIds: [1], nmIds: [1], ...period },
  ]),
];

/**
 * Written by hand, independently of the table: every method that changes cabinet state.
 * None of them may ever be classified `read` — a retried write can repeat a deposit,
 * a bid or a campaign creation.
 */
const STATE_CHANGING = [
  'createAdvRename',
  'createBudgetDeposit',
  'createCampaign',
  'createPromotionsUpload',
  'uploadPromotionProducts',
  'deleteNormqueryBids',
  'getAdvDelete',
  'getAdvStop',
  'manageAutobidder',
  'pauseCampaign',
  'postV1NormqueryBids',
  'putV0DailyLimits',
  'setMinusPhrases',
  'setNormqueryBids',
  'setNormqueryMinus',
  'setRecommendations',
  'startCampaign',
  'updateAuctionNm',
  'updateAuctionPlacement',
  'updateBids',
  'updateCampaignProducts',
];

/**
 * Registry keys for removed methods: those removed before v3.1.0, and the three
 * WB-disabled methods 9.0.0 removed (task-416). They stay in the public registry
 * with the values they had, so `operationMetadata['promotion.<old>']` keeps answering.
 */
const HISTORICAL: Record<string, { readonly: boolean; rateLimitKey: string }> = {
  'promotion.getPromotionCount': { readonly: true, rateLimitKey: 'promotion.advPromotionCount' },
  'promotion.createPromotionAdvert': {
    readonly: true,
    rateLimitKey: 'promotion.postAdvPromotionAdverts',
  },
  'promotion.getAdvConfig': { readonly: true, rateLimitKey: 'promotion.advConfig' },
  'promotion.createBidsMin': { readonly: true, rateLimitKey: 'promotion.postAdvBidsMin' },
  'promotion.createAdvSaveAd': { readonly: false, rateLimitKey: 'promotion.postAdvSaveAd' },
  'promotion.createSeacatSaveAd': {
    readonly: false,
    rateLimitKey: 'promotion.postAdvSeacatSaveAd',
  },
  'promotion.createSupplierNm': { readonly: true, rateLimitKey: 'promotion.postAdvSupplierNms' },
  'promotion.getAdvStart': { readonly: false, rateLimitKey: 'promotion.advStart' },
  'promotion.getAdvPause': { readonly: false, rateLimitKey: 'promotion.advPause' },
  'promotion.updateAdvBid': { readonly: false, rateLimitKey: 'promotion.patchAdvBids' },
  'promotion.getSearchSetPlus': { readonly: false, rateLimitKey: 'promotion.advSearchSetPlus' },
  'promotion.createSearchSetPlu': {
    readonly: false,
    rateLimitKey: 'promotion.postAdvSearchSetPlus',
  },
  'promotion.createSearchSetExcluded': {
    readonly: false,
    rateLimitKey: 'promotion.postAdvSearchSetExcluded',
  },
  'promotion.getAutoGetnmtoadd': { readonly: true, rateLimitKey: 'promotion.advAutoGetnmtoadd' },
  'promotion.createAdvFullstat': { readonly: true, rateLimitKey: 'promotion.postAdvFullstats' },
  'promotion.getAutoStatWords': { readonly: true, rateLimitKey: 'promotion.advAutoStatWords' },
  'promotion.getStatWords': { readonly: true, rateLimitKey: 'promotion.advStatWords' },
  // Removed in 9.0.0 (task-416)
  'promotion.getAdvFullstats': { readonly: true, rateLimitKey: 'promotion.advFullstats' },
  'promotion.createAdvStat': { readonly: true, rateLimitKey: 'promotion.postAdvStats' },
  'promotion.getAdvertsV2': { readonly: true, rateLimitKey: 'promotion.advertsV2' },
};

type AnyMethod = (...args: unknown[]) => Promise<unknown>;

function callMethod(module: PromotionModule, row: Row): Promise<unknown> {
  const methods = module as unknown as Record<string, AnyMethod>;
  return methods[row.method](...row.args);
}

/** Records the verb, URL and request options of the one HTTP call a method makes. */
function recordingClient() {
  const calls: { verb: HttpMethod; url: string; rateLimitKey: unknown }[] = [];
  const record =
    (verb: HttpMethod, optionsIndex: 1 | 2) =>
    (...args: unknown[]): Promise<unknown> => {
      const options = args[optionsIndex] as { rateLimitKey?: unknown } | undefined;
      calls.push({ verb, url: String(args[0]), rateLimitKey: options?.rateLimitKey });
      return Promise.resolve({});
    };
  const client = {
    get: record('GET', 1),
    post: record('POST', 2),
    put: record('PUT', 2),
    patch: record('PATCH', 2),
    delete: record('DELETE', 2),
  };
  return { calls, client: client as unknown as BaseClient };
}

const byMethod = new Map(METHODS.map((r) => [r.method, r]));
const sorted = (values: Iterable<string>): string[] => [...values].sort();

describe('Promotion retry classification (task-297)', () => {
  beforeAll(() => {
    // Deprecated methods warn once on first use; the table calls every method.
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });
  afterAll(() => {
    vi.restoreAllMocks();
  });

  describe('every current method', () => {
    it.each(METHODS)('$method sends $verb $path with $rateLimitKey and is a $effect', async (r) => {
      const { calls, client } = recordingClient();
      await callMethod(new PromotionModule(client), r).catch(() => undefined);

      expect(calls).toHaveLength(1);
      const [call] = calls;
      expect(call.verb).toBe(r.verb);
      expect(new URL(call.url).pathname).toBe(r.path);
      expect(call.rateLimitKey).toBe(r.rateLimitKey);

      // What the transport decides for exactly this call.
      expect(getOperationEffect(call.verb, call.url, { rateLimitKey: r.rateLimitKey })).toBe(
        r.effect
      );
    });

    it.each(METHODS)('$method is backed by registry entry $registryKey', (r) => {
      const entry = operationMetadata[r.registryKey];

      expect(entry, `no operationMetadata entry for ${r.registryKey}`).toBeDefined();
      expect(entry.rateLimitKey).toBe(r.rateLimitKey);
      expect(entry.readonly).toBe(r.effect === 'read');
      expect(isOperationReadonly(r.registryKey)).toBe(r.effect === 'read');
    });

    it.each(METHODS)(
      '$method gets the same answer from the registry alone, without the URL heuristics',
      (r) => {
        // Neither the mutating GET path list nor the read-only POST allowlist can match here.
        const neutralUrl = 'https://api.example.test/resource';

        expect(getOperationEffect(r.verb, neutralUrl, { operationKey: r.registryKey })).toBe(
          r.effect
        );
        if (r.effect === 'write') {
          expect(getOperationEffect(r.verb, neutralUrl, { rateLimitKey: r.rateLimitKey })).toBe(
            'write'
          );
        }
      }
    );
  });

  describe('state-changing methods are never retry-safe', () => {
    it('the hand-written list and the table agree on which methods write', () => {
      const writes = METHODS.filter((r) => r.effect === 'write').map((r) => r.method);

      expect(sorted(writes)).toEqual(sorted(STATE_CHANGING));
    });

    it.each(STATE_CHANGING)('%s is a write for the transport and in the registry', (method) => {
      const r = byMethod.get(method);
      if (!r) throw new Error(`${method} is missing from the table`);
      const url = `https://advert-api.wildberries.ru${r.path}`;

      expect(getOperationEffect(r.verb, url, { rateLimitKey: r.rateLimitKey })).toBe('write');
      expect(getOperationEffect(r.verb, url, { operationKey: r.registryKey })).toBe('write');
      expect(operationMetadata[r.registryKey].readonly).toBe(false);
      expect(isOperationReadonly(r.registryKey)).toBe(false);
    });
  });

  describe.each(['createPromotionsUpload', 'uploadPromotionProducts'])(
    '%s (task-392)',
    (method) => {
      it('uses the shared calendar quota', () => {
        const key = 'promotion.postCalendarPromotionsUpload';
        expect(operationMetadata['promotion.' + method]).toEqual({
          category: 'discountsandprices',
          readonly: false,
          rateLimitKey: key,
        });
        expect(RATE_LIMIT_ALIASES.get(key)).toBe('promotion.calendarPromotions');
      });

      // The full method table below covers a single dispatch after 503 by default.
      it.each([
        { failure: 'network', config: {}, attempts: 1 },
        { failure: 429, config: {}, attempts: 2 },
        { failure: 503, config: { retryWrites: true }, attempts: 2 },
      ])(
        'dispatches $attempts time(s) after $failure with $config',
        async ({ failure, config, attempts }) => {
          const row = byMethod.get(method);
          if (!row) throw new Error('Missing calendar upload fixture');
          const client = new BaseClient({
            apiKey: 'sdk01-synthetic',
            logLevel: 'error',
            retryConfig: { maxRetries: 1, retryDelay: 0, ...config },
          });
          const mock = new MockAdapter((client as unknown as { axios: AxiosInstance }).axios);
          const response = { data: { uploadID: 42 } };
          if (typeof failure === 'number') {
            mock.onPost().replyOnce(failure, {}, { 'Retry-After': '0' });
          } else {
            mock.onPost().networkErrorOnce();
          }
          mock.onPost().reply(200, response);

          const result = callMethod(new PromotionModule(client), row);
          if (attempts === 1) {
            await expect(result).rejects.toBeInstanceOf(NetworkError);
          } else {
            await expect(result).resolves.toEqual(response);
            expect(mock.history.post[1]?.data).toEqual(mock.history.post[0].data);
          }
          expect(mock.history.post).toHaveLength(attempts);
        }
      );
    }
  );

  describe('through the real client: 503 then 200', () => {
    it.each(METHODS)('$method is dispatched as a $effect', async (r) => {
      const client = new BaseClient({
        apiKey: 'sdk01-synthetic',
        logLevel: 'error',
        retryConfig: { maxRetries: 1, retryDelay: 0 },
      });
      const internals = client as unknown as { axios: AxiosInstance; rateLimiter: RateLimiter };
      const mock = new MockAdapter(internals.axios);
      // Isolate retry classification from the endpoint's production quota.
      internals.rateLimiter.configure(r.rateLimitKey, { requestsPerMinute: 6000 });
      mock.onAny().replyOnce(503).onAny().reply(200, {});

      const outcome = callMethod(new PromotionModule(client), r);
      if (r.effect === 'write') {
        await expect(outcome).rejects.toMatchObject({ statusCode: 503 });
      } else {
        await outcome.catch(() => undefined);
      }

      const verb = r.verb.toLowerCase() as Lowercase<HttpMethod>;
      expect(mock.history[verb]).toHaveLength(r.effect === 'write' ? 1 : 2);
    });
  });

  describe('drift guard', () => {
    const moduleSource = readFileSync(
      new URL('../../../src/modules/promotion/index.ts', import.meta.url),
      'utf-8'
    );
    const registryKeys = Object.keys(operationMetadata).filter((k) => k.startsWith('promotion.'));

    it('the table lists every method of PromotionModule', () => {
      const methods = Object.getOwnPropertyNames(PromotionModule.prototype).filter(
        (name) => name !== 'constructor'
      );

      expect(
        sorted(METHODS.map((r) => r.method)),
        'a PromotionModule method was added or removed: update the table in this file ' +
          'and src/config/operation-metadata.ts'
      ).toEqual(sorted(methods));
    });

    it('every rateLimitKey in the module source resolves to a registry entry', () => {
      const used = new Set(
        [...moduleSource.matchAll(/rateLimitKey:\s*'([^']+)'/g)].map((match) => match[1])
      );
      const registered = new Set(registryKeys.map((k) => operationMetadata[k].rateLimitKey));
      const unregistered = sorted(used).filter((key) => !registered.has(key));

      expect(used.size).toBeGreaterThan(0);
      expect(
        unregistered,
        'these rateLimitKey values have no operationMetadata entry, so retry classification ' +
          'falls back to heuristics'
      ).toEqual([]);
      expect(sorted(used)).toEqual(sorted(new Set(METHODS.map((r) => r.rateLimitKey))));
    });

    it('the registry holds the current methods and the historical keys, nothing else', () => {
      const expected = new Set([...METHODS.map((r) => r.registryKey), ...Object.keys(HISTORICAL)]);

      expect(sorted(registryKeys)).toEqual(sorted(expected));
    });

    it('getSupplierSubjects uses its own key; the old supplier quota is gone (task-420)', () => {
      expect('promotion.advSupplierSubjects' in promotionRateLimits).toBe(false);
      expect(operationMetadata['promotion.getSupplierSubjects'].rateLimitKey).toBe(
        'promotion.getSupplierSubjects'
      );
    });

    it('no historical key keeps a rate limit entry (9.0.0 removed them; task-420)', () => {
      for (const [key, pinned] of Object.entries(HISTORICAL)) {
        expect(pinned.rateLimitKey in promotionRateLimits, key).toBe(false);
      }
    });

    it('historical keys keep their values and share no rateLimitKey with a current method', () => {
      const current = new Set(METHODS.map((r) => r.rateLimitKey));

      for (const [key, pinned] of Object.entries(HISTORICAL)) {
        expect(operationMetadata[key], key).toEqual({ ...pinned, category: 'advert' });
        expect(current.has(pinned.rateLimitKey), key).toBe(false);
      }
      expect(Object.keys(HISTORICAL)).toHaveLength(20);
    });

    it('no rateLimitKey in the whole registry is shared by a read and a write', () => {
      // The transport looks entries up by rateLimitKey; a shared key would make the
      // answer depend on declaration order.
      const seen = new Map<string, boolean>();
      const conflicts: string[] = [];
      for (const [key, entry] of Object.entries(operationMetadata)) {
        const previous = seen.get(entry.rateLimitKey);
        if (previous !== undefined && previous !== entry.readonly) conflicts.push(key);
        seen.set(entry.rateLimitKey, entry.readonly);
      }

      expect(conflicts).toEqual([]);
    });
  });
});

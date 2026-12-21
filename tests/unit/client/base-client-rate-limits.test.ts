import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import type { MockInstance } from 'vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BaseClient } from '../../../src/client/base-client';
import type { RateLimiter } from '../../../src/client/rate-limiter';
import type { SDKConfig } from '../../../src/config';
import { MetaValidationFailError } from '../../../src/errors/meta-validation-fail-error';
import { OrdersFbwModule } from '../../../src/modules/orders-fbw';
import { OrdersFbsModule } from '../../../src/modules/orders-fbs';
import { ProductsModule } from '../../../src/modules/products';
import { PromotionModule } from '../../../src/modules/promotion';

function setup(config: Partial<SDKConfig> = {}) {
  const client = new BaseClient({
    apiKey: 'sdk-rate-limits-synthetic',
    logLevel: 'error',
    retryConfig: { maxRetries: 0 },
    ...config,
  });
  const { axios, rateLimiter } = client as unknown as {
    axios: AxiosInstance;
    rateLimiter: RateLimiter;
  };
  return {
    client,
    mock: new MockAdapter(axios),
    limiter: rateLimiter,
    promotion: new PromotionModule(client),
  };
}

const advert = 'https://advert-api.wildberries.ru';
const items = [{ advert_id: 1, nm_id: 2 }];
const minus = { ...items[0], norm_queries: ['example'] };
const stats = { from: '2026-11-01', to: '2026-11-02', items };

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-30T05:00:00Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('SDK-06 Promotion quota aliases', () => {
  it.each([
    {
      path: '/adv/v0/normquery/get-minus',
      canonical: 'normqueryGetMinus',
      alias: 'getMinusPhrases',
      first: (promotion: PromotionModule) => promotion.getNormqueryMinus({ items }),
      second: (promotion: PromotionModule) => promotion.getMinusPhrases({ items }),
      remaining: 8,
    },
    {
      path: '/adv/v0/normquery/set-minus',
      canonical: 'normquerySetMinus',
      alias: 'setMinusPhrases',
      first: (promotion: PromotionModule) => promotion.setNormqueryMinus(minus),
      second: (promotion: PromotionModule) => promotion.setMinusPhrases(minus),
      remaining: 8,
    },
    {
      path: '/adv/v0/normquery/stats',
      canonical: 'normqueryStats',
      alias: 'getSearchClusterStats',
      first: (promotion: PromotionModule) => promotion.getNormqueryStats(stats),
      second: (promotion: PromotionModule) => promotion.getSearchClusterStats(stats),
      remaining: 18,
    },
  ])('shares a single bucket for $path', async (testCase) => {
    const { mock, limiter, promotion } = setup();
    mock.onPost(advert + testCase.path).reply(200, {});

    await testCase.first(promotion);
    await testCase.second(promotion);

    expect(mock.history.post.map(({ url }) => url)).toEqual(Array(2).fill(advert + testCase.path));
    expect(limiter.getRemainingTokens('promotion.' + testCase.canonical)).toBe(testCase.remaining);
    expect(limiter.getRemainingTokens('promotion.' + testCase.alias)).toBe(testCase.remaining);
  });

  it('applies a cooldown from the alias to the canonical method', async () => {
    const { mock, promotion } = setup();
    const url = advert + '/adv/v0/normquery/get-minus';
    mock.onPost(url).replyOnce(429, {}, { 'Retry-After': '2' }).onPost(url).reply(200, {});

    await expect(promotion.getMinusPhrases({ items })).rejects.toMatchObject({ statusCode: 429 });
    const request = promotion.getNormqueryMinus({ items });
    await vi.advanceTimersByTimeAsync(1999);
    expect(mock.history.post).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    await request;
    expect(mock.history.post).toHaveLength(2);
  });
});

describe('SDK-07 burst and refill interval', () => {
  it('admits five bid updates immediately and the sixth after 200 ms', async () => {
    const { mock, promotion } = setup();
    mock.onPatch(advert + '/api/advert/v1/bids').reply(200, {});
    const requests = Array.from({ length: 6 }, () => promotion.updateBids({ bids: [] }));

    await vi.advanceTimersByTimeAsync(199);
    expect(mock.history.patch).toHaveLength(5);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.patch).toHaveLength(6);
    await Promise.all(requests);
  });

  it('allows simultaneous daily-limit reads within the documented burst', async () => {
    const { mock, promotion } = setup();
    mock.onGet(advert + '/api/advert/v0/daily-limits').reply(200, { adverts: [] });
    const requests = Array.from({ length: 6 }, () => promotion.getV0DailyLimits([1]));

    await vi.advanceTimersByTimeAsync(0);
    expect(mock.history.get).toHaveLength(5);
    await vi.advanceTimersByTimeAsync(11_999);
    expect(mock.history.get).toHaveLength(5);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.get).toHaveLength(6);
    await Promise.all(requests);
  });

  // Autobidder (task-264): burst 1 on both methods, so the second call waits a full interval.
  it('admits one autobidder settings read immediately and the second after 200 ms (task-264)', async () => {
    const { mock, promotion } = setup();
    mock.onGet(advert + '/api/advert/v0/autobid').reply(200, { settings: [] });
    const requests = Array.from({ length: 2 }, () => promotion.getAutobidSettings('1'));

    await vi.advanceTimersByTimeAsync(199);
    expect(mock.history.get).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.get).toHaveLength(2);
    await Promise.all(requests);
  });

  it('admits one autobidder write immediately and the second after 1 s (task-264)', async () => {
    const { mock, promotion } = setup();
    mock.onPut(advert + '/api/advert/v0/autobid').reply(200, {});
    const body = { advertId: 1, settings: [{ nmId: 2, enabled: false }] };
    const requests = Array.from({ length: 2 }, () => promotion.manageAutobidder(body));

    await vi.advanceTimersByTimeAsync(999);
    expect(mock.history.put).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.put).toHaveLength(2);
    await Promise.all(requests);
  });

  it.each([
    { intervalSeconds: 5, releaseAfterMs: 5000 },
    { intervalSeconds: 0.5, releaseAfterMs: 1000 },
  ])(
    'honors the slower refill rate with an interval of $intervalSeconds seconds',
    async ({ intervalSeconds, releaseAfterMs }) => {
      const { client, mock, limiter } = setup();
      const rateLimitKey = 'example.interval';
      const url = 'https://api.example.test/interval';
      limiter.configure(rateLimitKey, { requestsPerMinute: 60, intervalSeconds, burstLimit: 2 });
      mock.onGet(url).reply(200, {});
      const requests = Array.from({ length: 3 }, () => client.get(url, { rateLimitKey }));

      await vi.advanceTimersByTimeAsync(releaseAfterMs - 1);
      expect(mock.history.get).toHaveLength(2);
      await vi.advanceTimersByTimeAsync(1);
      expect(mock.history.get).toHaveLength(3);
      await Promise.all(requests);
    }
  );
});

describe('SDK-05 quotas by token class', () => {
  it.each(['basic', 'test'] as const)(
    'admits exactly four Budget v2 calls in the first hour with a %s token',
    async (tokenType) => {
      const { mock, promotion } = setup({ tokenType });
      mock.onPost(advert + '/api/advert/v2/budget').reply(200, { adverts: [] });
      const requests = Array.from({ length: 5 }, () => promotion.postV2Budget({ advertIds: [1] }));

      await vi.advanceTimersByTimeAsync(0);
      expect(mock.history.post).toHaveLength(1);
      for (let count = 2; count <= 5; count++) {
        await vi.advanceTimersByTimeAsync(899_999);
        expect(mock.history.post).toHaveLength(count - 1);
        await vi.advanceTimersByTimeAsync(1);
        expect(mock.history.post).toHaveLength(count);
      }
      await Promise.all(requests);
    }
  );

  it.each([
    { tokenType: 'personal' } as const,
    { tokenType: 'service' } as const,
    { tokenType: 'basic', basicTokenHasSecret: true } as const,
  ])('uses the published high-rate Budget v2 burst for %j', async (config) => {
    const { mock, promotion } = setup(config);
    mock.onPost(advert + '/api/advert/v2/budget').reply(200, { adverts: [] });
    const requests = Array.from({ length: 6 }, () => promotion.postV2Budget({ advertIds: [1] }));

    await vi.advanceTimersByTimeAsync(0);
    expect(mock.history.post).toHaveLength(4);
    await vi.advanceTimersByTimeAsync(2999);
    expect(mock.history.post).toHaveLength(4);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.post).toHaveLength(5);
    await vi.advanceTimersByTimeAsync(3000);
    expect(mock.history.post).toHaveLength(6);
    await Promise.all(requests);
  });

  it('uses the mirrored order-feed limit of one Basic request in three hours', async () => {
    const { client, mock } = setup({ tokenType: 'basic' });
    const url = 'https://seller-analytics-api.wildberries.ru/api/analytics/v1/order-feed';
    mock.onPost(url).reply(200, {});
    const options = { rateLimitKey: 'analytics.postV1OrderFeed' };
    await client.post(url, {}, options);
    const second = client.post(url, {}, options);

    await vi.advanceTimersByTimeAsync(10_799_999);
    expect(mock.history.post).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.post).toHaveLength(2);
    await second;
  });

  it('shares the WB Calendar quota across paths', async () => {
    const { promotion, mock } = setup({ tokenType: 'basic' });
    mock.onGet().reply(200, {});
    const first = promotion.getCalendarPromotions();
    const second = promotion.getPromotionsNomenclatures();

    await vi.advanceTimersByTimeAsync(3_599_999);
    expect(mock.history.get).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.get).toHaveLength(2);
    await Promise.all([first, second]);
  });
});

describe('SDK-08 weighted HTTP 409 responses', () => {
  const marketplace = 'https://marketplace-api.wildberries.ru';
  const stockUrl = marketplace + '/api/v3/stocks/1';
  const stockKey = 'products.putStocks';
  const updateStock = (client: BaseClient) =>
    new ProductsModule(client).updateStock(1, { stocks: [] });

  it('books ten stock slots for a single conflict', async () => {
    const { client, mock, limiter } = setup();
    mock.onPut(stockUrl).reply(409, {});

    await expect(updateStock(client)).rejects.toMatchObject({ statusCode: 409 });
    expect(mock.history.put).toHaveLength(1);
    expect(limiter.getRemainingTokens(stockKey)).toBe(10);
  });

  it('books the delivery penalty before returning the typed FBS error', async () => {
    const { client, mock, limiter } = setup();
    const fbs = new OrdersFbsModule(client);
    mock
      .onPatch(marketplace + '/api/v3/supplies/WB-GI-1/deliver')
      .reply(409, { code: 'MetaValidationFail', metaDetails: [] });

    await expect(fbs.updateSuppliesDeliver('WB-GI-1')).rejects.toBeInstanceOf(
      MetaValidationFailError
    );
    expect(mock.history.patch).toHaveLength(1);
    expect(limiter.getRemainingTokens('orders-fbs.patchSuppliesDeliver')).toBe(10);
  });

  // The limiter books `penaltyMultiplier` on HTTP 409 only (rate-limiter.ts applyConflictPenalty),
  // while WB documents any 4XX as 10 requests for this method — see task-260 report.
  it('books ten FBS supplies slots for a 409 on the read-only waybill status POST (task-260)', async () => {
    const { client, mock, limiter } = setup();
    const fbs = new OrdersFbsModule(client);
    mock.onPost(marketplace + '/api/marketplace/v3/fbs/supplies/waybill/status').reply(409, {});

    await expect(fbs.getSuppliesWaybillStatus({ supplyIds: ['WB-GI-1'] })).rejects.toMatchObject({
      statusCode: 409,
    });
    expect(mock.history.post).toHaveLength(1);
    expect(limiter.getRemainingTokens('orders-fbs.postSuppliesWaybillStatus')).toBe(10);
  });

  it('spends a single slot when the waybill status POST succeeds (task-260)', async () => {
    const { client, mock, limiter } = setup();
    const fbs = new OrdersFbsModule(client);
    mock
      .onPost(marketplace + '/api/marketplace/v3/fbs/supplies/waybill/status')
      .reply(200, { results: [{ supplyId: 'WB-GI-1', status: 'processing', success: true }] });

    await expect(fbs.getSuppliesWaybillStatus({ supplyIds: ['WB-GI-1'] })).resolves.toEqual({
      results: [{ supplyId: 'WB-GI-1', status: 'processing', success: true }],
    });
    expect(mock.history.post).toHaveLength(1);
    expect(limiter.getRemainingTokens('orders-fbs.postSuppliesWaybillStatus')).toBe(19);
  });

  // DBW bulk confirm / cancel (task-261): WB counts one 4XX answer as 10 requests; as with the
  // sibling above the limiter books the penalty on HTTP 409 only.
  it.each([
    ['confirmBulk', '/api/marketplace/v3/dbw/orders/status/confirm', 'orders-fbw.dbwConfirmBulk'],
    ['cancelBulk', '/api/marketplace/v3/dbw/orders/status/cancel', 'orders-fbw.dbwCancelBulk'],
  ] as const)('books ten DBW %s slots for a 409 (task-261)', async (method, path, rateLimitKey) => {
    const { client, mock, limiter } = setup();
    const fbw = new OrdersFbwModule(client);
    mock.onPost(marketplace + path).reply(409, {});

    await expect(fbw[method]([111])).rejects.toMatchObject({ statusCode: 409 });
    expect(mock.history.post).toHaveLength(1);
    expect(limiter.getRemainingTokens(rateLimitKey)).toBe(10);
  });

  it.each([
    ['confirmBulk', '/api/marketplace/v3/dbw/orders/status/confirm', 'orders-fbw.dbwConfirmBulk'],
    ['cancelBulk', '/api/marketplace/v3/dbw/orders/status/cancel', 'orders-fbw.dbwCancelBulk'],
  ] as const)(
    'spends a single DBW %s slot on success (task-261)',
    async (method, path, rateLimitKey) => {
      const { client, mock, limiter } = setup();
      const fbw = new OrdersFbwModule(client);
      mock
        .onPost(marketplace + path)
        .reply(200, { requestId: 'req-1', results: [{ orderId: 111, isError: false }] });

      await expect(fbw[method]([111])).resolves.toEqual({
        requestId: 'req-1',
        results: [{ orderId: 111, isError: false }],
      });
      expect(mock.history.post).toHaveLength(1);
      expect(limiter.getRemainingTokens(rateLimitKey)).toBe(19);
    }
  );

  it('reschedules an already queued stock call until the conflict debt refills', async () => {
    const { client, mock, limiter } = setup();
    mock
      .onPut(stockUrl)
      .replyOnce(
        () =>
          new Promise((resolve) => {
            setTimeout(() => {
              resolve([409, {}]);
            }, 50);
          })
      )
      .onPut(stockUrl)
      .reply(204);

    const requests = Promise.allSettled(Array.from({ length: 21 }, () => updateStock(client)));
    await vi.advanceTimersByTimeAsync(50);
    expect(mock.history.put).toHaveLength(20);
    expect(limiter.getRemainingTokens(stockKey)).toBe(0);
    await vi.advanceTimersByTimeAsync(1949);
    expect(mock.history.put).toHaveLength(20);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.put).toHaveLength(21);
    expect((await requests).map(({ status }) => status)).toEqual([
      'rejected',
      ...Array.from({ length: 20 }, () => 'fulfilled'),
    ]);
  });
});

describe('SDK-19 global admission', () => {
  const firstUrl = 'https://api.example.test/first';
  const secondUrl = 'https://api.example.test/second';
  const firstKey = 'test.first';

  it('shares a per-second limit across keyed and unkeyed endpoints', async () => {
    const { client, mock, limiter } = setup({ rateLimitConfig: { requestsPerSecond: 1 } });
    limiter.configure(firstKey, { requestsPerMinute: 60 });
    mock.onGet().reply(200, {});
    const first = client.get(firstUrl, { rateLimitKey: firstKey });
    const second = client.get(secondUrl);

    await vi.advanceTimersByTimeAsync(999);
    expect(mock.history.get.map(({ url }) => url)).toEqual([firstUrl]);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.get.map(({ url }) => url)).toEqual([firstUrl, secondUrl]);
    await Promise.all([first, second]);
  });

  it('enforces both rolling windows, including a permitted initial burst', async () => {
    const { client, mock } = setup({
      rateLimitConfig: { requestsPerSecond: 2, requestsPerMinute: 3 },
    });
    mock.onGet().reply(200, {});
    const requests = Array.from({ length: 5 }, (_, index) =>
      client.get(`${firstUrl}/${index.toString()}`)
    );

    await vi.advanceTimersByTimeAsync(0);
    expect(mock.history.get).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(1000);
    expect(mock.history.get).toHaveLength(3);
    await vi.advanceTimersByTimeAsync(58_999);
    expect(mock.history.get).toHaveLength(3);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.get).toHaveLength(5);
    await Promise.all(requests);
  });

  it('spends endpoint and global slots together when an attempt is admitted', async () => {
    const { client, mock, limiter } = setup({ rateLimitConfig: { requestsPerSecond: 2 } });
    limiter.configure(firstKey, { requestsPerMinute: 300, burstLimit: 1 });
    mock.onGet().reply(200, {});
    await Promise.all([client.get(secondUrl), client.get(secondUrl)]);
    const options = { rateLimitKey: firstKey };
    const requests = [client.get(firstUrl, options), client.get(firstUrl, options)];

    await vi.advanceTimersByTimeAsync(999);
    expect(limiter.getRemainingTokens(firstKey)).toBe(1);
    expect(mock.history.get.map(({ url }) => url)).toEqual([secondUrl, secondUrl]);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.get).toHaveLength(3);
    await vi.advanceTimersByTimeAsync(199);
    expect(mock.history.get).toHaveLength(3);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.get).toHaveLength(4);
    await Promise.all(requests);
  });

  it('allows a ready endpoint to use a slot while a different endpoint is blocked', async () => {
    const { client, mock, limiter } = setup({ rateLimitConfig: { requestsPerSecond: 2 } });
    limiter.configure(firstKey, { requestsPerMinute: 6, burstLimit: 1 });
    mock.onGet().reply(200, {});
    const options = { rateLimitKey: firstKey };
    await client.get(firstUrl, options);
    const blocked = client.get(firstUrl, options);
    const ready = client.get(secondUrl);

    await vi.advanceTimersByTimeAsync(0);
    expect(mock.history.get.map(({ url }) => url)).toEqual([firstUrl, secondUrl]);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(mock.history.get.map(({ url }) => url)).toEqual([firstUrl, secondUrl, firstUrl]);
    await Promise.all([blocked, ready]);
  });

  it('counts a retry against the global budget', async () => {
    const { client, mock } = setup({
      retryConfig: { maxRetries: 1, retryDelay: 10, exponentialBackoff: false },
      rateLimitConfig: { requestsPerSecond: 1 },
    });
    mock.onGet(firstUrl).replyOnce(503).onGet(firstUrl).reply(200, { ok: true });
    const result = client.get(firstUrl);

    await vi.advanceTimersByTimeAsync(999);
    expect(mock.history.get).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.get).toHaveLength(2);
    await expect(result).resolves.toEqual({ ok: true });
  });

  it('rejects a queued unkeyed call at once when no slot frees up before its deadline', async () => {
    const { client, mock } = setup({
      rateLimitConfig: { requestsPerSecond: 1 },
      requestDeadlineMs: 500,
    });
    mock.onGet().reply(200, {});
    await client.get(firstUrl);
    // The per-second budget frees up at 1000 ms, after the 500 ms deadline.
    await expect(client.get(secondUrl)).rejects.toThrow(/deadline/i);
    expect(mock.history.get).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(mock.history.get).toHaveLength(1);
  });

  it.each([0, -1, 0.5, NaN, Infinity])('rejects an invalid global limit of %s', (limit) => {
    expect(() => setup({ rateLimitConfig: { requestsPerMinute: limit } })).toThrow(RangeError);
  });
});

describe('TASK-246 long queue warning', () => {
  const firstUrl = 'https://api.example.test/first';
  const secondUrl = 'https://api.example.test/second';
  const slowKey = 'test.hourly';
  let warn: MockInstance<typeof console.warn>;
  const queuedLogs = () =>
    warn.mock.calls.map(([line]) => JSON.parse(line as string) as Record<string, unknown>);

  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('warns once per request after a minute in the queue at the default log level', async () => {
    // logLevel is left unset to exercise the SDK default.
    const { client, mock, limiter } = setup({ logLevel: undefined });
    limiter.configure(slowKey, { requestsPerMinute: 1, intervalSeconds: 3600, burstLimit: 1 });
    mock.onGet().reply(200, {});
    const options = { rateLimitKey: slowKey };
    await client.get(firstUrl, options);
    const queued = client.get(firstUrl, options);

    await vi.advanceTimersByTimeAsync(59_999);
    expect(warn).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(queuedLogs()).toEqual([
      expect.objectContaining({
        level: 'warn',
        service: 'WildberriesSDK',
        message: 'Request is waiting for a rate limit slot',
        meta: { rateLimitKey: slowKey, queuedMs: 60_000, nextSlotInMs: 3_540_000 },
      }),
    ]);
    await vi.advanceTimersByTimeAsync(3_600_000);
    await queued;
    expect(mock.history.get).toHaveLength(2);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('omits the endpoint key for a request limited only by the global budget', async () => {
    const { client, mock } = setup({
      rateLimitConfig: { requestsPerMinute: 1 },
      logLevel: undefined,
    });
    mock.onGet().reply(200, {});
    await client.get(firstUrl);
    const queued = Promise.all([client.get(secondUrl), client.get(secondUrl)]);

    // The first of the two takes the 60 s slot; the second is still waiting.
    await vi.advanceTimersByTimeAsync(60_000);
    expect(queuedLogs()).toEqual([
      expect.objectContaining({ meta: { queuedMs: 60_000, nextSlotInMs: 60_000 } }),
    ]);
    await vi.advanceTimersByTimeAsync(60_000);
    await queued;
  });

  it('stays silent when the log level is error', async () => {
    const { client, mock, limiter } = setup({ logLevel: 'error' });
    limiter.configure(slowKey, { requestsPerMinute: 1, intervalSeconds: 3600, burstLimit: 1 });
    mock.onGet().reply(200, {});
    const options = { rateLimitKey: slowKey };
    await client.get(firstUrl, options);
    const queued = client.get(firstUrl, options);

    await vi.advanceTimersByTimeAsync(60_000);
    expect(warn).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(3_600_000);
    await queued;
  });
});

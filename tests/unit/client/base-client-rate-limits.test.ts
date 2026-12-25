import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import type { MockInstance } from 'vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BaseClient } from '../../../src/client/base-client';
import type { RateLimiter } from '../../../src/client/rate-limiter';
import type { SDKConfig } from '../../../src/config';
import { MetaValidationFailError } from '../../../src/errors/meta-validation-fail-error';
import { GeneralModule } from '../../../src/modules/general';
import { InStorePickupModule } from '../../../src/modules/in-store-pickup';
import { OrdersDbsModule } from '../../../src/modules/orders-dbs';
import { OrdersFbwModule } from '../../../src/modules/orders-fbw';
import { OrdersFbsModule } from '../../../src/modules/orders-fbs';
import { ProductsModule } from '../../../src/modules/products';
import { PromotionModule } from '../../../src/modules/promotion';
import { UserManagementModule } from '../../../src/modules/user-management';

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
    axios,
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

describe.each(['general', 'userManagement'] as const)('user quotas starting with %s', (first) => {
  function setupPair(config: Partial<SDKConfig> = {}) {
    const { client, mock, limiter } = setup(config);
    const general = new GeneralModule(client);
    const users = new UserManagementModule(client);
    const [consume, next] = first === 'general' ? [general, users] : [users, general];
    return { mock, limiter, consume, next };
  }

  const routes = [
    {
      verb: 'post',
      path: 'invite',
      burst: 5,
      call: (m) => m.createInvite({ invite: { phoneNumber: 'synthetic' } }),
    },
    { verb: 'get', path: 'users', burst: 5, call: (m) => m.getUsers() },
    {
      verb: 'put',
      path: 'users/access',
      burst: 5,
      call: (m) => m.updateUserAccess({ usersAccesses: [] }),
    },
    { verb: 'delete', path: 'user', burst: 10, call: (m) => m.deleteUser(1) },
  ] satisfies {
    verb: 'post' | 'get' | 'put' | 'delete';
    path: string;
    burst: number;
    call: (module: GeneralModule | UserManagementModule) => Promise<unknown>;
  }[];

  it.each([
    { config: {}, reduced: false },
    { config: { tokenType: 'personal' }, reduced: false },
    { config: { tokenType: 'service' }, reduced: false },
    { config: { tokenType: 'basic' }, reduced: true },
    { config: { tokenType: 'basic', basicTokenHasSecret: true }, reduced: true },
    { config: { tokenType: 'test' }, reduced: true },
  ] as const)(
    'shares each burst independently until refill for %j',
    async ({ config, reduced }) => {
      const { mock, consume, next } = setupPair(config);
      mock.onAny().reply(200, {});
      const requests = routes.flatMap(({ burst, call }) =>
        Array.from({ length: reduced ? 1 : burst }, () => call(consume))
      );
      function checkDispatches(extra: number) {
        for (const { verb, path, burst } of routes) {
          const url = 'https://user-management-api.wildberries.ru/api/v1/' + path;
          expect(mock.history[verb].map((request) => request.url)).toEqual(
            Array((reduced ? 1 : burst) + extra).fill(url)
          );
        }
      }

      await vi.advanceTimersByTimeAsync(0);
      checkDispatches(0);
      requests.push(...routes.map(({ call }) => call(next)));
      await vi.advanceTimersByTimeAsync((reduced ? 60_000 : 1000) - 1);
      checkDispatches(0);
      await vi.advanceTimersByTimeAsync(1);
      checkDispatches(1);
      await Promise.all(requests);
    }
  );

  it('shares a 429 cooldown without blocking a different route', async () => {
    const { mock, consume, next } = setupPair();
    mock.onGet().replyOnce(429, {}, { 'Retry-After': '2' }).onAny().reply(200, {});
    await expect(consume.getUsers()).rejects.toMatchObject({ statusCode: 429 });
    const pending = next.getUsers();
    await next.deleteUser(1);
    await vi.advanceTimersByTimeAsync(1999);
    expect(mock.history.get).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    await pending;
    expect(mock.history.get).toHaveLength(2);
  });

  it('shares an override and its conflict penalty across both access keys', async () => {
    const { mock, limiter, consume, next } = setupPair();
    const key = first === 'general' ? 'general.updateUserAccess' : 'userManagement.updateAccess';
    limiter.configure(key, { requestsPerMinute: 120, burstLimit: 2, penaltyMultiplier: 2 });
    mock.onPut().replyOnce(409, {}).onPut().reply(200, {});
    await expect(consume.updateUserAccess({ usersAccesses: [] })).rejects.toMatchObject({
      statusCode: 409,
    });
    const pending = next.updateUserAccess({ usersAccesses: [] });
    await vi.advanceTimersByTimeAsync(499);
    expect(mock.history.put).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    await pending;
    expect(mock.history.put).toHaveLength(2);
  });

  it.each(routes)('retries only reads on 503 for $verb $path', async ({ verb, call }) => {
    const { mock, consume } = setupPair({ retryConfig: { maxRetries: 1, retryDelay: 10 } });
    mock.onAny().replyOnce(503, {}).onAny().reply(200, {});
    const result = call(consume);
    if (verb === 'get') {
      await vi.advanceTimersByTimeAsync(20);
      await result;
      expect(mock.history.get).toHaveLength(2);
    } else {
      await expect(result).rejects.toMatchObject({ statusCode: 503 });
      expect(mock.history[verb]).toHaveLength(1);
    }
  });
});

describe('DBS marking reads and deletions', () => {
  const calls = {
    getMarkingDetails: (dbs: OrdersDbsModule) => dbs.getMarkingDetails({ orders: [1] }),
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- Verify the 7.x wrapper shares the same budget.
    checkMetaValidation: (dbs: OrdersDbsModule) => dbs.checkMetaValidation({ orders: [1] }),
    deleteMetaBulk: (dbs: OrdersDbsModule) => dbs.deleteMetaBulk({ orders: [1], key: 'imei' }),
  };

  const key = (method: keyof typeof calls) =>
    method === 'deleteMetaBulk' ? 'orders-dbs.deleteMetaBulk' : 'orders-dbs.checkMetaValidation';

  describe.each([
    { first: 'getMarkingDetails', next: 'deleteMetaBulk' },
    { first: 'deleteMetaBulk', next: 'getMarkingDetails' },
    { first: 'checkMetaValidation', next: 'getMarkingDetails' },
    { first: 'checkMetaValidation', next: 'deleteMetaBulk' },
    { first: 'deleteMetaBulk', next: 'checkMetaValidation' },
  ] as const)('$first then $next', ({ first, next }) => {
    it('shares one mixed burst and refills after 400 ms', async () => {
      const { mock, client, limiter } = setup();
      const dbs = new OrdersDbsModule(client);
      mock.onPost().reply(200, {});
      await Promise.all(Array.from({ length: 20 }, (_, i) => calls[i < 11 ? first : next](dbs)));
      const pending = calls[next](dbs);
      await vi.advanceTimersByTimeAsync(399);
      expect(mock.history.post).toHaveLength(20);
      expect(limiter.canProceed('orders-dbs.setImeiBulk')).toBe(true);
      expect(limiter.canProceed('in-store-pickup.checkMetaValidation')).toBe(true);
      expect(setup().limiter.canProceed(key(first))).toBe(true);
      await vi.advanceTimersByTimeAsync(1);
      await pending;
      expect(mock.history.post).toHaveLength(21);
      expect(limiter.getRemainingTokens(key(first))).toBe(0);
    });

    it('shares the reduced Basic/Test budget', async () => {
      for (const tokenType of ['basic', 'test'] as const) {
        const { mock, client, limiter } = setup({ tokenType });
        mock.onPost().reply(200, {});
        await calls[first](new OrdersDbsModule(client));
        expect(limiter.canProceed(key(next))).toBe(false);
      }
    });

    it('charges ten shared slots for each HTTP 4XX', async () => {
      const { mock, client, limiter } = setup();
      const dbs = new OrdersDbsModule(client);
      mock.onPost().replyOnce(400, {}).onPost().replyOnce(409, {});
      await expect(calls[first](dbs)).rejects.toMatchObject({ statusCode: 400 });
      expect(limiter.getRemainingTokens(key(next))).toBe(10);
      await expect(calls[next](dbs)).rejects.toMatchObject({ statusCode: 409 });
      expect(limiter.getRemainingTokens(key(first))).toBe(0);
    });

    it('shares a 429 cooldown even with spare capacity', async () => {
      const { mock, client, limiter } = setup();
      const dbs = new OrdersDbsModule(client);
      mock.onPost().replyOnce(429, {}, { 'Retry-After': '2' }).onPost().reply(200, {});
      await expect(calls[first](dbs)).rejects.toMatchObject({ statusCode: 429 });
      expect(limiter.getRemainingTokens(key(next))).toBe(10);
      const pending = calls[next](dbs);
      await vi.advanceTimersByTimeAsync(1999);
      expect(mock.history.post).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(1);
      await pending;
      expect(mock.history.post).toHaveLength(2);
    });
  });

  it.each(['checkMetaValidation', 'getMarkingDetails'] as const)(
    'retries %s but never repeats the deletion on 503 by default',
    async (method) => {
      const { mock, client } = setup({ retryConfig: { maxRetries: 1, retryDelay: 10 } });
      const dbs = new OrdersDbsModule(client);
      mock.onPost().replyOnce(503, {}).onPost().replyOnce(200, {}).onPost().reply(503, {});
      const read = calls[method](dbs);
      await vi.advanceTimersByTimeAsync(20);
      await read;
      await expect(calls.deleteMetaBulk(dbs)).rejects.toMatchObject({ statusCode: 503 });
      expect(mock.history.post).toHaveLength(3);
    }
  );
});

describe('Pickup marking reads and deletions', () => {
  const methods = ['getMetaBulk', 'checkMetaValidation', 'deleteMetaBulk'] as const;
  type Method = (typeof methods)[number];
  const calls = {
    getMetaBulk: (pickup: InStorePickupModule) => pickup.getMetaBulk({ ordersIds: [1] }),
    checkMetaValidation: (pickup: InStorePickupModule) => pickup.checkMetaValidation([1]),
    deleteMetaBulk: (pickup: InStorePickupModule) =>
      pickup.deleteMetaBulk({ key: 'imei', ordersIds: [1] }),
  };
  const directions = methods.flatMap((first) =>
    methods.filter((next) => next !== first).map((next) => ({ first, next }))
  );

  describe.each([
    { config: {}, reduced: false },
    { config: { tokenType: 'personal' }, reduced: false },
    { config: { tokenType: 'service' }, reduced: false },
    { config: { tokenType: 'basic' }, reduced: true },
    { config: { tokenType: 'basic', basicTokenHasSecret: true }, reduced: true },
    { config: { tokenType: 'test' }, reduced: true },
  ] as const)('quota for %j', ({ config, reduced }) => {
    it.each(directions)('$first exhausts the burst for $next', async ({ first, next }) => {
      const { mock, client } = setup(config);
      const pickup = new InStorePickupModule(client);
      mock.onPost().reply(200, {});
      const burst = reduced ? 1 : 20;
      const refillMs = reduced ? 60_000 : 400;
      await Promise.all(Array.from({ length: burst }, () => calls[first](pickup)));
      const pending = calls[next](pickup);
      await vi.advanceTimersByTimeAsync(refillMs - 1);
      expect(mock.history.post).toHaveLength(burst);
      await vi.advanceTimersByTimeAsync(1);
      expect(mock.history.post).toHaveLength(burst + 1);
      await pending;
    });
  });

  it.each(directions)('shares a 429 cooldown from $first with $next', async ({ first, next }) => {
    const { mock, client, limiter } = setup();
    const pickup = new InStorePickupModule(client);
    mock.onPost().replyOnce(429, {}, { 'Retry-After': '2' }).onPost().reply(200, {});
    await expect(calls[first](pickup)).rejects.toMatchObject({ statusCode: 429 });
    expect(limiter.getRemainingTokens('in-store-pickup.' + next)).toBe(10);
    const pending = calls[next](pickup);
    await pickup.getStatusesBulk([1]);
    await vi.advanceTimersByTimeAsync(1999);
    expect(mock.history.post).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.post).toHaveLength(3);
    await pending;
  });

  it.each(methods)('charges ten shared slots for a 4xx on %s', async (method: Method) => {
    const { mock, client, limiter } = setup();
    const pickup = new InStorePickupModule(client);
    mock.onPost().replyOnce(400, {}).onPost().replyOnce(409, {});
    for (const statusCode of [400, 409]) {
      await expect(calls[method](pickup)).rejects.toMatchObject({ statusCode });
      for (const key of methods) {
        expect(limiter.getRemainingTokens('in-store-pickup.' + key)).toBe(
          statusCode === 400 ? 10 : 0
        );
      }
    }
  });

  it.each(methods)('preserves the default 503 retry policy for %s', async (method: Method) => {
    const { mock, client } = setup({ retryConfig: { maxRetries: 1, retryDelay: 10 } });
    mock.onPost().replyOnce(503, {}).onPost().reply(200, {});
    const result = calls[method](new InStorePickupModule(client));
    if (method === 'deleteMetaBulk') {
      await expect(result).rejects.toMatchObject({ statusCode: 503 });
      expect(mock.history.post).toHaveLength(1);
    } else {
      await vi.advanceTimersByTimeAsync(20);
      await result;
      expect(mock.history.post).toHaveLength(2);
    }
  });
});

describe('SDK-06 Promotion quota aliases', () => {
  describe.each([
    {
      verb: 'post',
      path: '/adv/v0/normquery/get-minus',
      canonical: 'normqueryGetMinus',
      alias: 'getMinusPhrases',
      first: (promotion: PromotionModule) => promotion.getNormqueryMinus({ items }),
      second: (promotion: PromotionModule) => promotion.getMinusPhrases({ items }),
      burst: 10,
      refillMs: 200,
      basicRefillMs: 720_000,
    },
    {
      verb: 'post',
      path: '/adv/v0/normquery/set-minus',
      canonical: 'normquerySetMinus',
      alias: 'setMinusPhrases',
      first: (promotion: PromotionModule) => promotion.setNormqueryMinus(minus),
      second: (promotion: PromotionModule) => promotion.setMinusPhrases(minus),
      burst: 10,
      refillMs: 200,
      basicRefillMs: 720_000,
    },
    {
      verb: 'post',
      path: '/adv/v0/normquery/stats',
      canonical: 'normqueryStats',
      alias: 'getSearchClusterStats',
      first: (promotion: PromotionModule) => promotion.getNormqueryStats(stats),
      second: (promotion: PromotionModule) => promotion.getSearchClusterStats(stats),
      burst: 20,
      refillMs: 6000,
      basicRefillMs: 720_000,
    },
    {
      verb: 'patch',
      path: '/adv/v0/auction/nms',
      canonical: 'patchAdvAuctionNms',
      alias: 'updateCampaignProducts',
      first: (promotion: PromotionModule) =>
        promotion.updateAuctionNm({ nms: [{ advert_id: 1, nms: { add: [2] } }] }),
      second: (promotion: PromotionModule) =>
        promotion.updateCampaignProducts({ campaigns: [{ advert_id: 1, add_nms: [2] }] }),
      burst: 1,
      refillMs: 1000,
      basicRefillMs: 1_800_000,
    },
  ] as const)('$verb $path', (pair) => {
    describe.each([
      { config: {}, reduced: false },
      { config: { tokenType: 'personal' }, reduced: false },
      { config: { tokenType: 'service' }, reduced: false },
      { config: { tokenType: 'basic', basicTokenHasSecret: true }, reduced: false },
      { config: { tokenType: 'basic' }, reduced: true },
      { config: { tokenType: 'test' }, reduced: true },
    ] as const)('quota for %j', ({ config, reduced }) => {
      it.each([
        { direction: 'canonical to alias', consume: pair.first, next: pair.second },
        { direction: 'alias to canonical', consume: pair.second, next: pair.first },
      ])('throttles $direction until the first refill', async ({ consume, next }) => {
        const { mock, limiter, promotion } = setup(config);
        const url = advert + pair.path;
        if (pair.verb === 'post') mock.onPost(url).reply(200, {});
        else mock.onPatch(url).reply(200, {});
        const burst = reduced ? 1 : pair.burst;
        const refillMs = reduced ? pair.basicRefillMs : pair.refillMs;
        const requests = Array.from({ length: burst }, () => consume(promotion));
        const history = mock.history[pair.verb];

        await vi.advanceTimersByTimeAsync(0);
        expect(history).toHaveLength(burst);
        expect(limiter.getRemainingTokens('promotion.' + pair.canonical)).toBe(0);
        expect(limiter.getRemainingTokens('promotion.' + pair.alias)).toBe(0);

        const queued = next(promotion);
        await vi.advanceTimersByTimeAsync(refillMs - 1);
        expect(history).toHaveLength(burst);
        await vi.advanceTimersByTimeAsync(1);
        expect(history.map(({ url }) => url)).toEqual(Array(burst + 1).fill(url));
        await Promise.all([...requests, queued]);
      });
    });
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

  // Search positions (task-256): burst 1, 10 req/min — the second call waits the full 6 s interval.
  it('admits one positions read immediately and the second after 6 s (task-256)', async () => {
    const { mock, promotion } = setup();
    mock.onGet(advert + '/api/advert/v0/positions').reply(200, { rows: [] });
    const params = { advertIds: [1, 2], beginDate: '2026-12-01', endDate: '2026-12-07' };
    const requests = Array.from({ length: 2 }, () => promotion.getV0Positions(params));

    await vi.advanceTimersByTimeAsync(5999);
    expect(mock.history.get).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.get).toHaveLength(2);
    await Promise.all(requests);
  });

  it('sends advertIds / nmIds on the wire as comma-joined values, not repeated keys (task-256)', async () => {
    const { axios, mock, promotion } = setup();
    mock.onGet(advert + '/api/advert/v0/positions').reply(200, { rows: [] });

    await promotion.getV0Positions({
      advertIds: [1234567, 2345678],
      nmIds: [9876543231, 5555555],
      beginDate: '2026-12-01',
      endDate: '2026-12-07',
    });
    await vi.advanceTimersByTimeAsync(0);

    // The mock adapter records params next to the bare URL — re-encode them with the
    // axios instance's own serializer to see the exact query the transport would send.
    const sent = mock.history.get[0];
    const url = new URL(axios.getUri({ url: sent.url, params: sent.params }), advert);
    expect(url.pathname).toBe('/api/advert/v0/positions');
    expect(url.searchParams.get('advertIds')).toBe('1234567,2345678');
    expect(url.searchParams.get('nmIds')).toBe('9876543231,5555555');
    expect(url.searchParams.get('beginDate')).toBe('2026-12-01');
    expect(url.searchParams.get('endDate')).toBe('2026-12-07');
    // form + explode=false: one key per array, no `advertIds[]=`
    expect([...url.searchParams.keys()].sort()).toEqual([
      'advertIds',
      'beginDate',
      'endDate',
      'nmIds',
    ]);
  });

  it('omits nmIds from the wire query when the filter is not requested (task-256)', async () => {
    const { axios, mock, promotion } = setup();
    mock.onGet(advert + '/api/advert/v0/positions').reply(200, { rows: [] });

    await promotion.getV0Positions({
      advertIds: [1],
      beginDate: '2026-12-01',
      endDate: '2026-12-07',
    });
    await vi.advanceTimersByTimeAsync(0);

    const sent = mock.history.get[0];
    const query = new URL(axios.getUri({ url: sent.url, params: sent.params }), advert)
      .searchParams;
    expect(query.get('advertIds')).toBe('1');
    expect([...query.keys()].sort()).toEqual(['advertIds', 'beginDate', 'endDate']);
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

  it('shares the WB Calendar quota across reads and both upload methods', async () => {
    const { promotion, mock } = setup({ tokenType: 'basic' });
    mock.onGet().reply(200, {});
    const first = promotion.getCalendarPromotions();
    const second = promotion.getPromotionsNomenclatures();

    await vi.advanceTimersByTimeAsync(3_599_999);
    expect(mock.history.get).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.get).toHaveLength(2);
    await Promise.all([first, second]);

    mock.onPost().reply(200, {});
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- Verify the 7.0.0 call shares the quota.
    const legacy = promotion.createPromotionsUpload();
    const typed = promotion.uploadPromotionProducts({
      data: { promotionID: 1, nomenclatures: [2] },
    });
    for (const dispatched of [0, 1]) {
      await vi.advanceTimersByTimeAsync(3_599_999);
      expect(mock.history.post).toHaveLength(dispatched);
      await vi.advanceTimersByTimeAsync(1);
      expect(mock.history.post).toHaveLength(dispatched + 1);
    }
    await Promise.all([legacy, typed]);
    expect(mock.history.post[0].data).toBeUndefined();
    expect(mock.history.post[1].data).toBe('{"data":{"promotionID":1,"nomenclatures":[2]}}');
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

  // WB documents any 4XX as 10 requests for this method; the key opts in via
  // `penaltyStatuses: 'all4xx'` (see the task-275 block below).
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

  // DBW bulk confirm / cancel (task-261): WB counts one 4XX answer as 10 requests
  // (`penaltyStatuses: 'all4xx'` on both keys).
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

// task-275: WB publishes the x10 penalty in two wordings — «one request with response code 409
// counts as 10 requests» and «one request with response code 4XX counts as 10 requests». Each
// rate-limit key follows its own wording through `penaltyStatuses` (default: 409 only).
describe('SDK-08 weighted 4XX responses (task-275)', () => {
  const marketplace = 'https://marketplace-api.wildberries.ru';
  const waybillStatusUrl = marketplace + '/api/marketplace/v3/fbs/supplies/waybill/status';
  const waybillStatusKey = 'orders-fbs.postSuppliesWaybillStatus';
  const stockUrl = marketplace + '/api/v3/stocks/1';
  const stockKey = 'products.putStocks';
  const updateStock = (client: BaseClient) =>
    new ProductsModule(client).updateStock(1, { stocks: [] });

  // 4XX is read literally: every status from 400 to 499 costs ten slots on these keys.
  it.each([400, 404, 422, 429, 401])(
    'books ten FBS waybill status slots for a %s (task-275)',
    async (status) => {
      const { client, mock, limiter } = setup();
      mock.onPost(waybillStatusUrl).reply(status, {});

      await expect(
        new OrdersFbsModule(client).getSuppliesWaybillStatus({ supplyIds: ['WB-GI-1'] })
      ).rejects.toMatchObject({ statusCode: status });
      expect(mock.history.post).toHaveLength(1);
      expect(limiter.getRemainingTokens(waybillStatusKey)).toBe(10);
    }
  );

  it.each([
    [
      'confirmBulk',
      400,
      '/api/marketplace/v3/dbw/orders/status/confirm',
      'orders-fbw.dbwConfirmBulk',
    ],
    [
      'confirmBulk',
      404,
      '/api/marketplace/v3/dbw/orders/status/confirm',
      'orders-fbw.dbwConfirmBulk',
    ],
    ['cancelBulk', 400, '/api/marketplace/v3/dbw/orders/status/cancel', 'orders-fbw.dbwCancelBulk'],
    ['cancelBulk', 404, '/api/marketplace/v3/dbw/orders/status/cancel', 'orders-fbw.dbwCancelBulk'],
  ] as const)(
    'books ten DBW %s slots for a %s (task-275)',
    async (method, status, path, rateLimitKey) => {
      const { client, mock, limiter } = setup();
      mock.onPost(marketplace + path).reply(status, {});

      await expect(new OrdersFbwModule(client)[method]([111])).rejects.toMatchObject({
        statusCode: status,
      });
      expect(mock.history.post).toHaveLength(1);
      expect(limiter.getRemainingTokens(rateLimitKey)).toBe(10);
    }
  );

  it('books ten FBS waybill slots for a 422 on the waybill PATCH (task-275)', async () => {
    const { client, mock, limiter } = setup();
    mock.onPatch(marketplace + '/api/marketplace/v3/fbs/supplies/waybill').reply(422, {});

    await expect(
      new OrdersFbsModule(client).updateSuppliesWaybill({ data: [] })
    ).rejects.toMatchObject({ statusCode: 422 });
    expect(mock.history.patch).toHaveLength(1);
    expect(limiter.getRemainingTokens('orders-fbs.patchSuppliesWaybill')).toBe(10);
  });

  // WB documents the stocks tier with the 409 wording only, so other 4XX responses cost one slot.
  it.each([400, 404])('spends one stock slot for a %s (task-275)', async (status) => {
    const { client, mock, limiter } = setup();
    mock.onPut(stockUrl).reply(status, {});

    await expect(updateStock(client)).rejects.toMatchObject({ statusCode: status });
    expect(limiter.getRemainingTokens(stockKey)).toBe(19);
  });

  // Keys without penaltyMultiplier are never charged extra, whatever the status.
  it.each([400, 404, 409])(
    'spends one slot for a %s on a key without penaltyMultiplier (task-275)',
    async (status) => {
      const { client, mock, limiter } = setup();
      const rateLimitKey = 'test.no-penalty';
      const url = 'https://api.example.test/no-penalty';
      limiter.configure(rateLimitKey, { requestsPerMinute: 60 });
      mock.onGet(url).reply(status, {});

      await expect(client.get(url, { rateLimitKey })).rejects.toMatchObject({ statusCode: status });
      expect(limiter.getRemainingTokens(rateLimitKey)).toBe(59);
    }
  );

  it('reschedules an already queued waybill status call until a 404 debt refills (task-275)', async () => {
    const { client, mock, limiter } = setup();
    mock
      .onPost(waybillStatusUrl)
      .replyOnce(
        () =>
          new Promise((resolve) => {
            setTimeout(() => {
              resolve([404, {}]);
            }, 50);
          })
      )
      .onPost(waybillStatusUrl)
      .reply(200, { results: [] });
    const fbs = new OrdersFbsModule(client);

    const requests = Promise.allSettled(
      Array.from({ length: 21 }, () => fbs.getSuppliesWaybillStatus({ supplyIds: ['WB-GI-1'] }))
    );
    await vi.advanceTimersByTimeAsync(50);
    expect(mock.history.post).toHaveLength(20);
    expect(limiter.getRemainingTokens(waybillStatusKey)).toBe(0);
    await vi.advanceTimersByTimeAsync(1949);
    expect(mock.history.post).toHaveLength(20);
    await vi.advanceTimersByTimeAsync(1);
    expect(mock.history.post).toHaveLength(21);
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

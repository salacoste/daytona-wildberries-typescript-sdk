import { AxiosError, type AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { describe, expect, it, vi } from 'vitest';
import { BaseClient } from '../../../src/client/base-client';
import { getOperationEffect } from '../../../src/client/operation-effect';
import type { RateLimiter } from '../../../src/client/rate-limiter';
import type { SDKConfig } from '../../../src/config';
import { NetworkError } from '../../../src/errors';
import { Type100Module } from '../../../src/modules/1_0_0';
import { PromotionModule } from '../../../src/modules/promotion';
import { ReportsModule } from '../../../src/modules/reports';
import { RetryHandler } from '../../../src/client/retry-handler';

const endpoint = 'https://api.example.test/resource';
const advertOrigin = 'https://advert-api.wildberries.ru';
const writeOptions = { operationKey: 'ordersDBS.createTestOrders' };

function setup(retryConfig: SDKConfig['retryConfig'] = {}) {
  const client = new BaseClient({
    apiKey: 'sdk01-synthetic',
    logLevel: 'error',
    retryConfig: { maxRetries: 1, retryDelay: 0, ...retryConfig },
  });
  const internals = client as unknown as { axios: AxiosInstance; rateLimiter: RateLimiter };
  const mock = new MockAdapter(internals.axios);
  return { client, mock, limiter: internals.rateLimiter };
}

describe('SDK-01 state-changing request retries', () => {
  it.each(['post', 'put', 'patch', 'delete'] as const)(
    'dispatches %s just once after an ambiguous 503',
    async (method) => {
      const { client, mock } = setup();
      mock.onAny(endpoint).replyOnce(503).onAny(endpoint).reply(200);

      await expect(client[method](endpoint, { item: 'synthetic' })).rejects.toMatchObject({
        statusCode: 503,
      });
      expect(mock.history[method]).toHaveLength(1);
    }
  );

  it.each([
    '/adv/v0/delete',
    '/adv/v0/start',
    '/adv/v0/pause',
    '/adv/v0/stop',
    '/adv/v1/search/set-plus',
  ])('dispatches mutating GET %s once even without request options', async (path) => {
    const { client, mock } = setup();
    const url = advertOrigin + path;
    mock.onGet(url).replyOnce(503).onGet(url).reply(200);

    await expect(client.get(url)).rejects.toMatchObject({ statusCode: 503 });
    expect(mock.history.get).toHaveLength(1);
  });

  it('applies the default through the Promotion campaign and bid APIs', async () => {
    const { client, mock } = setup();
    const promotion = new PromotionModule(client);
    mock.onAny().reply(503);
    await expect(
      promotion.createCampaign({
        name: 'Synthetic',
        nms: [123],
        bid_type: 'manual',
        payment_type: 'cpm',
      })
    ).rejects.toMatchObject({ statusCode: 503 });
    await expect(promotion.getAdvDelete({ id: 123 })).rejects.toMatchObject({ statusCode: 503 });
    await expect(promotion.updateBids({ bids: [] })).rejects.toMatchObject({ statusCode: 503 });

    expect(mock.history.post).toHaveLength(1);
    expect(mock.history.get).toHaveLength(1);
    expect(mock.history.patch).toHaveLength(1);
  });

  it.each(['network', 'timeout', 'ECONNRESET'] as const)(
    'dispatches a write just once after a %s failure',
    async (failure) => {
      const { client, mock } = setup();
      const first = mock.onPost(endpoint);
      if (failure === 'network') first.networkErrorOnce();
      else if (failure === 'timeout') first.timeoutOnce();
      else {
        first.replyOnce(() =>
          Promise.reject(new AxiosError('Synthetic connection reset', 'ECONNRESET'))
        );
      }
      mock.onPost(endpoint).reply(200);
      await expect(client.post(endpoint)).rejects.toBeInstanceOf(NetworkError);
      expect(mock.history.post).toHaveLength(1);
    }
  );

  it.each(['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN'])(
    'retries a write whose connection failed with %s before dispatch',
    async (code) => {
      const { client, mock } = setup();
      mock
        .onPost(endpoint)
        .replyOnce(() => Promise.reject(new AxiosError('Synthetic connect failure', code)))
        .onPost(endpoint)
        .reply(200, { ok: true });

      await expect(client.post(endpoint, undefined, writeOptions)).resolves.toEqual({ ok: true });
      expect(mock.history.post).toHaveLength(2);
    }
  );

  it.each([
    ['analytics.postSalesFunnelProducts', 'https://seller-analytics-api.wildberries.ru/x'],
    ['finances.salesReportsList', 'https://finance-api.wildberries.ru/x'],
    ['products.postListGoodsFilter', 'https://discounts-prices-api.wildberries.ru/x'],
    ['orders-dbs.getOrdersFinalPrice', 'https://marketplace-api.wildberries.ru/x'],
    [
      'orders-fbs.postSuppliesWaybillStatus',
      'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/supplies/waybill/status',
    ],
  ])('retries the read-only POST %s after a 503', async (rateLimitKey, url) => {
    const { client, mock, limiter } = setup();
    // Isolate retry classification from the endpoint's production quota.
    limiter.configure(rateLimitKey, { requestsPerMinute: 6000 });
    mock.onPost(url).replyOnce(503).onPost(url).reply(200, { ok: true });

    await expect(client.post(url, {}, { rateLimitKey })).resolves.toEqual({ ok: true });
    expect(mock.history.post).toHaveLength(2);
  });

  it('keeps a state-changing POST single-attempt after a 503', async () => {
    const { client, mock } = setup();
    const url = 'https://content-api.wildberries.ru/content/v2/cards/update';
    mock.onPost(url).replyOnce(503).onPost(url).reply(200, { ok: true });

    await expect(
      client.post(url, [], { rateLimitKey: 'products.postContentCardsUpdate' })
    ).rejects.toMatchObject({ statusCode: 503 });
    expect(mock.history.post).toHaveLength(1);
  });

  it.each(['503', 'timeout', '429'])(
    'keeps write protection for the legacy v2 fullstats POST after %s',
    async (failure) => {
      const { client, mock } = setup();
      const url = 'https://api.wildberries.ru/adv/v2/fullstats';
      const first = mock.onPost(url);
      if (failure === 'timeout') first.timeoutOnce();
      else if (failure === '429') first.replyOnce(429, {}, { 'Retry-After': '0' });
      else first.replyOnce(503);
      mock.onPost(url).reply(200, []);

      const result = new Type100Module(client).createAdvFullstat([]);
      if (failure === '429') await expect(result).resolves.toEqual([]);
      else if (failure === 'timeout') await expect(result).rejects.toBeInstanceOf(NetworkError);
      else await expect(result).rejects.toMatchObject({ statusCode: 503 });
      expect(mock.history.post).toHaveLength(failure === '429' ? 2 : 1);
    }
  );

  it('retries a registered write after 429', async () => {
    const { client, mock } = setup();
    mock
      .onPost(endpoint)
      .replyOnce(429, {}, { 'Retry-After': '0' })
      .onPost(endpoint)
      .reply(200, { ok: true });
    await expect(client.post(endpoint, undefined, writeOptions)).resolves.toEqual({ ok: true });
    expect(mock.history.post).toHaveLength(2);
  });

  it('retries a transient limiter rejection before the first dispatch', async () => {
    const { client, mock, limiter } = setup();
    const wait = vi
      .spyOn(limiter, 'waitForSlot')
      .mockRejectedValueOnce(new NetworkError('Synthetic limiter interruption'))
      .mockResolvedValueOnce(undefined);
    mock.onPost(endpoint).reply(200, { ok: true });

    await expect(
      client.post(endpoint, undefined, { ...writeOptions, rateLimitKey: 'test.limit' })
    ).resolves.toEqual({ ok: true });
    expect(wait).toHaveBeenCalledTimes(2);
    expect(mock.history.post).toHaveLength(1);
  });

  it('can opt in to retries of a dispatched, registered write', async () => {
    const { client, mock } = setup({ retryWrites: true });
    mock.onPost(endpoint).replyOnce(503).onPost(endpoint).reply(200, { ok: true });

    await expect(client.post(endpoint, undefined, writeOptions)).resolves.toEqual({ ok: true });
    expect(mock.history.post).toHaveLength(2);
  });

  it('continues to retry GET and a read-only POST without an operationKey', async () => {
    const { client, mock } = setup();
    const promotion = new PromotionModule(client);
    mock.onGet(endpoint).replyOnce(503).onGet(endpoint).reply(200, { ok: true });
    mock
      .onPost(advertOrigin + '/adv/v2/supplier/nms')
      .replyOnce(503)
      .onPost()
      .reply(200, []);

    await expect(client.get(endpoint)).resolves.toEqual({ ok: true });
    await expect(promotion.getSupplierNms([123])).resolves.toEqual([]);
    expect(mock.history.get).toHaveLength(2);
    expect(mock.history.post).toHaveLength(2);
  });

  it('keeps the registry effect for a read-only POST selected by its limiter key', async () => {
    const { client, mock } = setup();
    mock.onPost(endpoint).replyOnce(503).onPost(endpoint).reply(200, { ok: true });

    await expect(
      client.post(endpoint, undefined, { rateLimitKey: 'products.postContentGetCardsList' })
    ).resolves.toEqual({ ok: true });
    expect(mock.history.post).toHaveLength(2);
  });
});

it.each([
  ['analytics.getSalesFunnelProducts', 'analytics.postSalesFunnelProducts', 'products'],
  [
    'analytics.getSalesFunnelProductsHistory',
    'analytics.postSalesFunnelProductsHistory',
    'products/history',
  ],
  [
    'analytics.getSalesFunnelGroupedHistory',
    'analytics.postSalesFunnelGroupedHistory',
    'grouped/history',
  ],
])('preserves direct POST reads with the former limiter key %s', (previous, current, path) => {
  const url = `https://seller-analytics-api.wildberries.ru/api/analytics/v3/sales-funnel/${path}`;
  expect(getOperationEffect('POST', url, { rateLimitKey: previous })).toBe('read');
  expect(getOperationEffect('POST', url, { rateLimitKey: current })).toBe('read');
  expect(getOperationEffect('POST', url, { rateLimitKey: previous, ...writeOptions })).toBe(
    'write'
  );
});

describe.each([
  { method: 'warehouseRemains', path: 'warehouse_remains' },
  { method: 'acceptanceReport', path: 'acceptance_report' },
  { method: 'paidStorage', path: 'paid_storage' },
] as const)('reports.$method job creation', ({ method, path }) => {
  const url = `https://seller-analytics-api.wildberries.ru/api/v1/${path}`;
  const rateLimitKey = `reports.${path}`;
  const legacyKey = `reports.${method}`;

  it.each(['', '/?locale=ru'])('protects the exact job path with suffix "%s"', (suffix) => {
    const target = url + suffix;
    expect(getOperationEffect('GET', target)).toBe('write');
    expect(getOperationEffect('GET', target, { rateLimitKey })).toBe('write');
    expect(getOperationEffect('GET', target, { rateLimitKey: legacyKey })).toBe('write');
    expect(getOperationEffect('GET', target, { operationKey: legacyKey })).toBe('write');
  });

  it.each(['503', 'timeout', '429'])(
    'handles %s through the module and BaseClient',
    async (failure) => {
      const { client, mock, limiter } = setup();
      limiter.configure(rateLimitKey, { requestsPerMinute: 6000 });
      const first = mock.onGet(url);
      if (failure === 'timeout') first.timeoutOnce();
      else if (failure === '429') first.replyOnce(429, {}, { 'Retry-After': '0' });
      else first.replyOnce(503);
      mock.onGet(url).reply(200, { data: { taskId: 'example' } });

      const result = new ReportsModule(client)[method]();
      if (failure === '429') await expect(result).resolves.toEqual({ data: { taskId: 'example' } });
      else if (failure === 'timeout') await expect(result).rejects.toBeInstanceOf(NetworkError);
      else await expect(result).rejects.toMatchObject({ statusCode: 503 });
      expect(mock.history.get).toHaveLength(failure === '429' ? 2 : 1);
    }
  );

  it.each(['status', 'download'])('still retries a bare task %s GET', async (action) => {
    const { client, mock } = setup();
    const target = `${url}/tasks/example/${action}`;
    mock.onGet(target).replyOnce(503).onGet(target).reply(200, { ok: true });

    await expect(client.get(target)).resolves.toEqual({ ok: true });
    expect(mock.history.get).toHaveLength(2);
  });
});

describe('SDK-01 per-request retryWrites override', () => {
  const transientWriteFailures = [
    ['a 503', (mock: ReturnType<typeof setup>['mock']) => mock.onPost(endpoint).replyOnce(503)],
    ['a timeout', (mock: ReturnType<typeof setup>['mock']) => mock.onPost(endpoint).timeoutOnce()],
  ] as const;

  it.each(transientWriteFailures)(
    'retries a write after %s when the request opts in',
    async (_case, fail) => {
      const { client, mock } = setup();
      fail(mock);
      mock.onPost(endpoint).reply(200, { ok: true });

      await expect(
        client.post(endpoint, undefined, { ...writeOptions, retryWrites: true })
      ).resolves.toEqual({ ok: true });
      expect(mock.history.post).toHaveLength(2);
    }
  );

  it.each(transientWriteFailures)(
    'keeps a write single-attempt after %s when the request opts out',
    async (_case, fail) => {
      const { client, mock } = setup({ retryWrites: true });
      fail(mock);
      mock.onPost(endpoint).reply(200, { ok: true });

      await expect(
        client.post(endpoint, undefined, { ...writeOptions, retryWrites: false })
      ).rejects.toBeInstanceOf(NetworkError);
      expect(mock.history.post).toHaveLength(1);
    }
  );

  it.each([
    [undefined, 1],
    [false, 1],
    [true, 2],
  ] as const)(
    'uses the global setting when the request omits it (%s → %i attempts)',
    async (retryWrites, attempts) => {
      const { client, mock } = setup({ retryWrites });
      mock.onPost(endpoint).replyOnce(503).onPost(endpoint).reply(200, { ok: true });

      const result = client.post(endpoint, undefined, writeOptions);
      if (attempts === 1) await expect(result).rejects.toMatchObject({ statusCode: 503 });
      else await expect(result).resolves.toEqual({ ok: true });
      expect(mock.history.post).toHaveLength(attempts);
    }
  );

  it.each([
    [false, true],
    [true, false],
  ] as const)(
    'keeps a write retryable after 429 with global retryWrites %s and request retryWrites %s',
    async (global, perRequest) => {
      const { client, mock } = setup({ retryWrites: global });
      mock
        .onPost(endpoint)
        .replyOnce(429, {}, { 'Retry-After': '0' })
        .onPost(endpoint)
        .reply(200, { ok: true });

      await expect(
        client.post(endpoint, undefined, { ...writeOptions, retryWrites: perRequest })
      ).resolves.toEqual({ ok: true });
      expect(mock.history.post).toHaveLength(2);
    }
  );

  it('does not change retry behavior of read-only requests', async () => {
    const { client, mock } = setup();
    mock.onGet(endpoint).replyOnce(503).onGet(endpoint).reply(200, { ok: true });

    await expect(client.get(endpoint, { retryWrites: false })).resolves.toEqual({ ok: true });
    expect(mock.history.get).toHaveLength(2);
  });

  it('throws the final error when an opted-in write keeps failing', async () => {
    const { client, mock } = setup({ maxRetries: 2 });
    mock.onPost(endpoint).reply(503);

    await expect(
      client.post(endpoint, undefined, { ...writeOptions, retryWrites: true })
    ).rejects.toMatchObject({ statusCode: 503 });
    expect(mock.history.post).toHaveLength(3);
  });

  it('overrides the handler configuration on RetryHandler itself', async () => {
    const operation = vi
      .fn<() => Promise<unknown>>()
      .mockRejectedValueOnce(new NetworkError('Synthetic 503', false, 503))
      .mockResolvedValue({ ok: true });
    const read = { operationEffect: 'read' } as const;
    const write = { operationEffect: 'write' } as const;

    await expect(
      new RetryHandler({ maxRetries: 1, retryDelay: 0 }).executeWithRetry(operation, 'opt-in', {
        ...write,
        retryWrites: true,
      })
    ).resolves.toEqual({ ok: true });
    operation.mockClear();
    operation.mockRejectedValueOnce(new NetworkError('Synthetic 503', false, 503));

    await expect(
      new RetryHandler({ maxRetries: 1, retryDelay: 0, retryWrites: true }).executeWithRetry(
        operation,
        'opt-out',
        { ...write, retryWrites: false }
      )
    ).rejects.toMatchObject({ statusCode: 503 });
    expect(operation).toHaveBeenCalledTimes(1);
    operation.mockClear();

    await expect(
      new RetryHandler({ maxRetries: 1, retryDelay: 0, retryWrites: true }).executeWithRetry(
        operation,
        'reads ignore the flag',
        { ...read, retryWrites: false }
      )
    ).resolves.toEqual({ ok: true });
  });
});

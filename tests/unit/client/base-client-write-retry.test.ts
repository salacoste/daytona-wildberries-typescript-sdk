import { AxiosError, type AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { describe, expect, it, vi } from 'vitest';
import { BaseClient } from '../../../src/client/base-client';
import type { RateLimiter } from '../../../src/client/rate-limiter';
import type { SDKConfig } from '../../../src/config';
import { NetworkError } from '../../../src/errors';
import { PromotionModule } from '../../../src/modules/promotion';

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

import axios, { type AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { describe, expect, it } from 'vitest';
import { WildberriesSDK } from '../../src';

const apiKey = 'synthetic-test-key';
const campaign = { name: 'Test campaign', nms: [123] };
const funnel = { selectedPeriod: { start: '2026-01-01', end: '2026-01-31' }, limit: 10 };
const newsParams = { from: '2026-01-01', fromID: 17 };
const baseUrls = {
  promotion: 'https://promotion.example.invalid:8443/',
  analytics: 'http://analytics.example.invalid/',
  common: 'https://common.example.invalid/',
};

describe('WildberriesSDK baseUrls', () => {
  describe.each([
    {
      category: 'promotion',
      defaultOrigin: 'https://advert-api.wildberries.ru',
      override: 'https://promotion.example.invalid:8443',
      method: 'post' as const,
      path: '/adv/v2/seacat/save-ad',
      query: '',
      body: campaign,
      call: (sdk: WildberriesSDK) => sdk.promotion.createCampaign(campaign),
    },
    {
      category: 'analytics',
      defaultOrigin: 'https://seller-analytics-api.wildberries.ru',
      override: 'http://analytics.example.invalid',
      method: 'post' as const,
      path: '/api/analytics/v3/sales-funnel/products',
      query: '',
      body: funnel,
      call: (sdk: WildberriesSDK) => sdk.analytics.getSalesFunnelProducts(funnel),
    },
    {
      category: 'common',
      defaultOrigin: 'https://common-api.wildberries.ru',
      override: 'https://common.example.invalid',
      method: 'get' as const,
      path: '/api/communications/v2/news',
      query: '?from=2026-01-01&fromID=17',
      body: undefined,
      call: (sdk: WildberriesSDK) => sdk.general.news(newsParams),
    },
  ])('$category', ({ defaultOrigin, override, method, path, query, body, call }) => {
    it.each([true, false])('routes the request with baseUrls configured=%s', async (configured) => {
      const sdk = new WildberriesSDK({
        apiKey,
        baseUrls: configured ? baseUrls : undefined,
      });
      const { client } = sdk as unknown as { client: { axios: AxiosInstance } };
      const mock = new MockAdapter(client.axios);
      // Capture either destination so the assertion shows the URL actually used.
      mock.onAny().reply(200, {});

      try {
        await call(sdk);

        expect(mock.history[method]).toHaveLength(1);
        const [request] = mock.history[method];
        expect(request.method).toBe(method);
        expect(axios.getUri(request)).toBe(
          `${configured ? override : defaultOrigin}${path}${query}`
        );
        expect(request.data).toBe(body === undefined ? undefined : JSON.stringify(body));
      } finally {
        mock.restore();
      }
    });
  });

  it('treats an undefined entry as no override', async () => {
    const sdk = new WildberriesSDK({ apiKey, baseUrls: { promotion: undefined } });
    const { client } = sdk as unknown as { client: { axios: AxiosInstance } };
    const mock = new MockAdapter(client.axios);
    mock.onAny().reply(200, {});

    try {
      await sdk.promotion.createCampaign(campaign);
      expect(axios.getUri(mock.history.post[0])).toBe(
        'https://advert-api.wildberries.ru/adv/v2/seacat/save-ad'
      );
    } finally {
      mock.restore();
    }
  });

  it.each([
    '',
    '   ',
    'example.invalid',
    '/relative',
    'https://',
    'https://example.invalid:99999',
    'ftp://example.invalid',
    'https://user:password@example.invalid',
    'https://example.invalid/api',
    'https://example.invalid/?',
    'https://example.invalid/#',
  ])('rejects invalid origin %j during construction', (origin) => {
    expect(() => new WildberriesSDK({ apiKey, baseUrls: { promotion: origin } })).toThrow(
      'Invalid baseUrls.promotion: expected an absolute HTTP or HTTPS origin'
    );
  });
});

import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BaseClient } from '../../../src/client/base-client';
import type { RateLimiter } from '../../../src/client/rate-limiter';
import type { SDKConfig } from '../../../src/config';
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

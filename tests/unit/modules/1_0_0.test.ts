/**
 * Unit tests for the supplemental `1_0_0` module (Type100Module).
 *
 * Coverage:
 * - getAdvFullstats deprecation (task-271): WB disables GET /adv/v3/fullstats on 2027-02-08
 * - getAdvFullstats still calls the v3 endpoint with its rate-limit key
 * - getAdvFullstats is throttled on its own registered bucket (3 req/min, 20 s, burst 1;
 *   Base token class 1 req/hour) — same numbers as promotion.advFullstats, separate bucket
 * - The other supplemental methods pass their own limiter keys without warnings
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { Type100Module } from '../../../src/modules/1_0_0';
import { BaseClient } from '../../../src/client/base-client';
import type { RateLimiter } from '../../../src/client/rate-limiter';
import {
  ALL_RATE_LIMITS,
  RATE_LIMIT_ALIASES,
  getTokenRateLimits,
} from '../../../src/config/rate-limits';
import { basicRateLimits } from '../../../src/config/token-quota-policy';
import type { SDKConfig } from '../../../src/config';
import { PromotionModule } from '../../../src/modules/promotion';
import { resetDeprecationWarnings } from '../../../src/utils/deprecation';
import type { ResponseFullStats } from '../../../src/types/promotion.types';

/* eslint-disable @typescript-eslint/no-deprecated -- intentionally testing a deprecated method */

const options = { ids: '123,456', beginDate: '2026-12-01', endDate: '2026-12-21' };
const fullStatsResponse: ResponseFullStats = [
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

describe('Type100Module', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
  };
  let module: Type100Module;

  beforeEach(() => {
    resetDeprecationWarnings();
    mockClient = {
      get: vi.fn().mockResolvedValue(fullStatsResponse),
      post: vi.fn().mockResolvedValue({}),
    };
    module = new Type100Module(mockClient as unknown as BaseClient);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('getAdvFullstats deprecation (task-271)', () => {
    it('warns once per process that WB disables the endpoint on 2027-02-08 and points to getAdvV4Fullstats', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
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

    it('still calls GET /adv/v3/fullstats with its params, its rate-limit key and a typed response', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        const result: ResponseFullStats = await module.getAdvFullstats(options);

        expect(mockClient.get).toHaveBeenCalledTimes(1);
        expect(mockClient.get).toHaveBeenCalledWith('https://api.wildberries.ru/adv/v3/fullstats', {
          params: options,
          rateLimitKey: '1_0_0.advFullstats',
        });
        expect(result).toEqual(fullStatsResponse);
      } finally {
        warnSpy.mockRestore();
      }
    });

    it('requires all three query parameters at compile time', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        // The endpoint rejects requests without ids / beginDate / endDate — the types now say so.
        await Promise.all([
          // @ts-expect-error — missing beginDate and endDate
          module.getAdvFullstats({ ids: '123' }),
          // @ts-expect-error — the options object is required
          module.getAdvFullstats(),
        ]);
        expect(mockClient.get).toHaveBeenCalledTimes(2);
      } finally {
        warnSpy.mockRestore();
      }
    });

    it('registers 1_0_0.advFullstats in ALL_RATE_LIMITS with the published quota, not the parser default', () => {
      // Before task-271 the key was only in the unaggregated generated file, with the 10 req/min
      // 6 s burst 5 placeholder — and the method passed no key at all.
      expect(ALL_RATE_LIMITS['1_0_0.advFullstats']).toEqual({
        requestsPerMinute: 3,
        intervalSeconds: 20,
        burstLimit: 1,
      });
      // Same WB per-seller quota as the promotion-module v3 method, but a separate SDK bucket.
      const promotionConfig = ALL_RATE_LIMITS['promotion.advFullstats'];
      expect(promotionConfig.requestsPerMinute).toBe(3);
      expect(promotionConfig.intervalSeconds).toBe(20);
      expect(promotionConfig.burstLimit).toBe(1);
      expect(RATE_LIMIT_ALIASES.has('1_0_0.advFullstats')).toBe(false);
    });

    it('gives the Base token class 1 request per hour for the key', () => {
      const [basic, basicWithSecret] = basicRateLimits.get('1_0_0.advFullstats') ?? [];
      expect(basic?.window).toEqual({ requests: 1, seconds: 3600 });
      expect(basic?.burstLimit).toBe(1);
      expect(basicWithSecret?.window).toEqual({ requests: 3, seconds: 60 });

      const base = { tokenType: 'basic', basicTokenHasSecret: false } as SDKConfig;
      const baseWithSecret = { tokenType: 'basic', basicTokenHasSecret: true } as SDKConfig;
      expect(getTokenRateLimits(base)['1_0_0.advFullstats'].window).toEqual({
        requests: 1,
        seconds: 3600,
      });
      expect(getTokenRateLimits(baseWithSecret)['1_0_0.advFullstats'].window).toEqual({
        requests: 3,
        seconds: 60,
      });
    });
  });

  describe('other supplemental methods', () => {
    it.each([
      '1_0_0.contentTags',
      '1_0_0.advAdvert',
      '1_0_0.postAdvFullstats',
      '1_0_0.calendarPromotions',
    ])('keeps %s on its own SDK fallback pending same-host quota evidence', (key) => {
      expect(RATE_LIMIT_ALIASES.has(key)).toBe(false);
      expect(ALL_RATE_LIMITS[key]).toEqual({
        requestsPerMinute: 10,
        intervalSeconds: 6,
        burstLimit: 5,
      });
      expect(basicRateLimits.has(key)).toBe(false);
      for (const tokenType of ['basic', 'test'] as const) {
        expect(getTokenRateLimits({ tokenType } as SDKConfig)[key]).toEqual({
          requestsPerMinute: 1,
          intervalSeconds: 6,
          burstLimit: 1,
        });
      }
    });

    it('pass their limiter keys without a deprecation warning', async () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        mockClient.get.mockResolvedValue({});
        await module.getContentTags();
        await module.getAdvAdvert({ id: 123 });
        await module.createAdvFullstat([]);
        await module.getCalendarPromotions();

        expect(warnSpy).not.toHaveBeenCalled();
        expect(mockClient.get).toHaveBeenNthCalledWith(
          1,
          'https://api.wildberries.ru/content/v2/tags',
          { rateLimitKey: '1_0_0.contentTags' }
        );
        expect(mockClient.get).toHaveBeenNthCalledWith(
          2,
          'https://api.wildberries.ru/adv/v1/advert',
          { params: { id: 123 }, rateLimitKey: '1_0_0.advAdvert' }
        );
        expect(mockClient.post).toHaveBeenCalledWith(
          'https://api.wildberries.ru/adv/v2/fullstats',
          [],
          { rateLimitKey: '1_0_0.postAdvFullstats' }
        );
        expect(mockClient.get).toHaveBeenNthCalledWith(
          3,
          'https://api.wildberries.ru/api/v1/calendar/promotions',
          { rateLimitKey: '1_0_0.calendarPromotions' }
        );
      } finally {
        warnSpy.mockRestore();
      }
    });
  });
});

describe('Type100Module.getAdvFullstats rate limiting', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-21T05:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function setup() {
    resetDeprecationWarnings();
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const client = new BaseClient({
      apiKey: 'sdk-1-0-0-fullstats-synthetic',
      logLevel: 'error',
      retryConfig: { maxRetries: 0 },
    });
    const { axios, rateLimiter } = client as unknown as {
      axios: AxiosInstance;
      rateLimiter: RateLimiter;
    };
    const mock = new MockAdapter(axios);
    mock
      .onGet('https://advert-api.wildberries.ru/adv/v3/fullstats')
      .reply(200, fullStatsResponse)
      .onGet('https://api.wildberries.ru/adv/v3/fullstats')
      .reply(200, fullStatsResponse);
    return {
      warnSpy,
      mock,
      rateLimiter,
      promotion: new PromotionModule(client),
      legacy: new Type100Module(client),
    };
  }

  const legacyUrl = 'https://api.wildberries.ru/adv/v3/fullstats';
  const promotionUrl = 'https://advert-api.wildberries.ru/adv/v3/fullstats';

  it('is throttled: the second call waits 20 s for the next slot (it was unlimited before)', async () => {
    const { warnSpy, mock, legacy } = setup();
    try {
      await legacy.getAdvFullstats(options);
      expect(mock.history.get).toHaveLength(1);

      const pending = legacy.getAdvFullstats(options);
      await vi.advanceTimersByTimeAsync(19_999);
      expect(mock.history.get).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(1);
      await pending;
      expect(mock.history.get.map(({ url }) => url)).toEqual([legacyUrl, legacyUrl]);
    } finally {
      warnSpy.mockRestore();
      mock.restore();
    }
  });

  it('uses its own bucket: the promotion-module v3 method does not consume it', async () => {
    const { warnSpy, mock, rateLimiter, promotion, legacy } = setup();
    try {
      await promotion.getAdvFullstats(options);
      const promotionRemaining = rateLimiter.getRemainingTokens('promotion.advFullstats');

      // Own bucket with its own token: goes out immediately despite the promotion call.
      await legacy.getAdvFullstats(options);
      expect(mock.history.get.map(({ url }) => url)).toEqual([promotionUrl, legacyUrl]);
      expect(rateLimiter.getRemainingTokens('promotion.advFullstats')).toBe(promotionRemaining);
    } finally {
      warnSpy.mockRestore();
      mock.restore();
    }
  });
});

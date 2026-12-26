/**
 * Unit tests for the supplemental `1_0_0` module (Type100Module).
 *
 * Coverage:
 * - 9.0.0 removed getAdvFullstats (GET /adv/v3/fullstats, disabled by WB on 2027-02-08) and
 *   its `1_0_0.advFullstats` limiter (task-416)
 * - The other supplemental methods pass their own limiter keys without warnings
 */

import { describe, it, expect, expectTypeOf, vi, beforeEach, afterEach } from 'vitest';
import { Type100Module } from '../../../src/modules/1_0_0';
import type { BaseClient } from '../../../src/client/base-client';
import {
  ALL_RATE_LIMITS,
  RATE_LIMIT_ALIASES,
  getTokenRateLimits,
} from '../../../src/config/rate-limits';
import { basicRateLimits } from '../../../src/config/token-quota-policy';
import type { SDKConfig } from '../../../src/config';
import { resetDeprecationWarnings } from '../../../src/utils/deprecation';

describe('Type100Module', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
  };
  let module: Type100Module;

  beforeEach(() => {
    resetDeprecationWarnings();
    mockClient = {
      get: vi.fn().mockResolvedValue({}),
      post: vi.fn().mockResolvedValue({}),
    };
    module = new Type100Module(mockClient as unknown as BaseClient);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });
  it('omits the retired v3 fullstats method and its limiter (task-416)', () => {
    expectTypeOf<Type100Module>().not.toHaveProperty('getAdvFullstats');
    expect(module).not.toHaveProperty('getAdvFullstats');
    expect('1_0_0.advFullstats' in ALL_RATE_LIMITS).toBe(false);
    expect(basicRateLimits.has('1_0_0.advFullstats')).toBe(false);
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

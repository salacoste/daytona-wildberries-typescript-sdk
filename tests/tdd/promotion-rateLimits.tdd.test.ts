/**
 * TDD RED-PHASE Tests for task-56: Rate Limits Configuration
 *
 * Tests verify: All 6 new/updated endpoints have correct rate limit configuration
 * in promotion-rate-limits.ts with proper requestsPerMinute, intervalSeconds, and burstLimit.
 *
 * Every expectation targets the key the method ACTUALLY passes as `rateLimitKey` in
 * src/modules/promotion/index.ts (task-269): `updateBids` uses `promotion.updateBids`,
 * not `promotion.bidsV1` (that key belonged to a deprecated duplicate wrapper removed in
 * v4.0.0, commit 62bed3f88e); the normquery / campaign-products helpers use their own
 * alias keys, not the legacy `promotion.normquery*` / `promotion.patchAdvAuctionNms`
 * keys of their lower-level siblings.
 *
 * Expected: Tests FAIL if rate limit keys don't match rateLimitKey values in module methods
 * or if config values don't match the documented API limits.
 * @see task-269 - stale `promotion.bidsV1` expectations re-aligned to the current surface
 *
 * @see backlog/tasks/task-56 - Обновить-конфигурацию-rate-limits-для-Promotion-модуля.md
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { promotionRateLimits } from '../../src/config/promotion-rate-limits';

const MODULE_PATH = resolve(__dirname, '../../src/modules/promotion/index.ts');
const moduleSource = readFileSync(MODULE_PATH, 'utf8');

/** All `rateLimitKey: '<literal>'` values passed by the promotion module, in source order. */
const moduleRateLimitKeys: string[] = Array.from(
  moduleSource.matchAll(/rateLimitKey:\s*'([^']+)'/g),
  (match) => match[1]
);

/** Source text of a single module method (from its declaration to the next 2-space-indented member). */
function methodSource(methodName: string): string {
  const start = moduleSource.search(new RegExp(`^  (?:async )?${methodName}\\(`, 'm'));
  if (start === -1) {
    throw new Error(`Method PromotionModule.${methodName}() not found in module source`);
  }
  const rest = moduleSource.slice(start + 1);
  const nextMember = rest.search(/^  (?:async |private |public |protected |\/\*\*|\/\/)/m);
  return nextMember === -1 ? rest : rest.slice(0, nextMember);
}

describe('EPIC: Promotion Rate Limits (task-56)', () => {
  describe('AC #1: All 6 new/updated endpoints have entries in promotion-rate-limits.ts', () => {
    it('should have config entry for getAdvertsV2', () => {
      // The key must match rateLimitKey in module: 'promotion.advertsV2'
      expect(promotionRateLimits).toHaveProperty('promotion.advertsV2');
    });

    it('should have config entry for updateBids', () => {
      // Based on module: rateLimitKey: 'promotion.updateBids'
      expect(promotionRateLimits).toHaveProperty('promotion.updateBids');
    });

    it('should have config entry for updateCampaignProducts', () => {
      // Based on module: rateLimitKey: 'promotion.updateCampaignProducts'
      expect(promotionRateLimits).toHaveProperty('promotion.updateCampaignProducts');
    });

    it('should have config entry for getMinusPhrases', () => {
      // Based on module: rateLimitKey: 'promotion.getMinusPhrases'
      expect(promotionRateLimits).toHaveProperty('promotion.getMinusPhrases');
    });

    it('should have config entry for setMinusPhrases', () => {
      // Based on module: rateLimitKey: 'promotion.setMinusPhrases'
      expect(promotionRateLimits).toHaveProperty('promotion.setMinusPhrases');
    });

    it('should have config entry for getSearchClusterStats', () => {
      // Based on module: rateLimitKey: 'promotion.getSearchClusterStats'
      expect(promotionRateLimits).toHaveProperty('promotion.getSearchClusterStats');
    });
  });

  describe('AC #2: getAdvertsV2 rate limit config', () => {
    it('should have requestsPerMinute: 300', () => {
      expect(promotionRateLimits['promotion.advertsV2']).toBeDefined();
      expect(promotionRateLimits['promotion.advertsV2'].requestsPerMinute).toBe(300);
    });

    it('should have intervalSeconds: 0.2 (200ms)', () => {
      expect(promotionRateLimits['promotion.advertsV2'].intervalSeconds).toBe(0.2);
    });

    it('should have burstLimit: 5', () => {
      expect(promotionRateLimits['promotion.advertsV2'].burstLimit).toBe(5);
    });

    it('should match documented rate limit exactly', () => {
      expect(promotionRateLimits['promotion.advertsV2']).toEqual({
        requestsPerMinute: 300,
        intervalSeconds: 0.2,
        burstLimit: 5,
      });
    });
  });

  describe('AC #3: updateBids rate limit config', () => {
    it('should have requestsPerMinute: 300', () => {
      expect(promotionRateLimits['promotion.updateBids']).toBeDefined();
      expect(promotionRateLimits['promotion.updateBids'].requestsPerMinute).toBe(300);
    });

    it('should have intervalSeconds: 0.2 (200ms)', () => {
      expect(promotionRateLimits['promotion.updateBids'].intervalSeconds).toBe(0.2);
    });

    it('should have burstLimit: 10', () => {
      expect(promotionRateLimits['promotion.updateBids'].burstLimit).toBe(10);
    });

    it('should match documented rate limit exactly', () => {
      expect(promotionRateLimits['promotion.updateBids']).toEqual({
        requestsPerMinute: 300,
        intervalSeconds: 0.2,
        burstLimit: 10,
      });
    });
  });

  describe('AC #4: updateCampaignProducts rate limit config', () => {
    it('should have requestsPerMinute: 60', () => {
      expect(promotionRateLimits['promotion.updateCampaignProducts']).toBeDefined();
      expect(promotionRateLimits['promotion.updateCampaignProducts'].requestsPerMinute).toBe(60);
    });

    it('should have intervalSeconds: 1', () => {
      expect(promotionRateLimits['promotion.updateCampaignProducts'].intervalSeconds).toBe(1);
    });

    it('should not require burstLimit (or have default)', () => {
      // Task says "- " for burst, meaning no specific requirement
      // Should either not have burstLimit or have a reasonable default
      const config = promotionRateLimits['promotion.updateCampaignProducts'];
      expect(config.requestsPerMinute).toBe(60);
      expect(config.intervalSeconds).toBe(1);
    });
  });

  describe('AC #5: getMinusPhrases rate limit config', () => {
    it('should have requestsPerMinute: 300', () => {
      expect(promotionRateLimits['promotion.getMinusPhrases']).toBeDefined();
      expect(promotionRateLimits['promotion.getMinusPhrases'].requestsPerMinute).toBe(300);
    });

    it('should have intervalSeconds: 0.2 (200ms)', () => {
      expect(promotionRateLimits['promotion.getMinusPhrases'].intervalSeconds).toBe(0.2);
    });

    it('should have burstLimit: 10', () => {
      expect(promotionRateLimits['promotion.getMinusPhrases'].burstLimit).toBe(10);
    });

    it('should match documented rate limit exactly', () => {
      expect(promotionRateLimits['promotion.getMinusPhrases']).toEqual({
        requestsPerMinute: 300,
        intervalSeconds: 0.2,
        burstLimit: 10,
      });
    });
  });

  describe('AC #6: setMinusPhrases rate limit config', () => {
    it('should have requestsPerMinute: 300', () => {
      expect(promotionRateLimits['promotion.setMinusPhrases']).toBeDefined();
      expect(promotionRateLimits['promotion.setMinusPhrases'].requestsPerMinute).toBe(300);
    });

    it('should have intervalSeconds: 0.2 (200ms)', () => {
      expect(promotionRateLimits['promotion.setMinusPhrases'].intervalSeconds).toBe(0.2);
    });

    it('should have burstLimit: 10', () => {
      expect(promotionRateLimits['promotion.setMinusPhrases'].burstLimit).toBe(10);
    });

    it('should match documented rate limit exactly', () => {
      expect(promotionRateLimits['promotion.setMinusPhrases']).toEqual({
        requestsPerMinute: 300,
        intervalSeconds: 0.2,
        burstLimit: 10,
      });
    });
  });

  describe('AC #7: getSearchClusterStats rate limit config', () => {
    it('should have requestsPerMinute: 10', () => {
      expect(promotionRateLimits['promotion.getSearchClusterStats']).toBeDefined();
      expect(promotionRateLimits['promotion.getSearchClusterStats'].requestsPerMinute).toBe(10);
    });

    it('should have intervalSeconds: 6', () => {
      expect(promotionRateLimits['promotion.getSearchClusterStats'].intervalSeconds).toBe(6);
    });

    it('should have burstLimit: 20', () => {
      expect(promotionRateLimits['promotion.getSearchClusterStats'].burstLimit).toBe(20);
    });

    it('should match documented rate limit exactly', () => {
      expect(promotionRateLimits['promotion.getSearchClusterStats']).toEqual({
        requestsPerMinute: 10,
        intervalSeconds: 6,
        burstLimit: 20,
      });
    });
  });

  describe('AC #8: Keys in config match rateLimitKey in module methods', () => {
    // method name -> the rateLimitKey its body passes (verified against module source, not comments)
    const task56Methods: Array<[methodName: string, rateLimitKey: string]> = [
      ['getAdvertsV2', 'promotion.advertsV2'],
      ['updateBids', 'promotion.updateBids'],
      ['updateCampaignProducts', 'promotion.updateCampaignProducts'],
      ['getMinusPhrases', 'promotion.getMinusPhrases'],
      ['setMinusPhrases', 'promotion.setMinusPhrases'],
      ['getSearchClusterStats', 'promotion.getSearchClusterStats'],
    ];

    it.each(task56Methods)(
      '%s() should use the key under test and that key must exist in config',
      (methodName, rateLimitKey) => {
        expect(methodSource(methodName)).toContain(`rateLimitKey: '${rateLimitKey}'`);
        expect(promotionRateLimits[rateLimitKey]).toBeDefined();
      }
    );

    it('advertsV2 key should match module rateLimitKey exactly', () => {
      // Module uses: rateLimitKey: 'promotion.advertsV2'
      expect(promotionRateLimits['promotion.advertsV2']).toBeDefined();
    });

    it('updateBids key should match module rateLimitKey exactly', () => {
      // Module uses: rateLimitKey: 'promotion.updateBids' (the old 'promotion.bidsV1'
      // belonged to a removed duplicate wrapper, v4.0.0)
      expect(promotionRateLimits['promotion.updateBids']).toBeDefined();
    });

    it('getMinusPhrases key should match module rateLimitKey exactly', () => {
      // Module uses: rateLimitKey: 'promotion.getMinusPhrases'
      expect(promotionRateLimits['promotion.getMinusPhrases']).toBeDefined();
    });

    it('setMinusPhrases key should match module rateLimitKey exactly', () => {
      // Module uses: rateLimitKey: 'promotion.setMinusPhrases'
      expect(promotionRateLimits['promotion.setMinusPhrases']).toBeDefined();
    });

    it('getSearchClusterStats key should match module rateLimitKey exactly', () => {
      // Module uses: rateLimitKey: 'promotion.getSearchClusterStats'
      expect(promotionRateLimits['promotion.getSearchClusterStats']).toBeDefined();
    });

    it('updateCampaignProducts key should match module rateLimitKey exactly', () => {
      // Module uses: rateLimitKey: 'promotion.updateCampaignProducts'
      expect(promotionRateLimits['promotion.updateCampaignProducts']).toBeDefined();
    });
  });

  describe('Every rateLimitKey used by the promotion module resolves to a config entry', () => {
    it('should find rateLimitKey literals in the module source (source scan is not silently empty)', () => {
      expect(moduleRateLimitKeys.length).toBeGreaterThan(0);
      expect(moduleRateLimitKeys).toContain('promotion.advertsV2');
      expect(moduleRateLimitKeys).toContain('promotion.updateBids');
    });

    describe('task-56 helpers use their own keys, not the legacy sibling keys', () => {
      // Keys the pre-task-269 version of this file checked "by coincidence":
      // they belong to updateAuctionNm / getNormqueryMinus / setNormqueryMinus /
      // getNormqueryStats, not to the task-56 methods.
      const legacySiblings: Array<[methodName: string, legacyKey: string]> = [
        ['updateCampaignProducts', 'promotion.patchAdvAuctionNms'],
        ['getMinusPhrases', 'promotion.normqueryGetMinus'],
        ['setMinusPhrases', 'promotion.normquerySetMinus'],
        ['getSearchClusterStats', 'promotion.normqueryStats'],
      ];

      it.each(legacySiblings)(
        '%s() should not be verified through the legacy key %s',
        (methodName, legacyKey) => {
          const source = methodSource(methodName);
          expect(source).toMatch(/this\.client\.(get|post|put|patch|delete)/);
          expect(source).not.toContain(`rateLimitKey: '${legacyKey}'`);
        }
      );
    });

    it('should have a config entry for every key the module passes', () => {
      const missing = moduleRateLimitKeys.filter((key) => !(key in promotionRateLimits));
      expect(missing).toEqual([]);
    });

    it('should only use promotion-scoped keys', () => {
      for (const key of moduleRateLimitKeys) {
        expect(key).toMatch(/^promotion\.[A-Za-z0-9]+$/);
      }
    });

    it('removed key promotion.bidsV1 should stay gone (wrapper removed in v4.0.0)', () => {
      expect(promotionRateLimits).not.toHaveProperty('promotion.bidsV1');
      expect(moduleRateLimitKeys).not.toContain('promotion.bidsV1');
    });

    it('getV0Positions (task-256) config should match the published limit', () => {
      expect(methodSource('getV0Positions')).toContain("rateLimitKey: 'promotion.getV0Positions'");
      expect(promotionRateLimits['promotion.getV0Positions']).toEqual({
        requestsPerMinute: 10,
        intervalSeconds: 6,
        burstLimit: 1,
      });
    });
  });

  describe('Rate limit sanity checks', () => {
    it('all rate limit entries should have valid requestsPerMinute', () => {
      for (const [key, config] of Object.entries(promotionRateLimits)) {
        expect(config.requestsPerMinute).toBeGreaterThan(0);
        expect(typeof config.requestsPerMinute).toBe('number');
      }
    });

    it('all rate limit entries should have valid intervalSeconds', () => {
      for (const [key, config] of Object.entries(promotionRateLimits)) {
        expect(config.intervalSeconds).toBeGreaterThan(0);
        expect(typeof config.intervalSeconds).toBe('number');
      }
    });

    it('intervalSeconds should be consistent with requestsPerMinute', () => {
      for (const [key, config] of Object.entries(promotionRateLimits)) {
        // intervalSeconds * requestsPerMinute should roughly equal 60
        // Allow for some rounding variance
        const product = config.intervalSeconds * config.requestsPerMinute;
        // Should be approximately 60 (the number of seconds in a minute)
        expect(product).toBeGreaterThanOrEqual(1);
        expect(product).toBeLessThanOrEqual(120);
      }
    });
  });
});

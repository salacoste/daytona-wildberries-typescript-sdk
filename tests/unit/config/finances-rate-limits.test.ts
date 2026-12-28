/**
 * Unit tests for finances rate limit configuration
 *
 * Verifies that all rate limit entries in financesRateLimits have the correct
 * values as specified in the OpenAPI specifications under wildberries_api_doc/13-finances.yaml.
 *
 * @module tests/unit/config/finances-rate-limits
 */

import { describe, it, expect } from 'vitest';
import type { SDKConfig } from '../../../src/config';
import { financesRateLimits } from '../../../src/config/finances-rate-limits';
import { ALL_RATE_LIMITS, getTokenRateLimits } from '../../../src/config/rate-limits';
import { basicRateLimits } from '../../../src/config/token-quota-policy';

const DAY = 86_400;

/** Published Basic-without-secret and Basic-with-secret rows (task-432). */
const basicFinanceQuotas = {
  'finances.accountBalance': [
    {
      requestsPerMinute: 60 / DAY,
      window: { requests: 1, seconds: DAY },
      intervalSeconds: DAY,
      burstLimit: 1,
    },
    {
      requestsPerMinute: 1,
      window: { requests: 1, seconds: 60 },
      intervalSeconds: 60,
      burstLimit: 1,
    },
  ],
  'finances.salesReportsDetailed': [
    {
      requestsPerMinute: 120 / DAY,
      window: { requests: 2, seconds: DAY },
      intervalSeconds: 43_200,
      burstLimit: 1,
    },
    {
      requestsPerMinute: 1,
      window: { requests: 1, seconds: 60 },
      intervalSeconds: 60,
      burstLimit: 1,
    },
  ],
  ...Object.fromEntries(
    ['finances.documentsCategories', 'finances.documentsList', 'finances.documentsDownload'].map(
      (key) => [
        key,
        [
          {
            requestsPerMinute: 60 / DAY,
            window: { requests: 1, seconds: DAY },
            intervalSeconds: DAY,
            burstLimit: 1,
          },
          {
            requestsPerMinute: 6,
            window: { requests: 1, seconds: 10 },
            intervalSeconds: 10,
            burstLimit: 5,
          },
        ],
      ]
    )
  ),
  'finances.createDownloadAll': [
    {
      requestsPerMinute: 60 / DAY,
      window: { requests: 1, seconds: DAY },
      intervalSeconds: DAY,
      burstLimit: 1,
    },
    {
      requestsPerMinute: 0.2,
      window: { requests: 1, seconds: 300 },
      intervalSeconds: 300,
      burstLimit: 5,
    },
  ],
};

describe('finances Basic-token quotas (task-432)', () => {
  const basic = { tokenType: 'basic' } as SDKConfig;
  const basicWithSecret = { tokenType: 'basic', basicTokenHasSecret: true } as SDKConfig;

  it.each(Object.entries(basicFinanceQuotas))('pins the published rows for %s', (key, rows) => {
    expect(basicRateLimits.get(key)).toEqual(rows);
    expect(getTokenRateLimits(basic)[key]).toEqual(rows[0]);
    expect(getTokenRateLimits(basicWithSecret)[key]).toEqual(rows[1]);
  });

  it('models Basic rows for exactly the 6 operations WB splits by token', () => {
    const financeKeys = [...basicRateLimits.keys()].filter((key) => key.startsWith('finances.'));
    expect(financeKeys.sort()).toEqual(Object.keys(basicFinanceQuotas).sort());
  });

  it('keeps the Basic-with-secret rows equal to the Personal/Service rate', () => {
    for (const [key, [, withSecret]] of Object.entries(basicFinanceQuotas)) {
      const standard = ALL_RATE_LIMITS[key];
      expect(withSecret.requestsPerMinute, key).toBe(standard.requestsPerMinute);
      expect(withSecret.intervalSeconds, key).toBe(standard.intervalSeconds);
      expect(withSecret.burstLimit, key).toBe(standard.burstLimit);
    }
  });

  it('leaves Personal and Service tokens on the standard config', () => {
    for (const tokenType of ['personal', 'service'] as const) {
      expect(getTokenRateLimits({ tokenType } as SDKConfig)).toBe(ALL_RATE_LIMITS);
    }
  });
});

describe('financesRateLimits', () => {
  // ──────────────────────────────────────────────────
  // Balance Tier (1 req/min, 60s interval, burst 1)
  // ──────────────────────────────────────────────────

  describe('Balance Tier (1 req/min, 60s interval, burst 1)', () => {
    it('should have correct values for finances.accountBalance', () => {
      expect(financesRateLimits['finances.accountBalance']).toEqual({
        requestsPerMinute: 1,
        intervalSeconds: 60,
        burstLimit: 1,
      });
    });
  });

  // ──────────────────────────────────────────────────
  // Documents Standard Tier (6 req/min, 10s interval, burst 5)
  // ──────────────────────────────────────────────────

  describe('Documents Standard Tier (6 req/min, 10s interval, burst 5)', () => {
    const documentsStandardKeys = [
      'finances.documentsCategories',
      'finances.documentsList',
      'finances.documentsDownload',
    ];

    it.each(documentsStandardKeys)('should have correct values for %s', (key) => {
      expect(financesRateLimits[key]).toEqual({
        requestsPerMinute: 6,
        intervalSeconds: 10,
        burstLimit: 5,
      });
    });
  });

  // ──────────────────────────────────────────────────
  // Download All Tier (1 req/5min, 300s interval, burst 5)
  // ──────────────────────────────────────────────────

  describe('Download All Tier (1 req/5min, 300s interval, burst 5)', () => {
    it('should have correct values for finances.createDownloadAll', () => {
      expect(financesRateLimits['finances.createDownloadAll']).toEqual({
        requestsPerMinute: 1,
        intervalSeconds: 300,
        burstLimit: 5,
      });
    });
  });

  // ──────────────────────────────────────────────────
  // Removed / Renamed Keys
  // ──────────────────────────────────────────────────

  describe('Removed keys', () => {
    it('should NOT have old key finances.postDocumentsDownloadAll', () => {
      expect(financesRateLimits).not.toHaveProperty('finances.postDocumentsDownloadAll');
    });
  });

  // ──────────────────────────────────────────────────
  // Completeness
  // ──────────────────────────────────────────────────

  // v1 Sales Reports Tier (1 req/min, 60s interval, burst 1) — since v3.7.0
  describe('Sales Reports v1 Tier (1 req/min, 60s interval, burst 1)', () => {
    const salesReportsV1Keys = [
      'finances.salesReportsList',
      'finances.salesReportsDetailed',
      'finances.salesReportsDetailedByReportId',
    ];

    for (const key of salesReportsV1Keys) {
      it(`should have correct values for ${key}`, () => {
        expect(financesRateLimits[key]).toEqual({
          requestsPerMinute: 1,
          intervalSeconds: 60,
          burstLimit: 1,
        });
      });
    }
  });

  // v1 Acquiring Reports Tier (1 req/min, 60s interval, burst 1) — since v3.7.0, RU-only
  describe('Acquiring Reports v1 Tier (1 req/min, 60s interval, burst 1)', () => {
    const acquiringReportsV1Keys = [
      'finances.acquiringReportsList',
      'finances.acquiringReportsDetailed',
      'finances.acquiringReportsDetailedByReportId',
    ];

    for (const key of acquiringReportsV1Keys) {
      it(`should have correct values for ${key}`, () => {
        expect(financesRateLimits[key]).toEqual({
          requestsPerMinute: 1,
          intervalSeconds: 60,
          burstLimit: 1,
        });
      });
    }
  });

  describe('Completeness', () => {
    it('should have entries for all 11 expected keys', () => {
      const expectedKeys = [
        'finances.accountBalance',
        'finances.documentsCategories',
        'finances.documentsList',
        'finances.documentsDownload',
        'finances.createDownloadAll',
        // v1 Sales Reports (since v3.7.0)
        'finances.salesReportsList',
        'finances.salesReportsDetailed',
        'finances.salesReportsDetailedByReportId',
        // v1 Acquiring Reports (since v3.7.0)
        'finances.acquiringReportsList',
        'finances.acquiringReportsDetailed',
        'finances.acquiringReportsDetailedByReportId',
      ];

      for (const key of expectedKeys) {
        expect(financesRateLimits).toHaveProperty(key);
      }
    });

    it('should have exactly 11 entries (no unexpected keys)', () => {
      const actualKeys = Object.keys(financesRateLimits);
      expect(actualKeys).toHaveLength(11);
    });
  });
});

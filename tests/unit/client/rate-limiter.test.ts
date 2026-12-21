/**
 * Unit tests for RateLimiter - Token Bucket Algorithm
 *
 * Tests cover:
 * - Token bucket refill logic
 * - Token consumption and queueing
 * - FIFO queue processing
 * - Concurrent requests handling
 * - Configuration methods
 * - Edge cases and boundary conditions
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { RateLimiter } from '../../../src/client/rate-limiter';
import type { RateLimitConfig } from '../../../src/client/rate-limiter';
import { RequestDeadlineError } from '../../../src/client/request-timing';

describe('RateLimiter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Basic Token Consumption', () => {
    it('should allow immediate request when tokens available', async () => {
      const limiter = new RateLimiter({
        test: { requestsPerMinute: 6, burstLimit: 6 },
      });

      const start = Date.now();
      await limiter.waitForSlot('test');
      const elapsed = Date.now() - start;

      expect(elapsed).toBe(0); // Immediate
      expect(limiter.getRemainingTokens('test')).toBe(5);
    });

    it('should queue request when no tokens available', async () => {
      const limiter = new RateLimiter({
        test: { requestsPerMinute: 6, burstLimit: 1 },
      });

      // First request: immediate (consumes the only token)
      await limiter.waitForSlot('test');
      expect(limiter.getRemainingTokens('test')).toBe(0);
      expect(limiter.canProceed('test')).toBe(false);

      // Second request: should queue
      const promise = limiter.waitForSlot('test');

      // Advance time to allow token refill (10 seconds for 1 token at 6/min rate)
      await vi.advanceTimersByTimeAsync(10000);

      await promise; // Should resolve after token refill
      expect(limiter.getRemainingTokens('test')).toBe(0);
    });

    it('should allow unlimited requests for unconfigured endpoints', async () => {
      const limiter = new RateLimiter({
        configured: { requestsPerMinute: 1 },
      });

      // Unconfigured endpoint should be unlimited
      for (let i = 0; i < 100; i++) {
        await limiter.waitForSlot('unconfigured');
      }

      expect(limiter.getRemainingTokens('unconfigured')).toBe(Infinity);
      expect(limiter.canProceed('unconfigured')).toBe(true);
    });
  });

  describe('Token Refill Mechanism', () => {
    it('should refill tokens over time', async () => {
      const limiter = new RateLimiter({
        test: { requestsPerMinute: 6, burstLimit: 6 },
      });

      // Consume all tokens
      for (let i = 0; i < 6; i++) {
        await limiter.waitForSlot('test');
      }

      expect(limiter.getRemainingTokens('test')).toBe(0);

      // Advance 30 seconds (should refill 3 tokens at rate of 6/min = 0.1/s)
      await vi.advanceTimersByTimeAsync(30000);

      expect(limiter.getRemainingTokens('test')).toBeCloseTo(3, 1);
    });

    it('should not exceed capacity when refilling', async () => {
      const limiter = new RateLimiter({
        test: { requestsPerMinute: 6, burstLimit: 6 },
      });

      // Wait long time to ensure refill doesn't exceed capacity
      await vi.advanceTimersByTimeAsync(120000); // 2 minutes

      expect(limiter.getRemainingTokens('test')).toBe(6);
    });
  });

  describe('FIFO Queue Processing', () => {
    it('should process queued requests in FIFO order', async () => {
      const limiter = new RateLimiter({
        test: { requestsPerMinute: 6, burstLimit: 1 },
      });

      const order: number[] = [];

      // Consume the only token
      await limiter.waitForSlot('test');

      // Queue 3 requests
      const p1 = limiter.waitForSlot('test').then(() => order.push(1));
      const p2 = limiter.waitForSlot('test').then(() => order.push(2));
      const p3 = limiter.waitForSlot('test').then(() => order.push(3));

      // Advance time to allow all tokens to refill
      await vi.advanceTimersByTimeAsync(30000);

      await Promise.all([p1, p2, p3]);

      expect(order).toEqual([1, 2, 3]); // FIFO order
    });

    it('should handle concurrent requests from multiple callers', async () => {
      const limiter = new RateLimiter({
        test: { requestsPerMinute: 10, burstLimit: 2 },
      });

      const results: number[] = [];

      // Create 10 concurrent requests
      const promises = Array.from({ length: 10 }, async (_, i) => {
        await limiter.waitForSlot('test');
        results.push(i);
      });

      // First 2 should execute immediately
      await Promise.all(promises.slice(0, 2));
      expect(results).toHaveLength(2);

      // Advance time for remaining requests
      await vi.advanceTimersByTimeAsync(60000);

      await Promise.all(promises);
      expect(results).toHaveLength(10);
    });
  });

  describe('Rate Limit Configurations', () => {
    it('should handle strict rate limit (1 req per 10s)', async () => {
      const limiter = new RateLimiter({
        test: {
          requestsPerMinute: 6,
          intervalSeconds: 10,
          burstLimit: 1,
        },
      });

      // First request
      await limiter.waitForSlot('test');
      expect(limiter.getRemainingTokens('test')).toBe(0);

      // Second request queued
      const p1 = limiter.waitForSlot('test');

      // Advance 9 seconds - not enough
      await vi.advanceTimersByTimeAsync(9000);

      // Advance 1 more second - total 10s, should resolve
      await vi.advanceTimersByTimeAsync(1000);
      await p1;

      expect(limiter.getRemainingTokens('test')).toBe(0);
    });

    it('should handle burst limits correctly', async () => {
      const limiter = new RateLimiter({
        test: {
          requestsPerMinute: 6,
          burstLimit: 10, // Can burst 10 rapid requests
        },
      });

      // Should allow 10 rapid requests (burst)
      for (let i = 0; i < 10; i++) {
        await limiter.waitForSlot('test');
      }

      expect(limiter.getRemainingTokens('test')).toBe(0);
      expect(limiter.canProceed('test')).toBe(false);

      // 11th request should queue
      const p1 = limiter.waitForSlot('test');

      await vi.advanceTimersByTimeAsync(10000); // Wait for refill

      await p1;
    });

    it('should handle very strict limits (1 req per 2 minutes)', async () => {
      const limiter = new RateLimiter({
        test: {
          requestsPerMinute: 0.5, // 1 req per 2 minutes
          intervalSeconds: 120,
          burstLimit: 1,
        },
      });

      await limiter.waitForSlot('test');
      expect(limiter.getRemainingTokens('test')).toBe(0);

      const p1 = limiter.waitForSlot('test');

      // Need to wait 120 seconds for next token
      await vi.advanceTimersByTimeAsync(120000);
      await p1;

      expect(limiter.getRemainingTokens('test')).toBe(0);
    });
  });

  describe('Configuration Methods', () => {
    it('should allow dynamic configuration', () => {
      const limiter = new RateLimiter();

      limiter.configure('test', {
        requestsPerMinute: 10,
        burstLimit: 5,
      });

      expect(limiter.getConfiguration('test')).toEqual({
        requestsPerMinute: 10,
        burstLimit: 5,
      });
    });

    it('should reset bucket when configuration changed', async () => {
      const limiter = new RateLimiter({
        test: { requestsPerMinute: 6, burstLimit: 6 },
      });

      // Consume some tokens
      await limiter.waitForSlot('test');
      await limiter.waitForSlot('test');
      expect(limiter.getRemainingTokens('test')).toBe(4);

      // Reconfigure (should reset bucket)
      limiter.configure('test', { requestsPerMinute: 10 });

      // Should have full capacity again
      expect(limiter.getRemainingTokens('test')).toBe(10);
    });

    it('should return undefined for unconfigured endpoints', () => {
      const limiter = new RateLimiter({
        test: { requestsPerMinute: 10 },
      });

      expect(limiter.getConfiguration('unconfigured')).toBeUndefined();
    });
  });

  describe('Monitoring Methods', () => {
    it('should report remaining tokens accurately', async () => {
      const limiter = new RateLimiter({
        test: { requestsPerMinute: 6, burstLimit: 6 },
      });

      expect(limiter.getRemainingTokens('test')).toBe(6);

      await limiter.waitForSlot('test');
      expect(limiter.getRemainingTokens('test')).toBe(5);

      await limiter.waitForSlot('test');
      expect(limiter.getRemainingTokens('test')).toBe(4);
    });

    it('should indicate when requests can proceed', async () => {
      const limiter = new RateLimiter({
        test: { requestsPerMinute: 6, burstLimit: 1 },
      });

      expect(limiter.canProceed('test')).toBe(true);

      await limiter.waitForSlot('test');
      expect(limiter.canProceed('test')).toBe(false);

      await vi.advanceTimersByTimeAsync(10000);
      expect(limiter.canProceed('test')).toBe(true);
    });
  });

  describe('Reset Functionality', () => {
    it('should reset specific endpoint', async () => {
      const limiter = new RateLimiter({
        test1: { requestsPerMinute: 6 },
        test2: { requestsPerMinute: 10 },
      });

      await limiter.waitForSlot('test1');
      await limiter.waitForSlot('test2');

      limiter.reset('test1');

      // test1 should be reset to full capacity
      expect(limiter.getRemainingTokens('test1')).toBe(6);
      // test2 should still have consumed token
      expect(limiter.getRemainingTokens('test2')).toBe(9);
    });

    it('should reset all endpoints when no key provided', async () => {
      const limiter = new RateLimiter({
        test1: { requestsPerMinute: 6 },
        test2: { requestsPerMinute: 10 },
      });

      await limiter.waitForSlot('test1');
      await limiter.waitForSlot('test2');

      limiter.reset();

      // Both should be reset
      expect(limiter.getRemainingTokens('test1')).toBe(6);
      expect(limiter.getRemainingTokens('test2')).toBe(10);
    });

    it('moves queued requests onto the fresh bucket of the reset endpoint', async () => {
      const limiter = new RateLimiter({ test: { requestsPerMinute: 6, burstLimit: 1 } });
      const admitted: number[] = [];
      await limiter.waitForSlot('test');
      const queued = [1, 2, 3].map((id) =>
        limiter.waitForSlot('test').then(() => admitted.push(id))
      );

      limiter.reset('test');
      await vi.advanceTimersByTimeAsync(0);

      // The fresh bucket holds one token; the rest keep their arrival order.
      expect(admitted).toEqual([1]);
      expect(limiter.getRemainingTokens('test')).toBe(0);
      await vi.advanceTimersByTimeAsync(9999);
      expect(admitted).toEqual([1]);
      await vi.advanceTimersByTimeAsync(1);
      expect(admitted).toEqual([1, 2]);
      await vi.advanceTimersByTimeAsync(10_000);
      expect(admitted).toEqual([1, 2, 3]);
      await Promise.all(queued);
    });

    it('moves queued requests onto fresh buckets when all endpoints are reset', async () => {
      const limiter = new RateLimiter(
        {
          test: { requestsPerMinute: 6, burstLimit: 1 },
          other: { requestsPerMinute: 6, burstLimit: 1 },
        },
        undefined,
        { requestsPerMinute: 100 }
      );
      await Promise.all([limiter.waitForSlot('test'), limiter.waitForSlot('other')]);
      const queued = Promise.all([
        limiter.waitForSlot('test'),
        limiter.waitForSlot('other'),
        limiter.waitForSlot(undefined),
      ]);

      limiter.reset();
      await queued;

      expect(limiter.getRemainingTokens('test')).toBe(0);
      expect(limiter.getRemainingTokens('other')).toBe(0);
    });

    it('leaves queued requests of other endpoints untouched', async () => {
      const limiter = new RateLimiter({
        test: { requestsPerMinute: 6, burstLimit: 1 },
        other: { requestsPerMinute: 6, burstLimit: 1 },
      });
      await limiter.waitForSlot('test');
      const queued = limiter.waitForSlot('test');

      limiter.reset('other');
      await vi.advanceTimersByTimeAsync(9999);
      let resolved = false;
      void queued.then(() => {
        resolved = true;
      });
      await vi.advanceTimersByTimeAsync(1);
      await queued;
      expect(resolved).toBe(true);
    });
  });

  describe('Deadline fast-fail', () => {
    const hourly = { requestsPerMinute: 1, intervalSeconds: 3600, burstLimit: 1 };

    it('rejects at once when the next slot falls after the deadline', async () => {
      const limiter = new RateLimiter({ test: hourly });
      await limiter.waitForSlot('test');
      const outcome = limiter.waitForSlot('test', Date.now() + 30_000).then(
        () => 'resolved',
        (error: unknown) => (error instanceof RequestDeadlineError ? 'deadline' : 'other')
      );

      // No wait until the deadline: the request cannot be admitted in time.
      expect(await outcome).toBe('deadline');
      expect(vi.getTimerCount()).toBe(0);
      await vi.advanceTimersByTimeAsync(3_600_000);
      expect(await outcome).toBe('deadline');
    });

    it('rejects at once when only the global budget cannot admit the request in time', async () => {
      const limiter = new RateLimiter({}, undefined, { requestsPerSecond: 1 });
      await limiter.waitForSlot(undefined);

      await expect(limiter.waitForSlot(undefined, Date.now() + 999)).rejects.toBeInstanceOf(
        RequestDeadlineError
      );
      expect(vi.getTimerCount()).toBe(0);
    });

    it('still queues a request whose slot arrives before its deadline', async () => {
      const limiter = new RateLimiter({ test: hourly });
      await limiter.waitForSlot('test');
      const queued = limiter.waitForSlot('test', Date.now() + 3_600_001);

      let resolved = false;
      void queued.then(() => {
        resolved = true;
      });
      await vi.advanceTimersByTimeAsync(3_599_999);
      expect(resolved).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      await queued;
      expect(resolved).toBe(true);
    });

    it('does not let a rejected request delay or consume the slot of a later one', async () => {
      const limiter = new RateLimiter({ test: hourly });
      await limiter.waitForSlot('test');
      await expect(limiter.waitForSlot('test', Date.now() + 30_000)).rejects.toBeInstanceOf(
        RequestDeadlineError
      );
      const later = limiter.waitForSlot('test');

      await vi.advanceTimersByTimeAsync(3_600_000);
      await later;
      expect(limiter.getRemainingTokens('test')).toBe(0);
    });
  });

  describe('Long queue warning', () => {
    const hourly = { requestsPerMinute: 1, intervalSeconds: 3600, burstLimit: 1 };

    it('reports once when a request stays queued past the threshold', async () => {
      const onQueueWarning = vi.fn();
      const limiter = new RateLimiter({ test: hourly }, undefined, undefined, {
        queueWarningMs: 60_000,
        onQueueWarning,
      });
      await limiter.waitForSlot('test');
      const queued = limiter.waitForSlot('test');

      await vi.advanceTimersByTimeAsync(59_999);
      expect(onQueueWarning).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      expect(onQueueWarning).toHaveBeenCalledTimes(1);
      expect(onQueueWarning).toHaveBeenLastCalledWith({
        rateLimitKey: 'test',
        queuedMs: 60_000,
        nextSlotInMs: 3_540_000,
      });
      await vi.advanceTimersByTimeAsync(1_800_000);
      expect(onQueueWarning).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(1_740_000);
      await queued;
      expect(onQueueWarning).toHaveBeenCalledTimes(1);
    });

    it('reports each queued request separately', async () => {
      const onQueueWarning = vi.fn();
      const limiter = new RateLimiter({ test: hourly }, undefined, undefined, {
        queueWarningMs: 1000,
        onQueueWarning,
      });
      await limiter.waitForSlot('test');
      const queued = Promise.all([limiter.waitForSlot('test'), limiter.waitForSlot('test')]);

      await vi.advanceTimersByTimeAsync(1000);
      // The estimate is per bucket, so both report the next refill of the endpoint.
      expect(onQueueWarning.mock.calls.map(([event]) => event.nextSlotInMs)).toEqual([
        3_599_000, 3_599_000,
      ]);
      await vi.advanceTimersByTimeAsync(7_199_000);
      await queued;
      expect(onQueueWarning).toHaveBeenCalledTimes(2);
    });

    it('stays silent for requests admitted before the threshold and without a listener', async () => {
      const onQueueWarning = vi.fn();
      const limiter = new RateLimiter(
        { test: { requestsPerMinute: 6, burstLimit: 1 }, quiet: hourly },
        undefined,
        undefined,
        { queueWarningMs: 60_000, onQueueWarning }
      );
      await limiter.waitForSlot('test');
      const quick = limiter.waitForSlot('test');
      await vi.advanceTimersByTimeAsync(10_000);
      await quick;
      expect(onQueueWarning).not.toHaveBeenCalled();

      await limiter.waitForSlot('quiet');
      const slow = limiter.waitForSlot('quiet');
      await vi.advanceTimersByTimeAsync(60_000);
      expect(onQueueWarning).toHaveBeenCalledTimes(1);
      expect(onQueueWarning).toHaveBeenLastCalledWith({
        rateLimitKey: 'quiet',
        queuedMs: 60_000,
        nextSlotInMs: 3_540_000,
      });
      await vi.advanceTimersByTimeAsync(3_600_000);
      await slow;
    });

    it('does not schedule a warning wake-up without a listener', async () => {
      const limiter = new RateLimiter({ test: hourly });
      await limiter.waitForSlot('test');
      const queued = limiter.waitForSlot('test');

      await vi.advanceTimersByTimeAsync(60_000);
      expect(vi.getTimerCount()).toBe(1);
      await vi.advanceTimersByTimeAsync(3_600_000);
      await queued;
    });

    it.each([0, -1, 1.5, NaN, Infinity])('rejects an invalid threshold of %s', (queueWarningMs) => {
      expect(
        () => new RateLimiter({}, undefined, undefined, { queueWarningMs, onQueueWarning: vi.fn() })
      ).toThrow(RangeError);
    });

    it('defaults to a one-minute threshold', async () => {
      const onQueueWarning = vi.fn();
      const limiter = new RateLimiter({ test: hourly }, undefined, undefined, { onQueueWarning });
      await limiter.waitForSlot('test');
      const queued = limiter.waitForSlot('test');

      await vi.advanceTimersByTimeAsync(59_999);
      expect(onQueueWarning).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      expect(onQueueWarning).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(3_600_000);
      await queued;
    });
  });

  describe('Global budget history', () => {
    interface LimiterInternals {
      globalBudget?: { history: number[] };
    }

    it('drops timestamps older than the longest window regardless of the cap', async () => {
      const limiter = new RateLimiter({}, undefined, { requestsPerMinute: 1_000_000 });
      const { globalBudget } = limiter as unknown as LimiterInternals;
      const historyLength = () => globalBudget?.history.length;

      for (let request = 0; request < 3; request++) await limiter.waitForSlot(undefined);
      expect(historyLength()).toBe(3);

      await vi.advanceTimersByTimeAsync(59_999);
      await limiter.waitForSlot(undefined);
      expect(historyLength()).toBe(4);

      await vi.advanceTimersByTimeAsync(1);
      await limiter.waitForSlot(undefined);
      // The three timestamps from the start are older than the window; the fourth is not.
      expect(historyLength()).toBe(2);
    });

    it('keeps enforcing the rolling window across a trim', async () => {
      const limiter = new RateLimiter({}, undefined, { requestsPerMinute: 2 });
      await Promise.all([limiter.waitForSlot(undefined), limiter.waitForSlot(undefined)]);
      const third = limiter.waitForSlot(undefined);

      await vi.advanceTimersByTimeAsync(59_999);
      let resolved = false;
      void third.then(() => {
        resolved = true;
      });
      expect(resolved).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      await third;
      await limiter.waitForSlot(undefined);
      await expect(limiter.waitForSlot(undefined, Date.now() + 59_999)).rejects.toBeInstanceOf(
        RequestDeadlineError
      );
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty configuration', () => {
      const limiter = new RateLimiter();

      expect(limiter.getRemainingTokens('any')).toBe(Infinity);
      expect(limiter.canProceed('any')).toBe(true);
      expect(limiter.getConfiguration('any')).toBeUndefined();
    });

    it('should handle multiple endpoints independently', async () => {
      const limiter = new RateLimiter({
        endpoint1: { requestsPerMinute: 6, burstLimit: 1 },
        endpoint2: { requestsPerMinute: 10, burstLimit: 2 },
      });

      await limiter.waitForSlot('endpoint1');
      expect(limiter.getRemainingTokens('endpoint1')).toBe(0);
      expect(limiter.getRemainingTokens('endpoint2')).toBe(2);

      await limiter.waitForSlot('endpoint2');
      expect(limiter.getRemainingTokens('endpoint1')).toBe(0);
      expect(limiter.getRemainingTokens('endpoint2')).toBe(1);
    });

    it('should handle rapid successive requests', async () => {
      const limiter = new RateLimiter({
        test: { requestsPerMinute: 60, burstLimit: 10 },
      });

      const promises = Array.from({ length: 20 }, () => limiter.waitForSlot('test'));

      // First 10 immediate (burst)
      await Promise.all(promises.slice(0, 10));
      expect(limiter.getRemainingTokens('test')).toBe(0);

      // Remaining 10 queued
      await vi.advanceTimersByTimeAsync(10000);
      await Promise.all(promises.slice(10));
    });
  });
});

// ============================================================================
// applyBasicTokenMultipliers
// ============================================================================

import { applyBasicTokenMultipliers } from '../../../src/config/rate-limits';

// task-275: `penaltyMultiplier` applies to the statuses a key documents in `penaltyStatuses`.
describe('Penalized response statuses (task-275)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // Slots taken from a 20-token bucket by one attempt answered with `status`.
  const spent = async (config: Partial<RateLimitConfig>, status?: number): Promise<number> => {
    const limiter = new RateLimiter({ test: { requestsPerMinute: 60, burstLimit: 20, ...config } });
    await limiter.waitForSlot('test');
    if (status === undefined) limiter.applyConflictPenalty('test');
    else limiter.applyConflictPenalty('test', status);
    return 20 - limiter.getRemainingTokens('test');
  };
  const penalized = { penaltyMultiplier: 10 };
  const all4xx = { ...penalized, penaltyStatuses: 'all4xx' as const };

  // WB documents most keys with the 409 wording; that stays the default.
  it.each([409, undefined])(
    'charges ten slots for a %s without penaltyStatuses',
    async (status) => {
      expect(await spent(penalized, status)).toBe(10);
    }
  );

  it.each([400, 404, 422, 429])(
    'charges one slot for a %s without penaltyStatuses',
    async (status) => {
      expect(await spent(penalized, status)).toBe(1);
    }
  );

  it.each([400, 401, 404, 409, 422, 429, 499])(
    'charges ten slots for a %s with penaltyStatuses all4xx',
    async (status) => {
      expect(await spent(all4xx, status)).toBe(10);
    }
  );

  it.each([200, 399, 500, 503])(
    'charges one slot for a %s with penaltyStatuses all4xx',
    async (status) => {
      expect(await spent(all4xx, status)).toBe(1);
    }
  );

  it('charges only the listed statuses for an explicit status list', async () => {
    const listed = { ...penalized, penaltyStatuses: [409, 404] };
    expect(await spent(listed, 404)).toBe(10);
    expect(await spent(listed, 409)).toBe(10);
    expect(await spent(listed, 400)).toBe(1);
  });

  it('never charges a key without penaltyMultiplier', async () => {
    expect(await spent({ penaltyStatuses: 'all4xx' }, 404)).toBe(1);
    expect(await spent({ penaltyStatuses: 'all4xx' }, 409)).toBe(1);
  });

  it('delays a queued request until the debt of a 400 refills', async () => {
    const limiter = new RateLimiter({
      test: { requestsPerMinute: 60, burstLimit: 2, ...all4xx },
    });
    await limiter.waitForSlot('test');
    const queued = limiter.waitForSlot('test');
    limiter.applyConflictPenalty('test', 400);

    // Two burst tokens minus the admitted attempt minus nine for the penalty leaves an
    // eight-token debt, so the next slot arrives after nine refill intervals.
    await vi.advanceTimersByTimeAsync(8999);
    expect(limiter.canProceed('test')).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await queued;
    expect(limiter.getRemainingTokens('test')).toBe(0);
  });
});

describe('applyBasicTokenMultipliers', () => {
  const sampleLimits = {
    'general.ping': { requestsPerMinute: 6, intervalSeconds: 10, burstLimit: 3 },
    'orders-fbs.getOrders': { requestsPerMinute: 300, intervalSeconds: 0.2, burstLimit: 20 },
    'analytics.postReport': { requestsPerMinute: 3, intervalSeconds: 20, burstLimit: 3 },
    'promotion.getCampaigns': { requestsPerMinute: 5, intervalSeconds: 12, burstLimit: 5 },
  };

  it('should reduce requestsPerMinute by category multiplier with a floor of one per minute', () => {
    const result = applyBasicTokenMultipliers({
      ...sampleLimits,
      'orders-fbs.getOrders': { requestsPerMinute: 1000, intervalSeconds: 0.06, burstLimit: 20 },
    });

    expect(result['general.ping'].requestsPerMinute).toBe(1);
    expect(result['orders-fbs.getOrders'].requestsPerMinute).toBeCloseTo(3);
    expect(result['analytics.postReport'].requestsPerMinute).toBe(1);
    expect(result['promotion.getCampaigns'].requestsPerMinute).toBe(1);
  });

  it('should set burst limit to 1 for all endpoints', () => {
    const result = applyBasicTokenMultipliers(sampleLimits);

    expect(result['general.ping'].burstLimit).toBe(1);
    expect(result['orders-fbs.getOrders'].burstLimit).toBe(1);
    expect(result['analytics.postReport'].burstLimit).toBe(1);
    expect(result['promotion.getCampaigns'].burstLimit).toBe(1);
  });

  it('should preserve intervalSeconds and penaltyMultiplier', () => {
    const limitsWithPenalty = {
      'orders-fbw.getClientInfo': {
        requestsPerMinute: 300,
        intervalSeconds: 0.2,
        burstLimit: 20,
        penaltyMultiplier: 10,
      },
    };
    const result = applyBasicTokenMultipliers(limitsWithPenalty);

    expect(result['orders-fbw.getClientInfo'].intervalSeconds).toBe(0.2);
    expect(result['orders-fbw.getClientInfo'].penaltyMultiplier).toBe(10);
  });

  it('should use default multiplier for unknown categories', () => {
    const unknownLimits = {
      'unknown-module.method': { requestsPerMinute: 100, burstLimit: 10 },
    };
    const result = applyBasicTokenMultipliers(unknownLimits);

    // default: 100 * 0.01 = 1
    expect(result['unknown-module.method'].requestsPerMinute).toBe(1);
    expect(result['unknown-module.method'].burstLimit).toBe(1);
  });

  it('should not modify the original limits object', () => {
    const original = { 'general.ping': { requestsPerMinute: 6, burstLimit: 3 } };
    applyBasicTokenMultipliers(original);

    expect(original['general.ping'].requestsPerMinute).toBe(6);
    expect(original['general.ping'].burstLimit).toBe(3);
  });

  it('should not estimate below one request per minute and start with one slot', () => {
    const tinyLimits = {
      'general.sellerInfo': { requestsPerMinute: 1, burstLimit: 10 },
    };
    const result = applyBasicTokenMultipliers(tinyLimits);

    expect(result['general.sellerInfo'].requestsPerMinute).toBe(1);
    expect(result['general.sellerInfo'].burstLimit).toBe(1);
  });

  it('should keep an endpoint quota that is already below one request per minute', () => {
    const result = applyBasicTokenMultipliers({
      'finances.createDownloadAll': { requestsPerMinute: 0.2, burstLimit: 5 },
    });

    expect(result['finances.createDownloadAll'].requestsPerMinute).toBe(0.2);
  });
});

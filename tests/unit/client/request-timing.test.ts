import { describe, expect, it, vi } from 'vitest';
import {
  MAX_RETRY_AFTER_MS,
  parseRateLimitRetry,
  parseRetryAfter,
} from '../../../src/client/request-timing';

describe('parseRetryAfter', () => {
  it('converts delay-seconds to milliseconds', () => {
    expect(parseRetryAfter('7')).toBe(7000);
  });

  it.each([undefined, '', 'soon', '-1', '1.5'])('ignores the invalid value %j', (value) => {
    expect(parseRetryAfter(value)).toBeUndefined();
  });

  it('caps a very large delay-seconds value', () => {
    expect(parseRetryAfter('86400')).toBe(MAX_RETRY_AFTER_MS);
  });

  it('caps a far-future HTTP date', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    try {
      expect(parseRetryAfter('Fri, 01 Jan 2027 00:00:00 GMT')).toBe(MAX_RETRY_AFTER_MS);
      expect(parseRetryAfter('Thu, 01 Jan 2026 00:00:30 GMT')).toBe(30_000);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('parseRateLimitRetry', () => {
  it('converts whole seconds to milliseconds', () => {
    expect(parseRateLimitRetry('2')).toBe(2000);
    expect(parseRateLimitRetry(' 29 ')).toBe(29_000);
  });

  it('treats 0 as a zero server delay rather than a missing header', () => {
    expect(parseRateLimitRetry('0')).toBe(0);
  });

  it.each([undefined, 2, '', 'soon', '-1', '1.5', 'Mon, 30 Nov 2026 05:00:18 GMT'])(
    'ignores the invalid value %j',
    (value) => {
      expect(parseRateLimitRetry(value)).toBeUndefined();
    }
  );

  it('caps a very large value', () => {
    expect(parseRateLimitRetry('86400')).toBe(MAX_RETRY_AFTER_MS);
  });
});

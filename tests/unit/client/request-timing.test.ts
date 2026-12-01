import { describe, expect, it, vi } from 'vitest';
import { MAX_RETRY_AFTER_MS, parseRetryAfter } from '../../../src/client/request-timing';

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

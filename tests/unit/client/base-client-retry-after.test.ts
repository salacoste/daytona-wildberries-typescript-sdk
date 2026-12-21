import type { AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BaseClient } from '../../../src/client/base-client';
import type { RateLimiter } from '../../../src/client/rate-limiter';
import { MAX_RETRY_AFTER_MS } from '../../../src/client/request-timing';
import type { SDKConfig } from '../../../src/config';
import { NetworkError, RateLimitError } from '../../../src/errors';

const origin = 'https://api.example.test';
const url = origin + '/initial';
const siblingUrl = origin + '/sibling';
const otherUrl = origin + '/unrelated';
const rateLimitKey = 'sdk04.shared';

function setup(config: Partial<SDKConfig> = {}) {
  const client = new BaseClient({
    apiKey: 'sdk04-synthetic',
    logLevel: 'error',
    retryConfig: { maxRetries: 1, retryDelay: 100 },
    ...config,
  });
  const { axios, rateLimiter } = client as unknown as {
    axios: AxiosInstance;
    rateLimiter: RateLimiter;
  };
  rateLimiter.configure(rateLimitKey, { requestsPerMinute: 120, burstLimit: 1 });
  return { client, mock: new MockAdapter(axios), limiter: rateLimiter };
}

describe('SDK-04 Retry-After scheduling', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-30T05:00:00Z'));
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it.each([
    ['delta seconds take priority over conflicting WB headers', '60', 60_000],
    ['HTTP-date', 'Mon, 30 Nov 2026 05:00:18 GMT', 18_000],
    ['a delay above the 5-minute cap', '2147484', MAX_RETRY_AFTER_MS],
  ])('honors %s as a lower bound', async (_case, value, delay) => {
    const { client, mock } = setup();
    mock
      .onGet(url)
      .replyOnce(
        429,
        {},
        {
          'Retry-After': value,
          'X-Ratelimit-Retry': '1',
          'X-Ratelimit-Reset': '9999',
        }
      )
      .onGet(url)
      .reply(200, { ok: true });

    const result = client.get(url);
    await vi.advanceTimersByTimeAsync(delay - 1);
    expect(mock.history.get).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    await expect(result).resolves.toEqual({ ok: true });
    expect(mock.history.get).toHaveLength(2);
  });

  it.each([{}, { 'Retry-After': '1.5' }, { 'Retry-After': 'Mon, invalid date' }])(
    'uses the default rate-limit delay when Retry-After is missing or invalid (%j)',
    async (headers) => {
      const { client, mock } = setup();
      mock.onGet(url).replyOnce(429, {}, headers).onGet(url).reply(200, { ok: true });

      const result = client.get(url);
      await vi.advanceTimersByTimeAsync(4999);
      expect(mock.history.get).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(1);
      await expect(result).resolves.toEqual({ ok: true });
    }
  );

  describe('X-Ratelimit-Retry', () => {
    it('waits the reported seconds when Retry-After is absent', async () => {
      const { client, mock } = setup();
      mock
        .onGet(url)
        .replyOnce(
          429,
          {},
          { 'X-Ratelimit-Reset': '29', 'X-Ratelimit-Retry': '2', 'X-Ratelimit-Limit': '10' }
        )
        .onGet(url)
        .reply(200, { ok: true });

      const result = client.get(url);
      await vi.advanceTimersByTimeAsync(1999);
      expect(mock.history.get).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(1);
      await expect(result).resolves.toEqual({ ok: true });
      expect(mock.history.get).toHaveLength(2);
    });

    it('exposes the reported delay on the error and shares it as a bucket cooldown', async () => {
      const { client, mock, limiter } = setup({ retryConfig: { maxRetries: 0 } });
      mock.onGet(url).reply(429, {}, { 'X-Ratelimit-Retry': '60' });

      await expect(client.get(url, { rateLimitKey })).rejects.toMatchObject({
        name: 'RateLimitError',
        retryAfter: 60_000,
      });
      expect(limiter.canProceed(rateLimitKey)).toBe(false);
      await vi.advanceTimersByTimeAsync(59_999);
      expect(limiter.canProceed(rateLimitKey)).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      expect(limiter.canProceed(rateLimitKey)).toBe(true);
    });

    it('is used when Retry-After is present but invalid', async () => {
      const { client, mock } = setup();
      mock
        .onGet(url)
        .replyOnce(429, {}, { 'Retry-After': 'soon', 'X-Ratelimit-Retry': '3' })
        .onGet(url)
        .reply(200, { ok: true });

      const result = client.get(url);
      await vi.advanceTimersByTimeAsync(2999);
      expect(mock.history.get).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(1);
      await expect(result).resolves.toEqual({ ok: true });
    });

    it('caps the reported delay at the 5-minute ceiling', async () => {
      const { client, mock } = setup({ requestDeadlineMs: 10 * 60_000 });
      mock.onGet(url).reply(429, {}, { 'X-Ratelimit-Retry': '86400' });

      const result = client.get(url).catch((error: unknown) => error);
      await vi.advanceTimersByTimeAsync(MAX_RETRY_AFTER_MS - 1);
      expect(mock.history.get).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(1);
      expect(mock.history.get).toHaveLength(2);
      expect(await result).toMatchObject({ retryAfter: MAX_RETRY_AFTER_MS });
    });

    it('keeps the internal backoff when X-Ratelimit-Retry is 0', async () => {
      const { client, mock } = setup();
      mock
        .onGet(url)
        .replyOnce(429, {}, { 'X-Ratelimit-Retry': '0' })
        .onGet(url)
        .reply(200, { ok: true });

      const result = client.get(url);
      await vi.advanceTimersByTimeAsync(99);
      expect(mock.history.get).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(1);
      await expect(result).resolves.toEqual({ ok: true });
    });

    it.each([
      ['missing', {}],
      ['empty', { 'X-Ratelimit-Retry': '' }],
      ['not whole seconds', { 'X-Ratelimit-Retry': '1.5' }],
      ['an HTTP date', { 'X-Ratelimit-Retry': 'Mon, 30 Nov 2026 05:00:18 GMT' }],
    ])(
      'falls back to the default delay when X-Ratelimit-Retry is %s and X-Ratelimit-Reset is present',
      async (_case, headers) => {
        const { client, mock } = setup();
        mock
          .onGet(url)
          .replyOnce(429, {}, { 'X-Ratelimit-Reset': '29', 'X-Ratelimit-Limit': '10', ...headers })
          .onGet(url)
          .reply(200, { ok: true });

        const result = client.get(url);
        await vi.advanceTimersByTimeAsync(4999);
        expect(mock.history.get).toHaveLength(1);
        await vi.advanceTimersByTimeAsync(1);
        await expect(result).resolves.toEqual({ ok: true });
      }
    );
  });

  it.each(['0', 'Sun, 29 Nov 2026 05:00:00 GMT'])(
    'still honors the internal backoff when Retry-After is %s',
    async (value) => {
      const { client, mock } = setup();
      mock
        .onGet(url)
        .replyOnce(429, {}, { 'Retry-After': value })
        .onGet(url)
        .reply(200, { ok: true });

      const result = client.get(url);
      await vi.advanceTimersByTimeAsync(99);
      expect(mock.history.get).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(1);
      await expect(result).resolves.toEqual({ ok: true });
    }
  );

  it('returns the original 429 when the server delay would reach the deadline', async () => {
    const { client, mock } = setup({ requestDeadlineMs: 60_000 });
    mock.onGet(url).replyOnce(429, {}, { 'Retry-After': '60' }).onGet(url).reply(200);
    const result = client.get(url).catch((error: unknown) => error);

    await vi.advanceTimersByTimeAsync(60_000);
    expect(await result).toBeInstanceOf(RateLimitError);
    expect(await result).toMatchObject({ statusCode: 429, retryAfter: 60_000 });
    expect(mock.history.get).toHaveLength(1);
  });

  it('defers queued and later requests sharing the bucket even with retries disabled', async () => {
    const { client, mock, limiter } = setup({ retryConfig: { maxRetries: 0 } });
    mock.onGet(url).reply(429, {}, { 'Retry-After': '60' });
    mock.onGet(siblingUrl).reply(200, { sibling: true });
    mock.onGet(otherUrl).reply(200, { other: true });

    const first = client.get(url, { rateLimitKey }).catch((error: unknown) => error);
    const sibling = client.get(siblingUrl, { rateLimitKey });
    expect(await first).toBeInstanceOf(RateLimitError);
    expect(limiter.canProceed(rateLimitKey)).toBe(false);
    const later = client.get(siblingUrl, { rateLimitKey });
    await expect(client.get(otherUrl, { rateLimitKey: 'sdk04.unrelated' })).resolves.toEqual({
      other: true,
    });

    await vi.advanceTimersByTimeAsync(59_999);
    expect(mock.history.get.map((request) => request.url)).toEqual([url, otherUrl]);
    await vi.advanceTimersByTimeAsync(1);
    await expect(sibling).resolves.toEqual({ sibling: true });
    await vi.advanceTimersByTimeAsync(500);
    await expect(later).resolves.toEqual({ sibling: true });
  });

  it('expires a request queued in the shared cooldown without dispatching it later', async () => {
    const { client, mock } = setup({
      requestDeadlineMs: 10_000,
      retryConfig: { maxRetries: 0 },
    });
    mock.onGet(url).reply(429, {}, { 'Retry-After': '60' });
    mock.onGet(siblingUrl).reply(200);

    await expect(client.get(url, { rateLimitKey })).rejects.toBeInstanceOf(RateLimitError);
    // The 60 s cooldown outlasts the 10 s deadline, so the call fails without waiting.
    const sibling = await client.get(siblingUrl, { rateLimitKey }).catch((error: unknown) => error);
    expect(sibling).toBeInstanceOf(NetworkError);
    expect(sibling).toMatchObject({ isTimeout: true, message: 'Request deadline exceeded' });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(mock.history.get.map((request) => request.url)).toEqual([url]);
  });
  it('reports a timeout when a write retry was dispatched after 429 and then aborted', async () => {
    const { client, mock } = setup({ requestDeadlineMs: 2000 });
    mock
      .onPost(url)
      .replyOnce(429, {}, { 'Retry-After': '1' })
      .onPost(url)
      .reply(
        (config) =>
          new Promise<[number]>((_resolve, reject) => {
            config.signal?.addEventListener?.(
              'abort',
              () => {
                reject(new Error('Synthetic abort'));
              },
              { once: true }
            );
          })
      );

    const result = client.post(url, { write: true }).catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(1000);
    expect(mock.history.post).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(1000);
    expect(await result).toMatchObject({ name: 'NetworkError', isTimeout: true });
    expect(mock.history.post).toHaveLength(2);
  });

  it('keeps the longest reported cooldown and ignores cooldowns for unconfigured keys', async () => {
    const { client, mock, limiter } = setup();
    limiter.applyCooldown(rateLimitKey, 600);
    limiter.applyCooldown(rateLimitKey, 400);
    limiter.applyCooldown('sdk04.unconfigured', 60_000);
    mock.onGet(url).reply(200, { ok: true });
    mock.onGet(otherUrl).reply(200, { ok: true });

    const result = client.get(url, { rateLimitKey });
    await expect(client.get(otherUrl, { rateLimitKey: 'sdk04.unconfigured' })).resolves.toEqual({
      ok: true,
    });
    await vi.advanceTimersByTimeAsync(599);
    expect(mock.history.get.map((request) => request.url)).toEqual([otherUrl]);
    await vi.advanceTimersByTimeAsync(1);
    await expect(result).resolves.toEqual({ ok: true });
  });

  it.each([-1, 0.5, 2_147_483_648])('rejects invalid overall deadline %s', (requestDeadlineMs) => {
    expect(() => setup({ requestDeadlineMs })).toThrow(RangeError);
  });
});

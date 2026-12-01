import { inspect } from 'node:util';
import { AxiosError, type AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BaseClient } from '../../../src/client/base-client';
import { NetworkError, WBAPIError } from '../../../src/errors';

function transport(client: BaseClient): AxiosInstance {
  return (client as unknown as { axios: AxiosInstance }).axios;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SDK-03 transport diagnostics', () => {
  const token = 'sdk03-synthetic-auth';
  const cookie = 'sdk03-synthetic-cookie';
  const apiKey = 'sdk03-synthetic-aux-key';
  const querySecret = 'sdk03-synthetic-query';
  const endpoint = 'https://api.example.test/resource';
  const url = `${endpoint}?token=${querySecret}`;

  it.each([
    ['ECONNRESET', undefined],
    ['ECONNABORTED', undefined],
    ['ERR_CANCELED', undefined],
    ['ERR_BAD_RESPONSE', 503],
    ['ERR_BAD_REQUEST', 401],
    ['ERR_BAD_REQUEST', 400],
    ['ERR_BAD_REQUEST', 429],
  ] as const)(
    'keeps secrets out of public errors and logging for %s (%s)',
    async (code, status) => {
      const logs = vi.spyOn(console, 'debug').mockImplementation(() => undefined);
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const errorLog = vi.spyOn(console, 'error').mockImplementation(() => undefined);

      const client = new BaseClient({
        apiKey: token,
        logLevel: 'debug',
        retryConfig: { maxRetries: 0 },
      });
      transport(client).defaults.adapter = (config) => {
        expect(config.headers.get('Authorization')).toBe(`Bearer ${token}`);
        return Promise.reject(
          new AxiosError(
            `Adapter failure with Bearer ${token}`,
            code,
            config,
            { nested: { authorization: `Bearer ${token}` } },
            status === undefined
              ? undefined
              : {
                  config,
                  status,
                  statusText: 'Mock error',
                  headers: { 'X-Request-ID': 'req-transport', 'set-cookie': [cookie] },
                  data: {
                    detail: `Reflected ${token} and ${cookie} and ${apiKey}`,
                    status,
                    extra: [{ ok: true, Authorization: token, remark: apiKey }, null],
                  },
                }
          )
        );
      };

      const result = await client
        .get(url, {
          headers: { cOoKiE: `session=${cookie}`, 'X-WB-API-KEY-Private': apiKey },
        })
        .catch((error: unknown) => error);

      expect(result).toBeInstanceOf(WBAPIError);
      const publicError = result as WBAPIError;
      const cause = (publicError as Error & { cause?: unknown }).cause;
      const representations = [
        publicError.message,
        publicError.stack,
        publicError.getUserMessage(),
        JSON.stringify(publicError),
        inspect(publicError, { depth: null }),
        inspect(cause, { depth: null }),
        JSON.stringify(cause),
        inspect([logs.mock.calls, warn.mock.calls, errorLog.mock.calls], { depth: null }),
      ];
      for (const secret of [token, cookie, apiKey, querySecret]) {
        expect(representations.some((value) => value?.includes(secret))).toBe(false);
      }

      if (publicError instanceof NetworkError) {
        expect(publicError.cause).toMatchObject({ method: 'GET', url: endpoint, code });
        if (status !== undefined) {
          expect(publicError.cause).toMatchObject({
            status,
            headers: { 'x-request-id': 'req-transport' },
          });
        }
      } else {
        expect(publicError.response).toMatchObject({ status });
        expect(publicError.message).toContain('Reflected');
      }
    }
  );

  it('uses a sanitized operation label when logging a retry', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const client = new BaseClient({
      apiKey: token,
      logLevel: 'info',
      retryConfig: { maxRetries: 1, retryDelay: 0 },
    });
    const mock = new MockAdapter(transport(client));
    mock.onGet(url).replyOnce(503).onGet(url).reply(200, { ok: true });

    await expect(client.get(url)).resolves.toEqual({ ok: true });
    const logs = inspect([info.mock.calls, warn.mock.calls]);
    expect(logs).toContain('Retrying GET');
    expect(logs.includes(querySecret)).toBe(false);
  });
});

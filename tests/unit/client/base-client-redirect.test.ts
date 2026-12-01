import type { AxiosAdapter, AxiosInstance } from 'axios';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { BaseClient } from '../../../src/client/base-client';
import { NetworkError } from '../../../src/errors';

const source = 'https://api.example.test/source';
const apiKey = 'sdk20-synthetic-auth';
const body = { item: 'sdk20-synthetic-body' };

function transport(client: BaseClient): AxiosInstance {
  return (client as unknown as { axios: AxiosInstance }).axios;
}

describe('SDK-20 redirect policy', () => {
  const server = setupServer();
  beforeAll(() => {
    server.listen({ onUnhandledRequest: 'error' });
  });
  afterEach(() => {
    server.resetHandlers();
  });
  afterAll(() => {
    server.close();
  });

  describe.each(['http', 'fetch'] as const)('%s adapter', (adapter) => {
    it.each(
      [301, 302, 303, 307, 308].flatMap((status) => [
        { status, origin: 'https://api.example.test' },
        { status, origin: 'https://other.example.test' },
      ])
    )('blocks $status to $origin after one request', async ({ status, origin }) => {
      const destination = `${origin}/destination`;
      const first = vi.fn(async (request: Request) => ({
        authorization: request.headers.get('authorization'),
        body: (await request.json()) as unknown,
      }));
      const redirected = vi.fn(() => HttpResponse.json({ followed: true }));
      server.use(
        http.post(source, async ({ request }) => {
          await first(request);
          return new HttpResponse(null, { status, headers: { Location: destination } });
        }),
        http.all(destination, redirected)
      );

      const client = new BaseClient({
        apiKey,
        logLevel: 'error',
        retryConfig: { maxRetries: 2, retryDelay: 0 },
      });
      transport(client).defaults.adapter = adapter;
      transport(client).defaults.proxy = false;

      const result = await client.post(source, body).catch((error: unknown) => error);
      expect(first).toHaveBeenCalledTimes(1);
      expect(await first.mock.results[0].value).toEqual({
        authorization: `Bearer ${apiKey}`,
        body,
      });
      expect(redirected).not.toHaveBeenCalled();
      expect(result).toBeInstanceOf(NetworkError);
      expect(result).toMatchObject({
        statusCode: status,
        message: expect.stringMatching(/redirect.*blocked/i),
      });
      expect((result as NetworkError).getUserMessage()).toContain('HTTP redirect blocked');
    });
  });

  it('rejects a browser opaque redirect without retrying the original request', async () => {
    const client = new BaseClient({
      apiKey,
      logLevel: 'error',
      retryConfig: { maxRetries: 2, retryDelay: 0 },
    });
    const adapter = vi.fn((config: Parameters<AxiosAdapter>[0]) =>
      Promise.resolve({ config, status: 0, statusText: '', data: '', headers: {} })
    );
    transport(client).defaults.adapter = adapter;

    const result = await client.get(source).catch((error: unknown) => error);
    expect(adapter).toHaveBeenCalledTimes(1);
    expect(result).toBeInstanceOf(NetworkError);
    expect(result).toMatchObject({ message: expect.stringMatching(/redirect.*blocked/i) });
  });
});

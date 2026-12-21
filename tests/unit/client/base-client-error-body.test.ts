import http from 'node:http';
import { Readable } from 'node:stream';
import { type AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BaseClient } from '../../../src/client/base-client';
import { decodeBinaryErrorBody, parseErrorBody } from '../../../src/client/transport-diagnostics';
import {
  AuthenticationError,
  RateLimitError,
  ValidationError,
  WBAPIError,
} from '../../../src/errors';

const token = 'sdk05-synthetic-auth';
const endpoint = 'https://api.example.test/resource';
const problem = { title: 'Forbidden', detail: 'Access denied', status: 403 };

function createClient() {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  return new BaseClient({ apiKey: token, logLevel: 'error', retryConfig: { maxRetries: 0 } });
}

async function failure(promise: Promise<unknown>): Promise<Record<string, unknown>> {
  const error = await promise.catch((caught: unknown) => caught);
  expect(error).toBeInstanceOf(Error);
  return error as Record<string, unknown>;
}

describe('BaseClient error bodies over HTTP', () => {
  let server: http.Server;
  let url: string;

  beforeEach(async () => {
    server = http.createServer();
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    url = `http://127.0.0.1:${(server.address() as { port: number }).port}/resource`;
  });

  afterEach(() => {
    server.close();
    vi.restoreAllMocks();
  });

  function respond(status: number, body: string | Buffer, headers: http.OutgoingHttpHeaders = {}) {
    server.once('request', (_request, response) => {
      response.writeHead(status, {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        ...headers,
      });
      response.end(body);
    });
  }

  it.each(['arraybuffer', 'blob', 'text'] as const)(
    'exposes a JSON error body requested as %s as a parsed object',
    async (responseType) => {
      respond(403, JSON.stringify(problem));
      const error = await failure(createClient().get(url, { responseType }));

      expect(error).toMatchObject({
        constructor: AuthenticationError,
        message: 'Access denied',
        statusCode: 403,
        response: problem,
      });
    }
  );

  it('reads problem+json fields and Retry-After from a Blob error body', async () => {
    respond(429, JSON.stringify({ detail: 'Too many requests' }), {
      'Content-Type': 'application/problem+json',
      'Retry-After': '2',
    });

    const error = await failure(createClient().get(url, { responseType: 'blob' }));

    expect(error).toMatchObject({
      constructor: RateLimitError,
      message: 'Too many requests',
      retryAfter: 2000,
      response: { detail: 'Too many requests' },
    });
  });

  it('decodes a non-ASCII error body delivered as bytes', async () => {
    const body = { errors: { name: 'Обязательное поле' } };
    respond(400, JSON.stringify(body));

    const error = await failure(createClient().get(url, { responseType: 'arraybuffer' }));

    expect(error).toMatchObject({ constructor: ValidationError, response: body });
  });

  it.each(['arraybuffer', 'blob'] as const)(
    'keeps a non-JSON %s error body as text',
    async (responseType) => {
      const body = '<html><body>Not found</body></html>';
      respond(404, body, { 'Content-Type': 'text/html' });

      const error = await failure(createClient().get(url, { responseType }));

      expect(error).toMatchObject({ statusCode: 404, response: body });
    }
  );

  it.each(['arraybuffer', 'blob', undefined] as const)(
    'maps an empty error body to undefined (%s)',
    async (responseType) => {
      respond(404, '');

      const error = await failure(createClient().get(url, { responseType }));

      expect(error).toMatchObject({ statusCode: 404, response: undefined });
      expect(error).toBeInstanceOf(WBAPIError);
    }
  );

  it('leaves an error body that is a readable stream out of the error', async () => {
    respond(403, JSON.stringify(problem));

    const error = await failure(createClient().get(url, { responseType: 'stream' }));

    expect(error).toMatchObject({ response: undefined });
  });

  it('keeps reflected credentials out of a decoded binary error body', async () => {
    respond(403, JSON.stringify({ detail: `Rejected token ${token}`, token }));

    const error = await failure(createClient().get(url, { responseType: 'blob' }));

    expect(JSON.stringify(error)).not.toContain(token);
    expect(error.response).toEqual({ detail: 'Rejected token [REDACTED]', token: '[REDACTED]' });
  });

  it('leaves a successful binary response untouched', async () => {
    respond(200, JSON.stringify({ detail: 'data' }));

    const body = await createClient().get<unknown>(url, { responseType: 'arraybuffer' });

    expect(body).toBeInstanceOf(Uint8Array);
    expect(new TextDecoder().decode(body as Uint8Array)).toBe('{"detail":"data"}');
  });
});

describe('BaseClient text error bodies', () => {
  let client: BaseClient;
  let mock: MockAdapter;

  beforeEach(() => {
    client = createClient();
    mock = new MockAdapter((client as unknown as { axios: AxiosInstance }).axios);
  });

  afterEach(() => {
    mock.restore();
    vi.restoreAllMocks();
  });

  it('keeps a non-JSON error body as text', async () => {
    const body = 'Bad request';
    mock.onGet(endpoint).reply(400, body, { 'Content-Type': 'text/plain' });

    const error = await failure(client.get(endpoint));

    expect(error).toMatchObject({ constructor: ValidationError, response: body });
  });

  it.each(['', '  \n'])('maps an empty text error body (%j) to undefined', async (body) => {
    mock.onGet(endpoint).reply(404, body);

    await expect(client.get(endpoint)).rejects.toMatchObject({ response: undefined });
  });

  it('parses a JSON error body that was sent with a non-JSON content type', async () => {
    mock
      .onGet(endpoint)
      .reply(404, JSON.stringify({ detail: 'Nothing here' }), { 'Content-Type': 'text/plain' });

    const error = await failure(client.get(endpoint));

    expect(error).toMatchObject({ statusCode: 404, response: { detail: 'Nothing here' } });
  });
});

describe('error body helpers', () => {
  const bytes = new TextEncoder().encode('{"detail":"no"}');

  it('decodes every binary container to text', async () => {
    const padded = new Uint8Array(bytes.byteLength * 2);
    padded.set(bytes, 3);
    const view = padded.subarray(3, 3 + bytes.byteLength);

    await expect(decodeBinaryErrorBody(view.buffer)).resolves.not.toBe('{"detail":"no"}');
    for (const binary of [
      view,
      new DataView(view.buffer, 3, bytes.byteLength),
      new Blob([bytes]),
      bytes.buffer,
    ]) {
      await expect(decodeBinaryErrorBody(binary)).resolves.toBe('{"detail":"no"}');
    }
  });

  it('returns values that are not binary error bodies unchanged', async () => {
    const stream = Readable.from(['x']);
    for (const value of [{ detail: 'x' }, null, undefined, 'text', 0, stream]) {
      await expect(decodeBinaryErrorBody(value)).resolves.toBe(value);
    }
  });

  it('decodes an empty binary error body to empty text', async () => {
    await expect(decodeBinaryErrorBody(new ArrayBuffer(0))).resolves.toBe('');
    await expect(decodeBinaryErrorBody(new Blob([]))).resolves.toBe('');
  });

  it('parses text bodies and maps empty text to undefined', () => {
    expect(parseErrorBody('{"detail":"no"}')).toEqual({ detail: 'no' });
    expect(parseErrorBody('[1,2]')).toEqual([1, 2]);
    expect(parseErrorBody('not json')).toBe('not json');
    expect(parseErrorBody('')).toBeUndefined();
    expect(parseErrorBody(' \n')).toBeUndefined();
    const object = { detail: 'already decoded' };
    expect(parseErrorBody(object)).toBe(object);
    expect(parseErrorBody(null)).toBeNull();
  });
});

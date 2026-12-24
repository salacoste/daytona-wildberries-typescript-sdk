import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { expect, it, vi } from 'vitest';

// Isolate the endpoint check from dotenv, process.env and the live main loop.
const script = readFileSync('scripts/test-analytics-swagger-v3.ts', 'utf8');
const endpoint = /const BASE[\s\S]*?(?=async function main\()/.exec(script)?.[0];
if (!endpoint) throw new Error('Cannot isolate the analytics endpoint check');
const { outputText } = ts.transpileModule(
  `${endpoint}
   testEndpoint('fixture', 'POST', '/sample', 'check', { limit: 1 }).then(() => results)`,
  { compilerOptions: { target: ts.ScriptTarget.ES2020 } }
);

it.each([
  [200, '{"data":{"a":1,"b":2}}', 'OK. Keys: a, b'],
  [200, '{"data":[1,2]}', 'OK. Keys: 0, 1'],
  [200, '{"data":false}', 'OK. Keys: no data key'],
  [200, 'true', 'OK. Keys: no data key'],
  [200, 'null', 'OK. 4 bytes (non-JSON)'],
  [200, 'html', 'OK. 4 bytes (non-JSON)'],
  [400, '{"title":"first","message":"second"}', 'first'],
  [400, '{"title":"","message":"second","error":"third"}', 'second'],
  [400, '{"title":false,"message":0,"error":42}', '42'],
  [400, '{"error":{"code":42}}', '[object Object]'],
  [400, '{"error":false}', '{"error":false}'],
  [500, 'x'.repeat(120), 'x'.repeat(100)],
  [0, '', 'Network error: Error: offline'],
] as const)('reports HTTP %i with body %s', async (httpStatus, body, detail) => {
  const fetch = vi.fn();
  if (httpStatus === 0) fetch.mockRejectedValue(new Error('offline'));
  else fetch.mockResolvedValue({ ok: httpStatus === 200, status: httpStatus, text: () => body });
  const log = vi.fn();
  const results: unknown = await runInNewContext(outputText, {
    API_KEY: 'fixture',
    fetch,
    console: { log },
  });
  expect(fetch).toHaveBeenCalledExactlyOnceWith(
    'https://seller-analytics-api.wildberries.ru/sample',
    {
      method: 'POST',
      headers: { Authorization: 'fixture', 'Content-Type': 'application/json' },
      body: '{"limit":1}',
    }
  );
  expect(results).toMatchObject([
    { httpStatus, status: httpStatus === 200 ? 'PASS' : 'FAIL', detail },
  ]);
  expect(log).toHaveBeenLastCalledWith(`     → ${httpStatus === 0 ? 'Error: offline' : detail}`);
});

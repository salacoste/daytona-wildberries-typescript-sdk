import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { expect, it, vi } from 'vitest';

const guide = readFileSync('docs/guides/migration-v2.7-analytics-v3.md', 'utf8');
const snippets = [...guide.matchAll(/```typescript\n([\s\S]*?)\n```/g)].map((match) => match[1]);

it('pairs product history with its nmId', () => {
  const products = snippets.find((code) => code.includes('getSalesFunnelProductsHistory('));
  expect(products).toContain('item.product.nmId, item.history');
});

async function runGroupedExample(body: unknown) {
  const snippet = snippets.find((code) => code.includes('getSalesFunnelGroupedHistory('));
  if (!snippet) throw new Error('Missing grouped history example');
  const { outputText } = ts.transpileModule(`(async () => {\n${snippet}\n})()`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 },
  });
  const log = vi.fn();
  await runInNewContext(outputText, {
    sdk: { analytics: { getSalesFunnelGroupedHistory: () => body } },
    console: { log },
  });
  return log.mock.calls;
}

it('reads each subject and its history from the WB envelope and the SDK array', async () => {
  const rows = [
    { product: { subjectName: 'Shoes' }, history: [{ date: '2026-01-01' }] },
    { product: { subjectName: 'Bags' }, history: [] },
  ];
  for (const body of [{ data: rows }, rows]) {
    expect(await runGroupedExample(body)).toEqual([
      ['Shoes', rows[0].history],
      ['Bags', rows[1].history],
    ]);
  }
});

it('rejects malformed grouped responses instead of reporting empty history', async () => {
  for (const body of [
    null,
    {},
    { data: {} },
    [{ history: [] }],
    { data: [{ product: { subjectName: 'Shoes' } }] },
  ]) {
    await expect(runGroupedExample(body)).rejects.toThrow('Invalid grouped history response');
  }
});

it('imports all six sales funnel types from the analytics subpath available since 3.6.1', () => {
  const imports = snippets.find((code) => code.startsWith('import type'));
  expect(imports).toContain("from 'daytona-wildberries-typescript-sdk/analytics'");
  for (const method of ['Products', 'ProductsHistory', 'GroupedHistory']) {
    expect(imports).toContain(`SalesFunnel${method}Request`);
    expect(imports).toContain(`SalesFunnel${method}Response`);
  }
  expect(guide).toContain('3.6.1');
});

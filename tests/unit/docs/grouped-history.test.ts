import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';

const moduleGuide = 'docs/modules/analytics.md';
const guides = [
  moduleGuide,
  ...['docs/guides', 'docs/ru/guides'].flatMap((dir) => [
    `${dir}/sales-funnel-analytics.md`,
    `${dir}/best-practices-sales-funnel.md`,
  ]),
];

const day = { date: '2026-01-01', openCount: 9, orderCount: 0, orderSum: 0, buyoutPercent: 0 };
const row = { product: { subjectName: 'Shoes', brandName: 'Sample' }, history: [day] };

for (const file of guides) {
  const snippets = [...readFileSync(file, 'utf8').matchAll(/```typescript\n([\s\S]*?)\n```/g)]
    .map((match) => match[1])
    .filter((code) => code.includes('getSalesFunnelGroupedHistory('));
  const guard = /type Rows = [\s\S]*?\n}/.exec(snippets[0])?.[0];
  if (!guard || snippets.length !== (file === moduleGuide ? 1 : 2)) {
    throw new Error(`Missing grouped history examples in ${file}`);
  }

  // The second example on each page explicitly reuses the first one's helper.
  snippets.forEach((snippet, index) => {
    const code = index === 0 ? snippet : `${guard}\n${snippet}`;
    const { outputText } = ts.transpileModule(`(async () => {\n${code}\n})()`, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, alwaysStrict: true },
    });
    const filter = index === 1 && file.endsWith('/sales-funnel-analytics.md');
    const prices = file.includes('best-practices');

    async function run(body: unknown, products: unknown[] = [], log = vi.fn()) {
      const analytics = {
        getSalesFunnelProducts: () => ({
          products: [{ product: { nmId: 1 }, statistic: { selected: { orderCount: 3 } } }],
        }),
        getSalesFunnelProductsHistory: () => products,
        getSalesFunnelGroupedHistory: () => body,
      };
      await runInNewContext(outputText, { sdk: { analytics }, console: { log } });
      return log.mock.calls.flat();
    }

    describe(`${file} grouped example ${index + 1}`, () => {
      it('accepts WB data and 7.x arrays, including zero values and optional currency', async () => {
        const fixtures: (typeof row & { currency?: string })[][] = [
          [{ ...row, currency: 'KZT' }],
          [row],
          [],
        ];
        for (const rows of fixtures) {
          const products = rows[0]?.currency ? [{ ...row, currency: 'CNY' }] : rows;
          const calls = await run({ data: rows }, products);
          expect(await run(rows, products)).toEqual(calls);
          const currency = rows[0]?.currency;
          if (file === moduleGuide) {
            expect(calls).toEqual([
              'Currency:',
              'unavailable',
              '1: 3 orders',
              'Product currency:',
              currency ? 'CNY' : 'unavailable',
              'Group currency:',
              currency ?? 'unavailable',
            ]);
          } else if (filter) {
            expect(calls).toEqual([rows.length]);
          } else if (!rows.length) {
            expect(calls).toEqual([]);
          } else {
            expect(calls[0]).toContain('Shoes');
            expect(calls[1]).toContain(day.date);
            expect(calls[1]).toContain('0 ');
            if (prices) {
              expect(calls[1]).toContain(
                currency ?? (file.includes('/ru/') ? 'валюта не указана' : 'currency unavailable')
              );
            }
          }
        }
      });

      it('rejects malformed rows before printing any group', async () => {
        const badRows = [
          null,
          { history: [] },
          { ...row, product: { ...row.product, brandName: null } },
          { ...row, product: { ...row.product, subjectName: 1 } },
          { ...row, history: null },
          { ...row, currency: 123 },
          { ...row, history: [null] },
          { ...row, history: [{ ...day, orderCount: '0' }] },
          ...(file === moduleGuide ? [] : [{ ...row, history: [{ ...day, buyoutPercent: null }] }]),
          ...(prices
            ? [
                { ...row, history: [{ ...day, orderSum: NaN }] },
                { ...row, history: [{ ...day, openCount: '9' }] },
              ]
            : []),
        ];
        for (const body of [
          null,
          {},
          { data: null },
          { data: {} },
          ...badRows.flatMap((bad) => [[row, bad], { data: [row, bad] }]),
        ]) {
          const log = vi.fn();
          await expect(run(body, [], log)).rejects.toThrow('Invalid grouped history response');
          expect(log.mock.calls.flat()).not.toContain('Group currency:');
          if (file !== moduleGuide) expect(log).not.toHaveBeenCalled();
        }
      });
    });
  });
}

import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { load } from 'js-yaml';
import ts from 'typescript';
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { analyzeGroupedHistory } from '../../../examples/analytics-dashboard';
import type { SalesFunnelGroupedHistoryWireResponse as PublicBody } from '../../../src';
import type { BaseClient } from '../../../src/client/base-client';
import {
  AnalyticsModule,
  type SalesFunnelGroupedHistoryResponse as Rows,
  type SalesFunnelGroupedHistoryWireResponse as GroupedBody,
  type SalesFunnelProductsHistoryResponse as Products,
} from '../../../src/modules/analytics';

const base = '/api/analytics/v3/sales-funnel';
const selectedPeriod = { start: '2026-01-01', end: '2026-01-07' };
const rows: Rows = [
  {
    product: {
      nmId: 1,
      title: 'Boots',
      vendorCode: 'A',
      brandName: 'Sample',
      subjectId: 2,
      subjectName: 'Shoes',
    },
    history: [
      {
        date: selectedPeriod.start,
        openCount: 1,
        cartCount: 0,
        orderCount: 0,
        orderSum: 0,
        buyoutCount: 0,
        buyoutSum: 0,
        buyoutPercent: 0,
        addToCartConversion: 0,
        cartToOrderConversion: 0,
        addToWishlistCount: 0,
      },
    ],
    currency: 'RUB',
  },
];
const grouped: GroupedBody = { data: rows };

it.each([
  ['wildberries_api_doc/11-analytics.yaml', 'ProductHistoryResponse'],
  ['docs/api-reference/raw-yaml/11-analytics.yaml', 'ItemHistoryResponse'],
])('distinguishes the HTTP 200 schemas from the row arrays in %s', (file, products) => {
  const spec = load(readFileSync(file, 'utf8'));
  const response = (kind: string) => [
    'paths',
    `${base}/${kind}/history`,
    'post',
    'responses',
    '200',
    'content',
    'application/json',
    'schema',
  ];
  expect(spec).toHaveProperty(
    response('grouped'),
    expect.objectContaining({
      required: expect.arrayContaining(['data']),
      properties: expect.objectContaining({
        data: { $ref: '#/components/schemas/GroupedHistoryResponse' },
      }),
    })
  );
  expect(spec).toHaveProperty(response('products'), { $ref: `#/components/schemas/${products}` });
  for (const name of ['GroupedHistoryResponse', products]) {
    expect(spec).toHaveProperty(
      ['components', 'schemas', name],
      expect.objectContaining({
        type: 'array',
        items: expect.objectContaining({
          required: expect.arrayContaining(['product', 'history']),
        }),
      })
    );
  }
});

it('returns the required envelope in 8.x and keeps product history an array', () => {
  expectTypeOf<PublicBody>().toEqualTypeOf<GroupedBody>();
  expectTypeOf<GroupedBody>().toEqualTypeOf<{ data: Rows }>();
  expectTypeOf<Rows>().toBeArray();
  expectTypeOf<Products>().toBeArray();
  expectTypeOf<AnalyticsModule['getSalesFunnelGroupedHistory']>().returns.toEqualTypeOf<
    Promise<GroupedBody>
  >();
  expectTypeOf<AnalyticsModule['getSalesFunnelProductsHistory']>().returns.toEqualTypeOf<
    Promise<Products>
  >();
  expectTypeOf<object>().not.toExtend<GroupedBody>();
  expectTypeOf<Rows>().not.toExtend<GroupedBody>();
  expectTypeOf<{ data: null }>().not.toExtend<GroupedBody>();
  expectTypeOf<{ data: { history: [] }[] }>().not.toExtend<GroupedBody>();
});

function withResponse(body: unknown) {
  const post = vi.fn().mockResolvedValue(body);
  return new AnalyticsModule({ post } as unknown as BaseClient);
}

describe('grouped history dashboard', () => {
  afterEach(() => vi.restoreAllMocks());

  async function display(body: unknown) {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await analyzeGroupedHistory({ analytics: withResponse(body) });
    return { log, error };
  }

  const day = {
    ...rows[0].history[0],
    openCount: 30,
    cartCount: 8,
    orderCount: 5,
    buyoutCount: 2,
    buyoutSum: 150,
  };
  const group = { ...rows[0], history: [day] };

  it.each([
    { shape: 'WB envelope', body: { data: [group] } },
    { shape: '7.x array', body: [group] },
  ])('prints the group and daily metrics for a $shape', async ({ body }) => {
    const { log, error } = await display(body);
    expect(error).not.toHaveBeenCalled();
    expect(log.mock.calls.flat()).toEqual(
      expect.arrayContaining([
        'Group: Sample — Shoes',
        '  Product ID: 1\n',
        '    2026-01-01:',
        '      Views: 30',
        '      Cart: 8',
        '      Orders: 5',
        '      Revenue: 150 RUB',
        '      Avg Price: 75 RUB',
      ])
    );
  });

  it.each([{ body: [] }, { body: { data: [] } }])('accepts empty $body', async ({ body }) => {
    const { log, error } = await display(body);
    expect(error).not.toHaveBeenCalled();
    expect(log).not.toHaveBeenCalledWith(expect.stringContaining('Group:'));
  });

  it.each(
    [
      null,
      {},
      { data: null },
      { data: {} },
      [null],
      { data: [{ history: [] }] },
      [{ ...group, product: { ...group.product, brandName: null } }],
      [{ ...group, history: null }],
      { data: [group, { ...group, history: [null] }] },
      [{ ...group, history: [{ ...day, buyoutSum: '150' }] }],
    ].map((body) => ({ body }))
  )('reports malformed result %# without partial output', async ({ body }) => {
    const { log, error } = await display(body);
    expect(error).toHaveBeenCalledWith(
      'Error analyzing grouped history:',
      new TypeError('Invalid grouped history response')
    );
    expect(log).not.toHaveBeenCalledWith(expect.stringContaining('Group:'));
  });
});

it('passes the grouped body and the direct product array through by identity', async () => {
  for (const body of [grouped, rows, { data: [] }]) {
    await expect(withResponse(body).getSalesFunnelGroupedHistory({ selectedPeriod })).resolves.toBe(
      body
    );
  }
  await expect(
    withResponse(rows).getSalesFunnelProductsHistory({ selectedPeriod, nmIds: [1] })
  ).resolves.toBe(rows);
});

const guide = readFileSync('docs/guides/sdk-type-migration-next-major.md', 'utf8');
const example = guide
  .split('## Grouped sales funnel history')[1]
  ?.split('```typescript')[1]
  ?.split('```')[0];
async function runExample(body: unknown) {
  if (!example) throw new Error('Missing grouped history migration example');
  const { outputText } = ts.transpileModule(`(async () => {\n${example}\n})()`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 },
  });
  const log = vi.fn();
  await runInNewContext(outputText, { sdk: { analytics: withResponse(body) }, console: { log } });
  return log.mock.calls;
}

it('reads both shapes in the migration guide and accepts empty results', async () => {
  for (const body of [grouped, rows]) {
    expect(await runExample(body)).toEqual([['Shoes', 1]]);
  }
  expect(await runExample({ data: [] })).toEqual([]);
});

it('passes malformed bodies through and leaves rejection to the consumer', async () => {
  for (const body of [
    null,
    {},
    { data: null },
    { data: {} },
    { data: [null] },
    { data: [{ history: [] }] },
    { data: [{ product: rows[0].product }] },
  ]) {
    await expect(withResponse(body).getSalesFunnelGroupedHistory({ selectedPeriod })).resolves.toBe(
      body
    );
    await expect(runExample(body)).rejects.toThrow('Invalid grouped history response');
  }
});

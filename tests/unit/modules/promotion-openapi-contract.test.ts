import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';
import { operationMetadata } from '../../../src/config/operation-metadata';

interface Spec {
  paths: Record<string, Record<string, unknown>>;
  components: Record<string, Record<string, unknown>>;
}

function readSpec(name: string): Spec {
  return load(readFileSync(`wildberries_api_doc/${name}.yaml`, 'utf8')) as Spec;
}

describe('Promotion operation mirrors', () => {
  const root = readSpec('08-promotion');
  const shared = readSpec('08-promotion/_schemas').components;

  it.each([
    ['/adv/v0/normquery/list', 'post', 'poiskovye-klastery', 'getNormqueryList', true],
    ['/adv/v1/normquery/stats', 'post', 'statistika', 'getNormqueryStatsV1', true],
    [
      '/api/advert/v0/bids/recommendations',
      'get',
      'upravlenie-kampaniyami',
      'getBidsRecommendations',
      true,
    ],
    ['/api/advert/v1/normquery/bids', 'post', 'poiskovye-klastery', 'postV1NormqueryBids', false],
  ] as const)('mirrors %s and its transitive references', (path, verb, shard, method, readonly) => {
    const route = root.paths[path];
    expect(route[verb]).toMatchObject({ 'x-readonly-method': readonly, 'x-category': 'advert' });
    expect(operationMetadata[`promotion.${method}`]).toMatchObject({
      readonly,
      category: 'advert',
    });
    expect(readSpec(`08-promotion/${shard}`).paths[path]).toEqual(route);

    const seen = new Set<string>();
    function checkRefs(value: unknown): void {
      if (!value || typeof value !== 'object') return;
      for (const [key, child] of Object.entries(value)) {
        if (key !== '$ref') {
          checkRefs(child);
          continue;
        }
        expect(child).toMatch(/^#\/components\/(schemas|responses)\/[^/]+$/);
        if (seen.has(child)) continue;
        seen.add(child);
        const [, , section, name] = child.split('/');
        const target = root.components[section][name];
        expect(target, child).toBeDefined();
        expect(shared[section][name], child).toEqual(target);
        checkRefs(target);
      }
    }
    checkRefs(route);
    expect(seen).toContain('#/components/responses/429');
  });

  it('preserves the cluster arrays and nullable daily metrics for CPC campaigns', () => {
    const schemas = root.components.schemas;
    expect(schemas.V0GetNormQueryListResponseItemNormQueries).toMatchObject({
      required: ['active', 'excluded', 'archived'],
      properties: {
        active: { nullable: true },
        excluded: { nullable: false },
        archived: { nullable: false },
      },
    });
    expect(schemas.V1GetNormQueryStatsResponseItemStat).toMatchObject({
      properties: { views: { nullable: true }, ctr: { nullable: true }, cpm: { nullable: true } },
    });
  });

  it('distinguishes CPC and CPM recommendations and keeps bid writes in minor units', () => {
    const paths = root.paths;
    expect(paths['/api/advert/v0/bids/recommendations'].get).toMatchObject({
      responses: {
        200: {
          content: {
            'application/json': {
              schema: {
                anyOf: [
                  { $ref: '#/components/schemas/V0BidsRecommendationsCpmResponse1' },
                  { $ref: '#/components/schemas/V0BidsRecommendationsCpcResponse2' },
                ],
              },
            },
          },
        },
      },
    });
    expect(paths['/api/advert/v1/normquery/bids'].post).toMatchObject({
      'x-token-types': ['personal', 'service'],
    });
    expect(root.components.schemas.V1SetNormQueryBidsRequestItem).toMatchObject({
      required: ['advertId', 'nmId', 'normQuery', 'bidMinorUnits'],
    });
  });
});

it('keeps the DBW buyer lookup read-only in both mirrors and the registry', () => {
  const path = '/api/marketplace/v3/dbw/orders/client';
  for (const file of ['07-orders-fbw', '07-orders-fbw/sborochnye-zadaniya-dbw']) {
    expect(readSpec(file).paths[path].post).toMatchObject({ 'x-readonly-method': true });
  }
  expect(operationMetadata['ordersFBW.getClientInfo'].readonly).toBe(true);
});

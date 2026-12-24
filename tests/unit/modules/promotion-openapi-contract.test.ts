import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';
import { operationMetadata } from '../../../src/config/operation-metadata';

interface Spec {
  paths: Record<string, Record<string, unknown>>;
  components: Record<string, Record<string, unknown>>;
}

interface PromotionIndex {
  _shards: { file: string; endpoints: number }[];
  _total_endpoints: number;
  _deprecated_endpoints: number;
}

function readYaml(file: string): unknown {
  return load(readFileSync(`wildberries_api_doc/${file}`, 'utf8'));
}

function readSpec(name: string): Spec {
  return readYaml(`${name}.yaml`) as Spec;
}

function operationKeys(spec: Spec): string[] {
  const methods = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'];
  return Object.entries(spec.paths).flatMap(([path, route]) =>
    methods.filter((method) => method in route).map((method) => `${method} ${path}`)
  );
}

describe('Promotion operation mirrors', () => {
  const root = readSpec('08-promotion');
  const shared = readSpec('08-promotion/_schemas').components;

  it('accounts for every HTTP method and path exactly once in the shard manifest', () => {
    const index = readYaml('08-promotion/_index.yaml') as PromotionIndex;
    const actual = index._shards.flatMap(({ file, endpoints }) => {
      const shard = readYaml(`08-promotion/${file}`) as Spec;
      const keys = operationKeys(shard);
      expect(keys, file).toHaveLength(endpoints);
      return keys;
    });
    expect(actual).toHaveLength(index._total_endpoints);
    expect(actual.sort()).toEqual(operationKeys(root).sort());
    const deprecated = Object.values(root.paths).flatMap((route) =>
      Object.values(route).filter(
        (op) => op && typeof op === 'object' && 'deprecated' in op && op.deprecated
      )
    );
    expect(deprecated).toHaveLength(index._deprecated_endpoints);
  });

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
    ['/api/advert/v4/fullstats', 'get', 'statistika', 'getAdvV4Fullstats', true],
    [
      '/api/content/v1/recommendations/list',
      'post',
      'rekomendatsii-prodavtsa',
      'getRecommendationsList',
      true,
    ],
    [
      '/api/content/v1/recommendations/set',
      'post',
      'rekomendatsii-prodavtsa',
      'setRecommendations',
      false,
    ],
  ] as const)('mirrors %s and its transitive references', (path, verb, shard, method, readonly) => {
    const route = root.paths[path];
    const category = path.startsWith('/api/content/') ? 'content' : 'advert';
    expect(route.servers).toEqual([{ url: `https://${category}-api.wildberries.ru` }]);
    expect(route[verb]).toMatchObject({ 'x-readonly-method': readonly, 'x-category': category });
    expect(operationMetadata[`promotion.${method}`]).toMatchObject({
      readonly,
      category,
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

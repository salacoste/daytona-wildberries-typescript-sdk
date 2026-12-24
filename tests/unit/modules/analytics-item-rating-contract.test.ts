import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';

interface AnalyticsSpec {
  paths: Record<string, { post: { requestBody: unknown; responses: Record<string, unknown> } }>;
  components: Record<string, Record<string, unknown>>;
}

function readSpec(file: string): AnalyticsSpec {
  return load(readFileSync(file, 'utf8')) as AnalyticsSpec;
}

const root = readSpec('wildberries_api_doc/11-analytics.yaml');
const shard = readSpec('wildberries_api_doc/11-analytics/otsenka-tovara.yaml');
const shared = readSpec('wildberries_api_doc/11-analytics/_schemas.yaml');
// The frozen mirror has the rating schemas, but its Response403General target is missing.
const mirror = readSpec('docs/api-reference/raw-yaml/11-analytics.yaml');
const ratingSchemas = [
  'ItemRatingRequestV1',
  'ItemRatingRequest',
  'PeriodItemRating',
  'PastPeriodItemRating',
  'OrderByItemRating',
  'ItemRatingResponseV1',
  'ItemRatingResponse',
  'TableItemFloat',
  'FeedbacksIncreaseItem',
  'DistributionTableItemV1',
  'DistributionTableItem',
];

function checkReferences(node: unknown, components: AnalyticsSpec['components'], file: string) {
  if (!node || typeof node !== 'object') return;
  for (const [key, value] of Object.entries(node)) {
    if (key === '$ref') {
      const [source, section, ...target] = (value as string).split('/');
      expect([source, section]).toEqual([file + '#', 'components']);
      expect(target).toHaveLength(2);
      expect(components, value).toHaveProperty(target);
    } else {
      checkReferences(value, components, file);
    }
  }
}

for (const { paths, components, file } of [
  { paths: root.paths, components: root.components, file: '' },
  { paths: shard.paths, components: shared.components, file: '_schemas.yaml' },
]) {
  describe(`Analytics item rating in ${file || '11-analytics.yaml'}`, () => {
    it('resolves every reference, including those inside component definitions', () => {
      checkReferences(paths, components, file);
      checkReferences(components, components, '');
    });

    it.each(ratingSchemas)('keeps %s only in schemas with its full mirrored shape', (name) => {
      expect(components.schemas[name]).toBeDefined();
      expect(components.schemas[name]).toEqual(mirror.components.schemas[name]);
      expect(components.responses).not.toHaveProperty(name);
      expect(components.examples).not.toHaveProperty(name);
    });

    it.each(['v1', 'v2'])('uses the correct %s schemas and response components', (version) => {
      const { requestBody, responses } = paths[`/api/analytics/${version}/item-rating`].post;
      const suffix = version === 'v1' ? 'V1' : '';
      const schema = (name: string) => ({ $ref: `${file}#/components/schemas/${name}` });
      const json = (body: unknown) => ({ content: { 'application/json': { schema: body } } });
      expect(requestBody).toMatchObject(json(schema('ItemRatingRequest' + suffix)));
      expect(responses[200]).toMatchObject(
        json({ required: ['data'], properties: { data: schema('ItemRatingResponse' + suffix) } })
      );
      expect(responses[400]).toMatchObject(json(schema('ErrorObject400')));
      expect(responses[403]).toMatchObject(json(schema('ErrorObject403')));
      expect(responses[403]).toMatchObject({
        content: { 'application/problem+json': { schema: schema('Response4XX') } },
      });
      for (const status of version === 'v1' ? [401, 402, 429] : [401, 429]) {
        expect(responses[status]).toEqual({ $ref: `${file}#/components/responses/${status}` });
        expect(components.responses[status]).toHaveProperty('description');
      }
    });

    it('distinguishes Analytics JSON errors from gateway problem details', () => {
      const text = { type: 'string' };
      for (const name of ['ErrorObject400', 'ErrorObject403']) {
        expect(components.schemas[name]).toMatchObject({
          type: 'object',
          properties: { title: text, detail: text, requestId: text, origin: text },
          required: ['title', 'detail', 'requestId', 'origin'],
        });
      }
      expect(components.schemas.Response4XX).toMatchObject({
        type: 'object',
        properties: {
          title: text,
          detail: text,
          code: text,
          requestId: text,
          origin: text,
          status: { type: 'number' },
          statusText: text,
          timestamp: { type: 'string', format: 'date-time' },
        },
      });
    });
  });
}

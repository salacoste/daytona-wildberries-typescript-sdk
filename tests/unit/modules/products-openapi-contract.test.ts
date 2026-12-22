import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';

import { productsRateLimits } from '../../../src/config/products-rate-limits';
import {
  extractRateLimitInfo,
  generateRateLimitConfig,
} from '../../../tools/generators/rate-limit-parser';

interface Schema {
  type?: string;
  nullable?: boolean;
  default?: string;
  enum?: string[];
  required?: string[];
  properties?: Record<string, Schema>;
  items?: Schema;
  example?: unknown;
}

interface Operation {
  description?: string;
  parameters?: { name: string; required?: boolean; schema: Schema }[];
  requestBody?: { content: { 'application/json': { schema: Schema } } };
  responses: Record<string, { content?: { 'application/json': { schema: Schema } } }>;
}

interface ProductSpec {
  paths: Record<string, { get?: Operation; post?: Operation }>;
}

function readSpec(path: string): ProductSpec {
  return load(readFileSync(resolve(path), 'utf8')) as ProductSpec;
}

const root = readSpec('wildberries_api_doc/02-products.yaml');
const directoryShard = readSpec(
  'wildberries_api_doc/02-products/kategorii-predmety-i-kharakteristiki.yaml'
);
const raw = readSpec('docs/api-reference/raw-yaml/02-products.local-stopgap.yaml');

const directoryContracts = [
  {
    route: '/api/content/v2/directory/tnved/all',
    parameters: [
      { name: 'search', schema: { type: 'integer' } },
      { name: 'locale', schema: { type: 'string', enum: ['ru', 'en'], default: 'ru' } },
    ],
    entry: ['tnved', 'description'],
  },
  {
    route: '/api/content/v2/directory/okpd',
    parameters: [
      { name: 'subjectId', required: true, schema: { type: 'integer' } },
      { name: 'search', schema: { type: 'string' } },
      { name: 'locale', schema: { type: 'string', enum: ['ru'], default: 'ru' } },
    ],
    entry: ['okpd2', 'description'],
  },
  {
    route: '/api/content/v2/directory/okpd/all',
    parameters: [
      { name: 'search', schema: { type: 'number' } },
      { name: 'locale', schema: { type: 'string', enum: ['ru'], default: 'ru' } },
    ],
    entry: ['okpd2', 'description'],
  },
];

describe('Products OpenAPI October 2026 contracts', () => {
  it.each(directoryContracts)('$route keeps root, shard, and raw directory semantics', (item) => {
    const operation = root.paths[item.route].get!;

    expect(directoryShard.paths[item.route].get).toEqual(operation);
    expect(raw.paths[item.route].get).toEqual(operation);
    expect(operation.parameters).toEqual(
      item.parameters.map((parameter) =>
        expect.objectContaining({
          name: parameter.name,
          ...(parameter.required ? { required: true } : {}),
          schema: expect.objectContaining(parameter.schema),
        })
      )
    );
    const response = operation.responses['200'].content!['application/json'].schema;
    expect(response.required).toEqual(['data', 'error', 'errorText', 'additionalErrors']);
    expect(response.properties!.data.items!.required).toEqual(item.entry);
    expect(response.properties!.additionalErrors).toEqual(
      expect.objectContaining({ type: 'string', nullable: true })
    );
    expect(operation.description).toContain('100 запросов в минуту');
    expect(operation.description).toContain('интервал 600 мс');
    expect(operation.description).toContain('всплеск 5');
  });

  const gtinPlacements = [
    {
      route: '/content/v2/cards/upload',
      shard: 'wildberries_api_doc/02-products/sozdanie-kartochek-tovarov.yaml',
      locate: (operation: Operation) =>
        operation.requestBody!.content['application/json'].schema.items!.properties!.variants
          .items!,
    },
    {
      route: '/content/v2/cards/update',
      shard: 'wildberries_api_doc/02-products/kartochki-tovarov-part2.yaml',
      locate: (operation: Operation) =>
        operation.requestBody!.content['application/json'].schema.items!,
    },
    {
      route: '/content/v2/cards/upload/add',
      shard: 'wildberries_api_doc/02-products/sozdanie-kartochek-tovarov.yaml',
      locate: (operation: Operation) =>
        operation.requestBody!.content['application/json'].schema.properties!.cardsToAdd.items!,
    },
    {
      route: '/content/v2/get/cards/list',
      shard: 'wildberries_api_doc/02-products/kartochki-tovarov-part1.yaml',
      locate: (operation: Operation) =>
        operation.responses['200'].content!['application/json'].schema.properties!.cards.items!,
    },
  ];

  it.each(gtinPlacements)('$route keeps optional non-null gtin at the exact placement', (item) => {
    const rootOperation = root.paths[item.route].post!;
    const rawOperation = raw.paths[item.route].post!;
    const shardOperation = readSpec(item.shard).paths[item.route].post!;
    const rootParent = item.locate(rootOperation);
    const rootGtin = rootParent.properties!.gtin;

    for (const parent of [rootParent, item.locate(rawOperation), item.locate(shardOperation)]) {
      expect(parent.properties!.gtin).toEqual(rootGtin);
      expect(parent.properties!.gtin).toEqual(expect.objectContaining({ type: 'string' }));
      expect(parent.properties!.gtin.nullable).not.toBe(true);
      expect(parent.required ?? []).not.toContain('gtin');
    }
  });
});

// WB news 2026-12-21 (#items) — media upload status + task id in upload responses (task-267)
// task-274 (2026-12-22): WB's gateway routes ONLY the /api-prefixed form (/api/content/v3/media/...)
// — the /api-less form answers a router-level "path not found" — while WB's own published spec
// still shows the /api-less paths (the mirror below is verbatim). The SDK's upload methods were
// therefore re-pointed to the /api form.
describe('Products OpenAPI media upload status contract (December 2026)', () => {
  const mediaShard = readSpec('wildberries_api_doc/02-products/mediafayly.yaml');
  const statusRoute = '/api/content/v3/media/{taskId}/status';
  const uploadRoutes = ['/content/v3/media/file', '/content/v3/media/save'];
  const statusOperation = () =>
    root.paths[statusRoute].get as unknown as Operation & {
      operationId: string;
      'x-readonly-method': boolean;
      'x-category': string;
      'x-token-types': string[];
      parameters: { name: string; in: string; required: boolean; schema: Schema }[];
    };
  interface Ref {
    $ref: string;
  }
  interface JsonResponse {
    content: { 'application/json': { schema: Schema; example?: unknown } };
  }
  const jsonOf = (response: JsonResponse) => response.content['application/json'];
  const okSchema = (response: JsonResponse) => jsonOf(response).schema;
  const okExample = (response: JsonResponse) => jsonOf(response).example;
  const components = (
    root as unknown as { components: { responses: Record<string, Ref | JsonResponse> } }
  ).components;
  const responsesOf = (operation: Operation) =>
    operation.responses as unknown as Record<string, Ref | JsonResponse>;
  // GET .../status answers 200 / 403 through shared response components
  const statusOk = () => components.responses.MediaFilesTaskIdStatus as JsonResponse;
  const statusResponses = () => responsesOf(root.paths[statusRoute].get!);

  it('keeps the status operation identical in the root spec and the media shard', () => {
    expect(statusOperation().operationId).toBe('getV3MediaTaskIdStatus');
    expect(mediaShard.paths[statusRoute].get).toEqual(root.paths[statusRoute].get);
  });

  it('is a read-only content operation limited to personal / service / base-with-secret tokens', () => {
    const operation = statusOperation();

    expect(operation['x-readonly-method']).toBe(true);
    expect(operation['x-category']).toBe('content');
    // All three values verbatim from the live spec (2026-12-21)
    expect(operation['x-token-types']).toEqual(['personal', 'service', 'base-with-secret']);
  });

  it('references the shared 200 and 403 response components', () => {
    expect(statusResponses()['200']).toEqual({
      $ref: '#/components/responses/MediaFilesTaskIdStatus',
    });
    expect(statusResponses()['403']).toEqual({ $ref: '#/components/responses/Response4XX' });
    expect(Object.keys(statusResponses())).toEqual(['200', '401', '403', '404', '429']);
    expect(Object.keys(components.responses)).toContain('Response4XX');
    expect(Object.keys((components.responses.Response4XX as JsonResponse).content)).toEqual([
      'application/problem+json',
    ]);
  });

  it('takes a required uuid taskId path parameter', () => {
    const operation = statusOperation();

    expect(operation.parameters).toHaveLength(1);
    expect(operation.parameters[0]).toEqual(
      expect.objectContaining({
        name: 'taskId',
        in: 'path',
        required: true,
        schema: expect.objectContaining({ type: 'string', format: 'uuid' }),
      })
    );
  });

  it('answers 200 with all four envelope fields required and a success-only status enum', () => {
    const schema = okSchema(statusOk());

    expect(schema.required).toEqual(['data', 'error', 'errorText', 'additionalErrors']);
    expect(schema.properties!.data.required).toEqual(['status']);
    expect(schema.properties!.data.properties!.status).toEqual(
      expect.objectContaining({ type: 'string', enum: ['success'] })
    );
    expect(schema.properties!.error).toEqual(expect.objectContaining({ type: 'boolean' }));
    expect(schema.properties!.errorText).toEqual(expect.objectContaining({ type: 'string' }));
    expect(schema.properties!.additionalErrors).toEqual(
      expect.objectContaining({ type: 'string', nullable: true })
    );
    expect(okExample(statusOk())).toEqual({
      data: { status: 'success' },
      error: false,
      errorText: '',
      additionalErrors: null,
    });
  });

  it('documents a 404 MediaErrors body with the verbatim InvalidTaskId / RequestedEntityNotFound examples', () => {
    const notFound = statusOperation().responses['404'].content!['application/json'] as unknown as {
      schema: { $ref: string };
      examples: Record<string, { value: unknown }>;
    };

    expect(notFound.schema.$ref).toBe('#/components/schemas/mediaErrors');
    // Bodies verbatim from the WB spec (2026-12-21)
    expect(notFound.examples).toEqual({
      RequestedEntityNotFound: expect.objectContaining({
        value: {
          data: null,
          error: true,
          errorText: 'requested entity not found',
          additionalErrors: null,
        },
      }),
      InvalidTaskId: expect.objectContaining({
        value: {
          data: null,
          error: true,
          errorText: 'invalid task id',
          additionalErrors: null,
        },
      }),
    });
  });

  it('states that 404 RequestedEntityNotFound is returned while the upload is not complete', () => {
    expect(statusOperation().description).toContain('`404`');
    expect(statusOperation().description).toContain('`RequestedEntityNotFound`');
    expect(statusOperation().description).toContain('24 часа');
  });

  it.each(uploadRoutes)('%s returns a required data.taskId (uuid)', (route) => {
    const operation = root.paths[route].post!;
    const ok = operation.responses['200'] as JsonResponse;
    const data = okSchema(ok).properties!.data;

    expect(data.required).toEqual(['taskId']);
    expect(data.properties!.taskId).toEqual(
      expect.objectContaining({ type: 'string', format: 'uuid' })
    );
    expect(okExample(ok)).toEqual(
      expect.objectContaining({
        data: { taskId: expect.any(String) },
        error: false,
        errorText: '',
        additionalErrors: null,
      })
    );
    // Shard stays in sync with the root spec
    expect(mediaShard.paths[route].post).toEqual(operation);
  });

  it('documents the dedicated 200 req/min, 300 ms, burst 5 limit', () => {
    const description = statusOperation().description!;

    expect(description).toContain('| 1 минута | 200 запросов | 300 миллисекунд | 5 запросов |');
  });

  // Live EN portal capture 2026-12-22 (task-280) — the method was re-verified against the published contract
  it('keeps the verbatim EN description, rate-limit row and taskId example from the live capture', () => {
    const description = statusOperation().description!;

    for (const line of [
      'The method returns the status of media file loading in the listing.',
      'The status applies to all uploaded files.',
      'Video always takes longer to convert.',
      'The status can only be `success`.',
      '| 1 min | 200 requests | 300 ms | 5 requests |',
    ]) {
      expect(description).toContain(line);
    }
    expect((statusOperation().parameters[0].schema as { example?: unknown }).example).toBe(
      '556ea173-41d7-4711-bf8a-14b0b669a7fe'
    );
  });

  it('documents the limit in the full-unit-word form the rate-limit parser can read', () => {
    // Abbreviated WB cells ("1 мин | 200 | 300 мс | 5") parse to null and fall back to the 10 req/min default
    const info = extractRateLimitInfo(statusOperation().description!);

    if (info === null) {
      throw new Error('rate-limit parser returned null for the media status operation');
    }
    expect(generateRateLimitConfig(info)).toEqual({
      requestsPerMinute: 200,
      intervalSeconds: 0.3,
      burstLimit: 5,
    });
    // ...and the parsed limit is what the SDK configures for the method
    expect(generateRateLimitConfig(info)).toEqual(
      productsRateLimits['products.getMediaUploadStatus']
    );
  });
});

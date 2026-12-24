import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';

interface Schema {
  type?: string;
  nullable?: boolean;
  default?: string;
  enum?: string[];
  minimum?: number;
  maximum?: number;
  minItems?: number;
  maxItems?: number;
  required?: string[];
  properties?: Record<string, Schema>;
  items?: Schema;
  $ref?: string;
}

interface DbsSpec {
  servers?: { url: string }[];
  paths?: Record<
    string,
    {
      servers?: { url: string }[];
      post?: {
        servers?: { url: string }[];
        requestBody?: {
          required?: boolean;
          content: { 'application/json': { schema: Schema } };
        };
        responses: Record<string, unknown>;
        'x-readonly-method'?: boolean;
        'x-category'?: string;
      };
    }
  >;
  components?: {
    schemas: Record<string, Schema>;
    examples?: Record<string, unknown>;
    responses?: Record<string, unknown>;
  };
  _shards?: { file: string; endpoints: number }[];
  _total_endpoints?: number;
}

function readSpec(path: string): DbsSpec {
  return load(readFileSync(resolve(path), 'utf8')) as DbsSpec;
}

it('resolves DBS metadata example references from the shared shard with monolith parity', () => {
  const root = readSpec('wildberries_api_doc/04-orders-dbs.yaml');
  const shard = readSpec('wildberries_api_doc/04-orders-dbs/metadannye-dbs.yaml');
  const shared = readSpec('wildberries_api_doc/04-orders-dbs/_schemas.yaml');
  const prefix = '#/components/examples/';
  const names: string[] = [];

  function checkExamples(value: unknown, path: string[]): void {
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      if (key === '$ref' && typeof child === 'string' && child.startsWith(prefix)) {
        expect(root.paths).toHaveProperty([...path, key], child);
        names.push(child.slice(prefix.length));
      } else {
        checkExamples(child, [...path, key]);
      }
    }
  }

  checkExamples(shard.paths, []);
  expect(names).toHaveLength(23);
  for (const name of new Set(names)) {
    const example = root.components!.examples![name];
    expect(example, name).toBeDefined();
    expect(shared.components!.examples?.[name], name).toEqual(example);
  }
});

it('matches DBS marking and customs wording and operation contracts in the monolith', () => {
  const root = readSpec('wildberries_api_doc/04-orders-dbs.yaml');
  const shard = readSpec('wildberries_api_doc/04-orders-dbs/metadannye-dbs.yaml');
  const bulk = '/api/marketplace/v3/dbs/orders/meta';
  for (const route of [
    `${bulk}/delete`,
    `${bulk}/sgtin`,
    `${bulk}/uin`,
    `${bulk}/imei`,
    `${bulk}/gtin`,
    `${bulk}/customs-declaration`,
    '/api/v3/dbs/orders/{orderId}/meta',
  ]) {
    expect(root.paths![route], route).toBeDefined();
    expect(shard.paths![route], route).toEqual(root.paths![route]);
  }
});

/** @since task-368 */
describe('DBS bulk results (WB RU 05-dbs.yaml, 2026-12-24)', () => {
  const root = readSpec('wildberries_api_doc/04-orders-dbs.yaml');
  const metadata = readSpec('wildberries_api_doc/04-orders-dbs/metadannye-dbs.yaml');
  const status = readSpec('wildberries_api_doc/04-orders-dbs/sborochnye-zadaniya-dbs.yaml');
  const schemas = root.components!.schemas;
  const sharedComponents = readSpec('wildberries_api_doc/04-orders-dbs/_schemas.yaml').components!;
  const shared = sharedComponents.schemas;

  /** @since task-369 */
  it.each(['delete', 'sgtin', 'uin', 'imei', 'gtin', 'customs-declaration'])(
    'matches bulk %s statuses and resolves local response references in both copies',
    (action) => {
      const path = `/api/marketplace/v3/dbs/orders/meta/${action}`;
      const customs = action === 'customs-declaration';
      const expected = [
        '200',
        '400',
        '401',
        '402',
        '403',
        ...(customs ? ['404'] : []),
        ...(action === 'sgtin' ? [] : ['409']),
        '429',
      ];
      const refs = {
        401: '401',
        402: '402',
        ...(customs ? { 403: 'AccessDenied', 404: 'NotFound' } : {}),
        429: '429',
      };
      for (const [spec, components] of [
        [root, root.components!],
        [metadata, sharedComponents],
      ] as const) {
        const responses = spec.paths![path].post!.responses;
        expect(Object.keys(responses).sort()).toEqual(expected);
        for (const [code, name] of Object.entries(refs)) {
          expect(responses[code]).toEqual({ $ref: `#/components/responses/${name}` });
          const target = components.responses![name];
          expect(target, name).toBeDefined();
          expect(target, name).toEqual(root.components!.responses![name]);
        }
      }
    }
  );

  /** @since task-369 */
  it('describes the DBS payment error as a problem document', () => {
    expect(root.components!.responses!['402']).toMatchObject({
      description: 'Требуется платёж',
      content: {
        'application/problem+json': {
          schema: {
            type: 'object',
            properties: { title: { type: 'string' }, detail: { type: 'string' } },
          },
        },
      },
    });
  });

  /** @since task-370 */
  it('keeps deliver response codes and 409 marking recovery guidance aligned', () => {
    const orders = '/api/marketplace/v3/dbs/orders';
    const path = `${orders}/status/deliver`;
    const description =
      'Метаданные маркировки (SGTIN/IMEI) не прошли проверку. ' +
      `Используйте ${orders}/meta/details для предварительной проверки или ` +
      `исправьте идентификаторы маркировки через ${orders}/meta/sgtin перед повторной попыткой.`;

    for (const spec of [root, status]) {
      const responses = spec.paths![path].post!.responses;
      expect(Object.keys(responses).sort()).toEqual(['200', '400', '401', '403', '409', '429']);
      expect(responses['409']).toMatchObject({ description });
    }
  });

  /** @since task-371 */
  it('keeps deliver 409 marking errors and their referenced detail schema aligned', () => {
    const path = '/api/marketplace/v3/dbs/orders/status/deliver';
    const response = root.paths![path].post!.responses['409'];
    expect(status.paths![path].post!.responses['409']).toEqual(response);

    const name = 'api.MetaValidationDetail';
    expect(response).toHaveProperty(
      'content.application/json.schema.properties.errors.items.properties.metaDetails.items.$ref',
      `#/components/schemas/${name}`
    );
    expect(shared[name]).toEqual(schemas[name]);
    expect(schemas[name]).toMatchObject({
      description: expect.stringContaining('проверки идентификаторов маркировки для одного заказа'),
    });
  });

  it('declares HTTP 200 as the sole success response for marking and status writes', () => {
    for (const [group, shard, actions] of [
      ['meta', metadata, ['delete', 'sgtin', 'uin', 'imei', 'gtin', 'customs-declaration']],
      ['status', status, ['cancel', 'confirm', 'deliver', 'receive', 'reject']],
    ] as const) {
      for (const action of actions) {
        const path = `/api/marketplace/v3/dbs/orders/${group}/${action}`;
        for (const spec of [root, shard]) {
          const responses = spec.paths![path].post!.responses;
          const successes = Object.keys(responses).filter((key) => key.startsWith('2'));
          expect(successes, path).toEqual(['200']);
          expect(responses['200'], path).toMatchObject({
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/api.StatusSetResponses' },
              },
            },
          });
        }
      }
    }
  });

  it('keeps status reads on their own envelope with shared batch errors', () => {
    const path = '/api/marketplace/v3/dbs/orders/status/info';
    for (const spec of [root, status]) {
      expect(spec.paths![path].post!.responses['200']).toMatchObject({
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/api.OrderStatusesV2' } },
        },
      });
    }
    for (const source of [schemas, shared]) {
      expect(source['api.OrderStatusesV2'].properties!.orders.items!.$ref).toBe(
        '#/components/schemas/api.OrderStatusV2'
      );
      expect(source['api.OrderStatusV2'].properties!.errors.items!.$ref).toBe(
        '#/components/schemas/api.BatchErrorResponse'
      );
    }
  });

  it('requires the envelope, result and error fields but allows successful rows without errors', () => {
    for (const name of [
      'RequestId',
      'api.StatusSetResponses',
      'api.StatusSetResponse',
      'api.BatchErrorResponse',
      'Code',
    ]) {
      expect(shared[name], name).toEqual(schemas[name]);
    }
    expect(schemas.RequestId.type).toBe('string');
    expect(schemas['api.StatusSetResponses']).toMatchObject({
      type: 'object',
      required: ['requestId', 'results'],
      properties: {
        requestId: { $ref: '#/components/schemas/RequestId' },
        results: { type: 'array', items: { $ref: '#/components/schemas/api.StatusSetResponse' } },
      },
    });
    const errors = {
      type: 'array',
      items: { $ref: '#/components/schemas/api.BatchErrorResponse' },
    };
    expect(schemas['api.StatusSetResponse']).toMatchObject({
      type: 'object',
      required: ['orderId', 'isError'],
      properties: { orderId: { type: 'integer' }, isError: { type: 'boolean' }, errors },
    });
    expect(schemas['api.BatchErrorResponse']).toMatchObject({
      type: 'object',
      required: ['detail', 'code'],
      properties: { code: { type: 'integer' }, detail: { type: 'string' } },
    });
    // Local Code is the legacy receive/reject request, distinct from the numeric error code.
    expect(schemas.Code).toMatchObject({
      type: 'object',
      properties: { code: { type: 'string' } },
    });
  });
});

it('keeps the DBS customs origin code required only for B2B orders in the metadata shard', () => {
  const route = '/api/marketplace/v3/dbs/orders/meta/customs-declaration';
  function orderItem(spec: DbsSpec) {
    const body = spec.paths![route].post!.requestBody!;
    return body.content['application/json'].schema.properties!.orders.items!;
  }

  const root = orderItem(readSpec('wildberries_api_doc/04-orders-dbs.yaml'));
  const shard = orderItem(readSpec('wildberries_api_doc/04-orders-dbs/metadannye-dbs.yaml'));
  expect(root.properties!.originCountryCode).toMatchObject({
    type: 'integer',
    example: 643,
    description: expect.stringContaining('Обязателен для B2B-заказов с 2026-07-08'),
  });
  expect(root.required).toEqual(['customsDeclaration', 'orderId']);
  expect(shard.properties!.originCountryCode).toEqual(root.properties!.originCountryCode);
  expect(shard.required).toEqual(root.required);
});

describe('Orders DBS OpenAPI October 2026 contracts', () => {
  it('keeps nullable client-info orders aligned across root, shard, and raw copies', () => {
    const specs = [
      readSpec('wildberries_api_doc/04-orders-dbs.yaml'),
      readSpec('wildberries_api_doc/04-orders-dbs/_schemas.yaml'),
      readSpec('docs/api-reference/raw-yaml/04-orders-dbs.local-stopgap.yaml'),
    ];
    const rootOrders = specs[0].components!.schemas.DbsOnlyClientInfoResp.properties!.orders;

    expect(rootOrders).toEqual(expect.objectContaining({ type: 'array', nullable: true }));
    for (const spec of specs.slice(1)) {
      expect(spec.components!.schemas.DbsOnlyClientInfoResp.properties!.orders).toEqual(rootOrders);
    }
  });

  it('keeps the sandbox route and visible request contract aligned across local copies', () => {
    const route = '/api/v3/test/dbs/orders/make';
    const root = readSpec('wildberries_api_doc/04-orders-dbs.yaml');
    const shard = readSpec('wildberries_api_doc/04-orders-dbs/sandbox-dbs.yaml');
    const raw = readSpec('docs/api-reference/raw-yaml/04-orders-dbs.local-stopgap.yaml');
    const shared = readSpec('wildberries_api_doc/04-orders-dbs/_schemas.yaml');
    const rootPath = root.paths![route];

    expect(shard.paths![route]).toEqual(rootPath);
    expect(raw.paths![route]).toEqual(rootPath);
    expect(rootPath.servers).toEqual([{ url: 'https://marketplace-api-sandbox.wildberries.ru' }]);
    expect(rootPath.servers).not.toContainEqual({
      url: 'https://marketplace-api.wildberries.ru',
    });
    expect(shard.servers).toEqual([{ url: 'https://marketplace-api-sandbox.wildberries.ru' }]);

    const operation = rootPath.post!;
    expect(operation['x-readonly-method']).toBe(false);
    expect(operation['x-category']).toBe('marketplace');
    expect(operation.requestBody?.required).toBe(true);
    expect(operation.responses).toHaveProperty('204');
    expect(operation.requestBody?.content['application/json'].schema.$ref).toBe(
      '#/components/schemas/CreateTestDbsOrdersRequest'
    );

    const rootSchemas = root.components!.schemas;
    for (const schemaName of [
      'CreateTestDbsOrdersRequest',
      'CreateTestDbsOrder',
      'CreateTestDbsAddress',
    ]) {
      expect(raw.components!.schemas[schemaName]).toEqual(rootSchemas[schemaName]);
      expect(shared.components!.schemas[schemaName]).toEqual(rootSchemas[schemaName]);
    }
    expect(rootSchemas.CreateTestDbsOrdersRequest.required).toEqual(['orders']);
    expect(rootSchemas.CreateTestDbsOrdersRequest.properties!.orders).toEqual(
      expect.objectContaining({ type: 'array', minItems: 1, maxItems: 10 })
    );
    expect(rootSchemas.CreateTestDbsOrdersRequest.properties!.deliveryType).toEqual(
      expect.objectContaining({
        type: 'string',
        default: 'dbs',
        enum: ['dbs', 'dbsPickupPoint', 'edbs'],
      })
    );
    expect(rootSchemas.CreateTestDbsOrdersRequest.required).not.toContain('deliveryType');
    expect(rootSchemas.CreateTestDbsOrdersRequest.required).not.toContain('address');
    expect(rootSchemas.CreateTestDbsOrder.required).toEqual(['sku', 'amount']);
    expect(rootSchemas.CreateTestDbsOrder.properties!.amount).toEqual({
      type: 'integer',
      maximum: 10,
      description: 'Количество товара; отображённая схема не показывает нижнюю границу',
    });
    expect(rootSchemas.CreateTestDbsOrder.properties!.amount.minimum).toBeUndefined();
    expect(rootSchemas.CreateTestDbsAddress.required).toEqual([
      'region',
      'locality',
      'street',
      'houseNumber',
    ]);
  });

  it('keeps root and shard endpoint counts synchronized after adding the sandbox shard', () => {
    const root = readSpec('wildberries_api_doc/04-orders-dbs.yaml');
    const index = readSpec('wildberries_api_doc/04-orders-dbs/_index.yaml');
    const declaredShardCount = index._shards!.reduce((total, shard) => total + shard.endpoints, 0);

    expect(Object.keys(root.paths!)).toHaveLength(33);
    expect(declaredShardCount).toBe(33);
    expect(index._total_endpoints).toBe(33);
  });
});

it('keeps the DBS marking details operation and required fields aligned with the shared shard', () => {
  const root = readSpec('wildberries_api_doc/04-orders-dbs.yaml');
  const shard = readSpec('wildberries_api_doc/04-orders-dbs/metadannye-dbs.yaml');
  const shared = readSpec('wildberries_api_doc/04-orders-dbs/_schemas.yaml');
  const route = '/api/marketplace/v3/dbs/orders/meta/details';
  const operation = root.paths![route].post!;
  expect(shard.paths![route]).toEqual(root.paths![route]);
  for (const spec of [root, shard]) {
    expect(spec.paths!['/api/marketplace/v3/dbs/orders/meta/info']).toBeUndefined();
  }
  expect(operation).toMatchObject({
    operationId: 'postV3DbsOrdersMetaDetails',
    'x-readonly-method': true,
    requestBody: {
      required: true,
      content: {
        'application/json': { schema: { $ref: '#/components/schemas/api.OrdersRequestV2' } },
      },
    },
    responses: {
      200: {
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/api.OrdersMetaDetailsResponse' },
          },
        },
      },
    },
  });
  const schemas = root.components!.schemas;
  for (const name of ['api.OrdersRequestV2', 'api.OrdersMetaDetailsResponse', 'RequestId']) {
    expect(shared.components!.schemas[name]).toEqual(schemas[name]);
  }
  expect(schemas['api.OrdersRequestV2']).toMatchObject({
    required: ['ordersIds'],
    properties: { ordersIds: { type: 'array', maxItems: 1000, items: { type: 'integer' } } },
  });
  const response = schemas['api.OrdersMetaDetailsResponse'];
  expect(response.required).toEqual(['requestId', 'orders']);
  const order = response.properties!.orders.items!;
  expect(order.required).toEqual(['isError', 'metaDetails', 'orderId']);
  const detail = order.properties!.metaDetails.items!;
  expect(detail.required).toEqual(['key', 'value', 'decision']);
  expect(detail.properties!.value).toMatchObject({ type: 'string', nullable: true });
  expect(detail.properties!.decision.enum).toBeUndefined();
});

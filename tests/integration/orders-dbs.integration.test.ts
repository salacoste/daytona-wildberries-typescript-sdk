import { afterAll, afterEach, beforeAll, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { BaseClient } from '../../src/client/base-client';
import { OrdersDbsModule } from '../../src/modules/orders-dbs';

const server = setupServer();
beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
});

function mockStatus(operation: string, response: object, status = 200) {
  const bodies: unknown[] = [];
  server.use(
    http.post(
      `https://marketplace-api.wildberries.ru/api/marketplace/v3/dbs/orders/status/${operation}`,
      async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json(response, { status });
      }
    )
  );
  const dbs = new OrdersDbsModule(new BaseClient({ apiKey: 'fixture' }));
  return { dbs, bodies };
}

const deliveryError = {
  code: 409,
  detail: 'MetaValidationFail',
  metaDetails: [{ orderId: 7, status: 'invalid' }],
};

it.each([
  ['getStatusesBulk', 'info'],
  ['confirmBulk', 'confirm'],
  ['deliverBulk', 'deliver'],
  ['cancelBulk', 'cancel'],
] as const)('%s posts only ordersIds and preserves the response', async (method, operation) => {
  const response =
    operation === 'info'
      ? { orders: [] }
      : { results: operation === 'deliver' ? [{ orderId: 7, errors: [deliveryError] }] : [] };
  const { dbs, bodies } = mockStatus(operation, response);
  const result = await dbs[method]([7, 3]);
  expect(bodies).toStrictEqual([{ ordersIds: [7, 3] }]);
  expect(result).toEqual(response);
});

it.each([
  ['receiveBulk', 'receive'],
  ['rejectBulk', 'reject'],
] as const)('%s posts order and code pairs under orders', async (method, operation) => {
  const { dbs, bodies } = mockStatus(operation, { results: [] });
  await dbs[method]([{ orderId: 7, code: '001234' }]);
  expect(bodies).toStrictEqual([{ orders: [{ orderId: 7, code: '001234' }] }]);
});

it('preserves the delivery HTTP 409 error body without retrying', async () => {
  const response = { errors: [deliveryError] };
  const { dbs, bodies } = mockStatus('deliver', response, 409);
  await expect(dbs.deliverBulk([7])).rejects.toMatchObject({ statusCode: 409, response });
  expect(bodies).toStrictEqual([{ ordersIds: [7] }]);
});

const markingReads = ['checkMetaValidation', 'getMarkingDetails'] as const;
const markingUrl =
  'https://marketplace-api.wildberries.ru/api/marketplace/v3/dbs/orders/meta/details';

it.each(markingReads)(
  '%s sends only ordersIds and preserves the complete WB response',
  async (method) => {
    const response = {
      requestId: 'fixture',
      orders: [
        {
          orderId: 1,
          isError: false,
          metaDetails: [
            { key: 'imei', value: null, decision: 'required' },
            { key: 'imei', value: 'synthetic', decision: 'pending', extra: true },
            { key: 'gtin', value: 'synthetic', decision: 'futureDecision' },
          ],
        },
        { orderId: 2, isError: true, errors: [{ detail: 'fixture' }], metaDetails: [] },
      ],
    };
    const bodies: unknown[] = [];
    server.use(
      http.post(markingUrl, async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json(response);
      })
    );
    const client = new BaseClient({ apiKey: 'fixture', retryConfig: { maxRetries: 0 } });
    const result = await new OrdersDbsModule(client)[method]({ orders: [1, 2] });
    expect(bodies).toEqual([{ ordersIds: [1, 2] }]);
    expect(result).toStrictEqual(response);
  }
);

it.each(markingReads)(
  '%s preserves a WB HTTP error without synthesizing a status',
  async (method) => {
    const response = { title: 'Invalid order', detail: 'Order not found' };
    const bodies: unknown[] = [];
    server.use(
      http.post(markingUrl, async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json(response, { status: 400 });
      })
    );
    const dbs = new OrdersDbsModule(new BaseClient({ apiKey: 'fixture' }));
    await expect(dbs[method]({ orders: [1] })).rejects.toMatchObject({ statusCode: 400, response });
    expect(bodies).toStrictEqual([{ ordersIds: [1] }]);
  }
);

it('posts only key and orderIds for DBS marking deletion and surfaces HTTP 400', async () => {
  const dbs = new OrdersDbsModule(new BaseClient({ apiKey: 'synthetic' }));
  const url = 'https://marketplace-api.wildberries.ru/api/marketplace/v3/dbs/orders/meta/delete';
  const requests: unknown[] = [];
  server.use(
    http.post(url, async ({ request }) => {
      requests.push({ url: request.url, body: await request.json() });
      return HttpResponse.json({ title: 'Invalid order' }, { status: 400 });
    })
  );

  await expect(dbs.deleteMetaBulk({ orders: [7, 3], key: 'imei' })).rejects.toMatchObject({
    statusCode: 400,
  });
  expect(requests).toStrictEqual([{ url, body: { key: 'imei', orderIds: [7, 3] } }]);
});

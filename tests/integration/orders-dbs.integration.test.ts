import { afterAll, beforeAll, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { BaseClient } from '../../src/client/base-client';
import { OrdersDbsModule } from '../../src/modules/orders-dbs';

const server = setupServer();
beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});
afterAll(() => {
  server.close();
});

it('posts the DBS details wire format and preserves nullable values, unknown decisions and order errors', async () => {
  const response = {
    requestId: 'fixture',
    orders: [
      {
        orderId: 1,
        isError: false,
        metaDetails: [
          { key: 'imei', value: null, decision: 'required' },
          { key: 'gtin', value: 'synthetic', decision: 'futureDecision' },
        ],
      },
      { orderId: 2, isError: true, errors: [{ detail: 'fixture' }], metaDetails: [] },
    ],
  };
  const bodies: unknown[] = [];
  server.use(
    http.post(
      'https://marketplace-api.wildberries.ru/api/marketplace/v3/dbs/orders/meta/details',
      async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json(response);
      }
    )
  );
  const client = new BaseClient({ apiKey: 'fixture', retryConfig: { maxRetries: 0 } });
  const result = await new OrdersDbsModule(client).checkMetaValidation({ orders: [1, 2] });
  expect(bodies).toEqual([{ ordersIds: [1, 2] }]);
  expect(result).toEqual(response);
});

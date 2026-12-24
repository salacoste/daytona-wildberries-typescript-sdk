import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { BaseClient } from '../../../src/client/base-client';
import { PromotionModule } from '../../../src';

const server = setupServer();
const endpoint = 'https://advert-api.wildberries.ru/adv/v1/payments';

// Intercept HTTP below Axios so the Node adapter decodes the body itself.
function getHistory() {
  const client = new BaseClient({ apiKey: 'fixture', retryConfig: { maxRetries: 0 } });
  return new PromotionModule(client).getAdvPayments({ from: '2025-01-01', to: '2025-01-31' });
}

describe('getAdvPayments on the Node transport', () => {
  beforeAll(() => {
    server.listen({ onUnhandledRequest: 'error' });
  });
  afterEach(() => {
    server.resetHandlers();
  });
  afterAll(() => {
    server.close();
  });

  it('preserves the payment list on 200', async () => {
    const history = [{ id: 1, sum: 600, statusId: 1 }];
    server.use(http.get(endpoint, () => HttpResponse.json(history)));
    const body = await getHistory();
    expect(body).toEqual(history);
    const payments = Array.isArray(body) ? body : [];
    expect(payments.map((payment) => payment.id)).toEqual([1]);
  });

  it('keeps an empty JSON array on 200 distinct from a bodyless 204', async () => {
    server.use(http.get(endpoint, () => HttpResponse.json([])));
    const body = await getHistory();
    expect(body).toEqual([]);
    expect(Array.isArray(body)).toBe(true);
  });

  it('decodes a bodyless 204 as an empty string and allows a caller-side fallback', async () => {
    server.use(http.get(endpoint, () => new HttpResponse(null, { status: 204 })));
    const body = await getHistory();
    expect(body).toBe('');
    const payments = Array.isArray(body) ? body : [];
    expect(payments.reduce((sum, payment) => sum + (payment.sum ?? 0), 0)).toBe(0);
  });
});

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import MockAdapter from 'axios-mock-adapter';
import { BaseClient } from '../../../src/client/base-client';
import { FinancesModule } from '../../../src/modules/finances';
import { OrdersFbwModule } from '../../../src/modules/orders-fbw';
import { ProductsModule } from '../../../src/modules/products';
import { PromotionModule } from '../../../src/modules/promotion';

describe('Exact int64 over Axios', () => {
  const id = '9007199254740993';
  const echoUrl = 'https://example.test/int64';
  let client: BaseClient;
  let mock: MockAdapter;

  beforeEach(() => {
    client = new BaseClient({ apiKey: 'test-key', retryConfig: { maxRetries: 0 } });
    // eslint-disable-next-line @typescript-eslint/dot-notation -- Attach the mock to the private transport.
    mock = new MockAdapter(client['axios']);
  });

  afterEach(() => {
    mock.restore();
  });

  it('preserves unsafe integer literals throughout a JSON round trip', async () => {
    const json = `{"id":${id},"nested":[9223372036854775807,-9223372036854775808,18446744073709551615,-${id},null]}`;
    mock.onGet(echoUrl).reply(200, json);
    mock.onPost(echoUrl).reply((config) => {
      expect(config.data).toBe(json);
      return [200, config.data];
    });

    const result = await client.get<{ id: number | string; nested: (string | null)[] }>(echoUrl);
    expect(result).toEqual({
      id,
      nested: [
        '9223372036854775807',
        '-9223372036854775808',
        '18446744073709551615',
        `-${id}`,
        null,
      ],
    });
    const body = `{"id":${BigInt(result.id).toString()},"nested":[${result.nested
      .map((value) => (value === null ? 'null' : BigInt(value).toString()))
      .join(',')}]}`;
    await expect(client.post(echoUrl, body)).resolves.toEqual(result);
  });

  it('preserves an unsafe top-level integer and keeps safe numbers and strings compatible', async () => {
    const text = `escaped quote: "${id}" and backslash: \\`;
    mock.onGet(echoUrl).replyOnce(200, id);
    mock
      .onGet(echoUrl)
      .reply(
        200,
        `[${Number.MAX_SAFE_INTEGER},${Number.MIN_SAFE_INTEGER},-0,123.45,9e16,${JSON.stringify(text)},"${id}"]`
      );

    await expect(client.get(echoUrl, { responseType: 'json' })).resolves.toBe(id);
    await expect(client.get(echoUrl)).resolves.toEqual([
      Number.MAX_SAFE_INTEGER,
      Number.MIN_SAFE_INTEGER,
      -0,
      123.45,
      9e16,
      text,
      id,
    ]);
  });

  it('retains text, non-JSON payloads, predecoded objects and empty responses', async () => {
    const json = `{"id":${id}}`;
    const malformed = `{"id":${id},}`;
    const unquotedKey = `{${id}:0}`;
    const unterminatedString = `{"id":"\\${id}}`;
    mock.onGet(echoUrl).replyOnce(200, json);
    mock.onGet(echoUrl).replyOnce(200, malformed);
    mock.onGet(echoUrl).replyOnce(200, unquotedKey);
    mock.onGet(echoUrl).replyOnce(200, unterminatedString);
    mock.onGet(echoUrl).replyOnce(200, { id: 42 });
    mock.onGet(echoUrl).replyOnce(204, '');

    await expect(client.get(echoUrl, { responseType: 'text' })).resolves.toBe(json);
    await expect(client.get(echoUrl)).resolves.toBe(malformed);
    await expect(client.get(echoUrl)).resolves.toBe(unquotedKey);
    await expect(client.get(echoUrl)).resolves.toBe(unterminatedString);
    await expect(client.get(echoUrl)).resolves.toEqual({ id: 42 });
    await expect(client.get(echoUrl)).resolves.toBe('');
  });

  it('reuses the Finance report ID in the details path', async () => {
    const url = 'https://finance-api.wildberries.ru/api/finance/v1/sales-reports';
    mock.onPost(`${url}/list`).reply(200, `[{"reportId":${id},"forPaySum":"183.79"}]`);
    mock.onPost(`${url}/detailed/${id}`).reply(200, '[]');
    const finances = new FinancesModule(client);

    const [report] = await finances.getSalesReportsList({
      dateFrom: '2026-03-17',
      dateTo: '2026-03-20',
    });
    expect(report).toEqual({ reportId: id, forPaySum: '183.79' });
    await expect(finances.getSalesReportsDetailedByReportId(report.reportId!)).resolves.toEqual([]);
    expect(mock.history.post[1].url).toBe(`${url}/detailed/${id}`);
  });

  it('reuses the FBW preorder ID in the details path', async () => {
    const url = 'https://supplies-api.wildberries.ru/api/v1/supplies';
    mock.onPost(url).reply(200, `[{"supplyID":null,"preorderID":${id},"statusID":1}]`);
    mock.onGet(`${url}/${id}`, { params: { isPreorderID: true } }).reply(200, '{}');
    const fbw = new OrdersFbwModule(client);

    const [supply] = await fbw.listSupplies({});
    expect(supply).toEqual({ supplyID: null, preorderID: id, statusID: 1 });
    await expect(fbw.getSupply(supply.preorderID!, { isPreorderID: true })).resolves.toEqual({});
    expect(mock.history.get[0].url).toBe(`${url}/${id}`);
  });

  it('preserves Stocks size IDs and sends them as integer literals in an exact request', async () => {
    const url = 'https://marketplace-api.wildberries.ru/api/v3/stocks/123';
    const response = `{"stocks":[{"chrtId":${id},"amount":50}]}`;
    mock.onPost(url, { chrtIds: [123] }).reply(200, response);
    mock.onPost(url).reply((config) => {
      expect(config.data).toBe(`{"chrtIds":[${id}]}`);
      return [200, response];
    });

    const result = await new ProductsModule(client).getStocks(123, { chrtIds: [123] });
    expect(result.stocks).toEqual([{ chrtId: id, amount: 50 }]);
    // The generated request accepts number[]; BaseClient also accepts a pre-serialized JSON body.
    const sizeId = BigInt(result.stocks![0].chrtId!).toString();
    await expect(client.post(url, `{"chrtIds":[${sizeId}]}`)).resolves.toEqual(result);
  });

  it('preserves Promotion Budget v2 campaign IDs alongside nullable budgets', async () => {
    const url = 'https://advert-api.wildberries.ru/api/advert/v2/budget';
    mock.onPost(url).reply(200, `{"adverts":[{"advertId":${id},"total":100.25},null]}`);
    const promotion = new PromotionModule(client);

    await expect(promotion.postV2Budget({ advertIds: [123, 456] })).resolves.toEqual({
      adverts: [{ advertId: id, total: 100.25 }, null],
    });
  });
});

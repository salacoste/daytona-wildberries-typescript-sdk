import MockAdapter from 'axios-mock-adapter';
import type { AxiosInstance } from 'axios';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PromotionModule, PromotionMutationError, ValidationError } from '../../../src/index';
import { BaseClient } from '../../../src/client/base-client';

const advert = 'https://advert-api.wildberries.ru';
const bidsUrl = `${advert}/adv/v0/normquery/bids`;
const minusUrl = `${advert}/adv/v0/normquery/set-minus`;
const cluster = { advert_id: 123, nm_id: 456, norm_query: 'Фраза 1' };
const clusterKey = { advertId: 123, nmId: 456, normQuery: 'Фраза 1' };
const setRequest = { bids: [{ ...cluster, bid: 898 }] };
const minusRequest = { advert_id: 123, nm_id: 456, norm_queries: ['Фраза 1'] };

describe('SDK-10 promotion mutation responses', () => {
  let axios: MockAdapter;
  let promotion: PromotionModule;

  beforeEach(() => {
    const client = new BaseClient({ apiKey: 'synthetic-test-key', logLevel: 'error' });
    axios = new MockAdapter((client as unknown as { axios: AxiosInstance }).axios, {
      onNoMatch: 'throwException',
    });
    promotion = new PromotionModule(client);
  });

  afterEach(() => {
    axios.restore();
  });

  it('rejects a HTTP 200 application error from set-bids', async () => {
    axios.onPost(bidsUrl).reply(200, JSON.stringify({ error: true }));

    const result = promotion.setNormqueryBids(setRequest);

    await expect(result).rejects.toBeInstanceOf(PromotionMutationError);
    await expect(result).rejects.toMatchObject({
      unknown: [clusterKey],
    });
    expect(axios.history.post).toHaveLength(1);
  });

  it('rejects a HTTP 200 application error from set-minus', async () => {
    axios.onPost(minusUrl).reply(200, JSON.stringify({ errors: ['Cannot set minus phrases'] }));

    await expect(promotion.setNormqueryMinus(minusRequest)).rejects.toMatchObject({
      name: 'PromotionMutationError',
      failed: [{ reason: 'Cannot set minus phrases' }],
    });
  });

  it('rejects a HTTP 200 application error from delete-bids', async () => {
    axios.onDelete(bidsUrl).reply(200, JSON.stringify({ title: 'Invalid payload' }));

    await expect(promotion.deleteNormqueryBids({ bids: [cluster] })).rejects.toMatchObject({
      name: 'PromotionMutationError',
      failed: [{ reason: 'Invalid payload' }],
    });
  });

  it('requires each requested cluster to appear in a successful per-phrase reply', async () => {
    axios.onPost(bidsUrl).reply(200, JSON.stringify({ failed: [], success: [] }));

    await expect(promotion.setNormqueryBids(setRequest)).rejects.toMatchObject({
      name: 'PromotionMutationError',
      failed: [],
      unknown: [{ advertId: 123, nmId: 456, normQuery: 'Фраза 1' }],
    });
  });

  it('rejects an application error from a campaign mutation with a void return', async () => {
    axios.onGet(`${advert}/adv/v0/start`).reply(200, JSON.stringify({ message: 'Cannot start' }));

    await expect(promotion.startCampaign(123)).rejects.toMatchObject({
      name: 'PromotionMutationError',
      failed: [{ reason: 'Cannot start' }],
    });
  });

  it('accepts the observed v0 acknowledgement with a whole-ruble request', async () => {
    const request = { bids: [{ ...setRequest.bids[0], bidMinorUnits: 89800 }] };
    axios.onPost(bidsUrl).reply((config) => {
      expect(JSON.parse(config.data as string)).toEqual(setRequest);
      return [200, JSON.stringify({ failed: [], success: [cluster] })];
    });

    await expect(promotion.setNormqueryBids(request)).resolves.toBeUndefined();
  });

  it('accepts empty 200 and 204 bodies and sends only deletion keys', async () => {
    axios.onPost(bidsUrl).reply(200, '');
    axios.onDelete(bidsUrl).reply((config) => {
      expect(JSON.parse(config.data as string)).toEqual({ bids: [cluster] });
      return [204];
    });

    await expect(promotion.setNormqueryBids(setRequest)).resolves.toBeUndefined();
    await expect(promotion.deleteNormqueryBids(setRequest)).resolves.toBeUndefined();
  });

  it('accepts snake-case and camel-case acknowledgement keys for minus phrases', async () => {
    axios.onPost(minusUrl).reply(
      200,
      JSON.stringify({
        failed: [],
        success: [cluster, { ...clusterKey, normQuery: 'Фраза 2' }],
        errors: [],
      })
    );

    await expect(
      promotion.setMinusPhrases({
        ...minusRequest,
        norm_queries: ['Фраза 1', 'Фраза 2'],
      })
    ).resolves.toBeUndefined();
  });

  it('accepts an empty acknowledgement when clearing all minus phrases', async () => {
    axios.onPost(minusUrl).reply(200, JSON.stringify({ failed: [], success: [] }));

    await expect(
      promotion.setNormqueryMinus({ ...minusRequest, norm_queries: [] })
    ).resolves.toBeUndefined();
  });

  it('separates reported failures from unconfirmed clusters using the full key', async () => {
    const rejected = { ...clusterKey, normQuery: 'Denied' };
    const denied = { ...rejected, reason: 'Rate outside allowed range' };
    const unconfirmed = { ...clusterKey, nmId: 457 };
    axios.onPost(bidsUrl).reply(
      200,
      JSON.stringify({
        failed: [denied],
        success: [cluster, { ...cluster, advert_id: 124 }, { ...cluster, norm_query: 'Фраза 1 ' }],
      })
    );

    const result = promotion.setNormqueryBids({
      bids: [
        setRequest.bids[0],
        { ...setRequest.bids[0], norm_query: denied.normQuery },
        { ...setRequest.bids[0], nm_id: unconfirmed.nmId },
      ],
    });

    await expect(result).rejects.toMatchObject({
      failed: [{ cluster: rejected, reason: denied.reason, details: denied }],
      unknown: [unconfirmed],
    });
    await result.catch((error: unknown) => {
      expect(error).toBeInstanceOf(PromotionMutationError);
      expect((error as PromotionMutationError).toJSON()).toMatchObject({
        failed: [{ reason: denied.reason }],
        unknown: [unconfirmed],
      });
    });
    expect(axios.history.post).toHaveLength(1);
  });

  it.each([
    [{ detail: 'Invalid campaign' }, 'Invalid campaign'],
    [{ statusText: 'Bad Request' }, 'Bad Request'],
    [{ code: 'BID_OUT_OF_RANGE', errorMessage: 'Invalid bid' }, 'Invalid bid'],
    [{ data: { errors: [{ error: 'Nested failure' }] } }, 'Nested failure'],
    [{ errors: 'Some items failed' }, 'Some items failed'],
    [{ errors: { bid: 'Invalid bid' } }, 'Invalid bid'],
    [{ failed: [{ ...cluster, reason: 'Denied' }] }, 'Denied'],
    [{ error: false, failed: [], success: [cluster] }, 'Wildberries reported an error'],
  ])('rejects the error envelope %#', async (body, reason) => {
    axios.onPost(bidsUrl).reply(200, JSON.stringify(body));

    await expect(promotion.setNormqueryBids(setRequest)).rejects.toMatchObject({
      failed: [{ reason }],
    });
  });

  it.each([
    '<html>gateway</html>',
    ' ',
    'null',
    '0',
    'true',
    '""',
    '"accepted"',
    '[]',
    '{}',
    '{"failed":[]}',
    '{"failed":null,"success":[]}',
  ])('rejects an unexpected payload %s', async (body) => {
    axios.onPost(bidsUrl).reply(200, body);

    await expect(promotion.setNormqueryBids(setRequest)).rejects.toMatchObject({
      message: 'Unexpected Wildberries promotion response',
      failed: [],
      unknown: [clusterKey],
    });
  });

  it('requires V1 acknowledgements while passing through account-currency success data', async () => {
    const response = {
      successful: { failed: [], success: [{ ...clusterKey, currency: 'UZS' }] },
      incomplete: { failed: [], success: [] },
    };
    const request = { bids: [{ ...clusterKey, bidMinorUnits: 89800 }] };
    const v1Url = `${advert}/api/advert/v1/normquery/bids`;
    axios.onPost(v1Url).replyOnce((config) => {
      expect(JSON.parse(config.data as string)).toEqual(request);
      return [200, JSON.stringify(response.successful)];
    });
    axios.onPost(v1Url).reply(200, JSON.stringify(response.incomplete));

    await expect(promotion.postV1NormqueryBids(request)).resolves.toEqual(response.successful);
    await expect(promotion.postV1NormqueryBids(request)).rejects.toMatchObject({
      failed: [],
      unknown: [clusterKey],
    });
  });

  it('preserves the status and reasons for an HTTP validation error', async () => {
    axios
      .onPost(bidsUrl)
      .reply(400, JSON.stringify({ title: 'Bad Request', detail: 'Rejected bid' }));

    const result = promotion.setNormqueryBids(setRequest);

    await expect(result).rejects.toBeInstanceOf(ValidationError);
    await expect(result).rejects.toMatchObject({ message: 'Rejected bid', statusCode: 400 });
    expect(axios.history.post).toHaveLength(1);
  });

  it.each([
    ['', ''],
    ['{"total":1000,"currency":"RUB"}', { total: 1000, currency: 'RUB' }],
  ])('preserves a documented budget deposit response %#', async (raw, result) => {
    axios.onPost(`${advert}/adv/v1/budget/deposit`).reply(200, raw);

    await expect(promotion.createBudgetDeposit({ sum: 1000 }, { id: 123 })).resolves.toEqual(
      result
    );
  });

  it('rejects a JSON empty string as a budget deposit response', async () => {
    axios.onPost(`${advert}/adv/v1/budget/deposit`).reply(200, '""');

    await expect(promotion.createBudgetDeposit({ sum: 1000 }, { id: 123 })).rejects.toBeInstanceOf(
      PromotionMutationError
    );
  });

  it.each([
    [
      'getAdvDelete',
      `${advert}/adv/v0/delete`,
      (sdk: PromotionModule) => sdk.getAdvDelete({ id: 123 }),
    ],
    ['getAdvStop', `${advert}/adv/v0/stop`, (sdk: PromotionModule) => sdk.getAdvStop({ id: 123 })],
    ['pauseCampaign', `${advert}/adv/v0/pause`, (sdk: PromotionModule) => sdk.pauseCampaign(123)],
    [
      'createAdvRename',
      `${advert}/adv/v0/rename`,
      (sdk: PromotionModule) => sdk.createAdvRename({ advertId: 123, name: 'Sample' }),
    ],
    [
      'updateAuctionPlacement',
      `${advert}/adv/v0/auction/placements`,
      (sdk: PromotionModule) => sdk.updateAuctionPlacement({ placements: [] }),
    ],
    [
      'createBudgetDeposit',
      `${advert}/adv/v1/budget/deposit`,
      (sdk: PromotionModule) => sdk.createBudgetDeposit({ sum: 1000 }, { id: 123 }),
    ],
    [
      'createCampaign',
      `${advert}/adv/v2/seacat/save-ad`,
      (sdk: PromotionModule) => sdk.createCampaign({ name: 'Sample', nms: [456] }),
    ],
    [
      'updateAuctionNm',
      `${advert}/adv/v0/auction/nms`,
      (sdk: PromotionModule) => sdk.updateAuctionNm({ nms: [] }),
    ],
    [
      'updateCampaignProducts',
      `${advert}/adv/v0/auction/nms`,
      (sdk: PromotionModule) => sdk.updateCampaignProducts({ campaigns: [] }),
    ],
    [
      'updateBids',
      `${advert}/api/advert/v1/bids`,
      (sdk: PromotionModule) => sdk.updateBids({ bids: [] }),
    ],
    [
      'putV0DailyLimits',
      `${advert}/api/advert/v0/daily-limits`,
      (sdk: PromotionModule) => sdk.putV0DailyLimits({ advertIds: [123], enabled: false }),
    ],
    [
      'createPromotionsUpload',
      'https://dp-calendar-api.wildberries.ru/api/v1/calendar/promotions/upload',
      (sdk: PromotionModule) => sdk.createPromotionsUpload(),
    ],
  ])('%s rejects an application-level error on another 2xx status', async (_method, url, write) => {
    axios.onAny(url).reply(201, JSON.stringify({ error: true, message: 'Rejected' }));

    await expect(write(promotion)).rejects.toMatchObject({
      name: 'PromotionMutationError',
      failed: [{ reason: 'Rejected' }],
    });
  });
});

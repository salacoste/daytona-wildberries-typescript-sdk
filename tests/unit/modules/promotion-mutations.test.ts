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
    const client = new BaseClient({
      apiKey: 'synthetic-test-key',
      logLevel: 'error',
      retryConfig: { maxRetries: 0 },
    });
    axios = new MockAdapter((client as unknown as { axios: AxiosInstance }).axios, {
      onNoMatch: 'throwException',
    });
    promotion = new PromotionModule(client);
  });

  afterEach(() => {
    axios.restore();
  });

  describe('explicit rejections reported in a 2xx body', () => {
    it('rejects set-bids with the reported failed clusters', async () => {
      const denied = { ...cluster, reason: 'Rate outside allowed range' };
      axios.onPost(bidsUrl).reply(200, { failed: [denied], success: [] });

      const result = promotion.setNormqueryBids(setRequest);

      await expect(result).rejects.toBeInstanceOf(PromotionMutationError);
      await expect(result).rejects.toMatchObject({
        failed: [{ reason: 'Rate outside allowed range', cluster: clusterKey, details: denied }],
      });
      expect(axios.history.post).toHaveLength(1);
    });

    it('rejects set-minus with a non-empty errors array', async () => {
      axios.onPost(minusUrl).reply(200, { errors: ['Cannot set minus phrases'] });

      await expect(promotion.setNormqueryMinus(minusRequest)).rejects.toMatchObject({
        name: 'PromotionMutationError',
        failed: [{ reason: 'Cannot set minus phrases' }],
      });
    });

    it('rejects delete-bids with a reported failure', async () => {
      axios.onDelete(bidsUrl).reply(200, { failed: [{ ...cluster, error: 'Not found' }] });

      await expect(promotion.deleteNormqueryBids({ bids: [cluster] })).rejects.toMatchObject({
        name: 'PromotionMutationError',
        failed: [{ reason: 'Not found', cluster: clusterKey }],
      });
    });

    it('rejects a campaign mutation with a void return on reported errors', async () => {
      axios.onGet(`${advert}/adv/v0/start`).reply(200, { errors: { 123: 'Cannot start' } });

      await expect(promotion.startCampaign(123)).rejects.toMatchObject({
        name: 'PromotionMutationError',
        failed: [{ reason: 'Cannot start' }],
      });
    });

    it('lists requested clusters missing from a partial acknowledgement as unknown', async () => {
      const rejected = { ...clusterKey, normQuery: 'Denied' };
      const unconfirmed = { ...clusterKey, nmId: 457 };
      axios.onPost(bidsUrl).reply(200, {
        success: [cluster],
        failed: [{ ...rejected, reason: 'Rate outside allowed range' }],
      });

      await expect(
        promotion.setNormqueryBids({
          bids: [
            { ...cluster, bid: 898 },
            { ...cluster, norm_query: 'Denied', bid: 898 },
            { ...cluster, nm_id: 457, bid: 898 },
          ],
        })
      ).rejects.toMatchObject({
        failed: [{ reason: 'Rate outside allowed range', cluster: rejected }],
        unknown: [{ advertId: 123, nmId: 457, normQuery: unconfirmed.normQuery }],
      });
    });
  });

  describe('successful responses without explicit rejections', () => {
    it.each([
      ['an empty 200 body', 200, ''],
      ['a 204 response', 204, undefined],
      ['an empty object', 200, {}],
      ['plain text', 200, 'OK'],
      ['whitespace', 200, '\n'],
      ['null', 200, null],
      ['an informational message', 200, { message: 'Ставки обновлены' }],
      ['an acknowledgement without failures', 200, { failed: [], success: [cluster] }],
      ['an empty acknowledgement', 200, { failed: [], success: [] }],
    ])('treats %s as success for set-bids', async (_case, status, body) => {
      axios.onPost(bidsUrl).reply(status, body);

      await expect(promotion.setNormqueryBids(setRequest)).resolves.toBeUndefined();
    });

    it.each([
      ['start', () => promotion.startCampaign(123), `${advert}/adv/v0/start`, 'onGet'],
      ['pause', () => promotion.pauseCampaign(123), `${advert}/adv/v0/pause`, 'onGet'],
      ['stop', () => promotion.getAdvStop({ id: 123 }), `${advert}/adv/v0/stop`, 'onGet'],
      ['delete', () => promotion.getAdvDelete({ id: 123 }), `${advert}/adv/v0/delete`, 'onGet'],
      [
        'rename',
        () => promotion.createAdvRename({ advertId: 123, name: 'New' }),
        `${advert}/adv/v0/rename`,
        'onPost',
      ],
      [
        'placements',
        () =>
          promotion.updateAuctionPlacement({
            placements: [{ advert_id: 123, placements: { search: true, recommendations: false } }],
          }),
        `${advert}/adv/v0/auction/placements`,
        'onPut',
      ],
    ] as const)('accepts an unrecognised 200 body from %s', async (_name, call, url, method) => {
      axios[method](url).reply(200, 'OK');

      await expect(call()).resolves.toBeUndefined();
    });

    it('sends only deletion keys and accepts a 204', async () => {
      axios.onDelete(bidsUrl).reply((config) => {
        expect(JSON.parse(config.data as string)).toEqual({ bids: [cluster] });
        return [204];
      });

      await expect(promotion.deleteNormqueryBids(setRequest)).resolves.toBeUndefined();
    });

    it('strips extra fields from set-bids items before sending', async () => {
      axios.onPost(bidsUrl).reply((config) => {
        expect(JSON.parse(config.data as string)).toEqual(setRequest);
        return [200, ''];
      });

      await expect(
        promotion.setNormqueryBids({ bids: [{ ...setRequest.bids[0], extra: true }] } as never)
      ).resolves.toBeUndefined();
    });

    it('accepts snake-case and camel-case acknowledgement keys for minus phrases', async () => {
      axios.onPost(minusUrl).reply(200, {
        failed: [],
        success: [cluster, { ...clusterKey, normQuery: 'Фраза 2' }],
        errors: [],
      });

      await expect(
        promotion.setMinusPhrases({ ...minusRequest, norm_queries: ['Фраза 1', 'Фраза 2'] })
      ).resolves.toBeUndefined();
    });
  });

  describe('methods that return WB results keep returning them', () => {
    it('returns a setRecommendations partial success instead of throwing', async () => {
      const resp = { data: null, errors: [{ nmID: 1, error: 'Товар не найден' }] };
      axios
        .onPost('https://content-api.wildberries.ru/api/content/v1/recommendations/set')
        .reply(200, resp);

      await expect(promotion.setRecommendations([{ nmID: 1, tagsIDs: [2] }])).resolves.toEqual(
        resp
      );
    });

    it('returns a budget deposit body that contains a message field', async () => {
      const resp = { total: 1000, message: 'ok' };
      axios.onPost(`${advert}/adv/v1/budget/deposit`).reply(200, resp);

      await expect(
        promotion.createBudgetDeposit({ sum: 1000, type: 0, return: true }, { id: 123 })
      ).resolves.toEqual(resp);
    });
  });

  it('keeps HTTP validation errors as ValidationError', async () => {
    axios.onPost(bidsUrl).reply(400, { detail: 'bid is too low' });

    await expect(promotion.setNormqueryBids(setRequest)).rejects.toBeInstanceOf(ValidationError);
  });
});

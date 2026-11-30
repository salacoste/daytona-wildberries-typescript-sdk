import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PromotionModule, ValidationError } from '../../../src/index';
import type { BaseClient } from '../../../src/client/base-client';
import type { V0SetNormQueryBidsRequest } from '../../../src/types/promotion.types';

const phrase = { advert_id: 123, nm_id: 456, norm_query: 'Фраза 1' };
const bid = { ...phrase, bid: 898 };
const getBidsRequest = { items: [{ advert_id: 123, nm_id: 456 }] };

describe('Promotion cluster bids contract', () => {
  const post = vi.fn<() => Promise<unknown>>();
  const remove = vi.fn<() => Promise<unknown>>();
  const promotion = new PromotionModule({ post, delete: remove } as unknown as BaseClient);

  beforeEach(() => {
    post.mockReset().mockResolvedValue(undefined);
    remove.mockReset().mockResolvedValue(undefined);
  });

  describe('SDK-09', () => {
    it.each([
      ['fractional bid', { bids: [{ ...phrase, bid: 89800.5 }] }, 'bids[0].bid'],
      ['zero bid', { bids: [{ ...phrase, bid: 0 }] }, 'bids[0].bid'],
      ['negative bid', { bids: [{ ...phrase, bid: -1 }] }, 'bids[0].bid'],
      ['unsafe bid', { bids: [{ ...phrase, bid: Number.MAX_SAFE_INTEGER + 1 }] }, 'bids[0].bid'],
      ['missing bid', { bids: [phrase] }, 'bids[0].bid'],
      ['string bid', { bids: [{ ...phrase, bid: '898' }] }, 'bids[0].bid'],
      ['missing array', {}, 'bids'],
      ['null array', { bids: null }, 'bids'],
      ['too many items', { bids: Array.from({ length: 101 }, () => bid) }, 'bids'],
      ['invalid item', { bids: [null] }, 'bids[0]'],
      ['missing campaign ID', { bids: [{ ...bid, advert_id: undefined }] }, 'bids[0].advert_id'],
      ['invalid product ID', { bids: [{ ...bid, nm_id: 4.5 }] }, 'bids[0].nm_id'],
      ['missing phrase', { bids: [{ ...bid, norm_query: undefined }] }, 'bids[0].norm_query'],
    ])('rejects %s before transport', async (_description, data, field) => {
      const result = promotion.setNormqueryBids(data as V0SetNormQueryBidsRequest);

      await expect(result).rejects.toBeInstanceOf(ValidationError);
      await expect(result).rejects.toMatchObject({
        fieldErrors: { [field]: expect.any(String) },
      });
      expect(post).not.toHaveBeenCalled();
    });

    it('sends exactly 100 whole-ruble bids without scaling', async () => {
      const data = { bids: Array.from({ length: 100 }, () => bid) };

      await expect(promotion.setNormqueryBids(data)).resolves.toBeUndefined();
      expect(post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/normquery/bids',
        data,
        { rateLimitKey: 'promotion.normquerySetBids', preserveSuccessBody: true }
      );
    });

    it('rejects a fractional literal at the type and transport boundaries', async () => {
      // @ts-expect-error A fractional numeric literal is not a whole-ruble bid.
      const result = promotion.setNormqueryBids({ bids: [{ ...phrase, bid: 89800.5 }] });

      await expect(result).rejects.toBeInstanceOf(ValidationError);
      expect(post).not.toHaveBeenCalled();
    });
  });

  describe('SDK-15', () => {
    it('accepts a batch of 100 deletion items without a bid field', async () => {
      const data = { bids: Array.from({ length: 100 }, () => phrase) };

      await expect(promotion.deleteNormqueryBids(data)).resolves.toBeUndefined();
      expect(remove).toHaveBeenCalledWith(expect.any(String), data, expect.any(Object));
    });

    it('sends only deletion keys when a legacy caller provides a bid', async () => {
      const legacyData = { bids: [{ ...bid, extra: true }] };

      await expect(promotion.deleteNormqueryBids(legacyData)).resolves.toBeUndefined();
      expect(remove).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v0/normquery/bids',
        { bids: [phrase] },
        { rateLimitKey: 'promotion.normqueryDeleteBids', preserveSuccessBody: true }
      );
    });

    it('rejects 101 deletions before transport', async () => {
      const data = { bids: Array.from({ length: 101 }, () => bid) };

      await expect(promotion.deleteNormqueryBids(data)).rejects.toBeInstanceOf(ValidationError);
      expect(remove).not.toHaveBeenCalled();
    });

    it('rejects a missing search phrase before transport', async () => {
      // @ts-expect-error The cluster phrase is required for deletion.
      const result = promotion.deleteNormqueryBids({ bids: [{ advert_id: 123, nm_id: 456 }] });

      await expect(result).rejects.toMatchObject({
        fieldErrors: { 'bids[0].norm_query': expect.any(String) },
      });
      expect(remove).not.toHaveBeenCalled();
    });
  });

  describe('SDK-11', () => {
    it('exposes the observed items and keeps the old bids property usable', async () => {
      const items = [{ ...phrase, bid: 700, bid_kopecks: 70000 }];
      post.mockResolvedValue({ items });

      const result = await promotion.getNormqueryBids(getBidsRequest);

      expect(result).toEqual({ items, bids: items });
      // eslint-disable-next-line @typescript-eslint/no-deprecated -- verify the compatibility alias
      expect(result.bids[0].bid).toBe(700);
    });

    it.each(['bid', 'bid_kopecks'])('rejects a fractional value in %s', async (field) => {
      post.mockResolvedValue({ items: [{ ...bid, bid_kopecks: 89800, [field]: 0.5 }] });

      await expect(promotion.getNormqueryBids(getBidsRequest)).rejects.toThrow(field);
    });

    it('accepts the documented bids envelope without reconciling two independent units', async () => {
      const bids = [{ ...phrase, bid: 9000, bid_kopecks: 25000, currency: 'RUB' }];
      post.mockResolvedValue({ bids });

      const result = await promotion.getNormqueryBids(getBidsRequest);

      expect(result.items).toEqual(bids);
      // eslint-disable-next-line @typescript-eslint/no-deprecated -- verify the compatibility alias
      expect(result.bids).toBe(result.items);
    });

    it('does not synthesize minor units for an older bids row', async () => {
      post.mockResolvedValue({ bids: [bid] });

      await expect(promotion.getNormqueryBids(getBidsRequest)).resolves.toEqual({
        items: [bid],
        bids: [bid],
      });
    });

    it('preserves an empty list of bids', async () => {
      post.mockResolvedValue({ items: [] });

      await expect(promotion.getNormqueryBids(getBidsRequest)).resolves.toEqual({
        items: [],
        bids: [],
      });
    });

    it.each([
      [null, 'items'],
      [{ items: null, bids: [] }, 'items'],
      [{ items: [null] }, 'items[0]'],
      [{ items: [{ ...bid }] }, 'bid_kopecks'],
      [{ bids: [{ ...bid, bid_kopecks: '89800' }] }, 'bid_kopecks'],
      [{ bids: [{ ...bid, currency: 42 }] }, 'currency'],
      [{ bids: [{ ...bid, id_kopecks: '42' }] }, 'id_kopecks'],
    ])('rejects a malformed response %#', async (body, field) => {
      post.mockResolvedValue(body);

      await expect(promotion.getNormqueryBids(getBidsRequest)).rejects.toThrow(field);
    });
  });
});

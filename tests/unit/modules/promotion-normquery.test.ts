import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PromotionModule, ValidationError } from '../../../src/index';
import type { BaseClient } from '../../../src/client/base-client';
import type { V0SetNormQueryBidsRequest } from '../../../src/types/promotion.types';

const phrase = { advert_id: 123, nm_id: 456, norm_query: 'Фраза 1' };
const bid = { ...phrase, bid: 898 };

describe('Promotion cluster bids contract', () => {
  const post = vi.fn<() => Promise<unknown>>();
  const promotion = new PromotionModule({ post } as unknown as BaseClient);

  beforeEach(() => {
    post.mockReset().mockResolvedValue(undefined);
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
        { rateLimitKey: 'promotion.normquerySetBids' }
      );
    });

    it('rejects a fractional literal at the type and transport boundaries', async () => {
      // @ts-expect-error A fractional numeric literal is not a whole-ruble bid.
      const result = promotion.setNormqueryBids({ bids: [{ ...phrase, bid: 89800.5 }] });

      await expect(result).rejects.toBeInstanceOf(ValidationError);
      expect(post).not.toHaveBeenCalled();
    });
  });
});

import type { BaseClient } from '../client/base-client';
import type { V0DeleteNormQueryBidsRequestItem } from '../types/promotion-normquery.types';
import type { V0SetNormQueryBidsRequest } from '../types/promotion.types';
import { PromotionModule as GeneratedPromotionModule } from './promotion/index';
import { validateNormqueryBids } from './promotion/normquery-contract';

type WholeRubles<Bid extends number> = number extends Bid
  ? Bid
  : `${Bid}` extends `${bigint}`
    ? Bid
    : never;

/** SDK promotion operations with runtime checks for the Wildberries wire contract. */
export class PromotionModule extends GeneratedPromotionModule {
  constructor(private readonly promotionClient: BaseClient) {
    super(promotionClient);
  }

  /**
   * Set up to 100 search cluster CPM bids in whole rubles.
   *
   * @param data - Campaign, product, search phrase and positive whole-ruble bid for each item
   * @throws {ValidationError} When a required field, bid or batch size is invalid
   * @see {@link PromotionModule.postV1NormqueryBids} for bids in account currency minor units
   */
  override async setNormqueryBids<Bid extends number>(
    data: V0SetNormQueryBidsRequest & { bids: { bid: Bid & WholeRubles<Bid> }[] }
  ): Promise<void> {
    validateNormqueryBids(data);
    await super.setNormqueryBids(data);
  }

  /**
   * Remove bids for up to 100 search clusters.
   *
   * @param data - Campaign, product and search phrase for each cluster. Extra fields are ignored.
   * @throws {ValidationError} When a required field or batch size is invalid
   */
  override async deleteNormqueryBids<Item extends V0DeleteNormQueryBidsRequestItem>(data: {
    bids: Item[];
  }): Promise<void> {
    validateNormqueryBids(data, false);
    const bids = data.bids.map(({ advert_id, nm_id, norm_query }) => ({
      advert_id,
      nm_id,
      norm_query,
    }));
    await this.promotionClient.delete(
      'https://advert-api.wildberries.ru/adv/v0/normquery/bids',
      { bids },
      { rateLimitKey: 'promotion.normqueryDeleteBids' }
    );
  }
}

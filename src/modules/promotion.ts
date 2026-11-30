import type { BaseClient } from '../client/base-client';
import type {
  V0DeleteNormQueryBidsRequestItem,
  V0GetNormQueryBidsResponse,
} from '../types/promotion-normquery.types';
import type {
  V0GetNormQueryBidsRequest,
  V0SetNormQueryBidsRequest,
} from '../types/promotion.types';
import { PromotionModule as GeneratedPromotionModule } from './promotion/index';
import { decodeNormqueryBids, validateNormqueryBids } from './promotion/normquery-contract';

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
   * Read cluster bids for the requested campaigns and products.
   *
   * @param data - Campaign and product keys to read
   * @returns Cluster bids in `items`, with whole rubles in `bid` and minor units in `bid_kopecks`
   * @throws {WBAPIError} When the response payload or its monetary fields are invalid
   */
  override async getNormqueryBids(
    data: V0GetNormQueryBidsRequest
  ): Promise<V0GetNormQueryBidsResponse> {
    return decodeNormqueryBids(await super.getNormqueryBids(data));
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

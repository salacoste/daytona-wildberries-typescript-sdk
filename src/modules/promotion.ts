import type { BaseClient } from '../client/base-client';
import type { PromotionClusterKey } from '../errors/promotion-mutation-error';
import type {
  V0DeleteNormQueryBidsRequest,
  V0DeleteNormQueryBidsRequestItem,
  V0GetNormQueryBidsResponse,
} from '../types/promotion-normquery.types';
import type {
  ResponseWithReturn,
  V0GetNormQueryBidsRequest,
  V0SetMinusNormQueryRequest,
  V0SetNormQueryBidsRequest,
  V1SetNormQueryBidsRequest,
  V1SetNormQueryBidsResponse,
} from '../types/promotion.types';
import { PromotionModule as GeneratedPromotionModule } from './promotion/index';
import { decodeMutationResponse } from './promotion/mutation-response';
import { decodeNormqueryBids, validateNormqueryBids } from './promotion/normquery-contract';

const ADVERT_API = 'https://advert-api.wildberries.ru';
const V0_NORMQUERY_BIDS = `${ADVERT_API}/adv/v0/normquery/bids`;

type WholeRubles<Bid extends number> = number extends Bid
  ? Bid
  : `${Bid}` extends `${bigint}`
    ? Bid
    : never;

function clusterKeys(items: readonly V0DeleteNormQueryBidsRequestItem[]): PromotionClusterKey[] {
  return items.map(({ advert_id, nm_id, norm_query }) => ({
    advertId: advert_id,
    nmId: nm_id,
    normQuery: norm_query,
  }));
}

/** SDK promotion operations with runtime checks for the Wildberries wire contract. */
export class PromotionModule extends GeneratedPromotionModule {
  /** Create a promotion module using the SDK HTTP client. */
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
   * @throws {PromotionMutationError} When Wildberries rejects or fails to confirm the mutation
   * @see {@link PromotionModule.postV1NormqueryBids} for bids in account currency minor units
   */
  override async setNormqueryBids<Bid extends number>(
    data: V0SetNormQueryBidsRequest & { bids: { bid: Bid & WholeRubles<Bid> }[] }
  ): Promise<void> {
    validateNormqueryBids(data);
    const bids = data.bids.map(({ advert_id, nm_id, norm_query, bid }) => ({
      advert_id,
      nm_id,
      norm_query,
      bid,
    }));
    await this.confirmMutation(
      this.promotionClient.post(
        V0_NORMQUERY_BIDS,
        { bids },
        {
          rateLimitKey: 'promotion.normquerySetBids',
          preserveSuccessBody: true,
        }
      ),
      clusterKeys(bids)
    );
  }

  /**
   * Remove bids for up to 100 search clusters.
   *
   * @param data - Campaign, product and search phrase for each cluster. Extra fields are ignored.
   * @throws {ValidationError} When a required field or batch size is invalid
   * @throws {PromotionMutationError} When Wildberries rejects or fails to confirm the mutation
   */
  override async deleteNormqueryBids(
    data: V0DeleteNormQueryBidsRequest | V0SetNormQueryBidsRequest
  ): Promise<void> {
    validateNormqueryBids(data, false);
    const bids = data.bids.map(({ advert_id, nm_id, norm_query }) => ({
      advert_id,
      nm_id,
      norm_query,
    }));
    await this.confirmMutation(
      this.promotionClient.delete(
        V0_NORMQUERY_BIDS,
        { bids },
        {
          rateLimitKey: 'promotion.normqueryDeleteBids',
          preserveSuccessBody: true,
        }
      ),
      clusterKeys(bids)
    );
  }

  /**
   * Set search cluster bids in account currency minor units.
   * @throws {PromotionMutationError} When a requested cluster fails or is absent from the response
   */
  override async postV1NormqueryBids(
    data: V1SetNormQueryBidsRequest
  ): Promise<V1SetNormQueryBidsResponse> {
    const bids = data.bids.map((bid) => ({ ...bid }));
    const clusters = bids.map(({ advertId, nmId, normQuery }) => ({ advertId, nmId, normQuery }));
    const result = await super.postV1NormqueryBids({ ...data, bids });
    decodeMutationResponse(result, { response: 'ack', clusters });
    return result;
  }

  /**
   * Set or clear a campaign product's search cluster exclusions.
   * @throws {PromotionMutationError} When Wildberries rejects or fails to confirm the mutation
   */
  override async setNormqueryMinus(data: V0SetMinusNormQueryRequest): Promise<void> {
    await this.setMinus(data, 'promotion.normquerySetMinus');
  }

  /**
   * Set or clear a campaign product's search cluster exclusions.
   * @throws {PromotionMutationError} When Wildberries rejects or fails to confirm the mutation
   */
  override async setMinusPhrases(
    ...args: Parameters<GeneratedPromotionModule['setMinusPhrases']>
  ): Promise<void> {
    await this.setMinus(args[0], 'promotion.setMinusPhrases');
  }

  /**
   * Delete an eligible campaign.
   * @throws {PromotionMutationError} On an invalid acknowledgement.
   */
  override async getAdvDelete(options?: { id: number }): Promise<void> {
    await this.confirmMutation(
      this.promotionClient.get(`${ADVERT_API}/adv/v0/delete`, {
        params: options,
        rateLimitKey: 'promotion.advDelete',
        preserveSuccessBody: true,
      })
    );
  }

  /**
   * Rename a campaign.
   * @throws {PromotionMutationError} On an invalid acknowledgement.
   */
  override async createAdvRename(data?: { advertId: number; name: string }): Promise<void> {
    await this.confirmMutation(
      this.promotionClient.post(`${ADVERT_API}/adv/v0/rename`, data, {
        rateLimitKey: 'promotion.postAdvRename',
        preserveSuccessBody: true,
      })
    );
  }

  /**
   * Stop an eligible campaign.
   * @throws {PromotionMutationError} On an invalid acknowledgement.
   */
  override async getAdvStop(options?: { id: number }): Promise<void> {
    await this.confirmMutation(
      this.promotionClient.get(`${ADVERT_API}/adv/v0/stop`, {
        params: options,
        rateLimitKey: 'promotion.advStop',
        preserveSuccessBody: true,
      })
    );
  }

  /**
   * Change campaign placements.
   * @throws {PromotionMutationError} On an invalid acknowledgement.
   */
  override async updateAuctionPlacement(
    data: Parameters<GeneratedPromotionModule['updateAuctionPlacement']>[0]
  ): Promise<void> {
    await this.confirmMutation(
      this.promotionClient.put(`${ADVERT_API}/adv/v0/auction/placements`, data, {
        rateLimitKey: 'promotion.putAdvAuctionPlacements',
        preserveSuccessBody: true,
      })
    );
  }

  /**
   * Start an eligible campaign.
   * @throws {PromotionMutationError} On an invalid acknowledgement.
   */
  override async startCampaign(id: number): Promise<void> {
    await this.confirmMutation(
      this.promotionClient.get(`${ADVERT_API}/adv/v0/start`, {
        params: { id },
        rateLimitKey: 'promotion.startCampaign',
        preserveSuccessBody: true,
      })
    );
  }

  /**
   * Pause an active campaign.
   * @throws {PromotionMutationError} On an invalid acknowledgement.
   */
  override async pauseCampaign(id: number): Promise<void> {
    await this.confirmMutation(
      this.promotionClient.get(`${ADVERT_API}/adv/v0/pause`, {
        params: { id },
        rateLimitKey: 'promotion.pauseCampaign',
        preserveSuccessBody: true,
      })
    );
  }

  /**
   * Add products to a promotion.
   * @throws {PromotionMutationError} On an invalid response.
   */
  override async createPromotionsUpload(): Promise<unknown> {
    const result = await super.createPromotionsUpload();
    decodeMutationResponse(result, { response: 'object' });
    return result;
  }

  /**
   * Create a campaign and return its ID.
   * @throws {PromotionMutationError} On an invalid response.
   */
  override async createCampaign(
    data: Parameters<GeneratedPromotionModule['createCampaign']>[0]
  ): Promise<number> {
    const result = await super.createCampaign(data);
    decodeMutationResponse(result, { response: 'campaign-id' });
    return result;
  }

  /**
   * Deposit campaign funds.
   * @throws {PromotionMutationError} On an application-level rejection.
   */
  override async createBudgetDeposit(
    data: Parameters<GeneratedPromotionModule['createBudgetDeposit']>[0],
    params?: { id: number }
  ): Promise<ResponseWithReturn> {
    const result = await this.promotionClient.post(`${ADVERT_API}/adv/v1/budget/deposit`, data, {
      params,
      rateLimitKey: 'promotion.postAdvBudgetDeposit',
      preserveSuccessBody: true,
    });
    return decodeMutationResponse(result, { response: 'empty-or-object' }) as ResponseWithReturn;
  }

  /**
   * Update products in campaigns.
   * @throws {PromotionMutationError} On an invalid response.
   */
  override async updateAuctionNm(
    data: Parameters<GeneratedPromotionModule['updateAuctionNm']>[0]
  ): ReturnType<GeneratedPromotionModule['updateAuctionNm']> {
    const result = await super.updateAuctionNm(data);
    decodeMutationResponse(result, { response: 'object' });
    return result;
  }

  /**
   * Update campaign bids and return the results.
   * @throws {PromotionMutationError} On an invalid response.
   */
  override async updateBids(
    data: Parameters<GeneratedPromotionModule['updateBids']>[0]
  ): ReturnType<GeneratedPromotionModule['updateBids']> {
    const result = await super.updateBids(data);
    decodeMutationResponse(result, { response: 'object' });
    return result;
  }

  /**
   * Add or remove campaign products.
   * @throws {PromotionMutationError} On an invalid response.
   */
  override async updateCampaignProducts(
    data: Parameters<GeneratedPromotionModule['updateCampaignProducts']>[0]
  ): ReturnType<GeneratedPromotionModule['updateCampaignProducts']> {
    const result = await super.updateCampaignProducts(data);
    decodeMutationResponse(result, { response: 'object' });
    return result;
  }

  /**
   * Set item recommendations.
   * @throws {PromotionMutationError} With WB's item errors on partial failure.
   */
  override async setRecommendations(
    data: Parameters<GeneratedPromotionModule['setRecommendations']>[0]
  ): ReturnType<GeneratedPromotionModule['setRecommendations']> {
    const result = await super.setRecommendations(data);
    decodeMutationResponse(result, { response: 'object' });
    return result;
  }

  /**
   * Change daily campaign limits.
   * @throws {PromotionMutationError} On an invalid response.
   */
  override async putV0DailyLimits(
    data: Parameters<GeneratedPromotionModule['putV0DailyLimits']>[0]
  ): ReturnType<GeneratedPromotionModule['putV0DailyLimits']> {
    const result = await super.putV0DailyLimits(data);
    decodeMutationResponse(result, { response: 'object' });
    return result;
  }

  private async confirmMutation(
    request: Promise<unknown>,
    clusters?: readonly PromotionClusterKey[]
  ): Promise<void> {
    decodeMutationResponse(await request, { response: 'empty-or-ack', clusters });
  }

  private async setMinus(data: V0SetMinusNormQueryRequest, rateLimitKey: string): Promise<void> {
    const request = { ...data, norm_queries: [...data.norm_queries] };
    const clusters = request.norm_queries.map((normQuery) => ({
      advertId: request.advert_id,
      nmId: request.nm_id,
      normQuery,
    }));
    await this.confirmMutation(
      this.promotionClient.post(`${ADVERT_API}/adv/v0/normquery/set-minus`, request, {
        rateLimitKey,
        preserveSuccessBody: true,
      }),
      clusters
    );
  }
}

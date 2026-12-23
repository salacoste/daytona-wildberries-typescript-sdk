/**
 * Auto-generated rate limit configuration for promotion module
 * Generated from: wildberries_api_doc/08-promotion.yaml
 * DO NOT EDIT MANUALLY - Changes will be overwritten on regeneration
 *
 * This file contains rate limit configurations extracted from OpenAPI operation descriptions.
 * Rate limits are enforced by the RateLimiter (Story 1.4) using the token bucket algorithm.
 *
 * @see {@link ../../src/client/rate-limiter!RateLimiter RateLimiter Documentation}
 * @module config/promotion-rate-limits
 * @generated
 */

import type { RateLimitConfig } from '../client/rate-limiter';

export const promotionRateLimits: Record<string, RateLimitConfig> = {
  'promotion.advPromotionCount': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 5,
  },
  'promotion.advConfig': {
    requestsPerMinute: 1,
    intervalSeconds: 60,
    burstLimit: 1,
  },
  'promotion.postAdvBidsMin': {
    requestsPerMinute: 20,
    intervalSeconds: 3,
    burstLimit: 5,
  },
  'promotion.postAdvSaveAd': {
    requestsPerMinute: 3,
    intervalSeconds: 20,
    burstLimit: 5,
  },
  'promotion.postAdvSeacatSaveAd': {
    requestsPerMinute: 5,
    intervalSeconds: 12,
    burstLimit: 5,
  },
  // Historical key retained for compatibility. getSupplierSubjects uses promotion.getSupplierSubjects.
  'promotion.advSupplierSubjects': {
    requestsPerMinute: 5,
    intervalSeconds: 12,
    burstLimit: 5,
  },
  'promotion.postAdvSupplierNms': {
    requestsPerMinute: 5,
    intervalSeconds: 12,
    burstLimit: 5,
  },
  'promotion.advDelete': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 5,
  },
  'promotion.postAdvRename': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 5,
  },
  'promotion.advStart': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 5,
  },
  'promotion.advPause': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 5,
  },
  'promotion.advStop': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 5,
  },
  'promotion.patchAdvBids': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 5,
  },
  'promotion.putAdvAuctionPlacements': {
    requestsPerMinute: 60,
    intervalSeconds: 1,
    burstLimit: 1,
  },
  // GET /api/advert/v0/bids/recommendations — recommended bids for product cards and search clusters (cpm only)
  'promotion.getBidsRecommendations': {
    requestsPerMinute: 5,
    intervalSeconds: 12,
    burstLimit: 5,
  },
  'promotion.advBalance': {
    requestsPerMinute: 60,
    intervalSeconds: 1,
    burstLimit: 5,
  },
  'promotion.postAdvBudgetDeposit': {
    requestsPerMinute: 60,
    intervalSeconds: 1,
    burstLimit: 5,
  },
  'promotion.advUpd': {
    requestsPerMinute: 60,
    intervalSeconds: 1,
    burstLimit: 5,
  },
  'promotion.advPayments': {
    requestsPerMinute: 60,
    intervalSeconds: 1,
    burstLimit: 5,
  },
  'promotion.advSearchSetPlus': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 5,
  },
  'promotion.postAdvSearchSetPlus': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 5,
  },
  'promotion.postAdvSearchSetExcluded': {
    requestsPerMinute: 120,
    intervalSeconds: 0.5,
    burstLimit: 2,
  },
  'promotion.advAutoGetnmtoadd': {
    requestsPerMinute: 60,
    intervalSeconds: 1,
    burstLimit: 5,
  },
  'promotion.patchAdvAuctionNms': {
    requestsPerMinute: 60,
    intervalSeconds: 1,
    burstLimit: 1,
  },
  'promotion.advCount': {
    requestsPerMinute: 600,
    intervalSeconds: 0.1,
    burstLimit: 10,
  },
  'promotion.advAdverts': {
    requestsPerMinute: 600,
    intervalSeconds: 0.1,
    burstLimit: 10,
  },
  'promotion.advAdvert': {
    requestsPerMinute: 600,
    intervalSeconds: 0.1,
    burstLimit: 10,
  },
  'promotion.postAdvFullstats': {
    requestsPerMinute: 1,
    intervalSeconds: 60,
    burstLimit: 5,
  },
  'promotion.advFullstats': {
    requestsPerMinute: 3,
    intervalSeconds: 20,
    burstLimit: 1,
  },
  /**
   * GET /api/advert/v4/fullstats - Campaign full stats, flat format (V4; migration target
   * for `getAdvFullstats`, whose v3 endpoint WB disables on 2027-02-08)
   *
   * Personal / Service / Base-with-secret tokens: 3 req/min, 20 s interval, burst 1.
   * Base token class (no secret): only 1 req/hour — see `promotionQuotas` in
   * `src/config/token-quota-policy.ts`, which overrides this entry for `tokenType: 'basic'`.
   */
  'promotion.advV4Fullstats': {
    requestsPerMinute: 3,
    intervalSeconds: 20,
    burstLimit: 1,
  },
  'promotion.advAutoStatWords': {
    requestsPerMinute: 240,
    intervalSeconds: 0.25,
    burstLimit: 4,
  },
  'promotion.advStatWords': {
    requestsPerMinute: 240,
    intervalSeconds: 0.25,
    burstLimit: 4,
  },
  'promotion.postAdvStats': {
    requestsPerMinute: 600,
    intervalSeconds: 0.1,
    burstLimit: 10,
  },
  'promotion.calendarPromotions': {
    requestsPerMinute: 100,
    intervalSeconds: 0.6,
    burstLimit: 5,
  },
  'promotion.calendarPromotionsDetails': {
    requestsPerMinute: 100,
    intervalSeconds: 0.6,
    burstLimit: 5,
  },
  'promotion.calendarPromotionsNomenclatures': {
    requestsPerMinute: 100,
    intervalSeconds: 0.6,
    burstLimit: 5,
  },
  'promotion.postCalendarPromotionsUpload': {
    requestsPerMinute: 100,
    intervalSeconds: 0.6,
    burstLimit: 5,
  },

  // ============================================================================
  // Search Clusters (NormQuery) Rate Limits - NEW in Feb 2026
  // ============================================================================

  /** POST /adv/v0/normquery/stats - Get search cluster statistics */
  'promotion.normqueryStats': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 20,
  },

  /** POST /adv/v0/normquery/list - Active and inactive search cluster lists */
  'promotion.getNormqueryList': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 10,
  },

  /** POST /adv/v1/normquery/stats - Daily search clusters statistics (v1) */
  'promotion.getNormqueryStatsV1': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 20,
  },

  /** POST /adv/v0/normquery/get-bids - Get current bids for clusters */
  'promotion.normqueryGetBids': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 10,
  },

  /** POST /adv/v0/normquery/bids - Set bids for clusters */
  'promotion.normquerySetBids': {
    requestsPerMinute: 120,
    intervalSeconds: 0.5,
    burstLimit: 4,
  },

  /** DELETE /adv/v0/normquery/bids - Delete cluster bids */
  'promotion.normqueryDeleteBids': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 10,
  },

  /** POST /adv/v0/normquery/get-minus - Get minus-phrases */
  'promotion.normqueryGetMinus': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 10,
  },

  /** POST /adv/v0/normquery/set-minus - Set minus-phrases */
  'promotion.normquerySetMinus': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 10,
  },

  // ============================================================================
  // V1 Config + V1 NormQuery Bids Rate Limits - NEW in task-170
  // ============================================================================

  /** GET /api/advert/v1/config - Account currency + allowed bid steps */
  'promotion.v1Config': {
    requestsPerMinute: 1,
    intervalSeconds: 60,
    burstLimit: 10,
  },

  /** POST /api/advert/v1/normquery/bids - Set search-cluster bids in account currency (v1) */
  'promotion.v1NormqueryBids': {
    requestsPerMinute: 120,
    intervalSeconds: 0.5,
    burstLimit: 4,
  },

  // ============================================================================
  // V2 Replacement Endpoints Rate Limits - NEW in Feb 2026
  // ============================================================================

  /** GET /api/advert/v2/adverts - Get adverts (replaces deprecated v1) */
  'promotion.advertsV2': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 5,
  },

  /**
   * GET /api/advert/v3/adverts - Get adverts (V3, replaces v2; WB disables v2 on 2027-01-10)
   *
   * Personal / Service / Base-with-secret tokens: 5 req/s (200ms interval, burst 5).
   * Base token class (no secret): only 1 req/hour — see `promotionQuotas` in
   * `src/config/token-quota-policy.ts`, which overrides this entry for `tokenType: 'basic'`.
   */
  'promotion.advertsV3': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 5,
  },

  /**
   * POST /advert/v1/media/{campaigns|groups|creatives}/stats - WB Media stats
   * (replaces `promotion.postAdvStats`; WB disables POST /adv/v1/stats on 2027-02-15)
   *
   * Published quota: 10 req/min, 6 s interval, burst 10 (all three methods).
   */
  'promotion.mediaCampaignsStats': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 10,
  },
  'promotion.mediaGroupsStats': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 10,
  },
  'promotion.mediaCreativesStats': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 10,
  },

  /** POST /api/advert/v1/bids/min - Get min bids (new API path) */
  'promotion.bidsMinV1': {
    requestsPerMinute: 20,
    intervalSeconds: 3,
    burstLimit: 5,
  },

  // ============================================================================
  // Campaign Management Rate Limits - NEW
  // ============================================================================

  /** GET /adv/v1/promotion/count - Get campaign count and list */
  'promotion.getCampaignCount': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 5,
  },

  /** POST /adv/v2/seacat/save-ad - Create campaign */
  'promotion.createCampaign': {
    requestsPerMinute: 5,
    intervalSeconds: 12,
    burstLimit: 5,
  },

  /** GET /adv/v1/supplier/subjects - Get supplier subjects */
  'promotion.getSupplierSubjects': {
    requestsPerMinute: 5,
    intervalSeconds: 12,
    burstLimit: 5,
  },

  /** POST /adv/v2/supplier/nms - Get supplier product cards */
  'promotion.getSupplierNms': {
    requestsPerMinute: 5,
    intervalSeconds: 12,
    burstLimit: 5,
  },

  /** GET /adv/v0/start - Start campaign */
  'promotion.startCampaign': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 5,
  },

  /** GET /adv/v0/pause - Pause campaign */
  'promotion.pauseCampaign': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 5,
  },

  // ============================================================================
  // New Methods Rate Limits - Feb 2026
  // ============================================================================

  /** PATCH /api/advert/v1/bids - Update bids with bid_kopecks */
  'promotion.updateBids': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 10,
  },

  /** PATCH /adv/v0/auction/nms - Add/remove products from campaigns */
  'promotion.updateCampaignProducts': {
    requestsPerMinute: 60,
    intervalSeconds: 1,
    burstLimit: 1,
  },

  // ============================================================================
  // Aliases for New Method Names (task-54, task-55)
  // ============================================================================

  /** POST /adv/v0/normquery/get-minus - Alias for getMinusPhrases() */
  'promotion.getMinusPhrases': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 10,
  },

  /** POST /adv/v0/normquery/set-minus - Alias for setMinusPhrases() */
  'promotion.setMinusPhrases': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 10,
  },

  /** POST /adv/v0/normquery/stats - Alias for getSearchClusterStats() */
  'promotion.getSearchClusterStats': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 20,
  },

  /** POST /api/content/v1/recommendations/list - Get seller recommendations (Content-category) */
  'promotion.getRecommendationsList': {
    requestsPerMinute: 100,
    intervalSeconds: 0.6,
    burstLimit: 10,
  },

  /** POST /api/content/v1/recommendations/set - Set seller recommendations (Content-category) */
  'promotion.setRecommendations': {
    requestsPerMinute: 100,
    intervalSeconds: 0.6,
    burstLimit: 10,
  },

  // ============================================================================
  // V2 Budget Rate Limits - NEW in task-191
  // ============================================================================

  /** POST /api/advert/v2/budget - Campaign budget balances (replaces GET /adv/v1/budget, WB disables it 2026-11-16) */
  'promotion.v2Budget': {
    requestsPerMinute: 20,
    intervalSeconds: 3,
    burstLimit: 4,
  },

  // ============================================================================
  // V0 Daily Limits Rate Limits - NEW in task-186
  // ============================================================================

  /** GET /api/advert/v0/daily-limits - CPC campaign daily limit settings */
  'promotion.getV0DailyLimits': {
    requestsPerMinute: 5,
    intervalSeconds: 12,
    burstLimit: 5,
  },

  /** PUT /api/advert/v0/daily-limits - Set CPC campaign daily limits */
  'promotion.putV0DailyLimits': {
    requestsPerMinute: 5,
    intervalSeconds: 12,
    burstLimit: 5,
  },

  // ============================================================================
  // V0 Autobid Rate Limits - NEW in task-264
  // ============================================================================

  /** GET /api/advert/v0/autobid - CPC campaign autobidder settings (Personal/Service/Base-with-secret) */
  'promotion.getV0Autobid': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 1,
  },

  /** PUT /api/advert/v0/autobid - Set CPC campaign autobidder settings (Personal/Service/Base-with-secret) */
  'promotion.putV0Autobid': {
    requestsPerMinute: 60,
    intervalSeconds: 1,
    burstLimit: 1,
  },

  // ============================================================================
  // V0 Positions Rate Limits - NEW in task-256
  // ============================================================================

  /** GET /api/advert/v0/positions - Search positions (Personal/Service tokens only) */
  'promotion.getV0Positions': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 1,
  },
};

import type { RateLimitConfig } from '../client/rate-limiter';
import { promotionRateLimits as generatedLimits } from './promotion-rate-limits';

type PublishedQuota = RateLimitConfig & Required<Pick<RateLimitConfig, 'window'>>;

function quota(requests: number, seconds: number, burstLimit: number): PublishedQuota {
  return {
    requestsPerMinute: (requests * 60) / seconds,
    window: { requests, seconds },
    intervalSeconds: seconds / requests,
    burstLimit,
  };
}

const fivePerSecond = quota(5, 1, 5);
const tenPerSecond = quota(10, 1, 10);
const singlePerSecond = quota(1, 1, 1);
const singlePerSecondWithBurst = quota(1, 1, 5);
const fivePerMinute = quota(5, 60, 5);
const normqueryRead = quota(5, 1, 10);
const normqueryWrite = quota(2, 1, 4);
const normqueryStats = quota(10, 60, 20);
const calendar = quota(10, 6, 5);
// WB Media stats (campaigns / groups / creatives): 10 req/min, 6 s interval, burst 10
const mediaStats = quota(10, 60, 10);

// WB Promotion OpenAPI snapshot 2026-11-30. Each entry gives the Personal/Service
// quota and, where published, the number of requests per hour for Basic without secret.
// The published Basic-with-secret rows use the Personal/Service quota.
const promotionQuotas: Record<string, [PublishedQuota, number?]> = {
  'promotion.getCampaignCount': [fivePerSecond, 4],
  'promotion.advertsV2': [fivePerSecond, 1],
  'promotion.advertsV3': [fivePerSecond, 1],
  'promotion.bidsMinV1': [quota(20, 60, 5), 5],
  'promotion.createCampaign': [fivePerMinute, 5],
  'promotion.getSupplierSubjects': [quota(1, 12, 5), 2],
  'promotion.getSupplierNms': [fivePerMinute, 2],
  'promotion.advDelete': [fivePerSecond, 5],
  'promotion.postAdvRename': [fivePerSecond, 2],
  'promotion.startCampaign': [fivePerSecond, 5],
  'promotion.pauseCampaign': [fivePerSecond, 5],
  'promotion.advStop': [fivePerSecond, 5],
  'promotion.putAdvAuctionPlacements': [singlePerSecond, 2],
  'promotion.updateBids': [fivePerSecond, 2],
  'promotion.advBalance': [singlePerSecondWithBurst, 2],
  'promotion.v2Budget': [quota(20, 60, 4), 4],
  'promotion.postAdvBudgetDeposit': [singlePerSecondWithBurst, 5],
  'promotion.advUpd': [singlePerSecondWithBurst, 1],
  'promotion.advPayments': [singlePerSecondWithBurst, 1],
  'promotion.patchAdvAuctionNms': [singlePerSecond, 2],
  'promotion.updateCampaignProducts': [singlePerSecond, 2],
  'promotion.getBidsRecommendations': [fivePerMinute, 20],
  'promotion.normqueryStats': [normqueryStats, 5],
  'promotion.getSearchClusterStats': [normqueryStats, 5],
  'promotion.normqueryGetBids': [normqueryRead, 5],
  'promotion.v1Config': [quota(1, 60, 10)],
  'promotion.v1NormqueryBids': [normqueryWrite],
  'promotion.normquerySetBids': [normqueryWrite, 5],
  'promotion.normqueryDeleteBids': [normqueryRead, 5],
  'promotion.normqueryGetMinus': [normqueryRead, 5],
  'promotion.getMinusPhrases': [normqueryRead, 5],
  'promotion.normquerySetMinus': [normqueryRead, 5],
  'promotion.setMinusPhrases': [normqueryRead, 5],
  'promotion.advCount': [tenPerSecond, 1],
  'promotion.advAdverts': [tenPerSecond, 1],
  'promotion.advAdvert': [tenPerSecond, 5],
  'promotion.advFullstats': [quota(3, 60, 1), 1],
  // GET /api/advert/v4/fullstats — same published quota as v3 (task-255)
  'promotion.advV4Fullstats': [quota(3, 60, 1), 1],
  'promotion.postAdvStats': [tenPerSecond, 1],
  'promotion.mediaCampaignsStats': [mediaStats],
  'promotion.mediaGroupsStats': [mediaStats],
  'promotion.mediaCreativesStats': [mediaStats],
  'promotion.calendarPromotions': [calendar, 1],
  'promotion.calendarPromotionsDetails': [calendar, 1],
  'promotion.calendarPromotionsNomenclatures': [calendar, 1],
  'promotion.postCalendarPromotionsUpload': [calendar, 1],
  'promotion.getNormqueryList': [normqueryRead, 5],
  'promotion.getNormqueryStatsV1': [normqueryStats, 2],
  'promotion.getV0DailyLimits': [fivePerMinute],
  'promotion.putV0DailyLimits': [fivePerMinute],
  // Autobidder (task-264): Personal / Service / Base-with-secret only — WB publishes no
  // Basic-without-secret row for either method, so there is no per-hour quota to model.
  'promotion.getV0Autobid': [quota(5, 1, 1)],
  'promotion.putV0Autobid': [singlePerSecond],
  // Search positions (task-256): Personal / Service only — WB publishes no Basic row
  // (neither with nor without secret), so there is no per-hour quota to model.
  'promotion.getV0Positions': [quota(10, 60, 1)],
};

/** Promotion rate limits updated from the published WB specification. */
export const promotionRateLimits: Record<string, RateLimitConfig> = {
  ...generatedLimits,
  ...Object.fromEntries(
    Object.entries(promotionQuotas).map(([key, [standard]]) => [
      key,
      { ...standard, window: { ...standard.window } },
    ])
  ),
};

const financesDownloadAll = quota(1, 300, 5);
// WB Finances: Basic without secret gets one request per 24 hours (task-432).
const financesDaily = quota(1, 86_400, 1);
const financesDocuments = quota(1, 10, 5);

/** @internal Published class-independent corrections from the repository mirrors. */
export const mirroredRateLimits: Record<string, RateLimitConfig> = {
  'finances.createDownloadAll': financesDownloadAll,
  'reports.postAnalyticsExciseReport': quota(10, 18_000, 10),
  'reports.analyticsAntifraudDetails': quota(1, 600, 10),
};

/** @internal Exact quota rows for Basic without secret and Basic with secret. */
export const basicRateLimits: ReadonlyMap<string, readonly [RateLimitConfig, RateLimitConfig]> =
  new Map([
    ...Object.entries(promotionQuotas).flatMap(([key, [standard, basicPerHour]]) =>
      basicPerHour === undefined ? [] : [[key, [quota(basicPerHour, 3600, 1), standard]] as const]
    ),
    // wildberries_api_doc/11-analytics.yaml and 12-reports.yaml
    ['analytics.postV1OrderFeed', [quota(1, 10_800, 1), quota(1, 60, 1)]],
    ['reports.analyticsBannedProductsShadowed', [quota(1, 3600, 1), quota(1, 10, 6)]],
    // wildberries_api_doc/13-finances.yaml (task-432). Basic with secret uses the
    // Personal/Service row. The other 5 finance operations publish no per-token split.
    ['finances.accountBalance', [financesDaily, quota(1, 60, 1)]],
    ['finances.salesReportsDetailed', [quota(2, 86_400, 1), quota(1, 60, 1)]],
    ['finances.documentsCategories', [financesDaily, financesDocuments]],
    ['finances.documentsList', [financesDaily, financesDocuments]],
    ['finances.documentsDownload', [financesDaily, financesDocuments]],
    ['finances.createDownloadAll', [financesDaily, financesDownloadAll]],
    // wildberries_api_doc/99-supplemental.yaml — same published row as promotion.advFullstats
    ['1_0_0.advFullstats', [quota(1, 3600, 1), quota(3, 60, 1)]],
  ]);

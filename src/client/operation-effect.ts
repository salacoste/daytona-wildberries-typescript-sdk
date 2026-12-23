import type { RequestOptions } from '../config/sdk-config';
import { getOperationMetadata, operationMetadata } from '../config/operation-metadata';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type OperationEffect = 'read' | 'write';

const metadataByRateLimitKey = new Map(
  Object.values(operationMetadata).map((metadata) => [metadata.rateLimitKey, metadata])
);

// Direct BaseClient callers may still pass these former limiter keys. Keep the
// original metadata precedence so an explicit write operationKey still wins.
for (const legacyKey of [
  'analytics.getSalesFunnelProducts',
  'analytics.getSalesFunnelProductsHistory',
  'analytics.getSalesFunnelGroupedHistory',
]) {
  metadataByRateLimitKey.set(legacyKey, operationMetadata[legacyKey]);
}

// Match exact paths as well as metadata to protect unkeyed calls and legacy aliases.
const MUTATING_GET_PATHS = new Set([
  '/adv/v0/delete',
  '/adv/v0/start',
  '/adv/v0/pause',
  '/adv/v0/stop',
  // Direct client calls can still mutate search settings after getSearchSetPlus was removed.
  '/adv/v1/search/set-plus',
  // These GETs start report jobs despite x-readonly-method: true. Status and
  // download requests under /tasks/{task_id}/ remain safe to retry.
  '/api/v1/warehouse_remains',
  '/api/v1/acceptance_report',
  '/api/v1/paid_storage',
]);

// POST calls that only read data. The OpenAPI registry marks many of them
// x-readonly-method: false (WB uses POST for filtered queries and reports), so this
// list takes precedence over the metadata. Keep it to calls that change nothing.
const READ_ONLY_POST_KEYS = new Set([
  // Analytics reports and search queries
  'analytics.itemRating',
  'analytics.itemRatingV2',
  'analytics.postSalesFunnelGroupedHistory',
  'analytics.postSalesFunnelProducts',
  'analytics.postSalesFunnelProductsHistory',
  'analytics.postSearchReportProductOrders',
  'analytics.postSearchReportProductSearchTexts',
  'analytics.postSearchReportReport',
  'analytics.postSearchReportTableDetails',
  'analytics.postSearchReportTableGroups',
  'analytics.postStocksReportOffices',
  'analytics.postStocksReportProductsGroups',
  'analytics.postStocksReportProductsProducts',
  'analytics.postStocksReportProductsSizes',
  'analytics.postStocksReportSellerWarehouses',
  'analytics.postStocksReportWbWarehouses',
  'analytics.postV1OrderFeed',
  'reports.postAnalyticsExciseReport',
  // Finance reports
  'finances.acquiringReportsDetailed',
  'finances.acquiringReportsDetailedByReportId',
  'finances.acquiringReportsList',
  'finances.salesReportsDetailed',
  'finances.salesReportsDetailedByReportId',
  'finances.salesReportsList',
  // Order lookups (status, metadata, prices, client info)
  'in-store-pickup.checkMetaValidation',
  'in-store-pickup.getMetaBulk',
  'in-store-pickup.getOrdersFinalPrice',
  'in-store-pickup.getStatusesBulk',
  'in-store-pickup.postClickCollectOrdersClient',
  'orders-dbs.checkMetaValidation',
  'orders-dbs.getOrdersFinalPrice',
  'orders-fbs.postSuppliesSpotList',
  'orders-fbw.checkMetaValidationDBW',
  'orders-fbw.getClientInfo',
  // Product and stock lookups
  'products.postListGoodsFilter',
  'products.postStocks',
  // Promotion lookups
  'promotion.getSupplierNms',
  'promotion.getMinusPhrases',
  'promotion.getSearchClusterStats',
  'promotion.getNormqueryList',
  'promotion.getNormqueryStatsV1',
  'promotion.getRecommendationsList',
  'promotion.v2Budget',
]);

function isMutatingGet(url: string): boolean {
  try {
    const { pathname } = new URL(url, 'https://advert-api.wildberries.ru');
    return MUTATING_GET_PATHS.has(pathname.replace(/\/+$/, ''));
  } catch {
    return false; // Axios handles invalid URLs.
  }
}

export function getOperationEffect(
  method: HttpMethod,
  url: string,
  options?: RequestOptions
): OperationEffect {
  const key = options?.operationKey;
  const rateLimitKey = options?.rateLimitKey;
  const operation = key ? getOperationMetadata(key) : undefined;
  const rateLimitOperation = rateLimitKey ? metadataByRateLimitKey.get(rateLimitKey) : undefined;

  if (method === 'POST' && rateLimitKey && READ_ONLY_POST_KEYS.has(rateLimitKey)) return 'read';
  if (operation?.readonly === false || rateLimitOperation?.readonly === false) return 'write';
  if (method === 'GET') return isMutatingGet(url) ? 'write' : 'read';
  if (method === 'POST' && (operation?.readonly ?? rateLimitOperation?.readonly)) return 'read';
  return 'write';
}

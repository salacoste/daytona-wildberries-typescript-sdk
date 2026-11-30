import type { RequestOptions } from '../config/sdk-config';
import { getOperationMetadata, operationMetadata } from '../config/operation-metadata';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type OperationEffect = 'read' | 'write';

const metadataByRateLimitKey = new Map(
  Object.values(operationMetadata).map((metadata) => [metadata.rateLimitKey, metadata])
);

// These Promotion GET operations have x-readonly-method: false in the OpenAPI
// spec. Match the path as well as metadata so unkeyed calls and aliases are safe.
const MUTATING_GET_PATHS = new Set([
  '/adv/v0/delete',
  '/adv/v0/start',
  '/adv/v0/pause',
  '/adv/v0/stop',
  '/adv/v1/search/set-plus',
]);

// Read-only Promotion POST calls whose module keys are absent from the registry.
const READ_ONLY_POST_KEYS = new Set([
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

  if (operation?.readonly === false || rateLimitOperation?.readonly === false) return 'write';
  if (method === 'GET') return isMutatingGet(url) ? 'write' : 'read';
  if (method === 'POST') {
    const readOnly = operation?.readonly ?? rateLimitOperation?.readonly;
    if (readOnly || (rateLimitKey && READ_ONLY_POST_KEYS.has(rateLimitKey))) return 'read';
  }
  return 'write';
}

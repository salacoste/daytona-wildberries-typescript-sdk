import { ValidationError } from '../../errors/validation-error';
import { WBAPIError } from '../../errors/base-error';
import type { V0GetNormQueryBidsResponse } from '../../types/promotion-normquery.types';
import type { V0GetNormQueryBidsItem } from '../../types/promotion.types';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function decodeNormqueryBids(body: unknown): V0GetNormQueryBidsResponse {
  function invalidResponse(field: string): never {
    throw new WBAPIError(`Unexpected cluster bid response at ${field}`, undefined, body);
  }

  if (!isRecord(body)) {
    invalidResponse('items');
  }

  const field = 'items' in body ? 'items' : 'bids';
  const rows = body[field];
  if (!Array.isArray(rows)) {
    invalidResponse(field);
  }

  for (const [index, row] of (rows as unknown[]).entries()) {
    const path = `${field}[${String(index)}]`;
    if (
      !isRecord(row) ||
      !Number.isSafeInteger(row.advert_id) ||
      !Number.isSafeInteger(row.nm_id) ||
      typeof row.norm_query !== 'string'
    ) {
      invalidResponse(path);
    }
    if (!Number.isSafeInteger(row.bid)) {
      invalidResponse(`${path}.bid (whole rubles)`);
    }
    // The October `bids` payload could omit minor units. Current `items` rows carry both amounts.
    if ((field === 'items' || 'bid_kopecks' in row) && !Number.isSafeInteger(row.bid_kopecks)) {
      invalidResponse(`${path}.bid_kopecks (minor units)`);
    }
    if ('currency' in row && typeof row.currency !== 'string') {
      invalidResponse(`${path}.currency`);
    }
    if ('id_kopecks' in row && !Number.isSafeInteger(row.id_kopecks)) {
      invalidResponse(`${path}.id_kopecks`);
    }
  }

  const items = rows as V0GetNormQueryBidsItem[];
  return { ...body, items, bids: items };
}

function invalid(field: string, reason: string): never {
  throw new ValidationError(`${field} ${reason}`, { [field]: reason });
}

export function validateNormqueryBids(data: unknown, requireBid = true): void {
  if (!isRecord(data) || !Array.isArray(data.bids) || data.bids.length > 100) {
    invalid('bids', 'must be an array of at most 100 items');
  }

  for (const [index, item] of (data.bids as unknown[]).entries()) {
    const path = `bids[${String(index)}]`;
    if (!isRecord(item)) {
      invalid(path, 'must be an object');
    }
    if (!Number.isSafeInteger(item.advert_id)) {
      invalid(`${path}.advert_id`, 'must be a safe integer campaign ID');
    }
    if (!Number.isSafeInteger(item.nm_id)) {
      invalid(`${path}.nm_id`, 'must be a safe integer product ID');
    }
    if (typeof item.norm_query !== 'string' || item.norm_query.trim() === '') {
      invalid(`${path}.norm_query`, 'must be a non-empty search phrase');
    }
    if (
      requireBid &&
      (typeof item.bid !== 'number' || !Number.isSafeInteger(item.bid) || item.bid <= 0)
    ) {
      invalid(`${path}.bid`, 'must be a positive safe integer in whole rubles');
    }
  }
}

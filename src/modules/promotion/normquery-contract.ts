import { ValidationError } from '../../errors/validation-error';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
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

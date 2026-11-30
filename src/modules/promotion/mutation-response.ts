import {
  PromotionMutationError,
  type PromotionClusterKey,
  type PromotionMutationFailure,
} from '../../errors/promotion-mutation-error';
import { isRecord } from './normquery-contract';

type MutationResponse = 'empty-or-ack' | 'ack' | 'empty-or-object' | 'object' | 'campaign-id';

interface ResponseExpectation {
  response: MutationResponse;
  clusters?: readonly PromotionClusterKey[];
}

function readCluster(value: unknown): PromotionClusterKey | undefined {
  if (!isRecord(value)) return undefined;

  const advertId = value.advert_id ?? value.advertId;
  const nmId = value.nm_id ?? value.nmId;
  const normQuery = value.norm_query ?? value.normQuery;
  if (
    typeof advertId === 'number' &&
    Number.isSafeInteger(advertId) &&
    typeof nmId === 'number' &&
    Number.isSafeInteger(nmId) &&
    typeof normQuery === 'string'
  ) {
    return { advertId, nmId, normQuery };
  }
  return undefined;
}

function clusterKey({ advertId, nmId, normQuery }: PromotionClusterKey): string {
  return JSON.stringify([advertId, nmId, normQuery]);
}

function readFailure(details: unknown): PromotionMutationFailure {
  const fields = ['reason', 'detail', 'errorMessage', 'error', 'message', 'title', 'statusText'];
  const message = isRecord(details)
    ? fields
        .map((field) => details[field])
        .find((value) => typeof value === 'string' && value !== '')
    : details;
  const reason =
    typeof message === 'string' && message !== '' ? message : 'Wildberries reported an error';
  const cluster = readCluster(details);
  return { reason, details, ...(cluster && { cluster }) };
}

function readErrors(body: Record<string, unknown>): PromotionMutationFailure[] {
  const errors = body.errors;
  const failures = Array.isArray(errors) ? (errors as unknown[]).map(readFailure) : [];
  if (typeof errors === 'string' && errors.length > 0) {
    failures.push(readFailure(errors));
  }
  if (isRecord(errors)) failures.push(...Object.values(errors).map(readFailure));
  if (
    ['error', 'detail', 'message', 'title', 'statusText'].some((field) => field in body) ||
    ('code' in body && 'errorMessage' in body)
  ) {
    failures.push(readFailure(body));
  }
  return failures;
}

export function decodeMutationResponse(
  body: unknown,
  { response, clusters = [] }: ResponseExpectation
): unknown {
  function unexpected(value: unknown): never {
    throw new PromotionMutationError(
      'Unexpected Wildberries promotion response',
      value,
      [],
      clusters
    );
  }

  const acceptsEmpty = response === 'empty-or-ack' || response === 'empty-or-object';
  if (body === '' || body === undefined) {
    if (acceptsEmpty) return body;
    unexpected(body);
  }
  if (response === 'campaign-id' && Number.isSafeInteger(body)) return body;

  // Axios preserves the raw body on endpoints that distinguish an empty HTTP body from JSON "".
  let value: unknown = body;
  if (typeof body === 'string' && acceptsEmpty) {
    try {
      value = JSON.parse(body) as unknown;
    } catch {
      unexpected(body);
    }
  }
  if (!isRecord(value)) unexpected(value);

  const failed = readErrors(value);
  if (isRecord(value.data)) failed.push(...readErrors(value.data));

  const failedItems = Array.isArray(value.failed) ? (value.failed as unknown[]) : undefined;
  const successes = Array.isArray(value.success) ? (value.success as unknown[]) : undefined;
  if (failedItems) failed.push(...failedItems.map(readFailure));

  const acknowledged = new Set<string>();
  for (const entry of successes ?? []) {
    const cluster = readCluster(entry);
    if (cluster) acknowledged.add(clusterKey(cluster));
  }
  for (const { cluster } of failed) {
    if (cluster) acknowledged.add(clusterKey(cluster));
  }
  const unknown = clusters.filter((cluster) => !acknowledged.has(clusterKey(cluster)));

  if (failed.length > 0) {
    throw new PromotionMutationError(
      `Wildberries rejected the promotion mutation: ${failed[0].reason}`,
      value,
      failed,
      unknown
    );
  }
  if (response === 'campaign-id') unexpected(value);
  const requiresAck = response === 'ack' || response === 'empty-or-ack' || 'failed' in value;
  if (requiresAck && (!failedItems || !successes)) {
    unexpected(value);
  }
  if (unknown.length > 0) {
    throw new PromotionMutationError(
      'Wildberries did not confirm every requested cluster',
      value,
      failed,
      unknown
    );
  }
  return value;
}

import {
  PromotionMutationError,
  type PromotionClusterKey,
  type PromotionMutationFailure,
} from '../../errors/promotion-mutation-error';
import { isRecord } from './normquery-contract';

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

function readExplicitFailures(body: Record<string, unknown>): PromotionMutationFailure[] {
  const failures: PromotionMutationFailure[] = [];
  const { failed, errors } = body;
  if (Array.isArray(failed)) failures.push(...(failed as unknown[]).map(readFailure));
  if (Array.isArray(errors)) failures.push(...(errors as unknown[]).map(readFailure));
  else if (isRecord(errors)) failures.push(...Object.values(errors).map(readFailure));
  else if (typeof errors === 'string' && errors !== '') failures.push(readFailure(errors));
  return failures;
}

/**
 * Throw when a successful (2xx) promotion mutation response explicitly reports rejected
 * items in a non-empty `failed` or `errors` field.
 *
 * Any other 2xx body — empty, `{}`, plain text, or an acknowledgement without failures —
 * is treated as success. WB documents no body for most of these endpoints, and raising on
 * an unrecognised success body would make callers retry a mutation that was already applied.
 *
 * @param body - Decoded response body
 * @param clusters - Requested cluster keys, used to report which ones WB did not acknowledge
 * @throws {PromotionMutationError} When WB reports at least one rejected item
 */
export function assertNoMutationFailures(
  body: unknown,
  clusters: readonly PromotionClusterKey[] = []
): void {
  if (!isRecord(body)) return;

  const failed = readExplicitFailures(body);
  if (isRecord(body.data)) failed.push(...readExplicitFailures(body.data));
  if (failed.length === 0) return;

  const acknowledged = new Set<string>();
  const successes = Array.isArray(body.success) ? (body.success as unknown[]) : [];
  for (const entry of successes) {
    const cluster = readCluster(entry);
    if (cluster) acknowledged.add(clusterKey(cluster));
  }
  for (const { cluster } of failed) {
    if (cluster) acknowledged.add(clusterKey(cluster));
  }
  const unknown = successes.length
    ? clusters.filter((cluster) => !acknowledged.has(clusterKey(cluster)))
    : [];

  throw new PromotionMutationError(
    `Wildberries rejected the promotion mutation: ${failed[0].reason}`,
    body,
    failed,
    unknown
  );
}

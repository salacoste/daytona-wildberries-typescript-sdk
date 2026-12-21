import { NetworkError } from '../errors/network-error';

// Node and browsers use a signed 32-bit delay for setTimeout.
export const MAX_TIMER_DELAY_MS = 2 ** 31 - 1;

/** @internal An optional request deadline expired before or during dispatch. */
export class RequestDeadlineError extends NetworkError {
  constructor() {
    super('Request deadline exceeded', true, 0);
  }
}

// Upper bound for a server-requested Retry-After delay. A bogus or hostile header
// (e.g. one day) would otherwise stall the request and its shared rate limit bucket.
export const MAX_RETRY_AFTER_MS = 5 * 60 * 1000;

export function parseRetryAfter(header: unknown): number | undefined {
  const delay = parseRetryAfterHeader(header);
  return delay === undefined ? undefined : Math.min(delay, MAX_RETRY_AFTER_MS);
}

function parseRetryAfterHeader(header: unknown): number | undefined {
  if (typeof header !== 'string') return undefined;

  const value = header.trim();
  if (/^\d+$/.test(value)) return Number(value) * 1000;

  // HTTP dates begin with a weekday. Date.parse also accepts non-HTTP
  // formats such as decimal numbers, so check the weekday before parsing.
  if (!/^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)/i.test(value)) return undefined;

  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? Math.max(0, timestamp - Date.now()) : undefined;
}

/**
 * WB's `X-Ratelimit-Retry` header from a 429 response: whole seconds until the API accepts the
 * request again. Unlike `Retry-After` it never carries an HTTP date. Capped like `Retry-After`.
 *
 * @see https://dev.wildberries.ru/en/docs/openapi/api-information (Rate Limits)
 */
export function parseRateLimitRetry(header: unknown): number | undefined {
  if (typeof header !== 'string' || !/^\d+$/.test(header.trim())) return undefined;
  return Math.min(Number(header) * 1000, MAX_RETRY_AFTER_MS);
}

export function startAttemptDeadline(
  deadlineAt?: number
): { signal: AbortSignal; dispose: () => void } | undefined {
  if (deadlineAt === undefined) return undefined;

  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, deadlineAt - Date.now());
  return {
    signal: controller.signal,
    dispose: () => {
      clearTimeout(timer);
    },
  };
}

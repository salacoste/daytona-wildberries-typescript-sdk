/**
 * Hand-maintained rate limit configuration for 1_0_0 module
 * OpenAPI reference: wildberries_api_doc/99-supplemental.yaml
 * Protected from SDK generator writes.
 *
 * Only GET /adv/v3/fullstats has a quota in the supplemental spec. The other four
 * buckets keep SDK defaults pending evidence for api.wildberries.ru. See the
 * Type100 rate limits section in docs/architecture.md (task-326).
 * Rate limits are enforced by the RateLimiter (Story 1.4) using the token bucket algorithm.
 *
 * @see {@link ../../src/client/rate-limiter!RateLimiter RateLimiter Documentation}
 * @module config/1_0_0-rate-limits
 *
 */

import type { RateLimitConfig } from '../client/rate-limiter';

export const var100RateLimits: Record<string, RateLimitConfig> = {
  '1_0_0.contentTags': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 5,
  },
  '1_0_0.advAdvert': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 5,
  },
  '1_0_0.postAdvFullstats': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 5,
  },
  /**
   * GET /adv/v3/fullstats (deprecated — WB disables it on 2027-02-08). Hand-corrected (task-271):
   * the published quota is 3 req/min, 20 s interval, burst 1, not the 10 req/min parser default.
   * One WB per-seller quota serves this endpoint and `promotion.advFullstats` — two SDK buckets.
   */
  '1_0_0.advFullstats': {
    requestsPerMinute: 3,
    intervalSeconds: 20,
    burstLimit: 1,
  },
  '1_0_0.calendarPromotions': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 5,
  },
};

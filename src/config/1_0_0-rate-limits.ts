/**
 * Hand-maintained rate limit configuration for 1_0_0 module
 * OpenAPI reference: wildberries_api_doc/99-supplemental.yaml
 * Protected from SDK generator writes.
 *
 * The supplemental spec published a quota only for GET /adv/v3/fullstats, which 9.0.0
 * removed (task-416). The four remaining buckets keep SDK defaults pending evidence for
 * api.wildberries.ru. See the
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
  '1_0_0.calendarPromotions': {
    requestsPerMinute: 10,
    intervalSeconds: 6,
    burstLimit: 5,
  },
};

/**
 * Hand-maintained rate limit configuration for orders-fbw module
 * OpenAPI reference: wildberries_api_doc/07-orders-fbw.yaml
 * Protected from SDK generator writes.
 *
 * This file contains rate limit configurations extracted from OpenAPI operation descriptions.
 * Rate limits are enforced by the RateLimiter (Story 1.4) using the token bucket algorithm.
 *
 * @see {@link ../../src/client/rate-limiter!RateLimiter RateLimiter Documentation}
 * @module config/orders-fbw-rate-limits
 *
 */

import type { RateLimitConfig } from '../client/rate-limiter';

export const ordersFbwRateLimits: Record<string, RateLimitConfig> = {
  'orders-fbw.acceptanceCoefficients': {
    requestsPerMinute: 6,
    intervalSeconds: 10,
    burstLimit: 6,
  },
  'orders-fbw.postAcceptanceOptions': {
    requestsPerMinute: 6,
    intervalSeconds: 10,
    burstLimit: 6,
  },
  'orders-fbw.warehouses': {
    requestsPerMinute: 6,
    intervalSeconds: 10,
    burstLimit: 6,
  },
  'orders-fbw.transitTariffs': {
    requestsPerMinute: 6,
    intervalSeconds: 10,
    burstLimit: 10,
  },
  'orders-fbw.postSupplies': {
    requestsPerMinute: 30,
    intervalSeconds: 2,
    burstLimit: 10,
  },
  'orders-fbw.supplies': {
    requestsPerMinute: 30,
    intervalSeconds: 2,
    burstLimit: 10,
  },
  'orders-fbw.suppliesGoods': {
    requestsPerMinute: 30,
    intervalSeconds: 2,
    burstLimit: 10,
  },
  'orders-fbw.suppliesPackage': {
    requestsPerMinute: 30,
    intervalSeconds: 2,
    burstLimit: 10,
  },
  // GET /api/supplies/v1/discrepancies/{supplyId} — supply acceptance discrepancies.
  // Strictest limit in the module: 1 request per 1 min interval, no burst — never batch.
  'orders-fbw.supplyDiscrepancies': {
    requestsPerMinute: 1,
    intervalSeconds: 60,
    burstLimit: 1,
  },
  // Supply drafts (task-193 — WB news 2026-09): POST /api/supplies/v1/drafts — create empty draft
  'orders-fbw.draftCreate': {
    requestsPerMinute: 30,
    intervalSeconds: 2,
    burstLimit: 10,
  },
  // Supply drafts: GET /api/supplies/v1/drafts — list drafts
  'orders-fbw.draftsList': {
    requestsPerMinute: 30,
    intervalSeconds: 2,
    burstLimit: 10,
  },
  // Supply drafts: DELETE /api/supplies/v1/drafts/{draftId} — delete draft
  'orders-fbw.draftDelete': {
    requestsPerMinute: 30,
    intervalSeconds: 2,
    burstLimit: 10,
  },
  // Supply drafts: POST /api/supplies/v1/drafts/{draftId}/items — add items (atomic)
  'orders-fbw.draftItemsAdd': {
    requestsPerMinute: 30,
    intervalSeconds: 2,
    burstLimit: 10,
  },
  // Supply drafts: GET /api/supplies/v1/drafts/{draftId}/items — list draft items
  'orders-fbw.draftItemsList': {
    requestsPerMinute: 30,
    intervalSeconds: 2,
    burstLimit: 10,
  },
  // Supply drafts: DELETE /api/supplies/v1/drafts/{draftId}/items — delete items (no SKU validation)
  'orders-fbw.draftItemsDelete': {
    requestsPerMinute: 30,
    intervalSeconds: 2,
    burstLimit: 10,
  },
  // POST /api/marketplace/v3/dbw/orders/client — buyer info for DBW orders
  // One request answered with a 4XX counts as 10 requests (WB 04-orders-dbw.yaml, task-413)
  'orders-fbw.getClientInfo': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 20,
    penaltyMultiplier: 10,

    penaltyStatuses: 'all4xx',
  },

  // DBW bulk marking endpoints. WB 04-orders-dbw.yaml (checked 2026-12-25, task-413) publishes
  // one limit for all DBW methods (contacts, label ids, assembly orders): 300/min, 200 ms
  // interval, burst 20. One request answered with a 4XX counts as 10 requests (penaltyMultiplier)
  'orders-fbw.deleteMetaBulkDBW': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 20,
    penaltyMultiplier: 10,

    penaltyStatuses: 'all4xx',
  },
  // Same WB-published DBW limit; 4XX counts as 10 requests (penaltyMultiplier)
  'orders-fbw.setSgtinBulkDBW': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 20,
    penaltyMultiplier: 10,

    penaltyStatuses: 'all4xx',
  },
  // Same WB-published DBW limit; 4XX counts as 10 requests (penaltyMultiplier)
  'orders-fbw.deliverBulkDBW': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 20,
    penaltyMultiplier: 10,

    penaltyStatuses: 'all4xx',
  },
  // POST /api/marketplace/v3/dbw/orders/meta/details — pre-flight metadata validation
  // Same WB-published DBW limit; 4XX counts as 10 requests (penaltyMultiplier)
  'orders-fbw.checkMetaValidationDBW': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 20,
    penaltyMultiplier: 10,

    penaltyStatuses: 'all4xx',
  },
  // DBW bulk confirm / cancel (task-261 — WB news 2026-12-21). Limits published by WB for all
  // DBW methods (contacts, label ids, assembly orders): 300/min, 200 ms interval, burst 20.
  // One request answered with a 4XX counts as 10 requests (penaltyMultiplier)
  'orders-fbw.dbwConfirmBulk': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 20,
    penaltyMultiplier: 10,
    penaltyStatuses: 'all4xx',
  },
  'orders-fbw.dbwCancelBulk': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 20,
    penaltyMultiplier: 10,
    penaltyStatuses: 'all4xx',
  },
};

import { promotionRateLimits as generatedLimits } from './promotion-rate-limits';

/** Promotion rate limits with corrections from the published WB specification. */
export const promotionRateLimits = {
  ...generatedLimits,
  'promotion.updateBids': {
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 5,
  },
};

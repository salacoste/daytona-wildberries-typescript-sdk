import type {
  BidsRecommendationsResponse,
  V0BidsRecommendationsWireResponse,
} from '../types/promotion.types';
import { BidOutOfRangeError } from '../errors';

/** Bid helper input for legacy 7.x and 8.x callers.
 * @since task-332
 */
type BidRecommendations = BidsRecommendationsResponse | V0BidsRecommendationsWireResponse;

/**
 * Recommended bid range for an article, in kopecks.
 *
 * Derived from complete CPM recommendation pairs by {@link extractBidRange}.
 */
export interface BidRange {
  /** Lowest recommended minimum-reach bid in kopecks. */
  min: number;
  /** Maximum recommended bid in kopecks (advisory reachMax ceiling). */
  max: number;
}

/**
 * Compute the effective bid range for an article from a recommendations response.
 *
 * Each CPM cluster must supply finite `reachMin.bidKopecks` and
 * `reachMax.bidKopecks` with the lower amount at most the upper. Zero is valid.
 * Skip other clusters entirely. The range spans the lowest lower amount and
 * highest upper amount across usable clusters. Separate minimum metadata
 * (`bidKopecksMin`) never substitutes for a recommended amount.
 *
 * Pure and network-free. Without a usable pair (including CPC and empty lists),
 * {@link validateBid} skips validation and {@link clampBid} returns the input bid.
 *
 * @param recommendations - A `getBidsRecommendations` response (one advertId + nmId)
 * @returns The `{ min, max }` envelope in kopecks, or `null` if no pair is usable
 *
 * @example
 * ```typescript
 * const reco = await sdk.promotion.getBidsRecommendations({ advertId: 1, nmId: 2 });
 * const range = extractBidRange(reco);
 * if (range) console.log(`valid range: ${range.min}–${range.max} kopecks`);
 * ```
 *
 * @since 3.16.0
 */
export function extractBidRange(recommendations: BidRecommendations): BidRange | null {
  if (recommendations.paymentType === 'cpc') return null;
  const clusters = recommendations.normQueries;
  if (!clusters || clusters.length === 0) return null;

  let min = Infinity;
  let max = -Infinity;
  for (const cluster of clusters) {
    const lower = cluster.reachMin?.bidKopecks;
    const upper = cluster.reachMax?.bidKopecks;
    if (lower === undefined || upper === undefined) continue;
    if (!Number.isFinite(lower) || !Number.isFinite(upper) || lower > upper) continue;

    min = Math.min(min, lower);
    max = Math.max(max, upper);
  }
  return min === Infinity ? null : { min, max };
}

/**
 * Validate a desired bid against an article's recommendation range.
 *
 * Throws {@link BidOutOfRangeError} (with parsed `received` / `min` / `max`) when the
 * bid falls outside `[min, max]`. No-op (no throw) when the range can't be derived
 * (`extractBidRange` returns `null`) — never fabricates a range from missing data.
 *
 * Pure and network-free. Use this to fail fast **before** calling
 * {@link PromotionModule.updateBids}, saving a rate-limit slot and avoiding a 400
 * round-trip. Strictly opt-in — NOT applied automatically inside `updateBids`.
 *
 * @param recommendations - A `getBidsRecommendations` response for the article
 * @param bidKopecks - The desired bid in kopecks (same unit as `updateBids`)
 * @throws {BidOutOfRangeError} When `bidKopecks` is outside the recommendation range
 *
 * @example
 * ```typescript
 * const reco = await sdk.promotion.getBidsRecommendations({ advertId: 1, nmId: 2 });
 * try {
 *   validateBid(reco, 150);
 *   await sdk.promotion.updateBids({
 *     bids: [{ advert_id: 1, nm_bids: [{ nm_id: 2, bid_kopecks: 150, placement: 'search' }] }],
 *   });
 * } catch (e) {
 *   if (e instanceof BidOutOfRangeError) console.warn(`floor is ${e.min}`);
 * }
 * ```
 *
 * @since 3.16.0
 */
export function validateBid(recommendations: BidRecommendations, bidKopecks: number): void {
  const range = extractBidRange(recommendations);
  if (range === null) return;

  if (bidKopecks < range.min || bidKopecks > range.max) {
    throw new BidOutOfRangeError(
      `Bid ${bidKopecks} is outside the recommended range [${range.min}, ${range.max}] kopecks`,
      { received: bidKopecks, min: range.min, max: range.max, field: 'bid_kopecks' }
    );
  }
}

/**
 * Clamp a desired bid into an article's recommendation range.
 *
 * Returns `bidKopecks` adjusted to lie within `[min, max]` (floored on the low end,
 * ceilinged on the high end). Returns the bid unchanged when the range can't be
 * derived (`extractBidRange` returns `null`). Never throws.
 *
 * Pure and network-free. Use this when you want a best-effort in-range bid rather than
 * a hard failure (contrast with {@link validateBid}). Strictly opt-in.
 *
 * @param recommendations - A `getBidsRecommendations` response for the article
 * @param bidKopecks - The desired bid in kopecks
 * @returns The clamped bid in kopecks (within `[min, max]`, or unchanged if no range)
 *
 * @example
 * ```typescript
 * const reco = await sdk.promotion.getBidsRecommendations({ advertId: 1, nmId: 2 });
 * const safe = clampBid(reco, 5); // Unchanged if no CPM range is available
 * await sdk.promotion.updateBids({
 *   bids: [{ advert_id: 1, nm_bids: [{ nm_id: 2, bid_kopecks: safe, placement: 'search' }] }],
 * });
 * ```
 *
 * @since 3.16.0
 */
export function clampBid(recommendations: BidRecommendations, bidKopecks: number): number {
  const range = extractBidRange(recommendations);
  if (range === null) return bidKopecks;
  return Math.min(range.max, Math.max(range.min, bidKopecks));
}

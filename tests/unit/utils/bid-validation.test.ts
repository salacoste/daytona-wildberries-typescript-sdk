import { describe, it, expect } from 'vitest';
import { extractBidRange, validateBid, clampBid } from '../../../src/utils/bid-validation';
import { BidOutOfRangeError, ValidationError } from '../../../src/errors';
import type {
  BidsRecommendationsResponse,
  V0BidsRecommendationsWireResponse,
} from '../../../src/types/promotion.types';

/** Build a recommendations response with the given per-cluster reachMin/reachMax (kopecks). */
function reco(
  clusters: { min: number; max: number; medium?: number }[],
  nmId = 2
): BidsRecommendationsResponse {
  return {
    advertId: 1,
    nmId,
    normQueries: clusters.map((c, i) => ({
      normQuery: `q${i}`,
      reachMin: { bidKopecks: c.min },
      reachMedium: { bidKopecks: c.medium ?? c.min },
      reachMax: { bidKopecks: c.max },
    })),
  };
}

const noReco: BidsRecommendationsResponse = { advertId: 1, nmId: 2, normQueries: [] };

type CpmResponse = Extract<V0BidsRecommendationsWireResponse, { paymentType: 'cpm' }>;

function cpm(normQueries: CpmResponse['normQueries']): CpmResponse {
  return { advertId: 1, nmId: 2, paymentType: 'cpm', normQueries };
}

describe('bid helpers with optional recommendation data', () => {
  const cpc: BidsRecommendationsResponse = {
    advertId: 1,
    nmId: 2,
    paymentType: 'cpc',
    levels: [
      {
        range1To2: { bidKopecks: 30 },
        range3To10: { bidKopecks: 20 },
        range11To34: { bidKopecks: 10 },
      },
    ],
  };

  it.each([
    ['empty clusters', noReco],
    ['CPC position bids', cpc],
    ['legacy response without arrays', { advertId: 1, nmId: 2 }],
    ['legacy CPC with extra clusters', { ...reco([{ min: 5, max: 10 }]), paymentType: 'cpc' }],
    ['empty CPM', cpm([])],
    [
      'empty CPC',
      {
        advertId: 1,
        nmId: 2,
        paymentType: 'cpc',
        levels: [],
      } satisfies V0BidsRecommendationsWireResponse,
    ],
    [
      'sparse CPC with zero',
      {
        advertId: 1,
        nmId: 2,
        paymentType: 'cpc',
        levels: [{ range1To2: {}, range3To10: { bidKopecks: 0 }, range11To34: {} }],
      } satisfies V0BidsRecommendationsWireResponse,
    ],
    ['missing reach objects', cpm([{ normQuery: 'none' }])],
    ['empty levels', cpm([{ normQuery: 'empty', reachMin: {}, reachMax: {} }])],
    [
      'missing lower amount',
      cpm([{ normQuery: 'low', reachMin: {}, reachMax: { bidKopecks: 20 } }]),
    ],
    [
      'missing upper amount',
      cpm([{ normQuery: 'high', reachMin: { bidKopecks: 10 }, reachMax: {} }]),
    ],
    [
      'minimum only',
      cpm([{ normQuery: 'min', reachMin: { bidKopecksMin: 5 }, reachMax: { bidKopecks: 20 } }]),
    ],
    [
      'upper minimum only',
      cpm([{ normQuery: 'max', reachMin: { bidKopecks: 5 }, reachMax: { bidKopecksMin: 20 } }]),
    ],
    [
      'unrelated bounds',
      cpm([
        { normQuery: 'a', reachMin: { bidKopecks: 10 } },
        { normQuery: 'b', reachMax: { bidKopecks: 20 } },
      ]),
    ],
    ['non-finite lower bound', reco([{ min: NaN, max: 20 }])],
    ['non-finite upper bound', reco([{ min: 10, max: Infinity }])],
    ['reversed bounds', reco([{ min: 20, max: 10 }])],
  ] as const)('leaves bids alone for %s', (_, response) => {
    expect(extractBidRange(response)).toBeNull();
    for (const bid of [1, 100]) {
      expect(() => {
        validateBid(response, bid);
      }).not.toThrow();
      expect(clampBid(response, bid)).toBe(bid);
    }
  });

  it('uses zero even when both recommended amounts are zero', () => {
    const response = cpm([
      { normQuery: 'zero', reachMin: { bidKopecks: 0 }, reachMax: { bidKopecks: 0 } },
    ]);
    expect(extractBidRange(response)).toStrictEqual({ min: 0, max: 0 });
    expect(() => {
      validateBid(response, 0);
    }).not.toThrow();
    expect(() => {
      validateBid(response, 1);
    }).toThrow(BidOutOfRangeError);
    expect(clampBid(response, 1)).toBe(0);
  });

  it('aggregates only paired recommendations, ignoring partial extremes and minimum metadata', () => {
    const response = cpm([
      { normQuery: 'low', reachMin: { bidKopecks: 1 } },
      { normQuery: 'a', reachMin: { bidKopecks: 20 }, reachMax: { bidKopecks: 50 } },
      { normQuery: 'empty', reachMin: {}, reachMax: {} },
      {
        normQuery: 'b',
        reachMin: { bidKopecks: 10, bidKopecksMin: 5 },
        reachMax: { bidKopecks: 30 },
      },
      { normQuery: 'high', reachMax: { bidKopecks: 100 } },
    ]);
    expect(extractBidRange(response)).toStrictEqual({ min: 10, max: 50 });
    expect(() => {
      validateBid(response, 25);
    }).not.toThrow();
    expect(() => {
      validateBid(response, 9);
    }).toThrow(BidOutOfRangeError);
    expect(() => {
      validateBid(response, 51);
    }).toThrow(BidOutOfRangeError);
    expect(clampBid(response, 9)).toBe(10);
    expect(clampBid(response, 51)).toBe(50);
  });
});

describe('extractBidRange', () => {
  it('returns min(reachMin) / max(reachMax) across clusters', () => {
    expect(
      extractBidRange(
        reco([
          { min: 150, max: 500 },
          { min: 100, max: 800 },
        ])
      )
    ).toEqual({
      min: 100,
      max: 800,
    });
  });

  it('handles a single cluster', () => {
    expect(extractBidRange(reco([{ min: 200, max: 600 }]))).toEqual({ min: 200, max: 600 });
  });

  it('returns null when there are no normQueries (missing data)', () => {
    expect(extractBidRange(noReco)).toBeNull();
  });
});

describe('clampBid', () => {
  // range across clusters = [100, 800]
  const r = reco([
    { min: 150, max: 500 },
    { min: 100, max: 800 },
  ]);

  it('clamps a below-floor bid up to the minimum', () => {
    expect(clampBid(r, 5)).toBe(100);
  });

  it('clamps an above-ceiling bid down to the maximum', () => {
    expect(clampBid(r, 9999)).toBe(800);
  });

  it('leaves an in-range bid unchanged (no-op)', () => {
    expect(clampBid(r, 250)).toBe(250);
  });

  it('returns the bid unchanged when range is null (missing data)', () => {
    expect(clampBid(noReco, 250)).toBe(250);
  });
});

describe('validateBid', () => {
  // range across clusters = [100, 800]
  const r = reco([
    { min: 150, max: 500 },
    { min: 100, max: 800 },
  ]);

  it('throws BidOutOfRangeError below min, with parsed received/min/max', () => {
    try {
      validateBid(r, 5);
      expect.fail('validateBid should have thrown for an out-of-range bid');
    } catch (e) {
      expect(e).toBeInstanceOf(BidOutOfRangeError);
      const err = e as BidOutOfRangeError;
      expect(err.received).toBe(5);
      expect(err.min).toBe(100);
      expect(err.max).toBe(800);
    }
  });

  it('throws BidOutOfRangeError above max', () => {
    expect(() => {
      validateBid(r, 9999);
    }).toThrow(BidOutOfRangeError);
  });

  it('does not throw within range (including boundaries)', () => {
    expect(() => {
      validateBid(r, 250);
    }).not.toThrow();
    expect(() => {
      validateBid(r, 100);
    }).not.toThrow(); // == min
    expect(() => {
      validateBid(r, 800);
    }).not.toThrow(); // == max
  });

  it('is a no-op when range is null (missing data, never throws)', () => {
    expect(() => {
      validateBid(noReco, 250);
    }).not.toThrow();
  });

  it('thrown error is also catchable as ValidationError (backward-compat)', () => {
    try {
      validateBid(r, 5);
      expect.fail('validateBid should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(BidOutOfRangeError);
      expect(e).toBeInstanceOf(ValidationError);
    }
  });
});

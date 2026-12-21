/**
 * Unit tests for computeROAS() — task-136.1.
 *
 * Covers: default excludeLastDays=1; custom exclude; windowDays cap; spend=0 → null;
 * empty days; single day (excluded → empty window → null); FullStatsItem vs DaysV3Item[]
 * input equivalence; excludeLastDays=0; unsorted input (sorts).
 *
 * task-272: the same windowing over the v4 flat shape (`V4FullStatsRow[]`, the response of
 * `getAdvV4Fullstats()`): per-date folding, spend from `direct` rows only, revenue from every
 * row, and v3/v4 parity.
 */
import { describe, it, expect } from 'vitest';
import { computeROAS } from '../../../src';
import type {
  DaysV3Item,
  FullStatsItem,
  V4FullStatsConversionType,
  V4FullStatsPlacement,
  V4FullStatsRow,
} from '../../../src/types/promotion.types';

/** Build a per-day row with only the ROAS-relevant fields set (rest 0, apps empty). */
function day(date: string, sum: number, sum_price: number, clicks = 0): DaysV3Item {
  return {
    date,
    views: 0,
    clicks,
    ctr: 0,
    cpc: 0,
    sum,
    atbs: 0,
    orders: 0,
    cr: 0,
    shks: 0,
    sum_price,
    canceled: 0,
    apps: [],
  };
}

/** Build a FullStatsItem wrapping the given days (aggregate fields zeroed). */
function fullStats(days: DaysV3Item[]): FullStatsItem {
  return {
    advertId: 1,
    atbs: 0,
    canceled: 0,
    clicks: 0,
    cpc: 0,
    cr: 0,
    ctr: 0,
    days,
    orders: 0,
    shks: 0,
    sum: 0,
    sum_price: 0,
    views: 0,
  };
}

describe('computeROAS', () => {
  // AC#6: default excludeLastDays=1
  it('default: excludes the freshest day, ROAS = revenue/spend over the rest', () => {
    const days = [
      day('2026-07-09', 100, 500),
      day('2026-07-10', 200, 1000),
      day('2026-07-11', 50, 0), // freshest — excluded
    ];
    const r = computeROAS(days);
    expect(r.roas).toBe(5); // 1500 / 300
    expect(r.revenue).toBe(1500);
    expect(r.spend).toBe(300);
    expect(r.daysUsed).toBe(2);
    expect(r.excludedDays).toBe(1);
  });

  // AC#6: custom excludeLastDays
  it('custom excludeLastDays=2 drops the two freshest days', () => {
    const days = [
      day('2026-07-09', 100, 500),
      day('2026-07-10', 200, 1000),
      day('2026-07-11', 50, 0),
    ];
    const r = computeROAS(days, { excludeLastDays: 2 });
    expect(r.roas).toBe(5); // 500 / 100 (only 07-09)
    expect(r.daysUsed).toBe(1);
    expect(r.excludedDays).toBe(2);
  });

  // AC#6: windowDays cap
  it('windowDays caps to the most recent N days after exclusion', () => {
    const days = [
      day('2026-07-07', 100, 500),
      day('2026-07-08', 100, 500),
      day('2026-07-09', 100, 500),
      day('2026-07-10', 100, 500),
      day('2026-07-11', 100, 500), // freshest — excluded
    ];
    const r = computeROAS(days, { excludeLastDays: 1, windowDays: 2 });
    // after excluding 07-11, keep most recent 2 of [07-07..07-10] = 07-09, 07-10
    expect(r.daysUsed).toBe(2);
    expect(r.spend).toBe(200);
    expect(r.revenue).toBe(1000);
    expect(r.roas).toBe(5);
    expect(r.excludedDays).toBe(1);
  });

  // AC#6: spend=0 → roas null
  it('spend=0 (no ad spend) → roas is null, revenue still summed', () => {
    const days = [
      day('2026-07-10', 0, 500),
      day('2026-07-11', 0, 100), // freshest — excluded
    ];
    const r = computeROAS(days);
    expect(r.roas).toBeNull();
    expect(r.spend).toBe(0);
    expect(r.revenue).toBe(500);
    expect(r.daysUsed).toBe(1);
  });

  // AC#6: empty days
  it('empty days → roas null, zeroed sums, 0 days used', () => {
    const r = computeROAS([]);
    expect(r.roas).toBeNull();
    expect(r.revenue).toBe(0);
    expect(r.spend).toBe(0);
    expect(r.daysUsed).toBe(0);
    expect(r.excludedDays).toBe(0);
  });

  // AC#6: single day (excluded → empty window → null)
  it('single day with default exclude=1 → empty window → roas null', () => {
    const r = computeROAS([day('2026-07-11', 100, 500)]);
    expect(r.roas).toBeNull();
    expect(r.daysUsed).toBe(0);
    expect(r.excludedDays).toBe(1);
  });

  // AC#6: FullStatsItem input vs DaysV3Item[] input
  it('accepts a FullStatsItem (uses .days) and matches the array input', () => {
    const days = [
      day('2026-07-09', 100, 500),
      day('2026-07-10', 200, 1000),
      day('2026-07-11', 50, 0),
    ];
    const fromItem = computeROAS(fullStats(days));
    const fromArray = computeROAS(days);
    expect(fromItem).toEqual(fromArray);
    expect(fromItem.roas).toBe(5);
  });

  // excludeLastDays=0 keeps all days
  it('excludeLastDays=0 keeps every day', () => {
    const days = [
      day('2026-07-09', 100, 500),
      day('2026-07-10', 200, 1000),
      day('2026-07-11', 50, 0),
    ];
    const r = computeROAS(days, { excludeLastDays: 0 });
    expect(r.daysUsed).toBe(3);
    expect(r.excludedDays).toBe(0);
    expect(r.spend).toBe(350);
    expect(r.revenue).toBe(1500);
    expect(r.roas).toBeCloseTo(1500 / 350, 5);
  });

  // unsorted input sorts chronologically before excluding the freshest
  it('sorts unsorted input chronologically (freshest excluded correctly)', () => {
    const days = [
      day('2026-07-11', 50, 0), // freshest, given first
      day('2026-07-09', 100, 500),
      day('2026-07-10', 200, 1000),
    ];
    const r = computeROAS(days);
    expect(r.excludedDays).toBe(1);
    expect(r.daysUsed).toBe(2);
    expect(r.spend).toBe(300); // 07-09 + 07-10
    expect(r.roas).toBe(5);
  });

  // excludeLastDays larger than the day count → all excluded, empty window
  it('excludeLastDays > day count → empty window, roas null, excludedDays capped', () => {
    const days = [day('2026-07-10', 100, 500), day('2026-07-11', 200, 1000)];
    const r = computeROAS(days, { excludeLastDays: 5 });
    expect(r.excludedDays).toBe(2); // capped to available
    expect(r.daysUsed).toBe(0);
    expect(r.roas).toBeNull();
  });
});

/** Build a flat v4 row with only the ROAS-relevant fields set (rest 0). */
function v4Row(
  date: string,
  sum: number,
  sumPrice: number,
  dimensions: {
    advertId?: number;
    nmId?: number;
    placement?: V4FullStatsPlacement;
    conversionType?: V4FullStatsConversionType;
  } = {}
): V4FullStatsRow {
  const {
    advertId = 36508180,
    nmId = 12345,
    placement = 'search',
    conversionType = 'direct',
  } = dimensions;
  return {
    advertId,
    nmId,
    date,
    placement,
    conversionType,
    currency: 'RUB',
    views: 0,
    clicks: 0,
    ctr: 0,
    cpc: 0,
    sum,
    atbs: 0,
    orders: 0,
    cr: 0,
    shks: 0,
    sumPrice,
    canceled: 0,
  };
}

/** Three days, two items × placements and three conversion types per day. */
function v4Fixture(): V4FullStatsRow[] {
  return [
    // 2026-07-09: spend 60 + 40 = 100, revenue 300 + 200 + 0 + 0 = 500
    v4Row('2026-07-09', 60, 300, { nmId: 12345, placement: 'search' }),
    v4Row('2026-07-09', 40, 200, { nmId: 12345, placement: 'recommendation' }),
    v4Row('2026-07-09', 0, 0, { conversionType: 'multicard' }),
    v4Row('2026-07-09', 0, 0, { conversionType: 'associated', placement: 'recommendation' }),
    // 2026-07-10: spend 120 + 80 = 200, revenue 700 + 300 = 1000
    v4Row('2026-07-10', 120, 700),
    v4Row('2026-07-10', 80, 300, { placement: 'recommendation' }),
    v4Row('2026-07-10', 0, 0, { conversionType: 'multicard' }),
    v4Row('2026-07-10', 0, 0, { conversionType: 'associated', placement: 'recommendation' }),
    // 2026-07-11 (freshest — excluded by default): spend 50, revenue 0
    v4Row('2026-07-11', 50, 0),
  ];
}

describe('computeROAS — v4 V4FullStatsRow[] (task-272)', () => {
  it('accepts flat v4 rows and folds them per date (freshest date excluded by default)', () => {
    const r = computeROAS(v4Fixture());
    expect(r.roas).toBe(5); // 1500 / 300
    expect(r.revenue).toBe(1500);
    expect(r.spend).toBe(300);
    expect(r.daysUsed).toBe(2); // distinct dates, not rows (7 rows → 2 days)
    expect(r.excludedDays).toBe(1);
  });

  it('matches the v3 result for the same per-day totals', () => {
    const days = [
      day('2026-07-09', 100, 500),
      day('2026-07-10', 200, 1000),
      day('2026-07-11', 50, 0),
    ];
    const fromV3 = computeROAS(days);
    const fromV4 = computeROAS(v4Fixture());
    expect(fromV4).toEqual(fromV3);
    expect(computeROAS(v4Fixture(), { excludeLastDays: 0 })).toEqual(
      computeROAS(days, { excludeLastDays: 0 })
    );
    expect(computeROAS(v4Fixture(), { excludeLastDays: 2, windowDays: 1 })).toEqual(
      computeROAS(days, { excludeLastDays: 2, windowDays: 1 })
    );
  });

  it('spend comes from direct rows only (sum on multicard/associated rows is not added)', () => {
    const rows = [
      v4Row('2026-07-10', 100, 500),
      v4Row('2026-07-10', 999, 0, { conversionType: 'multicard' }),
      v4Row('2026-07-10', 999, 0, { conversionType: 'associated', placement: 'recommendation' }),
      v4Row('2026-07-11', 0, 0),
    ];
    const r = computeROAS(rows, { excludeLastDays: 0 });
    expect(r.spend).toBe(100);
    expect(r.revenue).toBe(500);
    expect(r.roas).toBe(5);
  });

  it('revenue sums sumPrice over every placement and conversion type', () => {
    const rows = [
      v4Row('2026-07-10', 100, 100, { placement: 'search' }),
      v4Row('2026-07-10', 0, 200, { placement: 'recommendation' }),
      v4Row('2026-07-10', 0, 300, { conversionType: 'multicard', placement: 'recommendation' }),
      v4Row('2026-07-10', 0, 400, { conversionType: 'associated' }),
      v4Row('2026-07-11', 0, 0),
    ];
    const r = computeROAS(rows);
    expect(r.revenue).toBe(1000);
    expect(r.spend).toBe(100);
    expect(r.roas).toBe(10);
  });

  it('sorts unsorted rows chronologically before excluding the freshest date', () => {
    const rows = [
      v4Row('2026-07-11', 50, 0), // freshest, given first
      v4Row('2026-07-10', 200, 1000),
      v4Row('2026-07-09', 100, 500),
    ];
    const r = computeROAS(rows);
    expect(r.excludedDays).toBe(1);
    expect(r.daysUsed).toBe(2);
    expect(r.spend).toBe(300);
    expect(r.roas).toBe(5);
  });

  it('empty rows → roas null, zeroed sums, 0 days used, 0 excluded', () => {
    const r = computeROAS(v4Fixture().slice(0, 0));
    expect(r.roas).toBeNull();
    expect(r.revenue).toBe(0);
    expect(r.spend).toBe(0);
    expect(r.daysUsed).toBe(0);
    expect(r.excludedDays).toBe(0);
  });

  it('a single date with default exclude=1 → empty window → roas null', () => {
    const rows = [v4Row('2026-07-11', 100, 500), v4Row('2026-07-11', 50, 200)];
    const r = computeROAS(rows);
    expect(r.roas).toBeNull();
    expect(r.daysUsed).toBe(0);
    expect(r.excludedDays).toBe(1);
  });

  it('excludeLastDays > distinct dates → excludedDays capped to the date count', () => {
    const r = computeROAS(v4Fixture(), { excludeLastDays: 5 });
    expect(r.excludedDays).toBe(3);
    expect(r.daysUsed).toBe(0);
    expect(r.roas).toBeNull();
  });

  it('excludeLastDays=0 keeps every date', () => {
    const r = computeROAS(v4Fixture(), { excludeLastDays: 0 });
    expect(r.daysUsed).toBe(3);
    expect(r.excludedDays).toBe(0);
    expect(r.spend).toBe(350);
    expect(r.revenue).toBe(1500);
    expect(r.roas).toBeCloseTo(1500 / 350, 5);
  });

  it('windowDays caps to the most recent N dates after exclusion', () => {
    const rows = [
      v4Row('2026-07-07', 100, 500),
      v4Row('2026-07-08', 100, 500),
      v4Row('2026-07-09', 100, 500),
      v4Row('2026-07-10', 100, 500),
      v4Row('2026-07-11', 100, 500), // freshest — excluded
    ];
    const r = computeROAS(rows, { excludeLastDays: 1, windowDays: 2 });
    expect(r.daysUsed).toBe(2); // 07-09, 07-10
    expect(r.spend).toBe(200);
    expect(r.revenue).toBe(1000);
    expect(r.roas).toBe(5);
    expect(r.excludedDays).toBe(1);
  });

  it('spend=0 → roas null, revenue still summed', () => {
    const rows = [
      v4Row('2026-07-10', 0, 500),
      v4Row('2026-07-11', 0, 100), // freshest — excluded
    ];
    const r = computeROAS(rows);
    expect(r.roas).toBeNull();
    expect(r.spend).toBe(0);
    expect(r.revenue).toBe(500);
    expect(r.daysUsed).toBe(1);
  });

  it('dates without rows are not counted as days (gap between two active dates)', () => {
    const rows = [v4Row('2026-07-09', 100, 500), v4Row('2026-07-12', 200, 1000)];
    const r = computeROAS(rows);
    expect(r.excludedDays).toBe(1); // only 07-12
    expect(r.daysUsed).toBe(1); // only 07-09 — 07-10 / 07-11 never existed in the data
    expect(r.spend).toBe(100);
    expect(r.revenue).toBe(500);
  });

  it('sums every row it is given — filtering to one campaign is the caller job', () => {
    const twoCampaigns = [...v4Fixture(), ...v4Fixture().map((row) => ({ ...row, advertId: 2 }))];
    const oneCampaign = twoCampaigns.filter((row) => row.advertId === 36508180);
    expect(computeROAS(oneCampaign).roas).toBe(5);
    expect(computeROAS(twoCampaigns).spend).toBe(600);
    expect(computeROAS(twoCampaigns).revenue).toBe(3000);
  });
});

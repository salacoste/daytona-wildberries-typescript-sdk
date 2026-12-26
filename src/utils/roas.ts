import type { DaysV3Item, FullStatsItem, V4FullStatsRow } from '../types/promotion.types';

/**
 * Input accepted by {@link computeROAS}:
 * - {@link FullStatsItem} — one campaign of a v3 `/adv/v3/fullstats` response saved before 9.0.0
 *   removed `getAdvFullstats()` (uses its `.days`);
 * - `DaysV3Item[]` — v3 per-day rows (e.g. `FullStatsItem.days`);
 * - `V4FullStatsRow[]` — flat rows of the v4 `getAdvV4Fullstats()` response.
 *
 * @public
 */
export type ROASStatsInput = FullStatsItem | DaysV3Item[] | V4FullStatsRow[];

/** Per-day totals both shapes are normalised to before the window is applied. */
interface DayTotals {
  date: string;
  spend: number;
  revenue: number;
}

/**
 * Result of {@link computeROAS}.
 *
 * @public
 */
export interface ROASResult {
  /**
   * ROAS = `revenue / spend`, or `null` when `spend === 0` (no ad spend → div-by-zero
   * avoided).
   */
  roas: number | null;
  /**
   * Attributed order revenue over the window, in the cabinet currency — Σ `sum_price` (v3)
   * or Σ `sumPrice` (v4).
   */
  revenue: number;
  /** Ad spend over the window, in the cabinet currency — Σ `sum`. */
  spend: number;
  /**
   * Number of days included in the sums. A day is a `date` present in the input: dates that
   * have no rows at all are not counted.
   */
  daysUsed: number;
  /** Number of freshest days actually dropped (capped to the available day count). */
  excludedDays: number;
}

/**
 * Options for {@link computeROAS}.
 *
 * @public
 */
export interface ComputeROASOptions {
  /**
   * Number of the most-recent (freshest) days to EXCLUDE from the window. Default `1`.
   *
   * WB attributes revenue to the click day, but finalization lags ~1-2 days —
   * the freshest day's revenue is typically undercounted. Excluding it avoids the
   * same-day-ROAS footgun (Q6). See the task-135(b) / task-136 findings.
   */
  excludeLastDays?: number;
  /**
   * Cap the window to the most recent N days (AFTER exclusion). Default: all remaining days.
   */
  windowDays?: number;
}

/** A v4 row is told from a v3 day row by its camelCase money field (`sumPrice` vs `sum_price`). */
function isV4Row(row: DaysV3Item | V4FullStatsRow): row is V4FullStatsRow {
  return 'sumPrice' in row;
}

/**
 * Normalise v3 / v4 input to per-day spend and revenue totals, oldest date first (so the
 * freshest days are at the tail) — the input order does not matter.
 *
 * v3 rows are already one-per-day and are mapped 1:1 (duplicated dates stay duplicated).
 * v4 rows are flat — one row per campaign × item × date × placement × conversion type — so
 * every row that shares a `date` is folded into one day:
 * - spend ← Σ `sum` of the rows with `conversionType === 'direct'` (WB populates `sum` on
 *   `direct` rows only);
 * - revenue ← Σ `sumPrice` of ALL rows (every placement and conversion type).
 */
function toDayTotals(rows: readonly (DaysV3Item | V4FullStatsRow)[]): DayTotals[] {
  // Pure v3 input: one row per day, mapped 1:1 (duplicated dates stay duplicated).
  if (!rows.some(isV4Row)) {
    const days = (rows as DaysV3Item[]).map((row) => ({
      date: row.date,
      spend: row.sum,
      revenue: row.sum_price,
    }));
    return days.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  }

  // v4 (or mixed) input: fold rows into per-day totals.
  const byDate = new Map<string, DayTotals>();
  for (const row of rows) {
    const v4 = isV4Row(row);
    // A non-v4 row inside mixed input (not expressible in the types) is read as v3.
    const spend = v4 ? (row.conversionType === 'direct' ? row.sum : 0) : row.sum;
    const revenue = v4 ? row.sumPrice : row.sum_price;
    const day = byDate.get(row.date);
    if (day) {
      day.spend += spend;
      day.revenue += revenue;
    } else {
      byDate.set(row.date, { date: row.date, spend, revenue });
    }
  }

  return [...byDate.values()].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/**
 * Compute ROAS (Return on Ad Spend) from WB fullstats per-day data (v3 or v4).
 *
 * **Semantics** (confirmed empirically against a live cabinet, task-136 AC#1):
 * - `sum` = ad spend (Затраты) — proportional to `clicks × cpc`, same-day.
 * - `sum_price` (v3) / `sumPrice` (v4) = order revenue (Сумма заказов) — attributed to the click day.
 *
 * **ROAS = Σ(revenue) / Σ(spend)** over a rolling window.
 *
 * **Why exclude the freshest day**: WB's revenue finalization lags ~1-2 days, so the
 * most recent day undercounts revenue → same-day ROAS is a known footgun (Q6). The default
 * `excludeLastDays: 1` drops it. (0-rev-on-clicked-days is mostly genuine zero-conversion,
 * not lag — but the freshest day is where the undercount concentrates.)
 *
 * **Input shapes**
 * - v3 ({@link FullStatsItem} or `DaysV3Item[]`, saved from `/adv/v3/fullstats`; 9.0.0 removed
 *   `getAdvFullstats()`): one row per day, used as is.
 * - v4 (`V4FullStatsRow[]`, from `getAdvV4Fullstats()` — the only shape WB serves after it
 *   disables v3 on 2027-02-08): the rows are flat (campaign × item × date × placement × conversion type),
 *   so rows sharing a `date` are folded into one day before the window is applied. Spend is the
 *   Σ `sum` of the `direct` rows (WB populates `sum` on those only); revenue is the Σ `sumPrice`
 *   of every row. Pass the rows of ONE campaign (and, for a per-item figure, ONE `nmId`) — the
 *   helper sums everything it is given. All rows must share the same `currency`.
 *
 * `excludeLastDays` / `windowDays` count the dates present in the data, not calendar days, and
 * `daysUsed` is the number of those dates left in the window.
 *
 * @param stats - v3: a {@link FullStatsItem} (uses its `.days`) or a `DaysV3Item[]`
 *   (e.g. `FullStatsItem.days`); v4: the `rows` of a `V4FullStatsResponse`.
 * @param options - {@link ComputeROASOptions}.
 * @returns {@link ROASResult}. `roas` is `null` when `spend === 0` (no ad spend) or when the
 *   window is empty.
 *
 * @see {@link PromotionModule.getAdvV4Fullstats} for the source data.
 * @example
 * ```typescript
 * // v4 — the replacement for the removed getAdvFullstats()
 * const { rows } = await sdk.promotion.getAdvV4Fullstats({
 *   advertIds: [36508180],
 *   beginDate: '2026-06-28',
 *   endDate: '2026-07-11',
 * });
 * const campaignRows = rows.filter((row) => row.advertId === 36508180);
 * const { roas, revenue, spend } = computeROAS(campaignRows); // default: exclude freshest 1 day
 * if (roas !== null) {
 *   console.log(`ROAS ${roas.toFixed(2)}x (spent ${spend} RUB, earned ${revenue} RUB)`);
 * }
 * ```
 * @example
 * ```typescript
 * // v3 — a campaign saved from /adv/v3/fullstats before 9.0.0 removed getAdvFullstats()
 * declare const savedCampaign: FullStatsItem;
 * const { roas } = computeROAS(savedCampaign);
 * ```
 *
 * @public
 */
export function computeROAS(stats: ROASStatsInput, options?: ComputeROASOptions): ROASResult {
  const excludeLastDays = options?.excludeLastDays ?? 1;
  const windowDays = options?.windowDays;

  const rows: readonly (DaysV3Item | V4FullStatsRow)[] = Array.isArray(stats) ? stats : stats.days;
  const sorted = toDayTotals(rows);

  const excludedDays = Math.max(0, Math.min(excludeLastDays, sorted.length));
  let window = sorted.slice(0, sorted.length - excludedDays);

  if (windowDays != null && windowDays >= 0) {
    window = window.slice(Math.max(0, window.length - windowDays));
  }

  let spend = 0;
  let revenue = 0;
  for (const d of window) {
    spend += d.spend;
    revenue += d.revenue;
  }

  return {
    roas: spend > 0 ? revenue / spend : null,
    revenue,
    spend,
    daysUsed: window.length,
    excludedDays,
  };
}

[Wildberries API TypeScript SDK](../modules.md) / computeROAS

# Function: computeROAS()

```ts
function computeROAS(stats: ROASStatsInput, options?: ComputeROASOptions): ROASResult;
```

Defined in: [utils/roas.ts:174](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/roas.ts#L174)

Compute ROAS (Return on Ad Spend) from WB fullstats per-day data (v3 or v4).

**Semantics** (confirmed empirically against a live cabinet, task-136 AC#1):
- `sum` = ad spend (Затраты) — proportional to `clicks × cpc`, same-day.
- `sum_price` (v3) / `sumPrice` (v4) = order revenue (Сумма заказов) — attributed to the click day.

**ROAS = Σ(revenue) / Σ(spend)** over a rolling window.

**Why exclude the freshest day**: WB's revenue finalization lags ~1-2 days, so the
most recent day undercounts revenue → same-day ROAS is a known footgun (Q6). The default
`excludeLastDays: 1` drops it. (0-rev-on-clicked-days is mostly genuine zero-conversion,
not lag — but the freshest day is where the undercount concentrates.)

**Input shapes**
- v3 ([FullStatsItem](../-internal-/interfaces/FullStatsItem.md) or `DaysV3Item[]`, from the deprecated `getAdvFullstats()`): one
  row per day, used as is.
- v4 (`V4FullStatsRow[]`, from `getAdvV4Fullstats()` — the only shape left after WB disables
  v3 on 2027-02-08): the rows are flat (campaign × item × date × placement × conversion type),
  so rows sharing a `date` are folded into one day before the window is applied. Spend is the
  Σ `sum` of the `direct` rows (WB populates `sum` on those only); revenue is the Σ `sumPrice`
  of every row. Pass the rows of ONE campaign (and, for a per-item figure, ONE `nmId`) — the
  helper sums everything it is given. All rows must share the same `currency`.

`excludeLastDays` / `windowDays` count the dates present in the data, not calendar days, and
`daysUsed` is the number of those dates left in the window.

## Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `stats` | [`ROASStatsInput`](../type-aliases/ROASStatsInput.md) | v3: a [FullStatsItem](../-internal-/interfaces/FullStatsItem.md) (uses its `.days`) or a `DaysV3Item[]` (e.g. `FullStatsItem.days`); v4: the `rows` of a `V4FullStatsResponse`. |
| `options?` | [`ComputeROASOptions`](../interfaces/ComputeROASOptions.md) | [ComputeROASOptions](../interfaces/ComputeROASOptions.md). |

## Returns

[`ROASResult`](../interfaces/ROASResult.md)

[ROASResult](../interfaces/ROASResult.md). `roas` is `null` when `spend === 0` (no ad spend) or when the
  window is empty.

## See

[PromotionModule.getAdvV4Fullstats](../classes/PromotionModule.md#getadvv4fullstats) for the source data.

## Examples

```typescript
// v4 — the replacement for the deprecated getAdvFullstats()
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [36508180],
  beginDate: '2026-06-28',
  endDate: '2026-07-11',
});
const campaignRows = rows.filter((row) => row.advertId === 36508180);
const { roas, revenue, spend } = computeROAS(campaignRows); // default: exclude freshest 1 day
if (roas !== null) {
  console.log(`ROAS ${roas.toFixed(2)}x (spent ${spend} RUB, earned ${revenue} RUB)`);
}
```

```typescript
// v3 — deprecated, disabled by WB on 2027-02-08
const stats = await sdk.promotion.getAdvFullstats({
  ids: '36508180',
  beginDate: '2026-06-28',
  endDate: '2026-07-11',
});
const { roas } = computeROAS(stats[0]);
```

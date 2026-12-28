---
title: Tracking Promotion Channels with Substitute Articles
description: Reconcile external marketing spend against settled revenue using the Wildberries finance report substitute article fields. Production-grade aggregation pattern for finance teams, BI tools, and platform operators.
layout: doc
keywords:
  - wildberries SDK
  - marketing ROI
  - promotion tracking
  - substitute articles
  - подменные артикулы
  - finance reconciliation
  - podmenniye artikuly
  - sale_price_affiliated_discount_prc
  - article_substitution
---

# Tracking Promotion Channels with Substitute Articles

> **Use case**: Finance reconciliation. After-the-fact attribution of settled revenue to specific external marketing campaigns using substitute article IDs from the Wildberries financial report.

::: warning v5 endpoint removed in v4.0.0
The examples below use the v1 replacement `getSalesReportsDetailed()`, which returns the same substitute article data (`articleSubstitution`, `salePriceAffiliatedDiscountPrc`) in camelCase with string money amounts. The deprecated v5 `getSupplierReportDetailByPeriod()` endpoint was **removed in SDK v4.0.0** (WB disabled it 2026-07-15) — see the [v5→v1 migration guide](/guides/migration-finance-reports-v5-to-v1) for the complete field mapping.
:::
>
> **Not for**: Real-time marketing analytics. If you need live campaign metrics during a campaign, use the analytics module's search query data (`includeSubstitutedSKUs` parameter on `createSearchReportReport`) — that's the marketing-team-facing tool. This guide is for finance teams matching marketing spend to actual paid revenue *after* the reporting period closes.

**Target audience**: Finance engineers, BI tool builders, platform operators serving multiple Wildberries sellers.

**Prerequisites**: SDK 7.x, Personal or Service token with finance access, Node.js ≥20.

**Estimated reading time**: 10 minutes.

**Since**: SDK v3.7.0 (v1 finance reports)

---

## What is a substitute article?

A **substitute article** (Russian: *подменный артикул*, transliterated: *podmenniy artikul*) is an alternate product identifier you create in the Wildberries seller portal under *Рост продаж → Подменные артикулы*. Each substitute article points to one of your real products but is shown to buyers under a different ID — and you can attach a dedicated discount (3%–50%) on top of your existing seller discount.

You use substitute articles to **route external marketing campaigns through unique identifiers**. Instead of pointing every Instagram post, blog feature, and influencer collaboration to the same product URL, you create one substitute article per campaign and link each campaign to its own ID. When a customer eventually buys, the substitute article ID is recorded in the financial report — and you can attribute the sale (and the discount) back to the specific marketing channel that drove it.

This feature was added by Wildberries on **2026-04-06** ([news id=11270](https://seller.wildberries.ru/news-v2/news-details?id=11270)).

## How the data flows

```mermaid
flowchart LR
    A[Marketing Channel<br/>e.g. Instagram campaign] -->|routes via| B[Substitute Article<br/>ID: SUB-IG-001]
    B -->|customer purchases| C[Wildberries order]
    C -->|recorded in| D[Finance Report Row<br/>articleSubstitution: 'SUB-IG-001'<br/>salePriceAffiliatedDiscountPrc: 10]
    D -->|fetched by SDK| E[sdk.finances.<br/>getSalesReportsDetailed]
    E -->|aggregate by ID| F[Per-Channel ROI<br/>revenue, qty, discount, payout]
```

The SDK exposes the `articleSubstitution` and `salePriceAffiliatedDiscountPrc` fields on `SalesReportDetailedItem`. You fetch the report, filter to rows where a substitute article was used, group by ID, and aggregate.

---

## SDK fields

After installing SDK 7.x, the following optional fields are available on every `SalesReportDetailedItem` returned by `sdk.finances.getSalesReportsDetailed()`:

| Field | Type | Description |
|-------|------|-------------|
| `articleSubstitution` | `string` | Substitute article ID. Empty string `""` means no substitute article was used for this transaction. |
| `salePriceAffiliatedDiscountPrc` | `number` | Substitute article discount applied, as a percentage (e.g. `10` for 10%). |
| `salePriceWholesaleDiscountPrc` | `number` | Wholesale business discount, as a percentage. Currently always `0` until WB launches the progressive wholesale discount tool — see [news id=11226](https://seller.wildberries.ru/news-v2/news-details?id=11226). |
| `agencyVat` | removed | **Removed in 9.0.0.** It was the tax agent VAT withholding as a percent (sellers from Kyrgyzstan only); WB stopped returning it on 2027-02-02. Use `agencyVatAmount` (withheld amount, string money, `parseMoneyAmount()`). Not a rename: percent vs amount. |
| `agencyVatAmount` | `string` | Tax agent VAT withheld, an amount (string money, read with `parseMoneyAmount()`). Reports for 2027-01-01 onward, sellers from China, Kyrgyzstan, the UAE, Tajikistan, Turkey and Uzbekistan; `undefined` otherwise. |

## Production-grade aggregation pattern

The example below is intentionally written to handle real-world scale — multiple substitute articles, thousands of report rows, and the empty state. It uses **inline `reduce`** for aggregation rather than `Object.groupBy()` because the SDK supports Node 20 (where `Object.groupBy()` is unavailable).

Include `getFullRealizationReport` and `amount` from the [realization report guide](./realization-report.md) to read every page and check amounts. This example groups RUB sale rows. Reconcile returns and adjustments separately.

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

interface ChannelAggregate {
  substituteArticleId: string;
  totalRevenueRub: number;
  totalQuantity: number;
  totalPayoutRub: number;
  averageDiscountPercent: number;
  saleRowCount: number;
}

async function reconcileSubstituteArticles(
  sdk: WildberriesSDK,
  dateFrom: string,
  dateTo: string
): Promise<ChannelAggregate[]> {
  // 1. Fetch all detail rows for the period (v1 endpoint — money fields are strings)
  const rows = await getFullRealizationReport(sdk, dateFrom, dateTo);

  // 2. Filter to rows that came through a substitute article
  const substituteRows = rows.filter(
    (row) => {
      if (!row.articleSubstitution) return false;
      if (!row.sellerOperName) throw new Error('Missing operation');
      return row.sellerOperName === 'Продажа';
    }
  );

  // 3. Handle empty state explicitly so consumers don't think the SDK is broken
  if (substituteRows.length === 0) {
    console.log(
      `No substitute article sale rows found between ${dateFrom} and ${dateTo}. ` +
        'This is expected if no marketing campaigns ran through substitute articles in this period.'
    );
    return [];
  }

  // 4. Group by substitute article ID using inline reduce (Node 20-compatible)
  type Bucket = {
    revenueSum: number;
    quantitySum: number;
    payoutSum: number;
    discountSum: number;
    count: number;
  };

  const buckets = substituteRows.reduce<Record<string, Bucket>>((acc, row) => {
    const key = row.articleSubstitution!;
    if (!acc[key]) {
      acc[key] = { revenueSum: 0, quantitySum: 0, payoutSum: 0, discountSum: 0, count: 0 };
    }
    if (row.currency !== 'RUB' || row.quantity == null || row.salePriceAffiliatedDiscountPrc == null) {
      throw new Error('Check currency, quantity and discount');
    }
    acc[key].revenueSum += amount(row.retailAmount);
    acc[key].quantitySum += row.quantity;
    acc[key].payoutSum += amount(row.forPay);
    acc[key].discountSum += row.salePriceAffiliatedDiscountPrc;
    acc[key].count += 1;
    return acc;
  }, Object.create(null) as Record<string, Bucket>);

  // 5. Convert buckets to a sorted aggregate list
  return Object.entries(buckets)
    .map(([id, bucket]) => ({
      substituteArticleId: id,
      totalRevenueRub: bucket.revenueSum,
      totalQuantity: bucket.quantitySum,
      totalPayoutRub: bucket.payoutSum,
      averageDiscountPercent: bucket.discountSum / bucket.count,
      saleRowCount: bucket.count,
    }))
    .sort((a, b) => b.totalRevenueRub - a.totalRevenueRub);
}

// Usage
const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });
const channels = await reconcileSubstituteArticles(sdk, '2026-04-01', '2026-04-30');

console.table(channels);
// ┌─────────┬──────────────────────┬────────────────┬──────────────┬──────────────┬─────────────────────────┬──────────────┐
// │ (index) │ substituteArticleId  │ totalRevenueRub│ totalQuantity│ totalPayoutRub│ averageDiscountPercent  │  saleRowCount  │
// ├─────────┼──────────────────────┼────────────────┼──────────────┼──────────────┼─────────────────────────┼──────────────┤
// │    0    │   'SUB-IG-001'       │     54_300     │      36      │    46_155    │           10            │      36      │
// │    1    │   'SUB-BLOG-002'     │     21_800     │      14      │    18_530    │            5            │      14      │
// │    2    │   'SUB-INFLUENCER-3' │      8_900     │       6      │     7_565    │           15            │       6      │
// └─────────┴──────────────────────┴────────────────┴──────────────┴──────────────┴─────────────────────────┴──────────────┘
```

## Mapping substitute article IDs to marketing channels

The SDK returns the raw substitute article ID. Mapping that ID back to a human-readable marketing channel is something you do **outside the SDK** — typically a small lookup table you maintain alongside your campaign records:

```typescript
const channelLabels: Record<string, string> = {
  'SUB-IG-001': 'Instagram — April spring collection campaign',
  'SUB-BLOG-002': 'Tech blog feature — March 28',
  'SUB-INFLUENCER-3': 'Influencer collab — Anna K.',
};

const labeled = channels.map((c) => ({
  ...c,
  channel: channelLabels[c.substituteArticleId] ?? '(unmapped)',
}));
```

When you create a substitute article in the seller portal, record both the ID and the campaign metadata in your own system at the same time. The SDK has no view into your campaign-management side, so this mapping is your responsibility.

## Complementary data sources

Use `includeSubstitutedSKUs` to include substitute articles in search analytics. The method returns a report directly. Use finance rows for sale attribution.

```typescript
const search = await sdk.analytics.createSearchReportReport({
  currentPeriod: { start: '2026-12-01', end: '2026-12-07' },
  positionCluster: 'all',
  orderBy: { field: 'openCard', mode: 'desc' },
  includeSubstitutedSKUs: true,
  includeSearchTexts: true,
  limit: 10,
  offset: 0,
});
console.log(search.data.groups ?? []);
```

Available analytics methods that support substitute article filtering: `createSearchReportReport`, `createTableGroup`, `createTableDetail`. See the [Search Queries Analytics guide](/guides/search-queries-analytics) for the full workflow.

The two views serve different audiences:

| View | Module | Use case | Audience |
|------|--------|----------|----------|
| Search query telemetry | `analytics` (since v3.4.0) | Did customers find the product via substitute article? | Marketing team, real-time |
| Sale attribution | `finances` (this guide, since v3.7.0) | Which sales came from which substitute article? | Finance team, after settlement |

## Caveats

- **Substitute article disablement**: Wildberries allows sellers to disable substitute articles, and once disabled they cannot be re-enabled. Whether the `articleSubstitution` field remains populated in **historical** finance reports after disablement is not yet verified — assume it persists (typical Wildberries archival behavior) but verify before relying on it for long-term analysis.
- **No management API**: As of 2026-04-08 there is no public Wildberries API for creating, listing, or disabling substitute articles. This must be done in the seller portal under *Рост продаж → Подменные артикулы*. The SDK exposes the data flowing into the finance report; it does not manage the substitute articles themselves.
- **`agencyVat` was removed in 9.0.0**: it was the tax agent VAT withholding as a **percent**, returned only to sellers from Kyrgyzstan, and WB stopped returning it on 2027-02-02. Use `agencyVatAmount`, the withheld **amount** (`parseMoneyAmount(row.agencyVatAmount)`), and remove `'agencyVat'` from `fields` arrays. This is not a rename: read the amount directly instead of multiplying the percent by a base. See the [9.x migration](migration-v9.md#removed-agencyvat-sales-report-field).
- **Wholesale discount field returns 0**: `salePriceWholesaleDiscountPrc` is currently always `0`. It will populate once Wildberries launches the progressive wholesale discount tool — see [news id=11226](https://seller.wildberries.ru/news-v2/news-details?id=11226).
- **String money amounts**: The v1 endpoint returns money fields (`retailAmount`, `forPay`, etc.) as `string` to preserve kopeck precision. Always coerce with `parseMoneyAmount()` before arithmetic — never `Number()` or `+` directly.

## Rate limits

`getSalesReportsDetailed` is rate-limited to **1 request per minute per seller account**. For batch reconciliation jobs, add appropriate delays or rely on the SDK's built-in rate limiter (it will queue requests automatically).

## Related resources

- [Finance Reports v5 → v1 Migration](/guides/migration-finance-reports-v5-to-v1) — full field mapping (snake_case v5 → camelCase v1), `parseMoneyAmount` usage, and drop-in replacement examples. The examples in this guide use the v1 endpoint; the migration guide shows the v5→v1 field mapping for migrating old code.
- WB news (substitute articles, 2026-04-06): https://seller.wildberries.ru/news-v2/news-details?id=11270
- WB news (wholesale discount, 2026-04-02): https://seller.wildberries.ru/news-v2/news-details?id=11226
- WB API docs: https://dev.wildberries.ru/docs/openapi/documents-and-accounting#tag/financialReports/operation/postV1SalesReportsDetailed
- SDK Finances module reference: [/api/classes/FinancesModule](/api/classes/FinancesModule)
- SDK Analytics search queries (complementary): [Search Queries Analytics](/guides/search-queries-analytics)

---

> **🌐 Russian translation**: Deferred to a follow-up task. Consistent with prior sprint convention (sprints 4–5 deferred RU translations on all new English guides). Track via the project's localization backlog.

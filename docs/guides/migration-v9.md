# Migration Guide — v9.0.0

9.0.0 is a **major release**. It removes SDK methods whose Wildberries endpoints
are disabled, and it drops type declarations that WB never returns. Each section
names the 8.x API, why it changed, and the replacement.

**Upgrading**: every removed symbol below produces a **TypeScript compile error**
at the call site. Request quotas and transport are unchanged unless a section
says otherwise.

## DBW bulk marking results

`sdk.ordersFBW.deleteMetaBulk()` and `setSgtinBulk()` return
`Promise<DBWBulkMetaWireResponse>`. WB answers both with `api.StatusSetResponses`
(04-orders-dbw.yaml): a `requestId` and one `results[]` row per order with
`orderId`, `isError` and optional `errors[]` (`code`, `detail`).

| Method on `sdk.ordersFBW` | 8.x return declaration | 9.x return declaration |
| --- | --- | --- |
| `deleteMetaBulk` | `Promise<DBWDeleteMetaBulkResponse>` | `Promise<DBWBulkMetaWireResponse>` |
| `setSgtinBulk` | `Promise<DBWSetMetaBulkResponse>` | `Promise<DBWBulkMetaWireResponse>` |

The SDK already forwarded the WB body unchanged in 8.x, so runtime behavior is
the same. `DBWDeleteMetaBulkResponse` and `DBWSetMetaBulkResponse` (deprecated
in 8.1.0) are removed. Code that reads `orders[].success`, `orders[].error` or
top-level `errors` fails strict compilation; read `results[].isError` and the
per-row `errors` instead, and change mocks to `{ requestId, results }`.

```typescript
// 8.x
const legacy = (await sdk.ordersFBW.setSgtinBulk(request)) as unknown as DBWBulkMetaWireResponse;

// 9.x
const ids = [7, 8];
const result = await sdk.ordersFBW.setSgtinBulk({
  orders: ids.map(orderId => ({ orderId, sgtins: ['0104600000000000215ABCDEF'] })),
});
const failed = ids.filter(id => {
  const rows = result.results.filter(row => row.orderId === id);
  return rows.length !== 1 || rows[0].isError || rows[0].errors?.length;
});
if (failed.length) throw new Error(`Reconcile orders ${failed.join(', ')}`);
```

## Disabled item-rating and shadowed-products reports

WB disabled both endpoints after the 2026-07-30 shutdown, and 8.1.1 made the
methods warn once per process. 9.0.0 removes them, their rate limits and the
types only they used.

| Removed in 9.0.0 | WB endpoint | Use instead |
| --- | --- | --- |
| `sdk.analytics.getItemRating()` | `POST /api/analytics/v1/item-rating` | `sdk.analytics.getItemRatingV2()` |
| `sdk.reports.getBannedProductsShadowed()` | `GET /api/v1/analytics/banned-products/shadowed` | `sdk.analytics.getItemRatingV2({ onlyShadowedNms: true, ... })`; read `data.items[].isShadowed` |

Removed types:

- from `/analytics`: `ItemRatingRequest`, `ItemRatingResponse`,
  `ItemRatingResponseWrapper`, `ItemRatingFloatMetric`,
  `DistributionFeedbackRating`, `TableItemBaseCommon`,
  `DistributionTableIndicators`, `DistributionTableItem`;
- from `/reports`: `BannedProductsShadowedResponse`, `BannedProductShadowedItem`.

The v2 request renames `isNotIncludeNMsWithoutSales` to
`isNotIncludeNmsWithoutSales`, and the rows move from `data.cards` to
`data.items`. The [Item Rating v1 → v2 guide](./migration-item-rating-v2.md)
has before-and-after examples.

```typescript
const hidden = await sdk.analytics.getItemRatingV2({
  currentPeriod: { start: '2026-07-01', end: '2026-07-18' },
  onlyShadowedNms: true,
  orderBy: { field: 'feedbackCount', mode: 'desc' },
  offset: 0,
});
for (const item of hidden.data.items) console.log(item.nmId, item.isShadowed);
```

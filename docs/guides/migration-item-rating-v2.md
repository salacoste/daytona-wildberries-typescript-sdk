# Item Rating v1 → v2 migration

Wildberries disabled both of these endpoints (shutdown date **2026-07-30**). On 2026-12-25 the
shadowed report answered `404 This method is deprecated`, and the v1 item-rating route was no
longer in the WB analytics schema. SDK 8.x logs a once-per-process warning when either method is
called. SDK 9.0.0 removes `analytics.getItemRating()`, `reports.getBannedProductsShadowed()` and
their v1-only types:

- `POST /api/analytics/v1/item-rating`
- `GET /api/v1/analytics/banned-products/shadowed`

Use `sdk.analytics.getItemRatingV2()` (`POST /api/analytics/v2/item-rating`) for both
item-rating analytics and catalog-hidden product reporting.

## Item-rating migration

```typescript
// sdk-call-check: historical
// Before: v1 (removed in 9.0.0)
const v1 = await sdk.analytics.getItemRating({
  currentPeriod: { start: '2026-07-01', end: '2026-07-18' },
  isNotIncludeNMsWithoutSales: true,
  orderBy: { field: 'feedbackCount', mode: 'desc' },
  offset: 0,
});
console.log(v1.data.cards);
```

```typescript
// After: v2
const v2 = await sdk.analytics.getItemRatingV2({
  currentPeriod: { start: '2026-07-01', end: '2026-07-18' },
  isNotIncludeNmsWithoutSales: true,
  orderBy: { field: 'feedbackCount', mode: 'desc' },
  offset: 0,
});
console.log(v2.data.items);
```

The incompatible contract changes are explicit rather than silently normalized by the SDK:

| v1 | v2 |
|---|---|
| `isNotIncludeNMsWithoutSales` | `isNotIncludeNmsWithoutSales` |
| `data.cards` | `data.items` |
| no catalog visibility field | `data.items[].isShadowed` |

## Hidden-from-catalog migration

```typescript
// sdk-call-check: historical
// Before: dedicated report endpoint (removed in 9.0.0)
const oldReport = await sdk.reports.getBannedProductsShadowed({
  sort: 'nmId',
  order: 'desc',
});
```

```typescript
// After: item-rating v2 with a visibility filter
const hiddenProducts = await sdk.analytics.getItemRatingV2({
  currentPeriod: { start: '2026-07-01', end: '2026-07-18' },
  onlyShadowedNms: true,
  orderBy: { field: 'feedbackCount', mode: 'desc' },
  offset: 0,
});

for (const item of hiddenProducts.data.items) {
  console.log(item.nmId, item.isShadowed);
}
```

The v2 endpoint allows **3 requests per minute**, with a **20-second interval** and a burst of
**3 requests** (the same limit item-rating v1 had).

## References

- [Wildberries Item Rating v2](https://dev.wildberries.ru/docs/openapi/analytics#tag/Ocenka-tovara/operation/postV2ItemRating)
- [Disabled Item Rating v1](https://dev.wildberries.ru/docs/openapi/analytics#tag/Ocenka-tovara/operation/postV1ItemRating)
- [Disabled hidden-from-catalog report](https://dev.wildberries.ru/docs/openapi/reports#tag/Zablokirovannye-kartochki/paths/~1api~1v1~1analytics~1banned-products~1shadowed/get)

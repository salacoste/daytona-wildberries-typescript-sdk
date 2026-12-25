# Migration Guide: DBS Legacy to Bulk Methods

**WB cutoff:** April 13, 2026
**Affected Module:** Orders DBS (`sdk.ordersDBS`)

## Overview

SDK v3.0.0 removed all 13 single-order DBS status and metadata methods. WB set April 13, 2026 as the API cutoff. Use bulk calls even for a single order.

## Why Migrate?

1. **Better Performance**: Process multiple orders in one API call
2. **Reduced Rate Limiting**: Fewer requests means fewer rate limit issues
3. **SDK compatibility** — Single-order methods were removed in v3.0.0
4. **Consistent Error Handling**: Bulk methods return detailed per-order results

## Method Mapping

### Status Methods

Use the release after 7.0.0 for `getStatusesBulk()`, `confirmBulk()`, `deliverBulk()` and `cancelBulk()`. These methods still accept an array of IDs. SDK 7.0.0 sends `orders` to WB. The next release corrects the field name to `ordersIds`.

| Legacy Method | Bulk Replacement | Notes |
|--------------|-----------------|-------|
| `getStatuses(orderIds)` | `getStatusesBulk(orderIds)` | Same signature |
| `confirm(orderId)` | `confirmBulk([orderId])` | Wrap in array |
| `deliver(orderId)` | `deliverBulk([orderId])` | Wrap in array |
| `receive(orderId, code)` | `receiveBulk([{orderId, code}])` | Object format |
| `reject(orderId, code)` | `rejectBulk([{orderId, code}])` | Object format |
| `cancel(orderId)` | `cancelBulk([orderId])` | Wrap in array |

### Metadata Methods

::: warning Marking reads in 7.x after 7.0.0
DBS removed `getMetaBulk()` in v4.0.0. In the 7.x release after 7.0.0, use `getMarkingDetails({ orders: ids })`. Deprecated `checkMetaValidation` keeps the 7.0.0 declaration for TypeScript compatibility. Reading top-level `metaDetails` is unsafe because WB does not guarantee it. Both methods return the WB body unchanged.

SDK 7.0.0 sent `orders`. Both reads now send `ordersIds` for 1–1000 IDs. In 8.x use the strictly typed `checkMetaValidation({ orders: ids })` with the same nested response path. The response includes `requestId` and `orders`. For each `orderId`, check `isError` and optional `errors`. Each entry in `orders[].metaDetails[]` has a `key`, a `value` (string or `null`) and a `decision` string. Review the decision for each key. Keep marking values out of logs.
:::

| Legacy Method | Bulk Replacement | Notes |
|--------------|-----------------|-------|
| `getMeta(orderId)` | `getMarkingDetails({ orders: [orderId] })` | Request object format |
| `deleteMeta(orderId, key)` | `deleteMetaBulk({ orders: [orderId], key })` | Request object format |
| `setSgtin(orderId, sgtins)` | `setSgtinBulk({ orders: [{ orderId, sgtins }] })` | Nested object format |
| `setUin(orderId, uin)` | `setUinBulk({ orders: [{ orderId, uin }] })` | Nested object format |
| `setImei(orderId, imei)` | `setImeiBulk({ orders: [{ orderId, imei }] })` | Nested object format |
| `setGtin(orderId, gtin)` | `setGtinBulk({ orders: [{ orderId, gtin }] })` | Nested object format |
| `setCustomsDeclaration(orderId, cd)` | `setCustomsDeclarationBulk({ orders: [{ orderId, customsDeclaration }] })` | Nested object format |

### Rate Limit Differences

In the release after 7.0.0, `getMarkingDetails()`, `checkMetaValidation()` and `deleteMetaBulk()` share the [DBS marking quota](/guides/orders-dbs-getting-started#rate-limit-tiers) of 150/min per client by default (400 ms refill, burst 20). Each HTTP 4XX costs 10 requests. Coordinate separate clients for the same seller profile.

| Tier | Legacy Methods | Bulk Methods | RPM | Interval |
|------|---------------|-------------|-----|----------|
| **T1** | `getStatuses` | `getStatusesBulk` | 300 | 200ms |
| **T2** | `confirm`, `deliver`, `receive`, `reject`, `cancel` | `confirmBulk`, `deliverBulk`, `receiveBulk`, `rejectBulk`, `cancelBulk` | 60 | 1s |
| **T3** | `getMeta`, `deleteMeta` | `getMarkingDetails`, `checkMetaValidation`, `deleteMetaBulk` | 150 | 400ms |
| **T4** | `setSgtin`, `setUin`, `setImei`, `setGtin`, `setCustomsDeclaration` | `setSgtinBulk`, `setUinBulk`, `setImeiBulk`, `setGtinBulk`, `setCustomsDeclarationBulk` | 500 | 120ms |

**Example**: Processing 100 orders with IMEI metadata requires 100 T4 calls with legacy `setImei()`, but only 1 T4 call with `setImeiBulk()`.

> For status changes, a `409 Conflict` counts as 10 requests.

## Migration Examples

### Status Retrieval

**Before (Legacy):**
```typescript
// sdk-call-check: historical
const statuses = await sdk.ordersDBS.getStatuses([orderId1, orderId2]);
statuses.orders?.forEach(order => {
  console.log(`Order ${order.id}: ${order.supplierStatus}`);
});
```

**After (Bulk):**
```typescript
const statuses = await sdk.ordersDBS.getStatusesBulk([orderId1, orderId2]);
statuses.orders?.forEach(order => {
  console.log(`Order ${order.orderId}: ${order.supplierStatus}`);
  if (order.errors?.length) {
    console.error('Errors:', order.errors);
  }
});
```

### Confirm Order

**Before (Legacy):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.confirm(orderId);
```

**After (Bulk):**
```typescript
const result = await sdk.ordersDBS.confirmBulk([orderId]);
const orderResult = result.results?.[0];
if (orderResult?.isError) {
  console.error('Failed:', orderResult.errors);
} else {
  console.log('Confirmed successfully');
}
```

### Deliver Order

**Before (Legacy):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.deliver(orderId);
```

**After (Bulk):**
```typescript
const result = await sdk.ordersDBS.deliverBulk([orderId]);
// Handle result.results for each order
```

### Receive Order (with verification code)

**Before (Legacy):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.receive(orderId, '1234');
```

**After (Bulk):**
```typescript
const result = await sdk.ordersDBS.receiveBulk([
  { orderId: orderId, code: '1234' }
]);
// Handle result.results for each order
```

### Reject Order (with verification code)

**Before (Legacy):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.reject(orderId, '1234');
```

**After (Bulk):**
```typescript
const result = await sdk.ordersDBS.rejectBulk([
  { orderId: orderId, code: '1234' }
]);
// Handle result.results for each order
```

### Cancel Order

**Before (Legacy):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.cancel(orderId);
```

**After (Bulk):**
```typescript
const result = await sdk.ordersDBS.cancelBulk([orderId]);
// Handle result.results for each order
```

### Get Metadata

**Before (Legacy):**
```typescript
// sdk-call-check: historical
const meta = await sdk.ordersDBS.getMeta(orderId);
const hasImei = Boolean(meta.meta?.imei?.value);
```

**After (Bulk):**
```typescript
// Unreleased after 7.0.0
const { orders } = await sdk.ordersDBS.getMarkingDetails({ orders: [orderId] });
const order = orders.find(item => item.orderId === orderId);
if (order && !order.isError) {
  const imeiChecks = order.metaDetails.filter(detail => detail.key === 'imei');
  const pending = imeiChecks.some(detail => detail.decision === 'pending');
}
```

### Set IMEI

**Before (Legacy):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.setImei(orderId, '123456789012345');
```

**After (Bulk):**
```typescript
const result = await sdk.ordersDBS.setImeiBulk({
  orders: [{ orderId, imei: '123456789012345' }]
});
```

### Set SGTIN

**Before (Legacy):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.setSgtin(orderId, ['01046012345678900421abc123']);
```

**After (Bulk):**
```typescript
const result = await sdk.ordersDBS.setSgtinBulk({
  orders: [{ orderId, sgtins: ['01046012345678900421abc123'] }]
});
```

### Set UIN / GTIN / Customs Declaration

**Before (Legacy):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.setUin(orderId, '1234567890123456');
await sdk.ordersDBS.setGtin(orderId, '1234567890123');
await sdk.ordersDBS.setCustomsDeclaration(orderId, '10130030/010123/0000001');
```

**After (Bulk):**
```typescript
await sdk.ordersDBS.setUinBulk({
  orders: [{ orderId, uin: '1234567890123456' }]
});

await sdk.ordersDBS.setGtinBulk({
  orders: [{ orderId, gtin: '1234567890123' }]
});

await sdk.ordersDBS.setCustomsDeclarationBulk({
  orders: [{ orderId, customsDeclaration: '10130030/010123/0000001' }]
});
```

### Delete Metadata

**Before (Legacy):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.deleteMeta(orderId, 'imei');
```

**After (Bulk):**
```typescript
const result = await sdk.ordersDBS.deleteMetaBulk({
  orders: [orderId],
  key: 'imei'
});
```

## Processing Multiple Orders

The main advantage of bulk methods is processing multiple orders efficiently:

```typescript
// Process all pending orders at once
const orderIds = pendingOrders.map(o => o.id);

// Confirm all orders in one API call
const confirmResult = await sdk.ordersDBS.confirmBulk(orderIds);

// Check results for each order
confirmResult.results?.forEach(result => {
  if (result.isError) {
    console.error(`Order ${result.orderId} failed:`, result.errors);
  } else {
    console.log(`Order ${result.orderId} confirmed`);
  }
});
```

## Processing Multiple Orders with Metadata

The bulk metadata methods allow you to handle metadata for many orders in a single call, replacing loops of single-order calls:

```typescript
// sdk-call-check: historical
// BEFORE: N API calls for N orders (legacy, deprecated)
for (const order of orders) {
  const meta = await sdk.ordersDBS.getMeta(order.id);
  if (!meta.meta?.imei?.value && order.requiredMeta?.includes('imei')) {
    await sdk.ordersDBS.setImei(order.id, lookupImei(order.id));
  }
}
```

```typescript
// Unreleased after 7.0.0, one read per batch of 1–1000 IDs
const orderIds = orders.map(o => o.id);
const { orders: checked } = await sdk.ordersDBS.getMarkingDetails({ orders: orderIds });
const needsImei = checked
  .filter(order => !order.isError && order.metaDetails.some(
    detail => detail.key === 'imei' && detail.decision === 'required'
  ))
  .map(order => order.orderId);
```

## Error Handling Changes

### Legacy Error Handling
```typescript
// sdk-call-check: historical
try {
  await sdk.ordersDBS.confirm(orderId);
} catch (error) {
  // Error thrown for the entire operation
  console.error('Failed to confirm:', error);
}
```

### Bulk Error Handling
```typescript
const result = await sdk.ordersDBS.confirmBulk([orderId1, orderId2]);

// Check each order's result individually
result.results?.forEach(orderResult => {
  if (orderResult.isError) {
    // Per-order error information
    orderResult.errors?.forEach(err => {
      console.error(`Order ${orderResult.orderId}: ${err.code} - ${err.detail}`);
    });
  }
});
```

## Response Structure Changes

### Legacy Response
```typescript
interface GetStatusResponseLegacy {
  orders?: {
    id?: number;
    supplierStatus?: string;
    wbStatus?: string;
  }[];
}
```

### Bulk Response
```typescript
interface GetStatusInfoResponse {
  orders?: {
    orderId?: number;          // Changed from 'id'
    supplierStatus?: string;
    wbStatus?: string;
    errors?: {                 // New: per-order errors
      code?: number;
      detail?: string;
    }[];
  }[];
}
```

## Migration Checklist

### Status Methods
- [ ] Identify all uses of `getStatuses()` → Replace with `getStatusesBulk()`
- [ ] Identify all uses of `confirm()` → Replace with `confirmBulk()`
- [ ] Identify all uses of `deliver()` → Replace with `deliverBulk()`
- [ ] Identify all uses of `receive()` → Replace with `receiveBulk()`
- [ ] Identify all uses of `reject()` → Replace with `rejectBulk()`
- [ ] Identify all uses of `cancel()` → Replace with `cancelBulk()`

### Metadata Methods
- [ ] Replace `getMeta()` and `getMetaBulk()` with `getMarkingDetails()` and review decisions per identifier.
- [ ] Identify all uses of `deleteMeta()` → Replace with `deleteMetaBulk()`
- [ ] Identify all uses of `setSgtin()` → Replace with `setSgtinBulk()`
- [ ] Identify all uses of `setUin()` → Replace with `setUinBulk()`
- [ ] Identify all uses of `setImei()` → Replace with `setImeiBulk()`
- [ ] Identify all uses of `setGtin()` → Replace with `setGtinBulk()`
- [ ] Identify all uses of `setCustomsDeclaration()` → Replace with `setCustomsDeclarationBulk()`

### Verification
- [ ] Update error handling to check per-order results
- [ ] Update response parsing for new field names (`orderId` vs `id`)
- [ ] Test with production-like data
- [ ] Remove deprecated method calls

## Timeline

| Date | Action |
|------|--------|
| January 14, 2026 | Bulk methods available |
| February 7, 2026 | SDK v3.0.0 removed single-order calls |
| April 1, 2026 | Recommended completion date |
| **April 13, 2026** | **WB cutoff for legacy endpoints** |

## Support

If you encounter issues during migration:

1. Check the [DBS API documentation](https://dev.wildberries.ru/openapi/orders-dbs)
2. Review the SDK examples in `examples/orders-dbs-*.ts`
3. Open an issue on [GitHub](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)

## See Also

- [DBS Core Workflow Example](../../examples/orders-dbs-core-workflow.ts)
- [DBS B2B Example](../../examples/orders-dbs-b2b.ts)
- [Official WB DBS API Docs](https://dev.wildberries.ru/openapi/orders-dbs)

## Related Migration Guides

- [Migration v3.0 - Complete Guide](/guides/migration-v3) — all breaking changes in v3.0.0
- [Finance Reports v5 → v1 Migration](/guides/migration-finance-reports-v5-to-v1) — migrate from the retired v5 API
- [Type 8 → Type 9 Campaign Migration](/guides/migration-type8-to-type9) — Promotion module campaign migration
- [Migration v2.7 - Analytics v3 Sales Funnel](/guides/migration-v2.7-analytics-v3) — Analytics module v3 endpoint migration

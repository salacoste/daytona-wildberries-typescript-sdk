# Migration Guide: In-Store Pickup Single-Order to Batch API

**Since:** v3.17.0
**Affected Module:** In-Store Pickup (`sdk.inStorePickup`)

## Overview

Wildberries shut down the single-order click-and-collect endpoints under
`/api/v3/click-collect/orders/{orderId}/*` (PATCH / PUT / DELETE / GET). They were
replaced by **batch** `POST /api/marketplace/v3/click-collect/*` endpoints that
operate on up to 1000 assembly orders per request.

SDK **v3.17.0** introduced 12 batch methods and kept the single-order methods as deprecated compatibility shims. **v4.0.0 removed all 12 shims**. Use the “New batch method” column below, even for one order. See the [v4 migration guide](/guides/migration-v4).

## Why Migrate?

1. **The old URLs are dead.** Each batch method sends a `POST` request.
2. **Better performance.** Process up to 1000 orders in one API call.
3. **Reduced rate-limit pressure.** Fewer requests = fewer rate-limit hits.
4. **Per-order results.** Batch status setters return
   `{requestId, results:[{orderId, isError, errors?}]}` so you can detect
   partial failures instead of guessing from a thrown error.

## Backward Compatibility (Option C — compat shims)

In v3.17.0 and v3.18.0, each shim warned once per process. Eleven shims passed a single order to a batch method. `createOrdersStatus` forwarded the entire `data.orders` array to `getStatusesBulk`. The two read methods (`getOrdersMeta`, `createOrdersStatus`) mapped the result back to the original response shape.

## Method Mapping

### Status Methods

| Legacy (deprecated shim) | New batch method | Endpoint | Request |
|---|---|---|---|
| `updateOrdersConfirm(orderId)` | `confirmBulk(orderIds)` | `…/status/confirm` | `{ordersIds}` |
| `updateOrdersPrepare(orderId)` | `prepareBulk(orderIds)` | `…/status/prepare` | `{ordersIds}` |
| `updateOrdersReceive(orderId)` | `receiveBulk(orderIds)` | `…/status/receive` | `{ordersIds}` |
| `updateOrdersReject(orderId)` | `rejectBulk(orderIds)` | `…/status/reject` | `{ordersIds}` |
| `updateOrdersCancel(orderId)` | `cancelBulk(orderIds)` | `…/status/cancel` | `{ordersIds}` |
| `createOrdersStatus({orders})` | `getStatusesBulk(orderIds)` | `…/status/info` | `{ordersIds}` |

> **Important difference from DBS:** pickup `receive` / `reject` take **no
> passcodes** — only `{ordersIds: number[]}`. (DBS receive/reject require a
> per-order confirmation code.)

### Metadata Methods

| Legacy (deprecated shim) | New batch method | Endpoint | Request |
|---|---|---|---|
| `getOrdersMeta(orderId)` | `checkMetaValidation([orderId])` | `…/meta/details` | `number[]` |
| `deleteOrdersMeta(orderId,{key})` | `deleteMetaBulk({key,ordersIds})` | `…/meta/delete` | `DeleteMetaBulkRequest` |
| `updateMetaSgtin(orderId,data)` | `setSgtinBulk({orders})` | `…/meta/sgtin` | `SetSgtinBulkRequest` |
| `updateMetaUin(orderId,data)` | `setUinBulk({orders})` | `…/meta/uin` | `SetUinBulkRequest` |
| `updateMetaImei(orderId,data)` | `setImeiBulk({orders})` | `…/meta/imei` | `SetImeiBulkRequest` |
| `updateMetaGtin(orderId,data)` | `setGtinBulk({orders})` | `…/meta/gtin` | `SetGtinBulkRequest` |

`getMetaBulk({ ordersIds })` and `checkMetaValidation(ordersIds)` read the same
nested response. In 7.x, use `checkMetaValidation` for marking values and
decisions. See the [7.x examples and proposed type migration](/guides/sdk-type-migration-next-major#pickup-marking-details).

## Rate Limits

In the release after 7.0.0, both marking reads and the deletion share a burst and
any 429 cooldown on the same SDK client. Each HTTP 4xx costs **10 requests** against
that quota. Status methods and marking setters each have their own limits and
charge 10 requests for a 409.

| Bucket | Methods | RPM | Interval | Burst |
|---|---|---|---|---|
| Status write | `confirmBulk`, `prepareBulk`, `receiveBulk`, `rejectBulk`, `cancelBulk` | 100 | 600ms | 20 |
| Status info | `getStatusesBulk` | 150 | 400ms | 20 |
| Shared marking reads and deletions | `getMetaBulk`, `checkMetaValidation`, `deleteMetaBulk` | 150 | 400ms | 20 |
| Meta set | `setSgtinBulk`, `setUinBulk`, `setImeiBulk`, `setGtinBulk` | 20 | 3s | 500 |

## Migration Examples

### Confirm order

**Before (v3.17.0–v3.18.0 shim):**
```typescript
// sdk-call-check: historical
await sdk.inStorePickup.updateOrdersConfirm(orderId);
```

**After (batch):**
```typescript
const result = await sdk.inStorePickup.confirmBulk([orderId]);
const r = result.results[0];
if (r.isError) {
  console.error(`Order ${r.orderId} failed:`, r.errors);
}
```

### Get statuses

**Before:**
```typescript
// sdk-call-check: historical
const statuses = await sdk.inStorePickup.createOrdersStatus({ orders: [orderId] });
statuses.orders?.forEach(o => console.log(o.id, o.supplierStatus, o.wbStatus));
```

**After:**
```typescript
const statuses = await sdk.inStorePickup.getStatusesBulk([orderId]);
statuses.orders.forEach(o => {
  console.log(o.orderId, o.supplierStatus, o.wbStatus);
  if (o.errors?.length) console.error('Errors:', o.errors);
});
```

> Note the field rename in the batch response: `id` → `orderId`. The deprecated
> `createOrdersStatus` shim mapped `orderId` back to `id` for you.

### Get metadata

**Before:**
```typescript
// sdk-call-check: historical
const meta = await sdk.inStorePickup.getOrdersMeta(orderId);
const imei = meta.meta?.imei?.value;
```

**After (7.x):**
```typescript
const { orders } = await sdk.inStorePickup.checkMetaValidation([orderId]);
const order = orders.find(item => item.orderId === orderId);
if (!order || order.isError) throw new Error('Cannot read markings');
for (const detail of order.metaDetails.filter(item => item.key === 'imei')) {
  console.log(detail.decision, detail.value != null);
}
```

The flat `OrderMetaV2` fields in the 7.x `getMetaBulk` declaration are historical.
WB supplies `metaDetails` entries. The SDK passes them through unchanged.

### Set SGTIN / UIN / IMEI / GTIN

**Before:**
```typescript
// sdk-call-check: historical
await sdk.inStorePickup.updateMetaSgtin(orderId, { sgtins: ['01046012345678900421abc123'] });
await sdk.inStorePickup.updateMetaImei(orderId, { imei: '123456789012345' });
```

**After:**
```typescript
await sdk.inStorePickup.setSgtinBulk({
  orders: [{ orderId, sgtins: ['01046012345678900421abc123'] }],
});
await sdk.inStorePickup.setImeiBulk({
  orders: [{ orderId, imei: '123456789012345' }],
});
```

### Delete metadata

**Before:**
```typescript
// sdk-call-check: historical
await sdk.inStorePickup.deleteOrdersMeta(orderId, { key: 'imei' });
```

**After:**
```typescript
await sdk.inStorePickup.deleteMetaBulk({ key: 'imei', ordersIds: [orderId] });
```

> The `key` field is now typed as the enum
> `'imei' | 'uin' | 'gtin' | 'sgtin' | 'customsDeclaration'` on the batch
> method. The deprecated shim accepted a plain `string` for backward
> compatibility.

## B2B / Meta-Validation Callout

For **B2B** orders, WB requires marking-metadata validation before transitioning
to `prepare`. Before calling `prepareBulk`, run a pre-flight. In this example,
`markingsApproved` is your own decision policy for the order.

```typescript
const validation = await sdk.inStorePickup.checkMetaValidation([orderId]);
const checked = validation.orders.find(item => item.orderId === orderId);
if (!checked || checked.isError) throw new Error('Cannot read markings');
// Apply your per-key policy, including checks for missing required markings.
if (!markingsApproved(checked.metaDetails)) throw new Error('Review markings');
await sdk.inStorePickup.prepareBulk([orderId]);
```

B2B customs declarations additionally require an `originCountryCode`; use
`setCustomsDeclarationBulk` (unchanged since v3.16.0).

## Silencing Deprecation Warnings

In v3.17.0 and v3.18.0 the shims emitted a one-time `console.warn` per method per process. To reset the
warning registry in tests:

```typescript
import { resetDeprecationWarnings } from 'daytona-wildberries-typescript-sdk';

beforeEach(() => resetDeprecationWarnings());
```

## Migration Checklist

- [ ] Replace `updateOrdersConfirm/Prepare/Receive/Reject/Cancel` → `*Bulk`
- [ ] Replace `createOrdersStatus` → `getStatusesBulk` (note `id` → `orderId`)
- [ ] Replace `getOrdersMeta` with `checkMetaValidation` and inspect each marking decision
- [ ] Replace `deleteOrdersMeta` → `deleteMetaBulk`
- [ ] Replace `updateMeta{Sgtin,Uin,Imei,Gtin}` → `set{...}Bulk`
- [ ] Update error handling to inspect `result.results[].isError`
- [ ] Remove all single-order calls when upgrading to v4.0.0 or later

## See Also

- [In-Store Pickup Getting Started](/guides/in-store-pickup-getting-started)
- [DBS Legacy → Bulk Migration](/guides/migration-dbs-legacy-to-bulk) — the
  analogous migration for the DBS module
- [Official WB In-Store Pickup API Docs](https://dev.wildberries.ru/openapi/in-store-pickup)

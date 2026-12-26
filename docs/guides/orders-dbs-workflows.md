---
title: DBS Order Workflows
description: Common workflows and patterns for processing DBS (Delivery by Seller) orders
layout: doc
---

# DBS Order Workflows

This guide covers common workflows for processing DBS (Delivery by Seller) orders with the Wildberries TypeScript SDK.

> Single-order status and metadata methods were removed in v3.0.0. In [v4.0.0](/guides/migration-v4), `checkMetaValidation()` replaced `getMetaBulk()`. See the [DBS migration guide](/guides/migration-dbs-legacy-to-bulk) for marking values and decisions by order.

> In 8.x, `checkMetaValidation({ orders: ids })` and `getMarkingDetails({ orders: ids })` (added in 7.1.0) both declare the nested WB response with `requestId` and `orders`. In 7.x, deprecated `checkMetaValidation` kept the 7.0.0 top-level `metaDetails` declaration, which WB does not return. Both methods return the WB body unchanged. The `ordersIds` correction also applies to `getStatusesBulk`, `confirmBulk`, `deliverBulk` and `cancelBulk`.

## Table of Contents

- [Order Lifecycle Overview](#order-lifecycle-overview)
- [New Order Processing](#new-order-processing)
- [Delivery Route Planning](#delivery-route-planning)
- [Bulk Metadata Workflow](#bulk-metadata-workflow)
- [Metadata Compliance](#metadata-compliance)
- [Status Transitions](#status-transitions)
- [B2B Order Handling](#b2b-order-handling)
- [Batch Processing](#batch-processing)
- [Error Recovery](#error-recovery)
- [Migrating from Deprecated Methods](#migrating-from-removed-methods)

## Order Lifecycle Overview

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│    NEW      │────▶│   CONFIRM   │────▶│   DELIVER   │────▶│   RECEIVE   │────▶│    SOLD     │
│             │     │             │     │             │     │             │     │             │
│ (new order) │     │ (accepted)  │     │ (en route)  │     │ (handover)  │     │ (complete)  │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
       │                   │                   │                   │
       │                   │                   │                   │
       ▼                   ▼                   ▼                   ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   CANCEL    │     │   CANCEL    │     │   CANCEL    │     │   REJECT    │
│             │     │             │     │             │     │             │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
```

### Status Meanings

| Status | Seller Action | Description |
|--------|--------------|-------------|
| `new` | - | New order awaiting processing |
| `confirm` | `confirmBulk()` | Order accepted for delivery |
| `deliver` | `deliverBulk()` | Out for delivery |
| `receive` | `receiveBulk()` | Customer received goods |
| `reject` | `rejectBulk()` | Customer refused delivery |
| `cancel` | `cancelBulk()` | Order cancelled |

## New Order Processing

### Bulk marking results

In 8.x, deletion and all five marking setters return `DBSBulkMetaWireResponse`, which is also exported from the package root for fixtures. The 7.x declarations `DeleteMetaBulkResponse` and `SetMetaBulkResponse` described `orders[].success`, which WB never returns; 9.0.0 removed them. The SDK passes through the WB body unchanged. For deletion and the IMEI, SGTIN, UIN, GTIN and customs declaration setters, check `results[].isError` by requested ID.

Even HTTP 200 can include failed orders. Inspect `errors[].code` and `errors[].detail` on the affected row. If a row is missing, duplicated or failed, stop and reconcile before retrying. Reuse this helper in the following examples. See the [7.x to 8.x migration guide](/guides/sdk-type-migration-next-major#dbs-bulk-marking-results).

```typescript
function requireMarkingSuccess(body: unknown, ids: number[]) {
  const pending = new Set(ids);
  if (!pending.size || pending.size !== ids.length ||
      !body || typeof body !== 'object' ||
      !('requestId' in body) || typeof body.requestId !== 'string' ||
      !('results' in body) || !Array.isArray(body.results)) {
    throw new Error('Unconfirmed marking batch');
  }
  for (const row of body.results) {
    if (row?.isError !== false || !pending.delete(row.orderId) ||
        (row.errors !== undefined && (!Array.isArray(row.errors) || row.errors.length))) {
      throw new Error('Unconfirmed marking result');
    }
  }
  if (pending.size) throw new Error('Missing marking result');
}
```

### Complete Processing Flow

`getMetadataFromInventory` stands for your inventory lookup. Supply the numeric `originCountryCode` for B2B customs declarations. Keep orders with required markings on hold until you review WB decisions.

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY!, logLevel: 'error' });

async function processNewOrders() {
  // Step 1: Fetch new orders
  const { orders } = await sdk.ordersDBS.getNewOrders();

  if (!orders?.length) {
    console.log('No new orders');
    return;
  }

  console.log(`Processing ${orders.length} new orders`);

  // Step 2: Get customer contact info
  const orderIds = orders.flatMap(o => o.id === undefined ? [] : [o.id]);
  if (!orderIds.length) return;
  const { orders: clients } = await sdk.ordersDBS.getClientInfo(orderIds);

  // Step 3: Create order map with all data
  const orderMap = new Map();

  for (const order of orders) {
    if (order.id === undefined) continue;
    const client = clients?.find(c => c.orderID === order.id);

    orderMap.set(order.id, {
      order,
      client,
      address: order.address?.fullAddress,
      gps: order.address?.latitude && order.address?.longitude
        ? { lat: order.address.latitude, lng: order.address.longitude }
        : null,
      deliveryWindow: {
        date: order.ddate,
        from: order.dTimeFrom,
        to: order.dTimeTo
      },
      requiredMeta: order.requiredMeta ?? [],
      customerPhone: client?.phone
        ? `+${client.phoneCode}${client.phone}`
        : null
    });
  }

  // Step 4: Set metadata using bulk methods (grouped by type)
  await processMetadataBulk(orders);

  // Hold marked orders for review before changing their status.
  const confirmableIds = orders.flatMap(order =>
    order.id !== undefined && !order.requiredMeta?.length ? [order.id] : []
  );
  if (!confirmableIds.length) return orderMap;
  const result = await sdk.ordersDBS.confirmBulk(confirmableIds);

  for (const r of result.results ?? []) {
    if (r.isError) {
      console.error('Confirmation failed', r.errors?.map(e => e.code));
    } else if (r.isError === false) {
      console.log('Order confirmed');
    }
  }
  return orderMap;
}

async function processMetadataBulk(orders: { id?: number; requiredMeta?: string[] }[]) {
  // Group orders by required metadata type, then set in bulk
  const imeiOrders = [];
  const sgtinOrders = [];
  const uinOrders = [];
  const gtinOrders = [];
  const cdOrders = [];

  for (const order of orders) {
    if (order.id === undefined || !order.requiredMeta?.length) continue;
    const meta = order.requiredMeta ?? [];
    const values = await getMetadataFromInventory(order.id);

    if (meta.includes('imei') && values.imei) {
      imeiOrders.push({ orderId: order.id, imei: values.imei });
    }
    if (meta.includes('sgtin') && values.sgtins?.length) {
      sgtinOrders.push({ orderId: order.id, sgtins: values.sgtins });
    }
    if (meta.includes('uin') && values.uin) {
      uinOrders.push({ orderId: order.id, uin: values.uin });
    }
    if (meta.includes('gtin') && values.gtin) {
      gtinOrders.push({ orderId: order.id, gtin: values.gtin });
    }
    if (meta.includes('customsDeclaration') && values.customsDeclaration) {
      cdOrders.push({
        orderId: order.id,
        customsDeclaration: values.customsDeclaration,
        originCountryCode: values.originCountryCode
      });
    }
  }

  // Set all metadata in bulk (one API call per type)
  if (imeiOrders.length > 0) {
    const result = await sdk.ordersDBS.setImeiBulk({ orders: imeiOrders });
    requireMarkingSuccess(result, imeiOrders.map(row => row.orderId));
  }
  if (sgtinOrders.length > 0) {
    const result = await sdk.ordersDBS.setSgtinBulk({ orders: sgtinOrders });
    requireMarkingSuccess(result, sgtinOrders.map(row => row.orderId));
  }
  if (uinOrders.length > 0) {
    const result = await sdk.ordersDBS.setUinBulk({ orders: uinOrders });
    requireMarkingSuccess(result, uinOrders.map(row => row.orderId));
  }
  if (gtinOrders.length > 0) {
    const result = await sdk.ordersDBS.setGtinBulk({ orders: gtinOrders });
    requireMarkingSuccess(result, gtinOrders.map(row => row.orderId));
  }
  if (cdOrders.length > 0) {
    const result = await sdk.ordersDBS.setCustomsDeclarationBulk({ orders: cdOrders });
    requireMarkingSuccess(result, cdOrders.map(row => row.orderId));
  }
}
```

## Delivery Route Planning

### Group Orders by Location

```typescript
interface DeliveryRoute {
  orders: Array<{
    orderId: number;
    address: string;
    gps: { lat: number; lng: number };
    deliveryWindow: { date: string; from: string; to: string };
    customerPhone: string;
  }>;
  totalDistance?: number;
  estimatedTime?: number;
}

async function planDeliveryRoutes(): Promise<DeliveryRoute[]> {
  const { orders } = await sdk.ordersDBS.getNewOrders();

  if (!orders?.length) return [];

  // Get customer info
  const orderIds = orders.map(o => o.id!).filter(Boolean);
  const { orders: clients } = await sdk.ordersDBS.getClientInfo(orderIds);

  // Group by delivery date
  const byDate = new Map<string, typeof orders>();

  for (const order of orders) {
    const date = order.ddate ?? 'unscheduled';
    if (!byDate.has(date)) {
      byDate.set(date, []);
    }
    byDate.get(date)!.push(order);
  }

  // Create routes for each day
  const routes: DeliveryRoute[] = [];

  for (const [date, dayOrders] of byDate) {
    const routeOrders = dayOrders
      .filter(o => o.address?.latitude && o.address?.longitude)
      .map(order => {
        const client = clients?.find(c => c.orderID === order.id);
        return {
          orderId: order.id!,
          address: order.address!.fullAddress!,
          gps: {
            lat: order.address!.latitude!,
            lng: order.address!.longitude!
          },
          deliveryWindow: {
            date: order.ddate!,
            from: order.dTimeFrom!,
            to: order.dTimeTo!
          },
          customerPhone: client?.phone
            ? `+${client.phoneCode}${client.phone}`
            : ''
        };
      });

    // Sort by delivery time window
    routeOrders.sort((a, b) => {
      return a.deliveryWindow.from.localeCompare(b.deliveryWindow.from);
    });

    routes.push({
      orders: routeOrders
    });
  }

  return routes;
}

// Example: Export to Google Maps
function generateGoogleMapsUrl(route: DeliveryRoute): string {
  const waypoints = route.orders
    .map(o => `${o.gps.lat},${o.gps.lng}`)
    .join('/');

  return `https://www.google.com/maps/dir/${waypoints}`;
}
```

### Time Window Optimization

```typescript
interface TimeSlot {
  from: string;
  to: string;
  orders: number[];
}

function groupByTimeSlot(orders: any[]): TimeSlot[] {
  const slots = new Map<string, number[]>();

  for (const order of orders) {
    const slotKey = `${order.dTimeFrom}-${order.dTimeTo}`;
    if (!slots.has(slotKey)) {
      slots.set(slotKey, []);
    }
    slots.get(slotKey)!.push(order.id);
  }

  return Array.from(slots.entries())
    .map(([key, orderIds]) => {
      const [from, to] = key.split('-');
      return { from, to, orders: orderIds };
    })
    .sort((a, b) => a.from.localeCompare(b.from));
}
```

## Bulk Metadata Workflow

The bulk metadata methods replace the deprecated single-order methods and allow you to set, retrieve, and delete metadata for multiple orders in a single API call.

### Set-Verify-Confirm Pattern

`getMarkingDetails({ orders: ids })` accepts 1–1000 IDs. The SDK sends `ordersIds` to WB. The response includes `requestId` and `orders`. For each `orderId`, check `isError` and optional `errors`. Each entry in `orders[].metaDetails[]` has a `key`, a `value` (string or `null`) and a `decision` string. Review the decision for each key. Keep marking values out of logs.

Review missing orders, errors, empty results, pending checks and unfamiliar decisions before changing order status. A successful request alone does not authorize delivery.

```typescript
// Requires 7.1.0.
async function setAndReview(orders: { id: number; requiredMeta?: string[] }[]) {
  await processMetadataBulk(orders);
  const { orders: checked } = await sdk.ordersDBS.getMarkingDetails({
    orders: orders.map(order => order.id)
  });
  return orders.map(({ id }) => {
    const order = checked.find(item => item.orderId === id);
    if (!order || order.isError) return { id, unavailable: true, codes: order?.errors?.map(e => e.code) };
    return { id, decisions: order.metaDetails.map(({ key, decision }) => ({ key, decision })) };
  });
}
```

### Bulk Delete and Re-Set Metadata

> In 7.1.0, keep calling `deleteMetaBulk({ orders, key })`. The SDK sends `{ key, orderIds }` to WB. Replace values only after every deletion is confirmed.

```typescript
// Requires 7.1.0.
// Correct metadata for multiple orders at once
async function correctMetadata(
  orderIds: number[],
  metaType: 'imei' | 'gtin',
  newValues: Map<number, string>
) {
  if (!orderIds.length || new Set(orderIds).size !== orderIds.length ||
      orderIds.some(id => !newValues.get(id))) {
    throw new Error('Missing replacement');
  }
  const deleted = await sdk.ordersDBS.deleteMetaBulk({ orders: orderIds, key: metaType });
  requireMarkingSuccess(deleted, orderIds);

  const updated = metaType === 'imei'
    ? await sdk.ordersDBS.setImeiBulk({
        orders: orderIds.map(orderId => ({ orderId, imei: newValues.get(orderId)! }))
      })
    : await sdk.ordersDBS.setGtinBulk({
        orders: orderIds.map(orderId => ({ orderId, gtin: newValues.get(orderId)! }))
      });
  requireMarkingSuccess(updated, orderIds);

  const { orders } = await sdk.ordersDBS.getMarkingDetails({ orders: orderIds });
  return orderIds.map(orderId => {
    const row = orders.find(item => item.orderId === orderId);
    if (!row || row.isError) return { orderId, unavailable: true };
    const decisions = row.metaDetails.filter(d => d.key === metaType).map(d => d.decision);
    return { orderId, decisions };
  });
}
```

## Metadata Compliance

### Automated Metadata Workflow

```typescript
// Requires 7.1.0.
async function reviewRequiredMarkings(orderIds: number[]) {
  const { orders } = await sdk.ordersDBS.getNewOrders();
  const { orders: checked } = await sdk.ordersDBS.getMarkingDetails({ orders: orderIds });
  const byId = new Map(checked.map(order => [order.orderId, order]));

  return orderIds.map(orderId => {
    const order = orders?.find(item => item.id === orderId);
    const check = byId.get(orderId);
    if (!order || !check || check.isError) {
      return { orderId, unavailable: true, codes: check?.errors?.map(e => e.code) };
    }
    const checks = (order.requiredMeta ?? []).map(key => ({
      key,
      decisions: check.metaDetails.filter(d => d.key === key).map(d => d.decision)
    }));
    return { orderId, checks };
  });
}
```

### SGTIN Validation

```typescript
function validateSgtin(sgtin: string): { valid: boolean; error?: string } {
  if (sgtin.length < 16 || sgtin.length > 135) {
    return {
      valid: false,
      error: `Invalid length: ${sgtin.length}. Must be 16-135 characters.`
    };
  }

  // Check format: starts with 01 (GTIN indicator)
  if (!sgtin.startsWith('01')) {
    return {
      valid: false,
      error: 'SGTIN should start with "01" (GTIN indicator)'
    };
  }

  return { valid: true };
}

async function setSgtinWithValidation(
  orders: Array<{ orderId: number; sgtins: string[] }>
): Promise<void> {
  // Validate all SGTINs for all orders first
  for (const order of orders) {
    const invalid = order.sgtins
      .map(validateSgtin)
      .filter(r => !r.valid);

    if (invalid.length > 0) {
      throw new Error(
        `Order ${order.orderId} invalid SGTINs: ${invalid.length}`
      );
    }

    if (order.sgtins.length > 24) {
      throw new Error(`Order ${order.orderId}: too many SGTINs (${order.sgtins.length}). Maximum is 24.`);
    }
  }

  // Set all SGTINs in one bulk call
  const result = await sdk.ordersDBS.setSgtinBulk({ orders });
  requireMarkingSuccess(result, orders.map(row => row.orderId));
}
```

## Status Transitions

### Bulk Status Update

```typescript
interface StatusUpdateResult {
  successful: number[];
  failed: Array<{ orderId: number; error: string }>;
}

async function bulkConfirm(orderIds: number[]): Promise<StatusUpdateResult> {
  const result = await sdk.ordersDBS.confirmBulk(orderIds);

  const successful: number[] = [];
  const failed: Array<{ orderId: number; error: string }> = [];

  for (const r of result.results ?? []) {
    if (r.isError) {
      failed.push({
        orderId: r.orderId!,
        error: r.errors?.[0]?.detail ?? 'Unknown error'
      });
    } else {
      successful.push(r.orderId!);
    }
  }

  return { successful, failed };
}

async function bulkDeliver(orderIds: number[]): Promise<StatusUpdateResult> {
  const result = await sdk.ordersDBS.deliverBulk(orderIds);

  const successful: number[] = [];
  const failed: Array<{ orderId: number; error: string }> = [];

  for (const r of result.results ?? []) {
    if (r.isError) {
      failed.push({
        orderId: r.orderId!,
        error: r.errors?.[0]?.detail ?? 'Unknown error'
      });
    } else {
      successful.push(r.orderId!);
    }
  }

  return { successful, failed };
}

async function completeHandover(
  orderCodes: Array<{ orderId: number; code: string }>
): Promise<StatusUpdateResult> {
  const result = await sdk.ordersDBS.receiveBulk(orderCodes);

  const successful: number[] = [];
  const failed: Array<{ orderId: number; error: string }> = [];

  for (const r of result.results ?? []) {
    if (r.isError) {
      failed.push({
        orderId: r.orderId!,
        error: r.errors?.[0]?.detail ?? 'Unknown error'
      });
    } else {
      successful.push(r.orderId!);
    }
  }

  return { successful, failed };
}
```

### Status Monitoring

```typescript
async function monitorOrderStatuses(orderIds: number[]): Promise<void> {
  const { orders } = await sdk.ordersDBS.getStatusesBulk(orderIds);

  const statusCounts = new Map<string, number>();

  for (const order of orders ?? []) {
    const status = order.supplierStatus ?? 'unknown';
    statusCounts.set(status, (statusCounts.get(status) ?? 0) + 1);

    // Log errors
    if (order.errors?.length) {
      console.error(`Order ${order.orderId} errors:`, order.errors.map(e => e.code));
    }
  }

  console.log('Status Summary:');
  for (const [status, count] of statusCounts) {
    console.log(`  ${status}: ${count}`);
  }
}
```

## B2B Order Handling

### B2B Detection and Processing

```typescript
interface B2BOrder {
  orderId: number;
  organization: {
    name: string;
    inn: string;
    kpp?: string;
  };
}

async function getB2BOrders(orderIds: number[]): Promise<B2BOrder[]> {
  const { results } = await sdk.ordersDBS.getB2BInfo(orderIds);

  const b2bOrders: B2BOrder[] = [];

  for (const result of results ?? []) {
    if (!result.isError && result.data) {
      b2bOrders.push({
        orderId: result.orderId!,
        organization: {
          name: result.data.orgName!,
          inn: result.data.inn!,
          kpp: result.data.kpp
        }
      });
    }
  }

  return b2bOrders;
}

// Generate invoice data for B2B orders
interface InvoiceData {
  orderRef: string;
  buyer: string;
  inn: string;
  kpp: string;
  isIndividualEntrepreneur: boolean;
}

function generateInvoiceData(b2bOrder: B2BOrder): InvoiceData {
  return {
    orderRef: `WB-DBS-${b2bOrder.orderId}`,
    buyer: b2bOrder.organization.name,
    inn: b2bOrder.organization.inn,
    kpp: b2bOrder.organization.kpp ?? '',
    // Individual Entrepreneurs have 12-digit INN and no KPP
    isIndividualEntrepreneur:
      b2bOrder.organization.inn.length === 12 && !b2bOrder.organization.kpp
  };
}
```

## Batch Processing

### Process Orders in Batches

```typescript
const BATCH_SIZE = 1000;

function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

async function batchConfirmOrders(orderIds: number[]): Promise<{
  totalSuccessful: number;
  totalFailed: number;
  errors: Array<{ orderId: number; error: string }>;
}> {
  const batches = chunkArray(orderIds, BATCH_SIZE);

  let totalSuccessful = 0;
  let totalFailed = 0;
  const errors: Array<{ orderId: number; error: string }> = [];

  for (const batch of batches) {
    const result = await sdk.ordersDBS.confirmBulk(batch);

    for (const r of result.results ?? []) {
      if (r.isError) {
        totalFailed++;
        errors.push({
          orderId: r.orderId!,
          error: r.errors?.[0]?.detail ?? 'Unknown error'
        });
      } else {
        totalSuccessful++;
      }
    }

    // Add delay between batches to avoid rate limiting
    if (batches.indexOf(batch) < batches.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  }

  return { totalSuccessful, totalFailed, errors };
}
```

### Fetch All Completed Orders

```typescript
async function fetchAllCompletedOrders(
  dateFrom: Date,
  dateTo: Date
): Promise<any[]> {
  const fromTs = Math.floor(dateFrom.getTime() / 1000);
  const toTs = Math.floor(dateTo.getTime() / 1000);

  // Validate date range (max 30 days)
  const MAX_DAYS = 30 * 24 * 60 * 60;
  if (toTs - fromTs > MAX_DAYS) {
    throw new Error('Date range cannot exceed 30 days');
  }

  const allOrders: any[] = [];
  let next = 0;

  do {
    const result = await sdk.ordersDBS.getOrders({
      limit: 1000,
      next,
      dateFrom: fromTs,
      dateTo: toTs
    });

    allOrders.push(...(result.orders ?? []));
    next = result.next ?? 0;

  } while (next > 0);

  return allOrders;
}
```

## Rate Limit Considerations

### Penalty Multiplier (409 Responses)

A `409 Conflict` on a status change costs 10 requests.

In 7.1.0, `getMarkingDetails()`, `checkMetaValidation()` and `deleteMetaBulk()` share the [DBS marking quota](/guides/orders-dbs-getting-started#rate-limit-tiers) of 150/min per client by default (400 ms refill, burst 20). Each HTTP 4XX costs 10 requests. Coordinate separate clients for the same seller profile.

This is especially important for T2 (Status Write) operations, which only allow 60 requests/minute. A few 409 errors could consume your entire rate budget:

```typescript
// Always check status before transitioning to avoid 409 penalties
const statuses = await sdk.ordersDBS.getStatusesBulk(orderIds);
const confirmable = (statuses.orders ?? [])
  .filter(o => o.supplierStatus === 'new')
  .map(o => o.orderId!);

// Only confirm orders that are actually in "new" status
if (confirmable.length > 0) {
  await sdk.ordersDBS.confirmBulk(confirmable);
}
```

## Error Recovery

### Retry Failed Operations

```typescript
interface RetryConfig {
  maxAttempts: number;
  delayMs: number;
  backoffMultiplier: number;
}

async function retryOperation<T>(
  operation: () => Promise<T>,
  config: RetryConfig = { maxAttempts: 3, delayMs: 1000, backoffMultiplier: 2 }
): Promise<T> {
  let lastError: Error | undefined;
  let delay = config.delayMs;

  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;

      console.warn(`Attempt ${attempt}/${config.maxAttempts} failed`);

      if (attempt < config.maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= config.backoffMultiplier;
      }
    }
  }

  throw lastError;
}

// Retry reads only. Check status before repeating a write.
async function readStatusesWithRetry(orderIds: number[]) {
  return retryOperation(
    () => sdk.ordersDBS.getStatusesBulk(orderIds),
    { maxAttempts: 3, delayMs: 1000, backoffMultiplier: 2 }
  );
}
```

### Handle Partial Failures

```typescript
async function processWithPartialFailureHandling(
  orderIds: number[]
): Promise<{
  processed: number[];
  retryLater: number[];
  permanentFailures: number[];
}> {
  const result = await sdk.ordersDBS.confirmBulk(orderIds);

  const processed: number[] = [];
  const retryLater: number[] = [];
  const permanentFailures: number[] = [];

  for (const r of result.results ?? []) {
    if (!r.isError) {
      processed.push(r.orderId!);
      continue;
    }

    const errorCode = r.errors?.[0]?.code;

    // Classify errors
    if (isTransientError(errorCode)) {
      retryLater.push(r.orderId!);
    } else {
      permanentFailures.push(r.orderId!);
    }
  }

  return { processed, retryLater, permanentFailures };
}

function isTransientError(code?: number): boolean {
  // Define which errors are transient (can be retried)
  const transientCodes = [
    429,  // Rate limit
    500,  // Server error
    503,  // Service unavailable
  ];
  return code ? transientCodes.includes(code) : false;
}
```

## Migrating from Removed Methods

If your workflows still use the removed single-order methods (`getMeta`, `deleteMeta`, `setSgtin`, `setImei`, `setUin`, `setGtin`, `setCustomsDeclaration`), migrate to the bulk methods. These were **removed in v3.0.0**.

### Quick Migration Summary

| Old Pattern | New Pattern |
|-------------|-------------|
| `getMeta(orderId)` one at a time | `getMarkingDetails({ orders: [id1, id2, ...] })` |
| `deleteMeta(orderId, key)` one at a time | `deleteMetaBulk({ orders: [id1, id2], key })` |
| `setImei(orderId, imei)` per order | `setImeiBulk({ orders: [{orderId, imei}, ...] })` |
| `setSgtin(orderId, sgtins)` per order | `setSgtinBulk({ orders: [{orderId, sgtins}, ...] })` |
| `setUin(orderId, uin)` per order | `setUinBulk({ orders: [{orderId, uin}, ...] })` |
| `setGtin(orderId, gtin)` per order | `setGtinBulk({ orders: [{orderId, gtin}, ...] })` |
| `setCustomsDeclaration(orderId, cd)` per order | `setCustomsDeclarationBulk({ orders: [{orderId, customsDeclaration}, ...] })` |

### Before and After Example

```typescript
// sdk-call-check: historical
// BEFORE (removed in v3.0.0 — no longer compiles)
for (const orderId of orderIds) {
  const meta = await sdk.ordersDBS.getMeta(orderId);      // N API calls
  if (!meta.meta?.imei?.value) {
    await sdk.ordersDBS.setImei(orderId, getImei(orderId)); // N more calls
  }
}
```

**After.** Review each decision before taking action.

```typescript
// Requires 7.1.0.
// Review orders with an explicit IMEI requirement.
const { orders: checked } = await sdk.ordersDBS.getMarkingDetails({ orders: orderIds });
const needsImei = checked
  .filter(order => !order.isError && order.metaDetails.some(
    detail => detail.key === 'imei' && detail.decision === 'required'
  ))
  .map(order => order.orderId);
```

For the complete migration guide with all method mappings, error handling changes, and a step-by-step checklist, see the [Migration Guide: Legacy to Bulk](/guides/migration-dbs-legacy-to-bulk).

## See Also

- [OrdersDbsModule API Reference](/api/classes/OrdersDbsModule)
- [DBS Getting Started Guide](/guides/orders-dbs-getting-started)
- [Migration Guide: Legacy to Bulk](/guides/migration-dbs-legacy-to-bulk)
- [Official WB DBS API](https://dev.wildberries.ru/openapi/orders-dbs)

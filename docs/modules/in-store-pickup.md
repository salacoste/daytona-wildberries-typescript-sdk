# In-Store Pickup Module

The **In-Store Pickup** module manages click-and-collect orders where customers pick up purchases at the seller's physical location. It covers the complete pickup lifecycle: order confirmation, preparation, customer identity verification, and metadata attachment.

---

## Overview

| Property | Value |
|----------|-------|
| **Module Name** | `inStorePickup` |
| **SDK Namespace** | `sdk.inStorePickup.*` |
| **Base URL** | `https://marketplace-api.wildberries.ru` |
| **Source Swagger** | `wildberries_api_doc/06-in-store-pickup.yaml` |
| **Methods** | 19 |
| **Authentication** | API Key (Header) |
| **409 Penalty** | 10x rate limit multiplier |

---

## Quick Start

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY!, logLevel: 'error' });

const { orders } = await sdk.inStorePickup.getOrdersNew();
const order = orders?.[0];
if (order?.id === undefined || !order.orderCode) throw new Error('No order to confirm');
const { id: orderId, orderCode } = order;

function checkResult({ results }: Awaited<ReturnType<typeof sdk.inStorePickup.confirmBulk>>) {
  if (results.find(row => row.orderId === orderId)?.isError !== false) {
    throw new Error('Check order status before proceeding');
  }
}

checkResult(await sdk.inStorePickup.confirmBulk([orderId]));

// Call only once assembly and any required marking checks are complete.
async function markReady() {
  checkResult(await sdk.inStorePickup.prepareBulk([orderId]));
}

// At pickup, use the code on the same order and the passcode supplied by the buyer.
async function handOver(passcode: string) {
  const identity = await sdk.inStorePickup.createClientIdentity({ orderCode, passcode });
  if (identity.ok !== true) throw new Error('Identity not verified');
  checkResult(await sdk.inStorePickup.receiveBulk([orderId]));
}
```

---

## Methods Reference

### Assembly Tasks (6 methods)

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getOrdersNew()` | GET | `/api/v3/click-collect/orders/new` | Get new pickup orders |
| `confirmBulk(orderIds)` | POST | `/api/marketplace/v3/click-collect/orders/status/confirm` | Confirm orders (bulk) |
| `prepareBulk(orderIds)` | POST | `/api/marketplace/v3/click-collect/orders/status/prepare` | Mark orders prepared (bulk) |
| `receiveBulk(orderIds)` | POST | `/api/marketplace/v3/click-collect/orders/status/receive` | Mark orders received (bulk) |
| `rejectBulk(orderIds)` | POST | `/api/marketplace/v3/click-collect/orders/status/reject` | Reject orders (bulk) |
| `cancelBulk(orderIds)` | POST | `/api/marketplace/v3/click-collect/orders/status/cancel` | Cancel orders (bulk) |

### Order Queries (2 methods)

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getClickCollectOrders(options)` | GET | `/api/v3/click-collect/orders` | List orders with pagination |
| `getStatusesBulk(orderIds)` | POST | `/api/marketplace/v3/click-collect/orders/status/info` | Get statuses for orders (bulk) |

### Customer Interaction (2 methods)

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `createOrdersClient(data)` | POST | `/api/v3/click-collect/orders/client` | Get customer info for order |
| `createClientIdentity(data)` | POST | `/api/v3/click-collect/orders/client/identity` | Verify customer identity |

### Metadata Operations (8 methods)

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getMetaBulk(data)` | POST | `/api/marketplace/v3/click-collect/orders/meta/details` | Get metadata for orders (bulk) |
| `deleteMetaBulk(data)` | POST | `/api/marketplace/v3/click-collect/orders/meta/delete` | Delete metadata (bulk) |
| `checkMetaValidation(orderIds)` | POST | `/api/marketplace/v3/click-collect/orders/meta/details` | Check metadata validation decisions (bulk) |
| `setSgtinBulk(data)` | POST | `/api/marketplace/v3/click-collect/orders/meta/sgtin` | Set SGTIN codes (bulk) |
| `setUinBulk(data)` | POST | `/api/marketplace/v3/click-collect/orders/meta/uin` | Set UIN codes (bulk) |
| `setImeiBulk(data)` | POST | `/api/marketplace/v3/click-collect/orders/meta/imei` | Set IMEI codes (bulk) |
| `setGtinBulk(data)` | POST | `/api/marketplace/v3/click-collect/orders/meta/gtin` | Set GTIN codes (bulk) |
| `setCustomsDeclarationBulk(data)` | POST | `/api/marketplace/v3/click-collect/orders/meta/customs-declaration` | Set customs declaration numbers (bulk) |

### Pricing (1 method)

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getOrdersFinalPrice(data)` | POST | `/api/marketplace/v3/click-collect/orders/final-price` | Get seller prices and buyer-payable sums |

---

## Marking errors in prepareBulk

The release after 7.0.0 exports `PickupPrepareResponse` from the package root
and types the marking errors that `prepareBulk()` already returns.

**HTTP 200** can include both prepared and failed orders. Match each requested
`orderId` to a result and proceed only when `isError === false`. An error with
`code: 409` and `detail: 'MetaValidationFail'` belongs to that order. The promise
resolves, so inspect `errors[]` even if your request did not throw.

```typescript
const { results } = await sdk.inStorePickup.prepareBulk(orderIds);
const pendingChecks = results.filter(
  result => result.isError && result.errors?.some(
    error => error.detail === 'MetaValidationFail' &&
      error.metaDetails?.some(item => item.decision === 'pending')
  )
);
```

For pending checks, wait for validation to finish before retrying those orders.
Other errors such as `NotFound` may omit `metaDetails`. Each entry can omit
`key`, `value` or `decision`, and `value` can also be `null`. Keep marking
values and raw responses out of logs.

**HTTP errors** reject the promise. For example, if the server responds with
HTTP 409 and a top-level `metaDetails` array, the SDK throws
`MetaValidationFailError`. Handle that case in `catch`.

## Final-Price Guidance (WB news 2026-09)

`getOrdersFinalPrice()` (twin of the DBS method) returns seller prices
excluding discounts (`originalPrice`/`convertedOriginalPrice`) and
buyer-payable sums including all discounts and cashback
(`originalFinalPrice`/`convertedOriginalFinalPrice`). All amounts are
multiplied by 100.

- **Use `originalFinalPrice`/`convertedOriginalFinalPrice` for calculations.**
- Fall back to `finalPrice`/`convertedFinalPrice` from `getOrdersNew()`/
  `getClickCollectOrders()` only when this method returns `"data": null` for
  those order IDs.
- `"data": {}` (empty object) means the data is still being generated — retry
  later (max ~1 minute).
- Per-order errors: `404` NotFound, `400` StatusMismatch, `422`
  PriceNotCalculated (orders created before 23.07.2026).
- In the Sandbox — maximum of 1 request per second for all Marketplace methods
  in total.

---

## Rate Limits

WB sets one quota per seller profile for marking reads and deletions. In the release
after 7.0.0, the SDK enforces that quota on each client.
`getMetaBulk()`, `checkMetaValidation()` and `deleteMetaBulk()` share a burst of 20 requests
and any server-directed 429 cooldown. The default quota refills one slot every 400 ms
(150 requests/min). Basic and Test tokens keep the SDK's reduced estimate of one request
per minute across all three methods, including Basic with a secret.

Each HTTP 4xx response on these three methods costs **10 requests**. The same penalty
applies to `getOrdersFinalPrice()` under its own quota. Other methods charge this penalty
on 409 Conflict.

Status lookup and each marking setter have separate quotas. For these methods the
rate key is `in-store-pickup.` followed by the method name, as in
`in-store-pickup.getStatusesBulk` and `in-store-pickup.setSgtinBulk`.
The shared quota uses `in-store-pickup.getMetaBulk` for both reads and deletion.

| Tier | Operations | Limit | Interval |
|------|-----------|-------|----------|
| T1 | Assembly reads | 300 req/min | 200ms |
| Status | Status lookup (`getStatusesBulk`) | 150 req/min | 400ms |
| T2 | State transitions | 100 req/min | 600ms |
| T3 | Identity check | 30 req/min | 2s |
| T4 | Marking setters (`setSgtinBulk`, `setUinBulk`, `setImeiBulk`, `setGtinBulk`) | 20 req/min | 3s |
| Shared | Marking reads and deletions (`getMetaBulk`, `checkMetaValidation`, `deleteMetaBulk`) | 150 req/min | 400ms |

---

## Related Resources

- [API Reference: InStorePickupModule](/api/classes/InStorePickupModule)
- [In-Store Pickup Getting Started Guide](/guides/in-store-pickup-getting-started)

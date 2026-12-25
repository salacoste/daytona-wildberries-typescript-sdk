[Wildberries API TypeScript SDK](../modules.md) / OrdersDbsModule

# Class: OrdersDbsModule

Defined in: [modules/orders-dbs/index.ts:79](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L79)

Orders DBS Module for managing Delivery by Seller orders

DBS (Delivery by Seller) is a fulfillment model where sellers handle
both storage AND delivery directly to customers. Unlike FBS (where WB
delivers to pickup points) or FBW (where WB stores and delivers),
DBS gives sellers full control over the delivery process.

## Example

```typescript
const sdk = new WildberriesSDK({ apiKey: 'your-api-key' });

// Get new orders awaiting processing
const newOrders = await sdk.ordersDBS.getNewOrders();

// Get customer contact info for delivery coordination
const clientInfo = await sdk.ordersDBS.getClientInfo([123456]);
```

## Constructors

### Constructor

```ts
new OrdersDbsModule(client: BaseClient): OrdersDbsModule;
```

Defined in: [modules/orders-dbs/index.ts:80](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L80)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `client` | [`BaseClient`](BaseClient.md) |

#### Returns

`OrdersDbsModule`

## Methods

### createTestOrders()

```ts
createTestOrders(request: CreateTestDbsOrdersRequest): Promise<void>;
```

Defined in: [modules/orders-dbs/index.ts:118](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L118)

Create DBS assembly orders in the WB test environment.

This method always targets the fixed WB sandbox host. Use it from a
separate SDK instance initialized with a token that has the Test scope and
`tokenType: 'test'`. It never routes through production base URLs.

The official rendered request contract allows one through ten orders,
shows `amount` as an integer no greater than 10, and documents `dbs` as the
omission default for `deliveryType`. The SDK preserves omission and does
not inject either a delivery type or an address.

Rate limit: 1 request/second (60 requests/minute), burst 1.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`CreateTestDbsOrdersRequest`](../interfaces/CreateTestDbsOrdersRequest.md) | Test orders and optional delivery model/address |

#### Returns

`Promise`\<`void`\>

Promise resolving after the documented 204 response

#### Throws

When the request has fewer than 1 or more than 10 orders,
or when an amount is not an integer or exceeds the displayed maximum of 10

#### Throws

When the Test-scope token is invalid

#### Throws

When the sandbox rate limit is exceeded

#### Throws

When the sandbox request fails

#### See

[https://dev.wildberries.ru/en/docs/openapi-other/sandbox-environment#tag/marketplaceDbs/operation/postV3TestDbsOrdersMake](https://dev.wildberries.ru/en/docs/openapi-other/sandbox-environment#tag/marketplaceDbs/operation/postV3TestDbsOrdersMake)

#### Example

```typescript
const sandbox = new WildberriesSDK({
  apiKey: 'caller-provided-test-scope-token',
  tokenType: 'test',
});

await sandbox.ordersDBS.createTestOrders({
  orders: [{ sku: '4600000000001', amount: 1 }],
  deliveryType: 'dbsPickupPoint',
});
```

***

### getNewOrders()

```ts
getNewOrders(): Promise<GetNewOrdersResponse>;
```

Defined in: [modules/orders-dbs/index.ts:162](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L162)

Get list of new DBS assembly tasks

Returns all new orders awaiting processing. Each order includes:
- Customer address with GPS coordinates for delivery routing
- Delivery window (ddate, dTimeFrom, dTimeTo)
- requiredMeta indicating which metadata must be added before shipping

Rate limit: 300 requests/min, 200ms interval, 20 burst

#### Returns

`Promise`\<[`GetNewOrdersResponse`](../-internal-/interfaces/GetNewOrdersResponse.md)\>

Promise resolving to list of new DBS orders

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When network request fails

#### See

[https://dev.wildberries.ru/openapi/orders-dbs#tag/Sborochnye-zadaniya-DBS/paths/~1api~1v3~1dbs~1orders~1new/get](https://dev.wildberries.ru/openapi/orders-dbs#tag/Sborochnye-zadaniya-DBS/paths/~1api~1v3~1dbs~1orders~1new/get)

#### Example

```typescript
const { orders } = await sdk.ordersDBS.getNewOrders();
// Count orders without exposing addresses or delivery times.
const newOrderCount = orders?.length;
```

***

### getOrders()

```ts
getOrders(params: GetOrdersParams): Promise<GetOrdersResponse>;
```

Defined in: [modules/orders-dbs/index.ts:209](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L209)

Get completed DBS orders with pagination and date filtering

Returns orders that have been completed (delivered) or cancelled.
Maximum 30 calendar days per request.

Rate limit: 300 requests/min, 200ms interval, 20 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `params` | [`GetOrdersParams`](../-internal-/interfaces/GetOrdersParams.md) | Query parameters for filtering and pagination |

#### Returns

`Promise`\<[`GetOrdersResponse`](../-internal-/interfaces/GetOrdersResponse.md)\>

Promise resolving to orders and next pagination cursor

#### Throws

When parameters are invalid (limit out of range, date range > 30 days)

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When network request fails

#### See

[https://dev.wildberries.ru/openapi/orders-dbs#tag/Zakazy-DBS/paths/~1api~1v3~1dbs~1orders/get](https://dev.wildberries.ru/openapi/orders-dbs#tag/Zakazy-DBS/paths/~1api~1v3~1dbs~1orders/get)

#### Example

```typescript
// Get orders from last 7 days with pagination
const now = Math.floor(Date.now() / 1000);
const weekAgo = now - 7 * 24 * 60 * 60;

let next = 0;
do {
  const result = await sdk.ordersDBS.getOrders({
    limit: 100,
    next,
    dateFrom: weekAgo,
    dateTo: now
  });

  console.log(`Fetched ${result.orders?.length ?? 0} orders`);
  next = result.next ?? 0;
} while (next > 0);
```

***

### getClientInfo()

```ts
getClientInfo(orderIds: number[]): Promise<GetClientInfoResponse>;
```

Defined in: [modules/orders-dbs/index.ts:266](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L266)

Get customer contact information for DBS orders

Returns customer name, phone number, and additional contact codes.
Use this to contact customers for delivery coordination.

Rate limit: 300 requests/min, 200ms interval, 20 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `orderIds` | `number`[] | Array of order IDs to get client info for |

#### Returns

`Promise`\<[`GetClientInfoResponse`](../interfaces/GetClientInfoResponse.md)\>

Promise resolving to customer contact information

#### Throws

When orderIds array is empty

#### Throws

When API key is invalid (401/403)

#### Throws

When order not found (404)

#### Throws

When rate limit exceeded (429)

#### Throws

When network request fails

#### See

[https://dev.wildberries.ru/openapi/orders-dbs#tag/Zakazy-DBS/paths/~1api~1v3~1dbs~1orders~1client/post](https://dev.wildberries.ru/openapi/orders-dbs#tag/Zakazy-DBS/paths/~1api~1v3~1dbs~1orders~1client/post)

#### Example

```typescript
const { orders } = await sdk.ordersDBS.getClientInfo([123456, 234567]);
// Keep buyer contact details in the delivery workflow.
const contactRecordCount = orders?.length ?? 0;
```

***

### getB2BInfo()

```ts
getB2BInfo(orderIds: number[]): Promise<GetB2BInfoResponse>;
```

Defined in: [modules/orders-dbs/index.ts:307](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L307)

Get B2B buyer information for DBS orders

Returns B2B buyer details (organization name, INN, KPP) for orders
placed by business customers. For B2C orders, returns an error
indicating the order is not a B2B order.

Note: Individual Entrepreneurs (IP) may have empty KPP field
and a 12-digit INN instead of 10-digit INN for legal entities.

Rate limit: 300 requests/min, 200ms interval, 20 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `orderIds` | `number`[] | Array of order IDs to get B2B info for (1-1000 items) |

#### Returns

`Promise`\<[`GetB2BInfoResponse`](../-internal-/interfaces/GetB2BInfoResponse.md)\>

Promise resolving to B2B buyer information for each order

#### Throws

When orderIds array is empty or exceeds 1000 items

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When network request fails

#### See

[https://dev.wildberries.ru/openapi/orders-dbs#tag/B2B](https://dev.wildberries.ru/openapi/orders-dbs#tag/B2B)

#### Example

```typescript
const { results = [] } = await sdk.ordersDBS.getB2BInfo([123456, 234567]);
// Count orders with buyer details without logging identifiers or tax information.
const b2bOrderCount = results.filter(({ isError, data }) => !isError && data).length;
```

***

### getGroupsInfo()

```ts
getGroupsInfo(request: OrderGroupsRequest): Promise<OrderGroupsResponse>;
```

Defined in: [modules/orders-dbs/index.ts:342](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L342)

Get paid delivery group information

Rate limit: 300 requests/min, 200ms interval, 20 burst (409×10 penalty)

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`OrderGroupsRequest`](../-internal-/interfaces/OrderGroupsRequest.md) | Request with order IDs |

#### Returns

`Promise`\<[`OrderGroupsResponse`](../-internal-/interfaces/OrderGroupsResponse.md)\>

Promise resolving to order group information

#### Example

```typescript
const groups = await sdk.ordersDBS.getGroupsInfo({ orders: [123456] });
```

***

### getDeliveryDates()

```ts
getDeliveryDates(request: DeliveryDatesRequest): Promise<DeliveryDatesInfoResponse>;
```

Defined in: [modules/orders-dbs/index.ts:361](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L361)

Get delivery dates for DBS orders

Rate limit: 300 requests/min, 200ms interval, 20 burst (409×10 penalty)

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`DeliveryDatesRequest`](../-internal-/interfaces/DeliveryDatesRequest.md) | Request with order IDs |

#### Returns

`Promise`\<[`DeliveryDatesInfoResponse`](../-internal-/interfaces/DeliveryDatesInfoResponse.md)\>

Promise resolving to delivery date information

#### Example

```typescript
const dates = await sdk.ordersDBS.getDeliveryDates({ orders: [123456] });
```

***

### deleteMetaBulk()

```ts
deleteMetaBulk(request: DeleteMetaBulkRequest): Promise<DBSBulkMetaWireResponse>;
```

Defined in: [modules/orders-dbs/index.ts:388](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L388)

Delete metadata for multiple orders (bulk)

Replaces the deprecated single-order deleteMeta() method.
Shares the 150/min budget with both marking reads on this client. Each HTTP 4XX costs 10.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`DeleteMetaBulkRequest`](../-internal-/interfaces/DeleteMetaBulkRequest-1.md) | Request with order IDs and metadata key to delete |

#### Returns

`Promise`\<[`DBSBulkMetaWireResponse`](../interfaces/DBSBulkMetaWireResponse.md)\>

Unmodified WB body with requestId and one results[] row per order.
  Check results[].isError for every requested order before continuing.

#### Example

```typescript
const result = await sdk.ordersDBS.deleteMetaBulk({ orders: [123456], key: 'imei' });
```

***

### setSgtinBulk()

```ts
setSgtinBulk(request: SetSgtinBulkRequest): Promise<DBSBulkMetaWireResponse>;
```

Defined in: [modules/orders-dbs/index.ts:413](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L413)

Set SGTIN codes for multiple orders (bulk)

Replaces the deprecated single-order setSgtin() method.
Rate limit: 500 requests/min, 120ms interval, 20 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`SetSgtinBulkRequest`](../-internal-/interfaces/SetSgtinBulkRequest-1.md) | Request with order SGTIN data |

#### Returns

`Promise`\<[`DBSBulkMetaWireResponse`](../interfaces/DBSBulkMetaWireResponse.md)\>

Unmodified WB body with requestId and one results[] row per order.
  Check results[].isError for every requested order before continuing.

#### Example

```typescript
const result = await sdk.ordersDBS.setSgtinBulk({
  orders: [{ orderId: 123456, sgtins: ['1234567890123456'] }]
});
```

***

### setUinBulk()

```ts
setUinBulk(request: SetUinBulkRequest): Promise<DBSBulkMetaWireResponse>;
```

Defined in: [modules/orders-dbs/index.ts:438](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L438)

Set UIN codes for multiple orders (bulk)

Replaces the deprecated single-order setUin() method.
Rate limit: 500 requests/min, 120ms interval, 20 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`SetUinBulkRequest`](../-internal-/interfaces/SetUinBulkRequest-1.md) | Request with order UIN data |

#### Returns

`Promise`\<[`DBSBulkMetaWireResponse`](../interfaces/DBSBulkMetaWireResponse.md)\>

Unmodified WB body with requestId and one results[] row per order.
  Check results[].isError for every requested order before continuing.

#### Example

```typescript
const result = await sdk.ordersDBS.setUinBulk({
  orders: [{ orderId: 123456, uin: '1234567890123456' }]
});
```

***

### setImeiBulk()

```ts
setImeiBulk(request: SetImeiBulkRequest): Promise<DBSBulkMetaWireResponse>;
```

Defined in: [modules/orders-dbs/index.ts:463](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L463)

Set IMEI codes for multiple orders (bulk)

Replaces the deprecated single-order setImei() method.
Rate limit: 500 requests/min, 120ms interval, 20 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`SetImeiBulkRequest`](../-internal-/interfaces/SetImeiBulkRequest-1.md) | Request with order IMEI data |

#### Returns

`Promise`\<[`DBSBulkMetaWireResponse`](../interfaces/DBSBulkMetaWireResponse.md)\>

Unmodified WB body with requestId and one results[] row per order.
  Check results[].isError for every requested order before continuing.

#### Example

```typescript
const result = await sdk.ordersDBS.setImeiBulk({
  orders: [{ orderId: 123456, imei: '123456789012345' }]
});
```

***

### setGtinBulk()

```ts
setGtinBulk(request: SetGtinBulkRequest): Promise<DBSBulkMetaWireResponse>;
```

Defined in: [modules/orders-dbs/index.ts:488](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L488)

Set GTIN codes for multiple orders (bulk)

Replaces the deprecated single-order setGtin() method.
Rate limit: 500 requests/min, 120ms interval, 20 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`SetGtinBulkRequest`](../-internal-/interfaces/SetGtinBulkRequest-1.md) | Request with order GTIN data |

#### Returns

`Promise`\<[`DBSBulkMetaWireResponse`](../interfaces/DBSBulkMetaWireResponse.md)\>

Unmodified WB body with requestId and one results[] row per order.
  Check results[].isError for every requested order before continuing.

#### Example

```typescript
const result = await sdk.ordersDBS.setGtinBulk({
  orders: [{ orderId: 123456, gtin: '1234567890123' }]
});
```

***

### setCustomsDeclarationBulk()

```ts
setCustomsDeclarationBulk(request: SetCustomsDeclarationBulkRequest): Promise<DBSBulkMetaWireResponse>;
```

Defined in: [modules/orders-dbs/index.ts:516](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L516)

Set customs declaration for multiple orders (bulk)

Replaces the deprecated single-order setCustomsDeclaration() method.
Rate limit: 500 requests/min, 120ms interval, 20 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`SetCustomsDeclarationBulkRequest`](../-internal-/interfaces/SetCustomsDeclarationBulkRequest-1.md) | Request with order customs declaration data |

#### Returns

`Promise`\<[`DBSBulkMetaWireResponse`](../interfaces/DBSBulkMetaWireResponse.md)\>

Unmodified WB body with requestId and one results[] row per order.
  Check results[].isError even on HTTP 200. InvalidOriginCountryCode is a row error detail.

**B2B requirement (since 2026-07-08):** B2B orders MUST include `originCountryCode` (numeric
country code, Russian classifier of countries). Without it the declaration cannot be linked.

#### Example

```typescript
const result = await sdk.ordersDBS.setCustomsDeclarationBulk({
  orders: [{ orderId: 123456, customsDeclaration: 'CD-123456789', originCountryCode: 643 }]
});
```

***

### getStatusesBulk()

```ts
getStatusesBulk(orderIds: number[]): Promise<GetStatusInfoResponse>;
```

Defined in: [modules/orders-dbs/index.ts:566](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L566)

Get status information for multiple DBS orders (bulk)

Retrieves the current status and tracking information for up to 1000 orders
in a single request. This is more efficient than individual status queries
for batch processing scenarios.

Rate limit: 300 requests/min, 200ms interval, 20 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `orderIds` | `number`[] | Array of order IDs to get status for (1-1000 items) |

#### Returns

`Promise`\<[`GetStatusInfoResponse`](../-internal-/interfaces/GetStatusInfoResponse-1.md)\>

Promise resolving to status information for each order

#### Throws

When orderIds array is empty or exceeds 1000 items

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When network request fails

#### See

[https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS](https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS)

#### Example

```typescript
async function summarizeStatuses(orderIds: number[]) {
  if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
  const { orders: items = [] } = await sdk.ordersDBS.getStatusesBulk(orderIds);
  const byId = new Map(items.map(item => [item.orderId, item]));
  if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
  const counts = { available: 0, failed: 0, incomplete: 0 };
  for (const orderId of orderIds) {
    const item = byId.get(orderId);
    if (item && item.errors?.length) counts.failed++;
    else if (item && item.wbStatus && item.supplierStatus) counts.available++;
    else counts.incomplete++;
  }
  return counts;
}
```

***

### confirmBulk()

```ts
confirmBulk(orderIds: number[]): Promise<BulkStatusChangeResponse>;
```

Defined in: [modules/orders-dbs/index.ts:616](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L616)

Confirm multiple DBS orders for assembly (bulk)

Moves up to 1000 orders from "new" to "confirmed" status in a single request.
This indicates the seller has acknowledged the orders and will begin
preparing them for delivery.

Rate limit: 60 requests/min, 1s interval, 10 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `orderIds` | `number`[] | Array of order IDs to confirm (1-1000 items) |

#### Returns

`Promise`\<[`BulkStatusChangeResponse`](../-internal-/interfaces/BulkStatusChangeResponse-1.md)\>

Promise resolving to confirmation results for each order

#### Throws

When orderIds array is empty or exceeds 1000 items

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When network request fails

#### See

[https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS](https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS)

#### Example

```typescript
async function confirmOrders(orderIds: number[]) {
  if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
  const { results: items = [] } = await sdk.ordersDBS.confirmBulk(orderIds);
  const byId = new Map(items.map(item => [item.orderId, item]));
  if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
  const counts = { confirmed: 0, failed: 0, unverified: 0 };
  for (const orderId of orderIds) {
    const item = byId.get(orderId);
    if (item && (item.isError || item.errors?.length)) counts.failed++;
    else if (item?.isError === false) counts.confirmed++;
    else counts.unverified++;
  }
  return counts;
}
```

***

### deliverBulk()

```ts
deliverBulk(orderIds: number[]): Promise<BulkStatusChangeResponse>;
```

Defined in: [modules/orders-dbs/index.ts:674](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L674)

Mark multiple DBS orders as delivered (bulk)

Moves up to 1000 orders to "delivered" status in a single request.
Use this when the seller has handed over the packages for delivery
to the customer. This triggers the delivery tracking process.

**Important:** Orders requiring IMEI must have it attached before calling this method.
Check `requiredMeta` array in `getNewOrders()` response — if it contains `"imei"`,
call `setImei()` first. Otherwise this method returns 409 with `"detail":"ImeiIsNotFilled"`.

Rate limit: 60 requests/min, 1s interval, 10 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `orderIds` | `number`[] | Array of order IDs to mark as delivered (1-1000 items) |

#### Returns

`Promise`\<[`BulkStatusChangeResponse`](../-internal-/interfaces/BulkStatusChangeResponse-1.md)\>

Promise resolving to delivery status results for each order. When WB returns
  application-level 409 MetaValidationFail, it surfaces in `result.results[].errors[]`
  with `code === 409` and `detail === 'MetaValidationFail'`; check
  `result.results[].errors[].metaDetails[]` per-order before retrying. (since 3.11.0 — WB API 2026-05-06)

#### Throws

When orderIds array is empty or exceeds 1000 items

#### Throws

409 — ImeiIsNotFilled: mandatory IMEI not attached to order

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When network request fails

#### See

[https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS](https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS)

#### Example

```typescript
async function deliverOrders(orderIds: number[]) {
  if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
  const { results: items = [] } = await sdk.ordersDBS.deliverBulk(orderIds);
  const byId = new Map(items.map(item => [item.orderId, item]));
  if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
  const counts = { dispatched: 0, failed: 0, unverified: 0 };
  for (const orderId of orderIds) {
    const item = byId.get(orderId);
    if (item && (item.isError || item.errors?.length)) counts.failed++;
    else if (item?.isError === false) counts.dispatched++;
    else counts.unverified++;
  }
  return counts;
}
```

***

### receiveBulk()

```ts
receiveBulk(orders: OrderCodeRequest[]): Promise<BulkStatusChangeResponse>;
```

Defined in: [modules/orders-dbs/index.ts:725](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L725)

Confirm customer receipt for multiple DBS orders (bulk)

Moves up to 1000 orders to "received" status in a single request.
Use this when the customer has received and accepted the delivery.
Requires the customer confirmation code for each order.

Rate limit: 60 requests/min, 1s interval, 10 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `orders` | [`OrderCodeRequest`](../-internal-/interfaces/OrderCodeRequest.md)[] | Array of orders with IDs and customer confirmation codes (1-1000 items) |

#### Returns

`Promise`\<[`BulkStatusChangeResponse`](../-internal-/interfaces/BulkStatusChangeResponse-1.md)\>

Promise resolving to receive confirmation results for each order

#### Throws

When orders array is empty, exceeds 1000 items, contains invalid orderId, or missing code

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When network request fails

#### See

[https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS](https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS)

#### Example

```typescript
async function receiveOrders(orders: { orderId: number; code: string }[]) {
  const orderIds = orders.map(order => order.orderId);
  if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
  const { results: items = [] } = await sdk.ordersDBS.receiveBulk(orders);
  const byId = new Map(items.map(item => [item.orderId, item]));
  if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
  const counts = { received: 0, failed: 0, unverified: 0 };
  for (const orderId of orderIds) {
    const item = byId.get(orderId);
    if (item && (item.isError || item.errors?.length)) counts.failed++;
    else if (item?.isError === false) counts.received++;
    else counts.unverified++;
  }
  return counts;
}
```

***

### rejectBulk()

```ts
rejectBulk(orders: OrderCodeRequest[]): Promise<BulkStatusChangeResponse>;
```

Defined in: [modules/orders-dbs/index.ts:785](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L785)

Reject delivery for multiple DBS orders (bulk)

Moves up to 1000 orders to "rejected" status in a single request.
Use this when the customer has refused to accept the delivery
(e.g., wrong product, damaged package, changed mind).
Requires the rejection code for each order.

Rate limit: 60 requests/min, 1s interval, 10 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `orders` | [`OrderCodeRequest`](../-internal-/interfaces/OrderCodeRequest.md)[] | Array of orders with IDs and rejection codes (1-1000 items) |

#### Returns

`Promise`\<[`BulkStatusChangeResponse`](../-internal-/interfaces/BulkStatusChangeResponse-1.md)\>

Promise resolving to rejection results for each order

#### Throws

When orders array is empty, exceeds 1000 items, contains invalid orderId, or missing code

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When network request fails

#### See

[https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS](https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS)

#### Example

```typescript
async function rejectOrders(orders: { orderId: number; code: string }[]) {
  const orderIds = orders.map(order => order.orderId);
  if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
  const { results: items = [] } = await sdk.ordersDBS.rejectBulk(orders);
  const byId = new Map(items.map(item => [item.orderId, item]));
  if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
  const counts = { rejected: 0, failed: 0, unverified: 0 };
  for (const orderId of orderIds) {
    const item = byId.get(orderId);
    if (item && (item.isError || item.errors?.length)) counts.failed++;
    else if (item?.isError === false) counts.rejected++;
    else counts.unverified++;
  }
  return counts;
}
```

***

### cancelBulk()

```ts
cancelBulk(orderIds: number[]): Promise<BulkStatusChangeResponse>;
```

Defined in: [modules/orders-dbs/index.ts:843](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L843)

Cancel multiple DBS orders (bulk)

Cancels up to 1000 orders in a single request. Use this when the seller
cannot fulfill the orders (e.g., out of stock, unable to deliver).
Orders can only be cancelled before they are delivered.

Rate limit: 60 requests/min, 1s interval, 10 burst

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `orderIds` | `number`[] | Array of order IDs to cancel (1-1000 items) |

#### Returns

`Promise`\<[`BulkStatusChangeResponse`](../-internal-/interfaces/BulkStatusChangeResponse-1.md)\>

Promise resolving to cancellation results for each order

#### Throws

When orderIds array is empty or exceeds 1000 items

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When network request fails

#### See

[https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS](https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS)

#### Example

```typescript
async function cancelOrders(orderIds: number[]) {
  if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
  const { results: items = [] } = await sdk.ordersDBS.cancelBulk(orderIds);
  const byId = new Map(items.map(item => [item.orderId, item]));
  if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
  const counts = { cancelled: 0, failed: 0, unverified: 0 };
  for (const orderId of orderIds) {
    const item = byId.get(orderId);
    if (item && (item.isError || item.errors?.length)) counts.failed++;
    else if (item?.isError === false) counts.cancelled++;
    else counts.unverified++;
  }
  return counts;
}
```

***

### checkMetaValidation()

```ts
checkMetaValidation(request: GetMetaBulkRequest): Promise<DBSMarkingDetailsResponse>;
```

Defined in: [modules/orders-dbs/index.ts:876](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L876)

Read DBS marking identifiers and WB decisions for each order.

Same request, response, quota and retry policy as [getMarkingDetails](#getmarkingdetails).
Check isError and optional errors before reviewing each key and decision.
Values may be null. Keep marking data out of logs. Review pending or unknown
decisions before any status change. In 7.x this method declared a top-level
`metaDetails` array; read `orders[].metaDetails` instead.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`GetMetaBulkRequest`](../-internal-/interfaces/GetMetaBulkRequest-1.md) | 1–1000 DBS order IDs, sent as ordersIds |

#### Returns

`Promise`\<[`DBSMarkingDetailsResponse`](../interfaces/DBSMarkingDetailsResponse.md)\>

Request ID and per-order marking details

#### Throws

When orders is empty or exceeds 1000 items

#### Since

3.16.0

#### Example

```typescript
const { orders } = await sdk.ordersDBS.checkMetaValidation({ orders: [123456, 234567] });
const failed = orders.filter(order => order.isError || order.errors?.length);
```

***

### getMarkingDetails()

```ts
getMarkingDetails(request: GetMetaBulkRequest): Promise<DBSMarkingDetailsResponse>;
```

Defined in: [modules/orders-dbs/index.ts:903](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L903)

Read DBS marking identifiers and WB decisions for each order.

Check isError and optional errors before reviewing each key and decision.
Values may be null. Keep marking data out of logs. Review pending or unknown
decisions before any status change. Delivery is a separate action.

Shares 150/min (400 ms refill, burst 20, HTTP 4XX costs 10) with [deleteMetaBulk](#deletemetabulk).
Coordinate separate clients for the same seller profile.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`GetMetaBulkRequest`](../-internal-/interfaces/GetMetaBulkRequest-1.md) | 1–1000 DBS order IDs, sent as ordersIds |

#### Returns

`Promise`\<[`DBSMarkingDetailsResponse`](../interfaces/DBSMarkingDetailsResponse.md)\>

Request ID and per-order marking details

#### Throws

When orders is empty or exceeds 1000 items

#### Since

7.1.0

#### Example

```typescript
const { orders } = await sdk.ordersDBS.getMarkingDetails({ orders: [123456, 234567] });
const failed = orders.filter(order => order.isError || order.errors?.length);
const pending = orders.filter(order =>
  !order.isError && !order.errors?.length && order.metaDetails.some(detail => detail.decision === 'pending')
);
```

***

### createOrdersStickers()

```ts
createOrdersStickers(options?: StickerParams, data?: StickerRequest): Promise<StickerResponse>;
```

Defined in: [modules/orders-dbs/index.ts:952](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L952)

Get DBS assembly-order stickers

Returns stickers for DBS (Delivery by Seller) assembly orders with delivery
to a pickup point, in SVG, ZPLV, ZPLH, or PNG format. Maximum 100 stickers
per request.

Mirrors the FBS `createOrdersSticker` method at the DBS endpoint path.
Request/response shape mirrors FBS stickers — verify field-level details
against the live orders-dbs spec.

Access (expanded): available to registered/authorized services via a basic
token + secret, as well as personal/service tokens.

Rate limit: 300 requests per minute, 200ms interval, burst 20 (mirrors FBS
stickers; confirm against the live spec).

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`StickerParams`](../-internal-/interfaces/StickerParams.md) | Sticker format and dimensions (`type`, `width`, `height`) |
| `data?` | [`StickerRequest`](../-internal-/interfaces/StickerRequest.md) | Request body containing order IDs (max 100) |

#### Returns

`Promise`\<[`StickerResponse`](../-internal-/interfaces/StickerResponse.md)\>

Promise resolving to the stickers response

#### Throws

When the orders array exceeds 100 items

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When network request fails or times out

#### See

[https://openapi.wildberries.ru/#tag/Sborochnye-zadaniya-DBS/paths/~1api~1marketplace~1v3~1dbs~1orders~1stickers/post](https://openapi.wildberries.ru/#tag/Sborochnye-zadaniya-DBS/paths/~1api~1marketplace~1v3~1dbs~1orders~1stickers/post)

#### Example

```typescript
const result = await sdk.ordersDBS.createOrdersStickers(
  { type: 'png', width: 58, height: 40 },
  { orders: [123, 456] },
);
// Keep sticker files in the printing workflow.
const stickerCount = result.stickers?.length ?? 0;
```

***

### getOrdersFinalPrice()

```ts
getOrdersFinalPrice(request: OrdersFinalPriceRequest): Promise<OrdersFinalPriceResponse>;
```

Defined in: [modules/orders-dbs/index.ts:1020](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/orders-dbs/index.ts#L1020)

Get seller prices and buyer-payable sums for assembly orders (task-203)

Returns, per assembly order ID:
- seller prices excluding discounts (`originalPrice`/`convertedOriginalPrice`)
- sums charged to the buyer including ALL discounts and cashback
  (`originalFinalPrice`/`convertedOriginalFinalPrice`)

For calculations, use `originalFinalPrice`/`convertedOriginalFinalPrice`.
The September 2026 WB news described missing data as `null`. The DBS
schema (`api.OrderFinalPriceResult` in `wildberries_api_doc/04-orders-dbs/_schemas.yaml`)
makes `data` optional and disallows `null`.

- Check for failures first. `isError: true` or a non-empty `errors` array
  indicates a failed order even when `data` is absent. Known errors include
  `404` NotFound, `400` StatusMismatch,
  `422` PriceNotCalculated (orders created before 23.07.2026).
- Only when a successful result omits `data`, use that order's
  `finalPrice`/`convertedFinalPrice` from `getNewOrders()` or `getOrders()`.
- `"data": {}` means generation is pending. Retry later (up to about a minute).
- Treat a missing result or explicit `"data": null` as incomplete.

Rate limit: 150 req/min, 400ms interval, burst 20; a request with a 4XX
response code is counted as 10 requests.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`OrdersFinalPriceRequest`](../-internal-/interfaces/OrdersFinalPriceRequest-1.md) | Request with assembly order IDs |

#### Returns

`Promise`\<[`OrdersFinalPriceResponse`](../-internal-/interfaces/OrdersFinalPriceResponse-1.md)\>

Promise resolving to per-order prices and sums

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When network request fails or times out

#### Since

4.4.0

#### See

[https://dev.wildberries.ru/docs/openapi/orders-dbs#tag/dbsAssemblyOrders/operation/postV3DbsOrdersFinalPrice](https://dev.wildberries.ru/docs/openapi/orders-dbs#tag/dbsAssemblyOrders/operation/postV3DbsOrdersFinalPrice)

#### Example

```typescript
async function summarizeFinalPrices(orderIds: number[]) {
  if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
  const { results: items } = await sdk.ordersDBS.getOrdersFinalPrice({ orders: orderIds });
  const byId = new Map(items.map(item => [item.orderId, item]));
  if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
  const counts = { ready: 0, pending: 0, fallback: 0, failed: 0, incomplete: 0 };
  for (const orderId of orderIds) {
    const item = byId.get(orderId);
    if (!item) counts.incomplete++;
    else if (item.isError || item.errors?.length) counts.failed++;
    else if (item.data === undefined) counts.fallback++; // Use the order listing's finalPrice.
    else if (item.data === null) counts.incomplete++; // Unexpected under the WB schema.
    else if (Object.keys(item.data).length === 0) counts.pending++; // Retry later.
    else if (Number.isFinite(item.data.originalFinalPrice)) counts.ready++;
    else counts.incomplete++;
  }
  return counts;
}
```

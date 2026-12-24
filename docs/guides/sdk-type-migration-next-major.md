# SDK type migration plan for the next major version

**Proposed.** The 7.x sections describe the current SDK. The next-major changes
require a separate release decision. You can prepare now without changing the
SDK version or casting responses.

## Pickup marking details

### WB response contract

Both pickup methods send `{ ordersIds: number[] }` to
`POST /api/marketplace/v3/click-collect/orders/meta/details`. The WB OpenAPI
[Russian schema](https://dev.wildberries.ru/api/swagger/yaml/ru/06-in-store-pickup.yaml)
and [English schema](https://dev.wildberries.ru/api/swagger/yaml/en/06-in-store-pickup.yaml)
reference `#/components/schemas/api.OrdersMetaDetailsResponse` for HTTP 200.
The Russian snapshot used here has SHA-256
`9dceb516bb761649be9897df3102ee1dae8bcb2600dc7635be62e142ccf4d7f6`.
This describes the published contract. No live order requests were used.

Each order requires `orderId`, `isError` and `metaDetails`. Optional `errors`
contain an integer `code` and a string `detail`. Each marking requires a string
`key`, a string `decision` and a `value` that can be a string or `null`.
The SDK exports this shape for typed fixtures and consumers of validated data.

```typescript
import type { PickupMetaDetailsResponse } from 'daytona-wildberries-typescript-sdk';

const sample: PickupMetaDetailsResponse = {
  requestId: 'pickup-read',
  orders: [
    {
      orderId: 123456,
      isError: false,
      metaDetails: [
        { key: 'sgtin', value: 'sample-a', decision: 'pending' },
        { key: 'sgtin', value: 'sample-b', decision: 'sgtinIntroduced' },
        { key: 'imei', value: null, decision: 'required' },
      ],
    },
    {
      orderId: 234567,
      isError: true,
      errors: [{ code: 404, detail: 'NotFound' }],
      metaDetails: [],
    },
  ],
};
```

### 7.x consumption

Both methods pass the body through unchanged. Pick one call per batch of
1–1000 IDs. Both reads share the marking quota with `deleteMetaBulk` and keep
their read retry policy.

| Call | 7.x declaration | What to use |
| --- | --- | --- |
| `getMetaBulk({ ordersIds })` | `GetOrderMetaBulkResponse` with flat `OrderMetaV2` items | Use only `requestId` and `orders[].orderId` through this declaration. The SDK never creates flat fields. |
| `checkMetaValidation(ordersIds)` | `CheckMetaValidationResponse` with nested details and optional `value` | Use for values, decisions and errors. Handle `undefined` as well as `null` in 7.x. |

For a list of returned IDs, keep the existing object argument. An ID can also
belong to a failed order.

```typescript
const batch = await sdk.inStorePickup.getMetaBulk({ ordersIds: [123456, 234567] });
const returnedIds = batch.orders.map(order => order.orderId);
```

For marking data, replace the call above with the array form below. Match by ID,
keep repeated keys and review each decision. A supplied value can still be
pending. Avoid logging marking values.

```typescript
const ids = [123456, 234567];
const { orders } = await sdk.inStorePickup.checkMetaValidation(ids);
for (const id of ids) {
  const order = orders.find(item => item.orderId === id);
  if (!order || order.isError) {
    console.warn('Order unavailable', order?.errors?.map(error => error.code) ?? []);
    continue;
  }
  for (const { key, value, decision } of order.metaDetails) {
    console.log(key, decision, value == null ? 'no value' : 'value supplied');
  }
}
```

### Proposed next major

1. Keep both names and request arguments. Declare both results as
   `Promise<PickupMetaDetailsResponse>` after rechecking the WB schema.
   Keep the same transport, retries and quota.
2. Replace reads of `order.error` with `order.isError` and `order.errors`.
   Replace `order.sgtin` with `order.metaDetails.filter(d => d.key === 'sgtin')`
   and review each entry. Apply the same pattern to `gtin`, `imei`, `uin` and
   `customsDeclaration`. Avoid converting entries into a single value per key.
3. Update mocks that omit `value` to supply a string or explicit `null`.
   Compile consumers in strict mode and test mixed batches, absent error lists,
   repeated keys and pending decisions before upgrading.

## Promotion payment history

### WB responses and the Node.js transport

The WB Promotion OpenAPI schema for `GET /adv/v1/payments` specifies a JSON
array for HTTP 200 and no body for HTTP 204 (no top-ups found). With the
SDK's Axios Node.js HTTP adapter, a bodyless 204 resolves to the empty string
`''`. This is the adapter's decoding of an empty body. WB sends no JSON value
on 204. The SDK returns the decoded body without the status code.

### 7.x compatibility

`getAdvPayments(options?: GetAdvPaymentsParams)` still declares
`Promise<AdvPaymentItem[]>`. Widening that declaration in 7.x would break
existing array assignments and calls to `map` or `reduce`. Those calls can
already fail at runtime on 204. The fallback `body ?? []` preserves `''`.
Use an array check when you want an empty list for either kind of empty result.

```typescript
const body = await sdk.promotion.getAdvPayments({
  from: '2025-01-01',
  to: '2025-01-31',
});
const payments = Array.isArray(body) ? body : [];
const ids = payments.map(payment => payment.id);
```

To distinguish a 204 from a 200 containing `[]`, pass the original result to
a function accepting the new type-only export `AdvPaymentsResponse`. This
example works with the unchanged 7.x method once that export is available.

```typescript
import type { AdvPaymentsResponse } from 'daytona-wildberries-typescript-sdk';

function paymentSummary(body: AdvPaymentsResponse) {
  if (body === '') return 'No history returned';
  return `Payments returned: ${body.length}`;
}

const history = await sdk.promotion.getAdvPayments({
  from: '2025-01-01',
  to: '2025-01-31',
});
console.log(paymentSummary(history));
```

### Proposed next major for payment history

1. Recheck the WB responses and empty-body decoding on supported adapters.
   For the Node.js behavior above, change only this method's declared return
   type to `Promise<AdvPaymentsResponse>`, where `AdvPaymentsResponse` is
   `AdvPaymentItem[] | ''`. Keep the request, transport and retry policy unchanged.
2. Move array operations after the guard. Use the union in wrappers that pass
   through the raw body. Wrappers promising a list can return the guarded array.
3. Compile callers in strict mode. Test populated 200, empty 200 (`[]`) and
   bodyless 204 (`''` after decoding) separately, including any reporting that
   distinguishes an empty array from missing history.

## Promotion search clusters

### WB cluster response

For HTTP 200 on `POST /adv/v0/normquery/list`, WB requires `items`. It can
be `null` or an array of non-null rows. Each row requires both IDs and
`normQueries`. Only `active` can be `null` inside that object. The SDK exports
`V0GetNormQueryListWireResponse` for fixtures and data you have validated.

```typescript
import type { V0GetNormQueryListWireResponse } from 'daytona-wildberries-typescript-sdk';

const sample: V0GetNormQueryListWireResponse = {
  items: [
    {
      advertId: 123,
      nmId: 456,
      normQueries: { active: null, excluded: [], archived: ['red', 'green'] },
    },
  ],
};
```

### 7.x cluster lists

`getNormqueryList` still returns `Promise<V0GetNormQueryListResponse>` and
passes the response through unchanged. The new `archived?: string[]` keeps
older mocks valid. The 7.x type also allows missing fields, null rows and
`excluded: null`. Use the inferred result type and guard each list separately.
An item with no active clusters can still have archived clusters.

```typescript
const result = await sdk.promotion.getNormqueryList({
  items: [{ advertId: 123, nmId: 456 }],
});
for (const row of result.items ?? []) {
  if (!row?.normQueries) continue;
  const { active, excluded, archived } = row.normQueries;
  console.log(row.advertId, row.nmId, active ?? [], excluded ?? [], archived ?? []);
}
```

### Proposed next major for cluster lists

1. Recheck the WB schema before changing the declared return type to
   `Promise<V0GetNormQueryListWireResponse>`. Keep the request and transport unchanged.
2. Update mocks and wrappers that construct responses. Supply `items`, remove
   null rows, include both IDs and provide all three cluster lists. Use `[]`
   for empty `excluded` and `archived` arrays.
3. Keep the guards for `items` and `active`. Compile callers in strict mode and
   test `items: null`, `items: []` and an archived list alongside `active: null`.

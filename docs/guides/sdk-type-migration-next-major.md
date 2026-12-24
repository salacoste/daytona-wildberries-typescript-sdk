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

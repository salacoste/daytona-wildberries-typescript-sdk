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

## Promotion daily search cluster statistics

### WB daily statistics response

For HTTP 200 on `POST /adv/v1/normquery/stats`, WB requires an `items` array
and both `advertId` and `nmId` on each item. An item can omit `dailyStats`.
Each day requires `date` and can omit `stat`. When present, `stat` requires
the eight fields shown in `metrics` below. The other three fields (`views`,
`ctr`, `cpm`) are optional. WB documents explicit `null` for cost-per-click
(CPC) campaigns. The type-only export `V1GetNormQueryStatsWireResponse` describes
the WB schema for fixtures and validated data.

```typescript
import type { V1GetNormQueryStatsWireResponse } from 'daytona-wildberries-typescript-sdk';

const metrics = {
  normQuery: 'blue', clicks: 2, atbs: 1, orders: 1,
  cpc: 3, avgPos: 4, shks: 1, spend: 6,
};
const date = '2026-01-01';
const sample: V1GetNormQueryStatsWireResponse = {
  items: [
    { advertId: 123, nmId: 456 },
    { advertId: 123, nmId: 457, dailyStats: [{ date }] },
    {
      advertId: 124, nmId: 456,
      dailyStats: [{ date, stat: { ...metrics, views: null, ctr: null, cpm: null } }],
    },
    {
      advertId: 125, nmId: 456,
      dailyStats: [{ date, stat: { ...metrics, views: 100, ctr: 2, cpm: 60 } }],
    },
  ],
};
```

### 7.x daily statistics

`getNormqueryStatsV1` passes the body through unchanged. Its 7.x return type
`Promise<V1GetNormQueryStatsResponse>` requires both `dailyStats` and `stat`,
makes every field inside `stat` optional and excludes explicit `null` for the
three metrics. Neither response type is assignable to the other. A helper
accepting both types lets strict linters see why the guards are necessary.
Use `??` to keep zero distinct from unavailable data.

```typescript
import type { V1GetNormQueryStatsWireResponse } from 'daytona-wildberries-typescript-sdk';

type Stats = Awaited<ReturnType<typeof sdk.promotion.getNormqueryStatsV1>>;
function showStats(result: Stats | V1GetNormQueryStatsWireResponse) {
  for (const item of result.items) {
    for (const { date, stat } of item.dailyStats ?? []) {
      if (!stat) continue;
      console.log(date, stat.views ?? 'N/A', stat.ctr ?? 'N/A', stat.cpm ?? 'N/A');
    }
  }
}

const result = await sdk.promotion.getNormqueryStatsV1({
  from: '2026-01-01',
  to: '2026-01-30',
  items: [{ advertId: 123, nmId: 456 }],
});
showStats(result);
```

### Proposed next major for daily statistics

1. Recheck the WB schema and change the declared result to
   `Promise<V1GetNormQueryStatsWireResponse>`. Keep the request and transport unchanged.
2. Update wrappers that expose the result. Replace direct array access and
   metric formatting with the guards above. Check `value != null` before
   calling `value.toFixed(2)` on a metric.
3. Replace partial `stat` mocks with all eight required fields or omit `stat`.
   Compile consumers in strict mode and test missing details, absent metrics,
   CPC nulls and populated cost-per-thousand-impressions (CPM) data including zero.

## Promotion bid recommendations

### WB bid response

For HTTP 200 on `GET /api/advert/v0/bids/recommendations`, both variants require
`advertId`, `nmId` and `paymentType`. The type-only export
`V0BidsRecommendationsWireResponse` describes these variants for fixtures and
validated data.

- **CPM** requires `normQueries`. Each cluster requires only `normQuery`.
  WB can omit any of `reachMin`, `reachMedium` and `reachMax`. Each may contain
  `bidKopecks`, `bidKopecksMin`, both or neither. The minimum alone does not
  supply a recommended amount. The optional card-level `base` can contain
  `competitiveBid`, `leadersBid` and `top2`, each with optional `bidKopecks`.
  A supplied `top2.bidKopecks` of zero means the top bid is unused.
- **CPC** requires `levels`. Each level requires all three position ranges.
  Each range can omit `bidKopecks`.

```typescript
import type { V0BidsRecommendationsWireResponse } from 'daytona-wildberries-typescript-sdk';

const cpm: V0BidsRecommendationsWireResponse = {
  advertId: 123, nmId: 456, paymentType: 'cpm',
  base: { competitiveBid: {}, top2: { bidKopecks: 0 } },
  normQueries: [
    { normQuery: 'blue' },
    { normQuery: 'green', reachMin: { bidKopecksMin: 5 }, reachMedium: {}, reachMax: { bidKopecks: 10 } },
  ],
};
const cpc: V0BidsRecommendationsWireResponse = {
  advertId: 124, nmId: 456, paymentType: 'cpc',
  levels: [{ range1To2: {}, range3To10: { bidKopecks: 12 }, range11To34: {} }],
};
```

### 7.x bid recommendations

`getBidsRecommendations` passes the body through unchanged. Its 7.x return
type `Promise<BidsRecommendationsResponse>` allows missing `paymentType` and
arrays but requires all three reach objects and every `bidKopecks` inside
a supplied bid. Neither response type covers every value of the other.
Accept both in a reader, branch on the payment model and keep zero distinct
from a missing amount.

```typescript
import type { V0BidsRecommendationsWireResponse } from 'daytona-wildberries-typescript-sdk';

type Bids = Awaited<ReturnType<typeof sdk.promotion.getBidsRecommendations>>;
function showBids(body: Bids | V0BidsRecommendationsWireResponse) {
  if (body.paymentType === 'cpm') {
    console.log('Top 2', body.base?.top2?.bidKopecks ?? 'N/A');
    for (const row of body.normQueries ?? []) {
      console.log(row.normQuery, row.reachMin?.bidKopecks ?? 'N/A',
        row.reachMedium?.bidKopecks ?? 'N/A', row.reachMax?.bidKopecks ?? 'N/A');
    }
  } else if (body.paymentType === 'cpc') {
    for (const level of body.levels ?? []) {
      console.log('1-2', level.range1To2.bidKopecks ?? 'N/A',
        '3-10', level.range3To10.bidKopecks ?? 'N/A',
        '11-34', level.range11To34.bidKopecks ?? 'N/A');
    }
  }
}

showBids(await sdk.promotion.getBidsRecommendations({ advertId: 123, nmId: 456 }));
```

The 7.x range helpers use a CPM cluster only when `reachMin.bidKopecks` and
`reachMax.bidKopecks` are both finite and the lower amount does not exceed
the upper. Zero counts as a supplied amount. A missing bound excludes that
whole cluster. The helpers ignore `bidKopecksMin` and `reachMedium`.

`extractBidRange` takes the lowest lower bound and highest upper bound across
usable clusters. For example, ranges of 10–30 and 20–50 alongside a cluster
with only a lower bound of 1 give 10–50 kopecks. If no pair qualifies, including
an empty list or a CPC response, `extractBidRange` returns `null`, `validateBid`
skips the check and `clampBid` returns the original bid.

### Proposed next major for bid recommendations

1. Recheck both WB variants and change the declared result to
   `Promise<V0BidsRecommendationsWireResponse>`. Keep the request and transport
   unchanged. Update wrappers and mocks to supply the discriminator and its
   corresponding array, including empty arrays.
2. Narrow by `paymentType` before reading model-specific fields. Keep the
   optional reach and amount guards. Update the range helper signatures to
   accept the new result before switching callers.
3. Compile consumers in strict mode. Test full and sparse responses for both
   models, including missing reaches, minimum-only bids, zero and empty ranges.

## Grouped sales funnel history

The [WB Analytics schema](https://dev.wildberries.ru/api/swagger/yaml/ru/11-analytics.yaml)
describes two different HTTP 200 bodies under `/api/analytics/v3/sales-funnel`.

| POST path | Body | Where to read rows |
| --- | --- | --- |
| `/grouped/history` | Object with required `data` referencing `GroupedHistoryResponse` | `body.data` |
| `/products/history` | Direct `ItemHistoryResponse` array | `body` |

The Russian snapshot has SHA-256
`9bc5f7ca8498fe08e0e899d931817023f30da2a3ec506534c70a076ea56edf9c`.
The older local Russian schema calls the direct array `ProductHistoryResponse`.
Both schemas place only the grouped array inside `data`.

### Reading grouped results in 7.x

`getSalesFunnelGroupedHistory` declares `Promise<SalesFunnelGroupedHistoryResponse>`
and passes the body through unchanged. Calling `forEach` on the WB object can
throw. The release after 7.0.0 adds the type `SalesFunnelGroupedHistoryWireResponse`
at the package root and in `daytona-wildberries-typescript-sdk/analytics`.
Its required `data` field uses the existing array type. The type adds no
runtime validation.

This example works on 7.0.0. It accepts both the documented body and direct
arrays from existing mocks. It checks the fields needed to count history
entries per subject and distinguishes an empty array from a malformed result.

```typescript
type Rows = import('daytona-wildberries-typescript-sdk/analytics').SalesFunnelGroupedHistoryResponse;

function readGroups(body: Rows | { data: Rows }): Rows {
  const rows = Array.isArray(body) ? body : body?.data;
  if (!Array.isArray(rows) || !rows.every(row =>
    typeof row?.product?.subjectName === 'string' && Array.isArray(row.history)
  )) {
    throw new TypeError('Invalid grouped history response');
  }
  return rows;
}

const body = await sdk.analytics.getSalesFunnelGroupedHistory({
  selectedPeriod: { start: '2026-01-01', end: '2026-01-07' },
  aggregationLevel: 'day',
});
for (const row of readGroups(body)) {
  console.log(row.product.subjectName, row.history.length);
}
```

Once you upgrade to the release after 7.0.0, you can replace `{ data: Rows }`
in the helper with the imported `SalesFunnelGroupedHistoryWireResponse` type.

### Proposed next major for grouped history

1. Recheck the WB schema before changing the signature to
   `getSalesFunnelGroupedHistory(data: SalesFunnelGroupedHistoryRequest): Promise<SalesFunnelGroupedHistoryWireResponse>`.
   Keep the same request and transport. Keep `SalesFunnelGroupedHistoryResponse`
   as the array type and leave `getSalesFunnelProductsHistory` unchanged.
2. Wrappers expecting an array will fail strict compilation. Return `body.data`
   from array-based wrappers and move indexing, iteration and length checks to
   that array. Change grouped mocks from `rows` to `{ data: rows }`.
3. Compile consumers in strict mode and test populated, empty and malformed
   bodies before dropping support for direct arrays in the grouped helper.

## DBS marking reads

In 7.x, the deprecated `ordersDBS.checkMetaValidation({ orders: ids })` retains
the 7.0.0 return type `DBSCheckMetaValidationResponse`. TypeScript accepts
`response.metaDetails` for compatibility. Reading it is unsafe because WB
does not guarantee this top-level field. The SDK passes through the raw response
and never converts a marking decision into a validation status.

**7.x after 7.0.0 (Unreleased).** Replace that call with `getMarkingDetails`.
The package root exports `DBSMarkingDetailsResponse`. Both methods accept
1–1000 IDs, send `{ ordersIds: ids }` to `POST /api/marketplace/v3/dbs/orders/meta/details`
and share the [marking quota](/guides/orders-dbs-getting-started#rate-limit-tiers)
and HTTP 4XX penalties with `deleteMetaBulk`. Call just one read per batch.

```typescript
import type { DBSMarkingDetailsResponse } from 'daytona-wildberries-typescript-sdk';

const ids = [123456, 234567];
const batch: DBSMarkingDetailsResponse = await sdk.ordersDBS.getMarkingDetails({ orders: ids });
const review = ids.map(id => {
  const order = batch.orders.find(item => item.orderId === id);
  if (!order || order.isError || order.errors?.length) {
    return { id, unavailable: true, codes: order?.errors?.map(error => error.code) };
  }
  return { id, decisions: order.metaDetails.map(({ key, decision }) => ({ key, decision })) };
});
```

Keep repeated keys and unknown decisions. A `value` may be a string or `null`.
Keep values out of logs. Review missing orders, errors, empty lists and pending
or unfamiliar decisions before taking any action.

**8.x migration.** Use the strict `sdk.ordersDBS.checkMetaValidation({ orders: ids })`
on the 8.x branch. Keep reading `orders[].metaDetails` and let TypeScript infer
the response. Remove any remaining top-level `metaDetails` reads from clients
and test fixtures.

## DBS bulk marking results

The release after 7.0.0 adds the type-only export `DBSBulkMetaWireResponse`
at the package root. Use it for fixtures and validated responses. The 7.x
methods forward the original body. They do not create `orders[].success`.

| Methods on `sdk.ordersDBS` | 7.x return declaration | WB response |
| --- | --- | --- |
| `deleteMetaBulk` | `Promise<DeleteMetaBulkResponse>` | `requestId` and `results` |
| `setImeiBulk`, `setSgtinBulk`, `setGtinBulk`, `setUinBulk`, `setCustomsDeclarationBulk` | `Promise<SetMetaBulkResponse>` | Same envelope, including customs declarations |

The [Russian WB schema](https://dev.wildberries.ru/api/swagger/yaml/ru/05-dbs.yaml)
from 2026-12-24 references `api.StatusSetResponses` for all six operations.
The [English schema](https://dev.wildberries.ru/api/swagger/yaml/en/05-dbs.yaml)
also confirms deletion. In the release after 7.0.0, the local DBS schema
corrects the customs response from HTTP 204 to HTTP 200 with `requestId`
and `results`. An empty body gives no per-order confirmation. This comparison
uses the schemas only, without live order requests.

In 7.x, accept the response as `unknown` and [check every requested ID](/guides/orders-dbs-workflows#bulk-marking-results).
Each row requires `orderId` and `isError`. Read optional `errors[]` on that row
for `code` and `detail`, including `InvalidOriginCountryCode`. A successful
HTTP request can include failed orders. Reconcile missing or failed rows before
retrying any write. Keep `getMarkingDetails()` separate. It reads decisions
from `orders[].metaDetails`.

### Proposed next major for DBS

1. Change the six return declarations together to `Promise<DBSBulkMetaWireResponse>`.
   Keep the input shapes and pass the body through unchanged.
2. Replace legacy mocks and reads of `orders[].success`, `error` and top-level
   `errors` with `results[].isError` and per-row `errors`. Require exactly one
   confirmed row per requested ID before dependent writes, even after upgrading.

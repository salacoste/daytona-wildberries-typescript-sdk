# SDK type migration from 7.x to 8.x

8.0.0 declares the response shapes WB actually returns. Each section describes
the 7.x behavior first, then how to migrate to 8.x. Request bodies, quotas and
transport are unchanged unless a section says otherwise.

## Regional sales in 8.x

The 8.x SDK removes `reports.getAnalyticsRegionSale()` and the `/reports` types
`RegionSaleItem` and `RegionSaleResponse`. WB disabled the endpoint on 2026-11-03.
Follow the [Order Feed migration guide](./region-sale-to-order-feed.md) to count
purchased items by delivery location. Define revenue and regional shares separately.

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

### Migrating pickup reads from 7.x to 8.x

In 8.x both methods return `Promise<PickupMetaDetailsResponse>`. Pick one
call per batch of 1–1000 IDs. Both reads still pass the WB body through
unchanged, share the marking quota with `deleteMetaBulk` and keep their read
retry policy. The SDK performs no runtime validation.

| Unchanged call | 7.x result | Caller changes for 8.x |
| --- | --- | --- |
| `getMetaBulk({ ordersIds })` | `GetOrderMetaBulkResponse` with flat `OrderMetaV2` items | Read `isError`, optional `errors` and nested `metaDetails` on each order. |
| `checkMetaValidation(ordersIds)` | `CheckMetaValidationResponse` with optional `value` | Supply a string or explicit `null` for every detail in mocks and wrappers. |

The old types remain available for historical data. Use the root export
`PickupMetaDetailsResponse` for wrappers returning the 8.x response.
Replace `order.error` with `order.isError` and `order.errors`. Replace
`order.sgtin` with all matching entries, keeping each decision. Apply the
same pattern to `gtin`, `imei`, `uin` and `customsDeclaration`.

```typescript
const batch = await sdk.inStorePickup.getMetaBulk({ ordersIds: [123456, 234567] });
for (const order of batch.orders) {
  if (order.isError) {
    console.warn('Order unavailable', order.errors?.map(error => error.code) ?? []);
    continue;
  }
  const markings = order.metaDetails.filter(detail => detail.key === 'sgtin');
  for (const { value, decision } of markings) {
    console.log(decision, value === null ? 'no value' : 'value supplied');
  }
}
```

If you already pass an array, keep that call. Match results by ID and handle
missing orders. A supplied value can still be pending. Avoid logging marking values.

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
    console.log(key, decision, value === null ? 'no value' : 'value supplied');
  }
}
```

Compile consumers in strict mode and test mixed batches, absent error lists,
repeated keys and pending decisions before upgrading.

## Promotion payment history

### WB responses and the Node.js transport

The WB Promotion OpenAPI schema for `GET /adv/v1/payments` specifies a JSON
array for HTTP 200 and no body for HTTP 204 (no top-ups found). With the
SDK's Axios Node.js HTTP adapter, a bodyless 204 resolves to the empty string
`''`. This is the adapter's decoding of an empty body. WB sends no JSON value
on 204. The SDK returns the decoded body without the status code.

### Migrating payment history from 7.x to 8.x

In 7.x, `getAdvPayments(options?: GetAdvPaymentsParams)` declared
`Promise<AdvPaymentItem[]>`. In 8.x it declares `Promise<AdvPaymentsResponse>`,
where `AdvPaymentsResponse` is `AdvPaymentItem[] | ''`. The request, transport
and retry policy are unchanged.

Before assigning the result to an array or calling `map` or `reduce`, narrow
the type. A wrapper that promises a list can use the following fallback for
both empty results. The expression `body ?? []` would preserve `''`.

```typescript
const body = await sdk.promotion.getAdvPayments({
  from: '2025-01-01',
  to: '2025-01-31',
});
const payments = Array.isArray(body) ? body : [];
const ids = payments.map(payment => payment.id);
```

To distinguish a bodyless 204 from a 200 containing `[]`, keep the raw
result and check for `''` first. Use the root type export in wrappers that
pass through the response.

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

Compile callers in strict mode. Test a populated 200, an empty 200 (`[]`)
and a bodyless 204 (`''` after decoding) separately, especially when reporting
distinguishes an empty list from missing history.

## Promotion search clusters

### WB cluster response

For HTTP 200 on `POST /adv/v0/normquery/list`, WB requires `items`. It can
be `null` or an array of non-null rows. Each row requires both IDs and
`normQueries`, which requires `active`, `excluded` and `archived`. Only
`active` can be `null` inside that object.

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

### Migrating cluster lists from 7.x to 8.x

In 7.x, `getNormqueryList` declares `Promise<V0GetNormQueryListResponse>`.
That type allows missing fields, `null` rows and `excluded: null`, and makes
`archived` optional.

In 8.x, the method returns `Promise<V0GetNormQueryListWireResponse>`. The
request and response body are unchanged. Update mocks and wrappers that build
responses: supply `items`, remove `null` rows, include both IDs and provide all
three lists. Use `[]` for empty `excluded` and `archived`. Keep the guards for
`items` and `active`. An item with no active clusters can still have archived
clusters.

```typescript
const result = await sdk.promotion.getNormqueryList({
  items: [{ advertId: 123, nmId: 456 }],
});
for (const row of result.items ?? []) {
  const { active, excluded, archived } = row.normQueries;
  console.log(row.advertId, row.nmId, active ?? [], excluded, archived);
}
```

Compile consumers in strict mode. Test `items: null`, `items: []` and an
archived list alongside `active: null`.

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

### Migrating daily statistics from 7.x to 8.x

In 7.x, `getNormqueryStatsV1` declares `Promise<V1GetNormQueryStatsResponse>`.
That type requires both `dailyStats` and `stat`, makes every field in `stat`
optional and excludes explicit `null` for the three metrics.

In 8.x, the method returns `Promise<V1GetNormQueryStatsWireResponse>`. The
request and response body are unchanged. Update wrappers to use the root
export below. For mocks, supply all eight required fields or omit `stat`.
Skip missing details and use `??` to preserve zero. Before formatting a metric
with `value.toFixed(2)`, check `value != null`.

```typescript
import type { V1GetNormQueryStatsWireResponse } from 'daytona-wildberries-typescript-sdk';

function showStats(result: V1GetNormQueryStatsWireResponse) {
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

Compile consumers in strict mode. Test missing details, omitted metrics,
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

### Migrating bid recommendations to 8.x

In 8.x, `getBidsRecommendations` returns
`Promise<V0BidsRecommendationsWireResponse>`. The request and response body
stay unchanged. Update wrappers and mocks to supply `paymentType` and the
corresponding array, even when it is empty. Narrow by `paymentType` before
reading model-specific fields. Use `?.` for optional reaches and `??` for
missing amounts so that zero remains visible.

```typescript
import type { V0BidsRecommendationsWireResponse } from 'daytona-wildberries-typescript-sdk';

function showBids(body: V0BidsRecommendationsWireResponse) {
  if (body.paymentType === 'cpm') {
    console.log('Top 2', body.base?.top2?.bidKopecks ?? 'N/A');
    for (const row of body.normQueries) {
      console.log(row.normQuery, row.reachMin?.bidKopecks ?? 'N/A',
        row.reachMedium?.bidKopecks ?? 'N/A', row.reachMax?.bidKopecks ?? 'N/A');
    }
  } else if (body.paymentType === 'cpc') {
    for (const level of body.levels) {
      console.log('1-2', level.range1To2.bidKopecks ?? 'N/A',
        '3-10', level.range3To10.bidKopecks ?? 'N/A',
        '11-34', level.range11To34.bidKopecks ?? 'N/A');
    }
  }
}

showBids(await sdk.promotion.getBidsRecommendations({ advertId: 123, nmId: 456 }));
```

In 8.x, `extractBidRange`, `validateBid` and `clampBid` accept both the legacy
7.x result and the new response. They ignore CPC position bids and still
accept legacy clusters without a payment type. They use a CPM cluster only
when `reachMin.bidKopecks` and
`reachMax.bidKopecks` are both finite and the lower amount does not exceed
the upper. Zero counts as a supplied amount. A missing bound excludes that
whole cluster. The helpers ignore `bidKopecksMin` and `reachMedium`.

`extractBidRange` takes the lowest lower bound and highest upper bound across
usable clusters. For example, ranges of 10–30 and 20–50 alongside a cluster
with only a lower bound of 1 give 10–50 kopecks. If no pair qualifies, including
an empty list or a CPC response, `extractBidRange` returns `null`, `validateBid`
skips the check and `clampBid` returns the original bid.

Compile consumers in strict mode and test full, sparse and empty responses
for both models. Include missing reaches, minimum-only bids and zero.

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
throw. 7.1.0 adds the type `SalesFunnelGroupedHistoryWireResponse`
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

Once you upgrade to 7.1.0, you can replace `{ data: Rows }`
in the helper with the imported `SalesFunnelGroupedHistoryWireResponse` type.

### Migrating grouped history from 7.x to 8.x

In 8.x, `getSalesFunnelGroupedHistory(data: SalesFunnelGroupedHistoryRequest)`
returns `Promise<SalesFunnelGroupedHistoryWireResponse>`. The request and
transport are unchanged. `SalesFunnelGroupedHistoryResponse` remains the array
type of `data`, and `getSalesFunnelProductsHistory` still returns a direct array.

Wrappers expecting an array fail strict compilation. Read `body.data` and move
indexing, iteration and length checks to that array. Change grouped mocks from
`rows` to `{ data: rows }`. The `readGroups` helper above accepts both shapes
and still validates rows, so it keeps working during the upgrade.

```typescript
const result = await sdk.analytics.getSalesFunnelGroupedHistory({
  selectedPeriod: { start: '2026-01-01', end: '2026-01-07' },
  aggregationLevel: 'day',
});
for (const row of result.data) {
  console.log(row.product.subjectName, row.history.length);
}
```

The SDK adds no runtime validation. Compile consumers in strict mode and test
populated, empty and malformed bodies.

## DBS marking reads

In 8.x, `ordersDBS.checkMetaValidation({ orders: ids })` declares the nested
WB response. `DBSCheckMetaValidationResponse` is now an alias of
`DBSMarkingDetailsResponse`. In 7.x, the deprecated method kept the 7.0.0
top-level `metaDetails` declaration, which WB does not return. The SDK passes
through the raw response and never converts a marking decision into a
validation status.

`getMarkingDetails` from 7.1.0 stays available in 8.x with the same request
and response. The package root exports `DBSMarkingDetailsResponse`. Both methods accept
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

### Migrating DBS marking reads from 7.x to 8.x

Code that calls `getMarkingDetails` compiles unchanged. If you call
`checkMetaValidation`, read `orders[].metaDetails` and let TypeScript infer
the response. Remove any remaining top-level `metaDetails` reads from clients
and test fixtures.

## DBS bulk marking results

7.1.0 adds the type-only export `DBSBulkMetaWireResponse`
at the package root. Use it for fixtures and validated responses. The 7.x
methods forward the original body. They do not create `orders[].success`.

| Methods on `sdk.ordersDBS` | 7.x return declaration | WB response |
| --- | --- | --- |
| `deleteMetaBulk` | `Promise<DeleteMetaBulkResponse>` | `requestId` and `results` |
| `setImeiBulk`, `setSgtinBulk`, `setGtinBulk`, `setUinBulk`, `setCustomsDeclarationBulk` | `Promise<SetMetaBulkResponse>` | Same envelope, including customs declarations |

The [Russian WB schema](https://dev.wildberries.ru/api/swagger/yaml/ru/05-dbs.yaml)
from 2026-12-24 references `api.StatusSetResponses` for all six operations.
The [English schema](https://dev.wildberries.ru/api/swagger/yaml/en/05-dbs.yaml)
also confirms deletion. In 7.1.0, the local DBS schema
corrects the customs response from HTTP 204 to HTTP 200 with `requestId`
and `results`. An empty body gives no per-order confirmation. This comparison
uses the schemas only, without live order requests.

In 7.x, accept the response as `unknown` and [check every requested ID](/guides/orders-dbs-workflows#bulk-marking-results).
Each row requires `orderId` and `isError`. Read optional `errors[]` on that row
for `code` and `detail`, including `InvalidOriginCountryCode`. A successful
HTTP request can include failed orders. Reconcile missing or failed rows before
retrying any write. Keep `getMarkingDetails()` separate. It reads decisions
from `orders[].metaDetails`.

### Migrating bulk marking results from 7.x to 8.x

In 8.x, all six methods return `Promise<DBSBulkMetaWireResponse>`. The input
shapes and the transport are unchanged, and the SDK still forwards the WB body
without validation. `DeleteMetaBulkResponse` and `SetMetaBulkResponse` remain
exported for 7.x code but are deprecated. WB never returns them, and 9.0.0
removes them ([9.x migration](/guides/migration-v9#legacy-dbs-bulk-marking-types)).

Code that reads `orders[].success`, `orders[].error` or top-level `errors` now
fails strict compilation. Read `results[].isError` and the per-row `errors`
instead, and change mocks to `{ requestId, results }`. Before any dependent
write, still require exactly one confirmed row per requested ID.

```typescript
const ids = [7, 8];
const result = await sdk.ordersDBS.setImeiBulk({
  orders: ids.map(orderId => ({ orderId, imei: '123456789012345' })),
});
const failed = ids.filter(id => {
  const rows = result.results.filter(row => row.orderId === id);
  return rows.length !== 1 || rows[0].isError || rows[0].errors?.length;
});
if (failed.length) throw new Error(`Reconcile orders ${failed.join(', ')}`);
```

The `requireMarkingSuccess` helper in the DBS workflow guide takes `unknown`,
so it accepts both the 7.x and 8.x declarations.

## DBW bulk marking results

8.1.0 keeps the return types of `sdk.ordersFBW.deleteMetaBulk()` and
`setSgtinBulk()` and deprecates them. 9.0.0 switches both methods to
`Promise<DBWBulkMetaWireResponse>`; see the
[9.x migration](/guides/migration-v9#dbw-bulk-marking-results).

| Method on `sdk.ordersFBW` | 8.x return declaration | WB response |
| --- | --- | --- |
| `deleteMetaBulk` | `Promise<DBWDeleteMetaBulkResponse>` | `requestId` and `results` |
| `setSgtinBulk` | `Promise<DBWSetMetaBulkResponse>` | Same envelope |

The [Russian WB schema](https://dev.wildberries.ru/api/swagger/yaml/ru/04-orders-dbw.yaml)
from 2026-12-25 (SHA-256 `b32122de9b7c2fe011f02b79882d85c63c193ad43d521a6be58e354ca9178fc2`)
references `api.StatusSetResponses` for `meta/sgtin` and declares the same
envelope inline for `meta/delete`. The legacy `orders[].success`,
`orders[].error` and top-level `errors` fields never appear in WB responses.
This comparison uses the schema only, without live order requests.

The same schema requires `{ key, ordersIds }` for `meta/delete`. Up to 8.0.0
the SDK sent `{ orders, key }`. Since 8.1.0 it maps `request.orders` to
`ordersIds`; callers keep passing `orders`.

8.1.0 exports `DBWBulkMetaWireResponse` from the package root. It is the same
envelope as `DBSBulkMetaWireResponse`; `errors[].detail` is a free string such as
`FailedToUpdateMeta` or `ImeiIsNotFilled`. In 8.x, cast the result to it and
check every requested ID:

```typescript
import type { DBWBulkMetaWireResponse } from 'daytona-wildberries-typescript-sdk';

const ids = [7, 8];
const result = (await sdk.ordersFBW.setSgtinBulk({
  orders: ids.map(orderId => ({ orderId, sgtins: ['0104600000000000215ABCDEF'] })),
})) as unknown as DBWBulkMetaWireResponse;
const failed = ids.filter(id => {
  const rows = result.results.filter(row => row.orderId === id);
  return rows.length !== 1 || rows[0].isError || rows[0].errors?.length;
});
if (failed.length) throw new Error(`Reconcile orders ${failed.join(', ')}`);
```

In 9.0.0 the cast is unnecessary. Code that reads the legacy fields fails
strict compilation there, and mocks must use `{ requestId, results }`.


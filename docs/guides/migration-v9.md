# Migration Guide — v9.0.0

9.0.0 is a **major release**. It removes SDK methods whose Wildberries endpoints
are disabled, and it drops type declarations that WB never returns. Each section
names the 8.x API, why it changed, and the replacement.

**Upgrading**: every removed symbol below produces a **TypeScript compile error**
at the call site. Request quotas and transport are unchanged unless a section
says otherwise.

## DBW bulk marking results

`sdk.ordersFBW.deleteMetaBulk()` and `setSgtinBulk()` return
`Promise<DBWBulkMetaWireResponse>`. WB answers both with `api.StatusSetResponses`
(04-orders-dbw.yaml): a `requestId` and one `results[]` row per order with
`orderId`, `isError` and optional `errors[]` (`code`, `detail`).

| Method on `sdk.ordersFBW` | 8.x return declaration | 9.x return declaration |
| --- | --- | --- |
| `deleteMetaBulk` | `Promise<DBWDeleteMetaBulkResponse>` | `Promise<DBWBulkMetaWireResponse>` |
| `setSgtinBulk` | `Promise<DBWSetMetaBulkResponse>` | `Promise<DBWBulkMetaWireResponse>` |

The SDK already forwarded the WB body unchanged in 8.x, so runtime behavior is
the same. `DBWDeleteMetaBulkResponse` and `DBWSetMetaBulkResponse` (deprecated
in 8.1.0) are removed. Code that reads `orders[].success`, `orders[].error` or
top-level `errors` fails strict compilation; read `results[].isError` and the
per-row `errors` instead, and change mocks to `{ requestId, results }`.

```typescript
// 8.x
const legacy = (await sdk.ordersFBW.setSgtinBulk(request)) as unknown as DBWBulkMetaWireResponse;

// 9.x
const ids = [7, 8];
const result = await sdk.ordersFBW.setSgtinBulk({
  orders: ids.map(orderId => ({ orderId, sgtins: ['0104600000000000215ABCDEF'] })),
});
const failed = ids.filter(id => {
  const rows = result.results.filter(row => row.orderId === id);
  return rows.length !== 1 || rows[0].isError || rows[0].errors?.length;
});
if (failed.length) throw new Error(`Reconcile orders ${failed.join(', ')}`);
```

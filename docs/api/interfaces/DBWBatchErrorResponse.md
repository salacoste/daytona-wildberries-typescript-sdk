[Wildberries API TypeScript SDK](../modules.md) / DBWBatchErrorResponse

# Interface: DBWBatchErrorResponse

Defined in: [types/orders-fbw.types.ts:625](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L625)

Per-order error in a DBW confirm/cancel response (`results[].errors[]`).
Mirrors WB schema `api.BatchErrorResponse`.

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="code"></a> `code` | `404` \| `409` | Error code: - `404` — `NotFound`: the order was not found - `409` — `StatusMismatch`: the operation is not possible for the order's current status (confirm needs `new`; cancel needs `new` or `confirm` — `complete` cannot be cancelled) | [types/orders-fbw.types.ts:632](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L632) |
| <a id="detail"></a> `detail` | `"NotFound"` \| `"StatusMismatch"` | Error detail: `NotFound` | `StatusMismatch` | [types/orders-fbw.types.ts:634](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L634) |

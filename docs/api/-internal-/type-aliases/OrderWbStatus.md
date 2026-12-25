[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / OrderWbStatus

# Type Alias: OrderWbStatus

```ts
type OrderWbStatus = 
  | "waiting"
  | "sorted"
  | "sold"
  | "canceled"
  | "canceled_by_client"
  | "declined_by_client"
  | "defect"
  | "ready_for_pickup"
  | "postponed_delivery"
  | "accepted_by_carrier"
  | "sent_to_carrier"
  | "delivering_by_carrier";
```

Defined in: [types/orders-fbs.types.ts:26](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L26)

Wildberries system order status.

Cross-border assembly orders:
- `delivering_by_carrier` — the order was handed to the carrier and is on its
  way to the Wildberries warehouse. Returned for orders created on/after 2026-11-12.
- `accepted_by_carrier` / `sent_to_carrier` — superseded by `delivering_by_carrier`;
  still returned ONLY for orders created before 2026-11-12.

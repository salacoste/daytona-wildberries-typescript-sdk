[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SupplyWaybillProcessingStatus

# Type Alias: SupplyWaybillProcessingStatus

```ts
type SupplyWaybillProcessingStatus = "processing" | "complete" | "error" | "inconsistentTareType";
```

Defined in: [types/orders-fbs.types.ts:1416](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1416)

Electronic waybill (ETrN) processing status of a supply:
- `processing` — the waybill is being processed
- `complete` — processing completed
- `error` — processing or signing error
- `inconsistentTareType` — the declared shipping-unit type mismatches the actual type at acceptance
Maps to swagger schema: SupplyWaybillStatus.status

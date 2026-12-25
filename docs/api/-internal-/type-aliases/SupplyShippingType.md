[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SupplyShippingType

# Type Alias: SupplyShippingType

```ts
type SupplyShippingType = "selfShipping" | "transportCompany";
```

Defined in: [types/orders-fbs.types.ts:1316](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1316)

Type of shipping to the shipping point:
- `selfShipping` — shipping at the seller's expense
- `transportCompany` — delivery via a transport company. For this shipping type the
  electronic waybill ID (ETrN) must also be attached to the supply —
  see `updateSuppliesWaybill()`
Maps to swagger schema: UpdateSupplyShippingMethod.shippingType

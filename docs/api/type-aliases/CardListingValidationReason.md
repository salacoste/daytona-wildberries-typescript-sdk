[Wildberries API TypeScript SDK](../modules.md) / CardListingValidationReason

# Type Alias: CardListingValidationReason

```ts
type CardListingValidationReason = 
  | "tnved_missing"
  | "supplier_inn_missing"
  | "supplier_not_registered"
  | "supplier_inactive"
  | "product_group_not_registered"
  | "kiz_required"
  | "kiz_certificate_missing";
```

Defined in: [types/products.types.ts:1289](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/products.types.ts#L1289)

Reason a card listing failed validation.
Returned for `overallVerdict.status: 2` (validation rejected) in `getCardsList()` responses.

## Since

4.3.0

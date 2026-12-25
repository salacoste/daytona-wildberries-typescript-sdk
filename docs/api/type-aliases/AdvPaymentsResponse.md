[Wildberries API TypeScript SDK](../modules.md) / AdvPaymentsResponse

# Type Alias: AdvPaymentsResponse

```ts
type AdvPaymentsResponse = AdvPaymentItem[] | "";
```

Defined in: [types/promotion.types.ts:3346](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3346)

Node.js body of `GET /adv/v1/payments`: payment history (200) or an empty
string (204). The 7.x method keeps its array-only declaration for compatibility.

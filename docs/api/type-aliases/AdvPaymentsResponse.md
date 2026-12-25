[Wildberries API TypeScript SDK](../modules.md) / AdvPaymentsResponse

# Type Alias: AdvPaymentsResponse

```ts
type AdvPaymentsResponse = AdvPaymentItem[] | "";
```

Defined in: [types/promotion.types.ts:3352](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3352)

Node.js body of `GET /adv/v1/payments`: payment history (200) or an empty
string (bodyless 204). An empty array is a valid 200 response.

## Since

7.1.0

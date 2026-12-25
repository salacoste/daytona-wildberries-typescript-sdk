[Wildberries API TypeScript SDK](../modules.md) / GetAdvPaymentsParams

# Type Alias: GetAdvPaymentsParams

```ts
type GetAdvPaymentsParams = {
  from?: string;
  to?: string;
};
```

Defined in: [types/promotion.types.ts:3313](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3313)

Query-параметры `GET /adv/v1/payments` — история пополнений счёта
([PromotionModule.getAdvPayments](../classes/PromotionModule.md#getadvpayments)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="from"></a> `from?` | `string` | Начало интервала, `YYYY-MM-DD` | [types/promotion.types.ts:3315](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3315) |
| <a id="to"></a> `to?` | `string` | Конец интервала, `YYYY-MM-DD`. Минимальный интервал — 1 день, максимальный — 31 | [types/promotion.types.ts:3317](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3317) |

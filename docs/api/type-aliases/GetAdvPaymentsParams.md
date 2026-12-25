[Wildberries API TypeScript SDK](../modules.md) / GetAdvPaymentsParams

# Type Alias: GetAdvPaymentsParams

```ts
type GetAdvPaymentsParams = {
  from?: string;
  to?: string;
};
```

Defined in: [types/promotion.types.ts:3309](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3309)

Query-параметры `GET /adv/v1/payments` — история пополнений счёта
([PromotionModule.getAdvPayments](../classes/PromotionModule.md#getadvpayments)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="from"></a> `from?` | `string` | Начало интервала, `YYYY-MM-DD` | [types/promotion.types.ts:3311](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3311) |
| <a id="to"></a> `to?` | `string` | Конец интервала, `YYYY-MM-DD`. Минимальный интервал — 1 день, максимальный — 31 | [types/promotion.types.ts:3313](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3313) |

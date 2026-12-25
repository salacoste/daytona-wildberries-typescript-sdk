[Wildberries API TypeScript SDK](../modules.md) / AdvBalanceCashback

# Type Alias: AdvBalanceCashback

```ts
type AdvBalanceCashback = {
  sum?: number;
  percent?: number;
  expiration_date?: string;
};
```

Defined in: [types/promotion.types.ts:3193](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3193)

Промо-бонусы в ответе [AdvBalanceResponse](AdvBalanceResponse.md).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="sum"></a> `sum?` | `number` | Сумма промо-бонусов | [types/promotion.types.ts:3195](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3195) |
| <a id="percent"></a> `percent?` | `number` | Процент от суммы пополнения бюджета кампании, который можно оплатить промо-бонусами за один раз | [types/promotion.types.ts:3197](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3197) |
| <a id="expiration_date"></a> `expiration_date?` | `string` | Дата окончания действия промо-бонусов (ISO 8601) | [types/promotion.types.ts:3199](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3199) |

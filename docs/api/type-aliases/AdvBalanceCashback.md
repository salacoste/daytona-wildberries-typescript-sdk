[Wildberries API TypeScript SDK](../modules.md) / AdvBalanceCashback

# Type Alias: AdvBalanceCashback

```ts
type AdvBalanceCashback = {
  sum?: number;
  percent?: number;
  expiration_date?: string;
};
```

Defined in: [types/promotion.types.ts:3197](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3197)

Промо-бонусы в ответе [AdvBalanceResponse](AdvBalanceResponse.md).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="sum"></a> `sum?` | `number` | Сумма промо-бонусов | [types/promotion.types.ts:3199](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3199) |
| <a id="percent"></a> `percent?` | `number` | Процент от суммы пополнения бюджета кампании, который можно оплатить промо-бонусами за один раз | [types/promotion.types.ts:3201](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3201) |
| <a id="expiration_date"></a> `expiration_date?` | `string` | Дата окончания действия промо-бонусов (ISO 8601) | [types/promotion.types.ts:3203](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3203) |

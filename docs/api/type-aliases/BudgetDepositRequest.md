[Wildberries API TypeScript SDK](../modules.md) / BudgetDepositRequest

# Type Alias: BudgetDepositRequest

```ts
type BudgetDepositRequest = {
  sum?: number;
  cashback_sum?: number;
  cashback_percent?: number;
  type?: number;
  return?: boolean;
};
```

Defined in: [types/promotion.types.ts:3234](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3234)

Тело запроса `POST /adv/v1/budget/deposit` — пополнение бюджета кампании
([PromotionModule.createBudgetDeposit](../classes/PromotionModule.md#createbudgetdeposit)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="sum"></a> `sum?` | `number` | Общая сумма пополнения бюджета | [types/promotion.types.ts:3236](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3236) |
| <a id="cashback_sum"></a> `cashback_sum?` | `number` | Сумма пополнения бюджета промо-бонусами. Пополнить можно только процент от общей суммы, указанный в поле `percent` ответа [PromotionModule.getAdvBalance](../classes/PromotionModule.md#getadvbalance); остаток спишется с источника пополнения `type`. Промо-бонусы доступны только для источников `0` и `1`. | [types/promotion.types.ts:3242](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3242) |
| <a id="cashback_percent"></a> `cashback_percent?` | `number` | Процент от суммы пополнения, который можно пополнить промо-бонусами — значение поля `percent` из ответа [PromotionModule.getAdvBalance](../classes/PromotionModule.md#getadvbalance). Обязателен, если указан `cashback_sum`. | [types/promotion.types.ts:3248](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3248) |
| <a id="type"></a> `type?` | `number` | Тип источника пополнения: `0` — счёт, `1` — баланс, `3` — бонусы | [types/promotion.types.ts:3250](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3250) |
| <a id="return"></a> `return?` | `boolean` | Флаг возврата ответа: `true` — в ответе вернётся обновлённый размер бюджета кампании, `false` или не указан — не вернётся | [types/promotion.types.ts:3255](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3255) |

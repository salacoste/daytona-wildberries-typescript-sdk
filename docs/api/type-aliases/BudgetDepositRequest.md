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

Defined in: [types/promotion.types.ts:3230](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3230)

Тело запроса `POST /adv/v1/budget/deposit` — пополнение бюджета кампании
([PromotionModule.createBudgetDeposit](../classes/PromotionModule.md#createbudgetdeposit)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="sum"></a> `sum?` | `number` | Общая сумма пополнения бюджета | [types/promotion.types.ts:3232](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3232) |
| <a id="cashback_sum"></a> `cashback_sum?` | `number` | Сумма пополнения бюджета промо-бонусами. Пополнить можно только процент от общей суммы, указанный в поле `percent` ответа [PromotionModule.getAdvBalance](../classes/PromotionModule.md#getadvbalance); остаток спишется с источника пополнения `type`. Промо-бонусы доступны только для источников `0` и `1`. | [types/promotion.types.ts:3238](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3238) |
| <a id="cashback_percent"></a> `cashback_percent?` | `number` | Процент от суммы пополнения, который можно пополнить промо-бонусами — значение поля `percent` из ответа [PromotionModule.getAdvBalance](../classes/PromotionModule.md#getadvbalance). Обязателен, если указан `cashback_sum`. | [types/promotion.types.ts:3244](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3244) |
| <a id="type"></a> `type?` | `number` | Тип источника пополнения: `0` — счёт, `1` — баланс, `3` — бонусы | [types/promotion.types.ts:3246](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3246) |
| <a id="return"></a> `return?` | `boolean` | Флаг возврата ответа: `true` — в ответе вернётся обновлённый размер бюджета кампании, `false` или не указан — не вернётся | [types/promotion.types.ts:3251](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3251) |

[Wildberries API TypeScript SDK](../modules.md) / AdvBalanceResponse

# Type Alias: AdvBalanceResponse

```ts
type AdvBalanceResponse = {
  balance?: number;
  net?: number;
  bonus?: number;
  currency?: string;
  cashbacks?: AdvBalanceCashback[];
};
```

Defined in: [types/promotion.types.ts:3212](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3212)

Ответ `GET /adv/v1/balance` — счёт, баланс и бонусы кабинета WB Продвижение
([PromotionModule.getAdvBalance](../classes/PromotionModule.md#getadvbalance)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="balance"></a> `balance?` | `number` | Счёт | [types/promotion.types.ts:3214](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3214) |
| <a id="net"></a> `net?` | `number` | Баланс | [types/promotion.types.ts:3216](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3216) |
| <a id="bonus"></a> `bonus?` | `number` | Бонусы | [types/promotion.types.ts:3218](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3218) |
| <a id="currency"></a> `currency?` | `string` | Валюта кабинета продавца (ISO 4217, напр. 'RUB'). Поле добавлено в SDK в task-170; в схеме WB этого метода его нет. | [types/promotion.types.ts:3223](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3223) |
| <a id="cashbacks"></a> `cashbacks?` | [`AdvBalanceCashback`](AdvBalanceCashback.md)[] | Промо-бонусы | [types/promotion.types.ts:3225](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3225) |

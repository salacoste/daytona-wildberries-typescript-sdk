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

Defined in: [types/promotion.types.ts:3208](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3208)

Ответ `GET /adv/v1/balance` — счёт, баланс и бонусы кабинета WB Продвижение
([PromotionModule.getAdvBalance](../classes/PromotionModule.md#getadvbalance)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="balance"></a> `balance?` | `number` | Счёт | [types/promotion.types.ts:3210](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3210) |
| <a id="net"></a> `net?` | `number` | Баланс | [types/promotion.types.ts:3212](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3212) |
| <a id="bonus"></a> `bonus?` | `number` | Бонусы | [types/promotion.types.ts:3214](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3214) |
| <a id="currency"></a> `currency?` | `string` | Валюта кабинета продавца (ISO 4217, напр. 'RUB'). Поле добавлено в SDK в task-170; в схеме WB этого метода его нет. | [types/promotion.types.ts:3219](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3219) |
| <a id="cashbacks"></a> `cashbacks?` | [`AdvBalanceCashback`](AdvBalanceCashback.md)[] | Промо-бонусы | [types/promotion.types.ts:3221](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3221) |

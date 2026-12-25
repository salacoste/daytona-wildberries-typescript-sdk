[Wildberries API TypeScript SDK](../modules.md) / AdvPaymentItem

# Type Alias: AdvPaymentItem

```ts
type AdvPaymentItem = {
  id?: number;
  date?: string;
  sum?: number;
  type?: number;
  statusId?: number;
  cardStatus?: string;
  currency?: string;
};
```

Defined in: [types/promotion.types.ts:3322](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3322)

Элемент ответа `GET /adv/v1/payments` — одно пополнение счёта
([PromotionModule.getAdvPayments](../classes/PromotionModule.md#getadvpayments)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="id"></a> `id?` | `number` | ID платежа | [types/promotion.types.ts:3324](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3324) |
| <a id="date"></a> `date?` | `string` | Дата платежа | [types/promotion.types.ts:3326](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3326) |
| <a id="sum"></a> `sum?` | `number` | Сумма платежа | [types/promotion.types.ts:3328](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3328) |
| <a id="type"></a> `type?` | `number` | Тип источника списания: `0` — счёт, `1` — баланс, `3` — картой | [types/promotion.types.ts:3330](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3330) |
| <a id="statusid"></a> `statusId?` | `number` | Статус: `0` — ошибка, `1` — обработано | [types/promotion.types.ts:3332](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3332) |
| <a id="cardstatus"></a> `cardStatus?` | `string` | Статус операции при оплате картой: `success`, `fail`, `pending`, `unknown` | [types/promotion.types.ts:3334](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3334) |
| <a id="currency"></a> `currency?` | `string` | Код валюты по ISO 4217, например `RUB`. В схеме WB для ответа HTTP 200 это поле необязательно для каждого платежа. | [types/promotion.types.ts:3339](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3339) |

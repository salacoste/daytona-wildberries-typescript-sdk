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

Defined in: [types/promotion.types.ts:3326](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3326)

Элемент ответа `GET /adv/v1/payments` — одно пополнение счёта
([PromotionModule.getAdvPayments](../classes/PromotionModule.md#getadvpayments)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="id"></a> `id?` | `number` | ID платежа | [types/promotion.types.ts:3328](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3328) |
| <a id="date"></a> `date?` | `string` | Дата платежа | [types/promotion.types.ts:3330](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3330) |
| <a id="sum"></a> `sum?` | `number` | Сумма платежа | [types/promotion.types.ts:3332](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3332) |
| <a id="type"></a> `type?` | `number` | Тип источника списания: `0` — счёт, `1` — баланс, `3` — картой | [types/promotion.types.ts:3334](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3334) |
| <a id="statusid"></a> `statusId?` | `number` | Статус: `0` — ошибка, `1` — обработано | [types/promotion.types.ts:3336](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3336) |
| <a id="cardstatus"></a> `cardStatus?` | `string` | Статус операции при оплате картой: `success`, `fail`, `pending`, `unknown` | [types/promotion.types.ts:3338](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3338) |
| <a id="currency"></a> `currency?` | `string` | Код валюты по ISO 4217, например `RUB`. В схеме WB для ответа HTTP 200 это поле необязательно для каждого платежа. | [types/promotion.types.ts:3343](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3343) |

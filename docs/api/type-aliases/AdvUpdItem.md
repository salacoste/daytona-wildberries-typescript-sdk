[Wildberries API TypeScript SDK](../modules.md) / AdvUpdItem

# Type Alias: AdvUpdItem

```ts
type AdvUpdItem = {
  updNum?: number;
  updTime?: string;
  updSum?: number;
  advertId?: number;
  campName?: string;
  advertType?: number;
  paymentType?: string;
  advertStatus?: number;
};
```

Defined in: [types/promotion.types.ts:3281](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3281)

Элемент ответа `GET /adv/v1/upd` — одно списание ([PromotionModule.getAdvUpd](../classes/PromotionModule.md#getadvupd)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="updnum"></a> `updNum?` | `number` | Номер выставленного документа | [types/promotion.types.ts:3283](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3283) |
| <a id="updtime"></a> `updTime?` | `string` | Время списания | [types/promotion.types.ts:3285](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3285) |
| <a id="updsum"></a> `updSum?` | `number` | Выставленная сумма | [types/promotion.types.ts:3287](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3287) |
| <a id="advertid"></a> `advertId?` | `number` | ID кампании | [types/promotion.types.ts:3289](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3289) |
| <a id="campname"></a> `campName?` | `string` | Название кампании | [types/promotion.types.ts:3291](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3291) |
| <a id="adverttype"></a> `advertType?` | `number` | Тип кампании | [types/promotion.types.ts:3293](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3293) |
| <a id="paymenttype"></a> `paymentType?` | `string` | Источник списания: `Баланс`, `Бонусы`, `Счёт`, `Кэшбэк` | [types/promotion.types.ts:3295](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3295) |
| <a id="advertstatus"></a> `advertStatus?` | `number` | Статус кампании: `-1` — удалена, `4` — готова к запуску, `7` — завершена, `8` — отменена, `9` — активна, `11` — на паузе | [types/promotion.types.ts:3300](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3300) |

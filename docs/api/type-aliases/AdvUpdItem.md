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

Defined in: [types/promotion.types.ts:3285](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3285)

Элемент ответа `GET /adv/v1/upd` — одно списание ([PromotionModule.getAdvUpd](../classes/PromotionModule.md#getadvupd)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="updnum"></a> `updNum?` | `number` | Номер выставленного документа | [types/promotion.types.ts:3287](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3287) |
| <a id="updtime"></a> `updTime?` | `string` | Время списания | [types/promotion.types.ts:3289](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3289) |
| <a id="updsum"></a> `updSum?` | `number` | Выставленная сумма | [types/promotion.types.ts:3291](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3291) |
| <a id="advertid"></a> `advertId?` | `number` | ID кампании | [types/promotion.types.ts:3293](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3293) |
| <a id="campname"></a> `campName?` | `string` | Название кампании | [types/promotion.types.ts:3295](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3295) |
| <a id="adverttype"></a> `advertType?` | `number` | Тип кампании | [types/promotion.types.ts:3297](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3297) |
| <a id="paymenttype"></a> `paymentType?` | `string` | Источник списания: `Баланс`, `Бонусы`, `Счёт`, `Кэшбэк` | [types/promotion.types.ts:3299](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3299) |
| <a id="advertstatus"></a> `advertStatus?` | `number` | Статус кампании: `-1` — удалена, `4` — готова к запуску, `7` — завершена, `8` — отменена, `9` — активна, `11` — на паузе | [types/promotion.types.ts:3304](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3304) |

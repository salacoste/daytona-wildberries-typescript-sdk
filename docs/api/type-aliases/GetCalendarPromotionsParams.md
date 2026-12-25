[Wildberries API TypeScript SDK](../modules.md) / GetCalendarPromotionsParams

# Type Alias: GetCalendarPromotionsParams

```ts
type GetCalendarPromotionsParams = {
  startDateTime: string;
  endDateTime: string;
  allPromo: boolean;
  limit?: number;
  offset?: number;
};
```

Defined in: [types/promotion.types.ts:2008](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2008)

Query-параметры `GET /api/v1/calendar/promotions` — список акций
([PromotionModule.getCalendarPromotions](../classes/PromotionModule.md#getcalendarpromotions)).

Объявлен как type-алиас, а не interface: это точная замена прежнего анонимного типа
в сигнатуре метода (см. пояснение в разделе «Finance Types (task-295)»).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="startdatetime"></a> `startDateTime` | `string` | Начало периода, формат `YYYY-MM-DDTHH:MM:SSZ` | [types/promotion.types.ts:2010](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2010) |
| <a id="enddatetime"></a> `endDateTime` | `string` | Конец периода, формат `YYYY-MM-DDTHH:MM:SSZ` | [types/promotion.types.ts:2012](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2012) |
| <a id="allpromo"></a> `allPromo` | `boolean` | Показать акции: `false` — доступные для участия, `true` — все акции | [types/promotion.types.ts:2014](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2014) |
| <a id="limit"></a> `limit?` | `number` | Количество запрашиваемых акций, от 1 до 1000 | [types/promotion.types.ts:2016](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2016) |
| <a id="offset"></a> `offset?` | `number` | После какого элемента выдавать данные, от 0 | [types/promotion.types.ts:2018](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2018) |

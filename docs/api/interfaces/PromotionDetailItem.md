[Wildberries API TypeScript SDK](../modules.md) / PromotionDetailItem

# Interface: PromotionDetailItem

Defined in: [types/promotion.types.ts:2098](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2098)

Детальная информация об акции

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="id"></a> `id?` | `number` | ID акции | [types/promotion.types.ts:2100](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2100) |
| <a id="name"></a> `name?` | `string` | Название акции | [types/promotion.types.ts:2102](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2102) |
| <a id="description"></a> `description?` | `string` | Описание акции | [types/promotion.types.ts:2104](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2104) |
| <a id="advantages"></a> `advantages?` | `string`[] | Преимущества акции | [types/promotion.types.ts:2106](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2106) |
| <a id="startdatetime"></a> `startDateTime?` | `string` | Начало акции | [types/promotion.types.ts:2108](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2108) |
| <a id="enddatetime"></a> `endDateTime?` | `string` | Конец акции | [types/promotion.types.ts:2110](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2110) |
| <a id="inpromoactionleftovers"></a> `inPromoActionLeftovers?` | `number` | Количество товаров с остатками, участвующих в акции | [types/promotion.types.ts:2112](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2112) |
| <a id="inpromoactiontotal"></a> `inPromoActionTotal?` | `number` | Общее количество товаров, участвующих в акции | [types/promotion.types.ts:2114](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2114) |
| <a id="notinpromoactionleftovers"></a> `notInPromoActionLeftovers?` | `number` | Количество товаров с остатками, не участвующих в акции | [types/promotion.types.ts:2116](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2116) |
| <a id="notinpromoactiontotal"></a> `notInPromoActionTotal?` | `number` | Общее количество товаров, не участвующих в акции | [types/promotion.types.ts:2118](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2118) |
| <a id="participationpercentage"></a> `participationPercentage?` | `number` | Уже участвующие в акции товары, % | [types/promotion.types.ts:2120](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2120) |
| <a id="type"></a> `type?` | `"regular"` \| `"auto"` | Тип акции: regular — акция, auto — автоакция | [types/promotion.types.ts:2122](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2122) |
| <a id="exceptionproductscount"></a> `exceptionProductsCount?` | `number` | Количество товаров, исключенных из автоакции до её старта | [types/promotion.types.ts:2124](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2124) |
| <a id="ranging"></a> `ranging?` | [`PromotionRangingItem`](PromotionRangingItem.md)[] | Ранжирование (если подключено) | [types/promotion.types.ts:2126](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2126) |

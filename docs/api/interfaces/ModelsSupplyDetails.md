[Wildberries API TypeScript SDK](../modules.md) / ModelsSupplyDetails

# Interface: ModelsSupplyDetails

Defined in: [types/orders-fbw.types.ts:198](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L198)

## Example

```json
{
 "phone": "+7 903 *** 98 62",
 "statusID": 5,
 "statusName": "Принято",
 "boxTypeID": 5,
 "boxTypeName": "Монопаллеты",
 "createDate": "2025-07-15T17:17:45+03:00",
 "supplyDate": "2025-07-15T00:00:00+03:00",
 "factDate": "2025-07-18T11:37:32+03:00",
 "updatedDate": "2025-07-18T12:59:53+03:00",
 "warehouseID": 507,
 "warehouseName": "Коледино",
 "actualWarehouseID": 507,
 "actualWarehouseName": "Коледино",
 "transitWarehouseID": null,
 "transitWarehouseName": "",
 "acceptanceCost": 5000,
 "paidAcceptanceCoefficient": 10,
 "rejectReason": null,
 "supplierAssignName": "Магазн",
 "storageCoef": "215",
 "deliveryCoef": "200",
 "quantity": 10,
 "readyForSaleQuantity": 0,
 "acceptedQuantity": 10,
 "unloadingQuantity": 10,
 "depersonalizedQuantity": 0,
 "discrepancies": 0,
 "correctedQuantity": 2
}
```

`correctedQuantity` in the example is illustrative — WB returns it only when acceptance
discrepancies were recorded for the supply.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="phone"></a> `phone?` | `string` | Телефон пользователя, создавшего поставку | [types/orders-fbw.types.ts:200](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L200) |
| <a id="statusid"></a> `statusID?` | `1` \| `2` \| `5` \| `3` \| `4` \| `6` | ID статуса поставки: - `1` — Не запланировано - `2` — Запланировано - `3` — Отгрузка разрешена - `4` — Идёт приёмка - `5` — Принято - `6` — Отгружено на воротах | [types/orders-fbw.types.ts:202](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L202) |
| <a id="statusname"></a> `statusName?` | \| `"Не запланировано"` \| `"Запланировано"` \| `"Отгрузка разрешена"` \| `"Идёт приёмка"` \| `"Принято"` \| `"Отгружено на воротах"` | Статус поставки | [types/orders-fbw.types.ts:204](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L204) |
| <a id="virtualtypeid"></a> `virtualTypeID?` | `number` | ID типа виртуальной поставки. Отображается только для поставок с `"boxTypeID":0`. - `0` — Перенос остатков - `1` — Обезличка - `4` — QR-поставка - `5` — Допринято - `6` — Скан-приёмка | [types/orders-fbw.types.ts:212](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L212) |
| <a id="virtualtypename"></a> `virtualTypeName?` | `string` | Тип виртуальной поставки. Отображается только для поставок с `"boxTypeID":0`. - `Перенос остатков` - `Обезличка` - `QR-поставка` - `Допринято` - `Скан-приёмка` | [types/orders-fbw.types.ts:214](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L214) |
| <a id="boxtypeid"></a> `boxTypeID?` | `number` | ID типа поставки: - `0` — Без коробов (виртуальная поставка) - `1` и `2` — Короба - `5` — Монопаллеты - `6` — Суперсейф - `7` — Поштучная паллета | [types/orders-fbw.types.ts:216](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L216) |
| <a id="boxtypename"></a> `boxTypeName?` | `string` | Тип поставки: - `Короба` - `Монопаллеты` - `Суперсейф` - `Без коробов` - `Поштучная паллета` | [types/orders-fbw.types.ts:218](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L218) |
| <a id="isboxonpallet"></a> `isBoxOnPallet?` | `boolean` | Является ли поставка типом «Поштучная паллета» | [types/orders-fbw.types.ts:220](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L220) |
| <a id="createdate"></a> `createDate?` | `string` | Дата и время создания поставки | [types/orders-fbw.types.ts:222](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L222) |
| <a id="supplydate"></a> `supplyDate?` | `string` | Плановая дата отгрузки поставки | [types/orders-fbw.types.ts:224](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L224) |
| <a id="factdate"></a> `factDate?` | `string` | Дата фактической отгрузки поставки | [types/orders-fbw.types.ts:226](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L226) |
| <a id="updateddate"></a> `updatedDate?` | `string` | Дата изменения поставки | [types/orders-fbw.types.ts:228](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L228) |
| <a id="warehouseid"></a> `warehouseID?` | `number` | ID склада, на который планируется поставка | [types/orders-fbw.types.ts:230](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L230) |
| <a id="warehousename"></a> `warehouseName?` | `string` | Название склада, на который планируется поставка | [types/orders-fbw.types.ts:232](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L232) |
| <a id="actualwarehouseid"></a> `actualWarehouseID?` | `number` | ID склада, на который поставка была привезена | [types/orders-fbw.types.ts:234](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L234) |
| <a id="actualwarehousename"></a> `actualWarehouseName?` | `string` | Название склада, на который поставка привезена | [types/orders-fbw.types.ts:236](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L236) |
| <a id="transitwarehouseid"></a> `transitWarehouseID?` | `number` | ID транзитного склада | [types/orders-fbw.types.ts:238](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L238) |
| <a id="transitwarehousename"></a> `transitWarehouseName?` | `string` | Название транзитного склада | [types/orders-fbw.types.ts:240](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L240) |
| <a id="acceptancecost"></a> `acceptanceCost?` | `number` | Предварительная стоимость приёмки, ₽ | [types/orders-fbw.types.ts:242](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L242) |
| <a id="paidacceptancecoefficient"></a> `paidAcceptanceCoefficient?` | `number` | Коэффициент приёмки | [types/orders-fbw.types.ts:244](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L244) |
| <a id="rejectreason"></a> `rejectReason?` | `string` | Причина, по которой поставка не может быть принята | [types/orders-fbw.types.ts:246](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L246) |
| <a id="supplierassignname"></a> `supplierAssignName?` | `string` | Краткое название продавца | [types/orders-fbw.types.ts:248](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L248) |
| <a id="storagecoef"></a> `storageCoef?` | `string` | Коэффициент хранения | [types/orders-fbw.types.ts:250](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L250) |
| <a id="deliverycoef"></a> `deliveryCoef?` | `string` | Коэффициент логистики | [types/orders-fbw.types.ts:252](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L252) |
| <a id="quantity"></a> `quantity?` | `number` | Добавлено в поставку/заказ, шт | [types/orders-fbw.types.ts:254](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L254) |
| <a id="readyforsalequantity"></a> `readyForSaleQuantity?` | `number` | Поступило в продажу, шт | [types/orders-fbw.types.ts:256](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L256) |
| <a id="acceptedquantity"></a> `acceptedQuantity?` | `number` | Принято, шт | [types/orders-fbw.types.ts:258](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L258) |
| <a id="unloadingquantity"></a> `unloadingQuantity?` | `number` | Количество товара, находящегося на раскладке, шт | [types/orders-fbw.types.ts:260](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L260) |
| <a id="depersonalizedquantity"></a> `depersonalizedQuantity?` | `number` | Количество обезличенного товара, шт | [types/orders-fbw.types.ts:262](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L262) |
| <a id="correctedquantity"></a> `correctedQuantity?` | `number` | Количество товаров по Акту корректировки, шт Возвращается только при расхождениях, зафиксированных при приёмке. Added by WB news 2026-12-21 (`#fbw`). The field is optional and `undefined` when no acceptance discrepancies were recorded for the supply | [types/orders-fbw.types.ts:271](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L271) |
| <a id="discrepancies"></a> `discrepancies?` | `number` | Расхождения между заявленным и фактическим количеством товара в поставке, шт. Присутствует только при `"statusID":5` (Принято). Расшифровку расхождений (излишки/недостача/пересорт) см. в методе `getSupplyDiscrepancies()` модуля orders-fbw. | [types/orders-fbw.types.ts:279](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L279) |

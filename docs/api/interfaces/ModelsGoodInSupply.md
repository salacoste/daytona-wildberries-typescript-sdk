[Wildberries API TypeScript SDK](../modules.md) / ModelsGoodInSupply

# Interface: ModelsGoodInSupply

Defined in: [types/orders-fbw.types.ts:115](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L115)

## Example

```json
{
 "barcode": "1234567891234",
 "vendorCode": "wb4sewt0vg",
 "nmID": 987456654,
 "needKiz": true,
 "tnved": "6204430000",
 "techSize": "C",
 "color": "красный",
 "supplierBoxAmount": 10,
 "quantity": 10,
 "readyForSaleQuantity": 0,
 "unloadingQuantity": 0,
 "acceptedQuantity": 0,
 "correctedQuantity": 2
}
```

`correctedQuantity` in the example is illustrative — WB returns it only when acceptance
discrepancies were recorded for the item.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="barcode"></a> `barcode?` | `string` | Баркод товара | [types/orders-fbw.types.ts:117](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L117) |
| <a id="vendorcode"></a> `vendorCode?` | `string` | Артикул продавца | [types/orders-fbw.types.ts:119](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L119) |
| <a id="nmid"></a> `nmID?` | `number` | Артикул WB | [types/orders-fbw.types.ts:121](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L121) |
| <a id="needkiz"></a> `needKiz?` | `boolean` | Нужен ли [код маркировки](https://честныйзнак.рф/) для этого товара: - `false` — не нужен - `true` — нужен | [types/orders-fbw.types.ts:123](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L123) |
| <a id="tnved"></a> `tnved?` | `string` | Код ТНВЭД. <br> Если `"needKIZ":true`, а `"tnved":null`, нужно заполнить характеристику товара **ТН ВЭД** в [личном кабинете](https://seller.wildberries.ru/new-goods) или по [API](https://dev.wildberries.ru/openapi/work-with-products#tag/Kartochki-tovarov/paths/~1content~1v2~1cards~1update/post) | [types/orders-fbw.types.ts:125](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L125) |
| <a id="techsize"></a> `techSize?` | `string` | Размер товара, указанный продавцом | [types/orders-fbw.types.ts:127](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L127) |
| <a id="color"></a> `color?` | `string` | Цвет товара | [types/orders-fbw.types.ts:129](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L129) |
| <a id="supplierboxamount"></a> `supplierBoxAmount?` | `number` | Указано в упаковке, шт | [types/orders-fbw.types.ts:131](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L131) |
| <a id="quantity"></a> `quantity?` | `number` | Указано в поставке/заказе, шт | [types/orders-fbw.types.ts:133](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L133) |
| <a id="readyforsalequantity"></a> `readyForSaleQuantity?` | `number` | Поступило в продажу, шт | [types/orders-fbw.types.ts:135](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L135) |
| <a id="acceptedquantity"></a> `acceptedQuantity?` | `number` | Принято, шт | [types/orders-fbw.types.ts:137](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L137) |
| <a id="unloadingquantity"></a> `unloadingQuantity?` | `number` | Количество товара на раскладке, шт | [types/orders-fbw.types.ts:139](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L139) |
| <a id="correctedquantity"></a> `correctedQuantity?` | `number` | Количество товаров по Акту корректировки, шт Возвращается только при расхождениях, зафиксированных при приёмке. Added by WB news 2026-12-21 (`#fbw`). The field is optional and `undefined` when no acceptance discrepancies were recorded for the item | [types/orders-fbw.types.ts:148](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbw.types.ts#L148) |

[Wildberries API TypeScript SDK](../modules.md) / ModelsBox

# Interface: ModelsBox

Defined in: [types/orders-fbw.types.ts:51](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L51)

## Example

```json
{
 "packageId": 689,
 "packageCode": "QR_689_a1b2c3d4e5f6",
 "quantity": 1,
 "barcodes": [
   {
     "barcode": "1234567891234",
     "quantity": 1
   }
 ]
}
```

Example `packageId` / `packageCode` values are illustrative — WB publishes no
sample of the encoded QR-sticker value.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="packageid"></a> `packageId?` | `number` | ID of the packaging QR sticker (QR-стикер упаковки) Added by WB news 2026-12-21 (`#fbw`). The field stays optional and is `undefined` for responses cached or recorded before the change | [types/orders-fbw.types.ts:58](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L58) |
| <a id="packagecode"></a> `packageCode?` | `string` | Encoded value of the packaging QR sticker — NOT the box barcode Semantics changed by WB news 2026-12-21 (`#fbw`): the field now returns ONLY the encoded value of the packaging QR sticker. Before the change it was described as the box barcode with an example like `"WB_689"` — integrations that parsed `packageCode` as a plain barcode will see different values. Treat it as an opaque string and use [packageId](#packageid) when you need a numeric sticker ID. Applies to `getSuppliesPackage()` only: `packageCode` in `ModelsItemDiscrepancyResponse` (`getSupplyDiscrepancies()`) is not affected | [types/orders-fbw.types.ts:71](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L71) |
| <a id="quantity"></a> `quantity?` | `number` | Суммарное количество товара в упаковке, шт | [types/orders-fbw.types.ts:73](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L73) |
| <a id="barcodes"></a> `barcodes?` | [`ModelsGoodInBox`](../-internal-/interfaces/ModelsGoodInBox.md)[] | Список упакованных товаров | [types/orders-fbw.types.ts:75](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L75) |

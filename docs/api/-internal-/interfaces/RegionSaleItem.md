[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / RegionSaleItem

# Interface: RegionSaleItem

Defined in: [types/reports.types.ts:536](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L536)

Region sale report item

## See

EPIC 43 - Response type for getAnalyticsRegionSale
OpenAPI schema: `SuccessRegionSaleResponse` in `12-reports.yaml`.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="cityname"></a> `cityName?` | `string` | Населённый пункт (location) | [types/reports.types.ts:538](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L538) |
| <a id="countryname"></a> `countryName?` | `string` | Страна | [types/reports.types.ts:540](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L540) |
| <a id="foname"></a> `foName?` | `string` | Федеральный округ | [types/reports.types.ts:542](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L542) |
| <a id="nmid"></a> `nmID?` | `number` | Артикул WB | [types/reports.types.ts:544](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L544) |
| <a id="regionname"></a> `regionName?` | `string` | Регион | [types/reports.types.ts:546](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L546) |
| <a id="sa"></a> `sa?` | `string` | Артикул продавца | [types/reports.types.ts:548](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L548) |
| <a id="saleinvoicecostprice"></a> `saleInvoiceCostPrice?` | `number` | К оплате за единицу товара, руб. | [types/reports.types.ts:550](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L550) |
| <a id="saleinvoicecostpriceperc"></a> `saleInvoiceCostPricePerc?` | `number` | Доля, % | [types/reports.types.ts:552](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L552) |
| <a id="saleiteminvoiceqty"></a> `saleItemInvoiceQty?` | `number` | Выкуплено, шт. | [types/reports.types.ts:554](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L554) |

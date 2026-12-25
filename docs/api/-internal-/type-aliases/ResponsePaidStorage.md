[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / ResponsePaidStorage

# Type Alias: ResponsePaidStorage

```ts
type ResponsePaidStorage = {
  date?: string;
  logWarehouseCoef?: number;
  officeId?: number;
  warehouse?: string;
  warehouseCoef?: number;
  giId?: number;
  chrtId?: number;
  size?: string;
  barcode?: string;
  subject?: string;
  brand?: string;
  vendorCode?: string;
  nmId?: number;
  volume?: number;
  calcType?: string;
  warehousePrice?: number;
  barcodesCount?: number;
  palletPlaceCode?: number;
  palletCount?: number;
  originalDate?: string;
  loyaltyDiscount?: number;
  tariffFixDate?: string;
  tariffLowerDate?: string;
}[];
```

Defined in: [types/reports.types.ts:374](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L374)

## Type Declaration

| Name | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `date?` | `string` | Дата, за которую был расчёт или перерасчёт | [types/reports.types.ts:376](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L376) |
| `logWarehouseCoef?` | `number` | Коэффициент логистики и хранения | [types/reports.types.ts:378](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L378) |
| `officeId?` | `number` | ID склада | [types/reports.types.ts:380](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L380) |
| `warehouse?` | `string` | Название склада | [types/reports.types.ts:382](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L382) |
| `warehouseCoef?` | `number` | Коэффициент склада | [types/reports.types.ts:384](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L384) |
| `giId?` | `number` | ID поставки | [types/reports.types.ts:386](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L386) |
| `chrtId?` | `number` | ID размера для этого артикула WB | [types/reports.types.ts:388](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L388) |
| `size?` | `string` | Размер (`techSize` в карточке товара) | [types/reports.types.ts:390](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L390) |
| `barcode?` | `string` | Баркод | [types/reports.types.ts:392](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L392) |
| `subject?` | `string` | Предмет | [types/reports.types.ts:394](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L394) |
| `brand?` | `string` | Бренд | [types/reports.types.ts:396](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L396) |
| `vendorCode?` | `string` | Артикул продавца | [types/reports.types.ts:398](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L398) |
| `nmId?` | `number` | Артикул WB | [types/reports.types.ts:400](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L400) |
| `volume?` | `number` | Объём товара | [types/reports.types.ts:402](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L402) |
| `calcType?` | `string` | Способ расчёта | [types/reports.types.ts:404](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L404) |
| `warehousePrice?` | `number` | Сумма хранения | [types/reports.types.ts:406](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L406) |
| `barcodesCount?` | `number` | Количество единиц товара (штук), подлежащих тарифицированию за расчётные сутки | [types/reports.types.ts:408](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L408) |
| `palletPlaceCode?` | `number` | Код паллетоместа | [types/reports.types.ts:410](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L410) |
| `palletCount?` | `number` | Количество паллет | [types/reports.types.ts:412](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L412) |
| `originalDate?` | `string` | Если был перерасчёт, это дата первоначального расчёта. Если перерасчёта не было, совпадает с `date` | [types/reports.types.ts:414](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L414) |
| `loyaltyDiscount?` | `number` | Скидка программы лояльности, ₽ | [types/reports.types.ts:416](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L416) |
| `tariffFixDate?` | `string` | Дата фиксации тарифа | [types/reports.types.ts:418](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L418) |
| `tariffLowerDate?` | `string` | Дата понижения тарифа | [types/reports.types.ts:420](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L420) |

## Example

```json
[
 {
   "date": "2023-10-01",
   "logWarehouseCoef": 0,
   "officeId": 507,
   "warehouse": "Коледино",
   "warehouseCoef": 1.7,
   "giId": 123456,
   "chrt_id": 1234567,
   "size": "0",
   "barcode": "",
   "subject": "Маски одноразовые",
   "brand": "1000 Каталог",
   "vendorCode": "Артикул_продавца",
   "nmId": 1234567,
   "volume": 12,
   "calcType": "короба: без габаритов",
   "warehousePrice": 7.65,
   "barcodesCount": 1,
   "palletPlaceCode": 0,
   "palletCount": 0,
   "originalDate": "2023-10-01",
   "loyaltyDiscount": 10,
   "tariffFixDate": "2023-10-01",
   "tariffLowerDate": "2023-11-01"
 }
]
```

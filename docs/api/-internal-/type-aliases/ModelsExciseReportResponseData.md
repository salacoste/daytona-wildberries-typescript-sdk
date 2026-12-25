[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / ModelsExciseReportResponseData

# Type Alias: ModelsExciseReportResponseData

```ts
type ModelsExciseReportResponseData = {
  name?: string;
  price?: number;
  currency_name_short?: string;
  excise_short?: string;
  barcode?: string;
  nm_id?: number;
  operation_type_id?: number;
  fiscal_doc_number?: number;
  fiscal_dt?: string;
  fiscal_drive_number?: string;
  rid?: number;
  srid?: string;
}[];
```

Defined in: [types/reports.types.ts:197](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L197)

## Type Declaration

| Name | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| `name?` | `string` | Страна покупателя | [types/reports.types.ts:199](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L199) |
| `price?` | `number` | Цена товара, с НДС | [types/reports.types.ts:201](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L201) |
| `currency_name_short?` | `string` | Валюта | [types/reports.types.ts:203](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L203) |
| `excise_short?` | `string` | Код маркировки | [types/reports.types.ts:205](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L205) |
| `barcode?` | `string` | Баркод | [types/reports.types.ts:207](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L207) |
| `nm_id?` | `number` | Артикул WB | [types/reports.types.ts:209](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L209) |
| `operation_type_id?` | `number` | Тип операции, если есть: * `1` — вывод из оборота * `2` — возврат в оборот | [types/reports.types.ts:211](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L211) |
| `fiscal_doc_number?` | `number` | Номер фискального документа (чека полного расчёта), если есть | [types/reports.types.ts:213](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L213) |
| `fiscal_dt?` | `string` | Дата фискализации (дата в чеке), если есть, `ГГГГ-ММ-ДД` | [types/reports.types.ts:215](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L215) |
| `fiscal_drive_number?` | `string` | Номер фискального накопителя, если есть | [types/reports.types.ts:217](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L217) |
| `rid?` | `number` | `Rid` | [types/reports.types.ts:219](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L219) |
| `srid?` | `string` | `Srid` | [types/reports.types.ts:221](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L221) |

[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / StocksItem

# Interface: StocksItem

Defined in: [types/reports.types.ts:10](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L10)

Hand-maintained TypeScript types for reports module
OpenAPI reference: wildberries_api_doc/12-reports.yaml

Protected from SDK generator writes.

Original generation: 2025-12-14T23:02:33.807Z

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="lastchangedate"></a> `lastChangeDate?` | `string` | Дата и время обновления информации в сервисе. Это поле соответствует параметру `dateFrom` в запросе. Если часовой пояс не указан, то берётся Московское время (UTC+3) | [types/reports.types.ts:12](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L12) |
| <a id="warehousename"></a> `warehouseName?` | `string` | Название склада | [types/reports.types.ts:14](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L14) |
| <a id="supplierarticle"></a> `supplierArticle?` | `string` | Артикул продавца | [types/reports.types.ts:16](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L16) |
| <a id="nmid"></a> `nmId?` | `number` | Артикул WB | [types/reports.types.ts:18](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L18) |
| <a id="barcode"></a> `barcode?` | `string` | Баркод | [types/reports.types.ts:20](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L20) |
| <a id="quantity"></a> `quantity?` | `number` | Количество, доступное для продажи (сколько можно добавить в корзину) | [types/reports.types.ts:22](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L22) |
| <a id="inwaytoclient"></a> `inWayToClient?` | `number` | В пути к клиенту | [types/reports.types.ts:24](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L24) |
| <a id="inwayfromclient"></a> `inWayFromClient?` | `number` | В пути от клиента | [types/reports.types.ts:26](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L26) |
| <a id="quantityfull"></a> `quantityFull?` | `number` | Полное (непроданное) количество, которое числится за складом (= `quantity` + в пути) | [types/reports.types.ts:28](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L28) |
| <a id="category"></a> `category?` | `string` | Категория | [types/reports.types.ts:30](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L30) |
| <a id="subject"></a> `subject?` | `string` | Предмет | [types/reports.types.ts:32](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L32) |
| <a id="brand"></a> `brand?` | `string` | Бренд | [types/reports.types.ts:34](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L34) |
| <a id="techsize"></a> `techSize?` | `string` | Размер | [types/reports.types.ts:36](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L36) |
| <a id="price"></a> `Price?` | `number` | Цена | [types/reports.types.ts:38](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L38) |
| <a id="discount"></a> `Discount?` | `number` | Скидка | [types/reports.types.ts:40](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L40) |
| <a id="issupply"></a> `isSupply?` | `boolean` | Договор поставки (внутренние технологические данные) | [types/reports.types.ts:42](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L42) |
| <a id="isrealization"></a> `isRealization?` | `boolean` | Договор реализации (внутренние технологические данные) | [types/reports.types.ts:44](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L44) |
| <a id="sccode"></a> `SCCode?` | `string` | Код контракта (внутренние технологические данные) | [types/reports.types.ts:46](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L46) |

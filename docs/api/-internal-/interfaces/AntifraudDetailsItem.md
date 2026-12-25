[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / AntifraudDetailsItem

# Interface: AntifraudDetailsItem

Defined in: [types/reports.types.ts:477](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L477)

Antifraud details report item (self-purchase deductions)

## See

EPIC 43 - Response type for getAnalyticsAntifraudDetails
OpenAPI schema: `SuccessTaskResponse` in `12-reports.yaml`.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmID?` | `number` | Артикул Wildberries | [types/reports.types.ts:479](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L479) |
| <a id="sum"></a> `sum?` | `number` | Сумма заказа | [types/reports.types.ts:481](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L481) |
| <a id="currency"></a> `currency?` | `string` | Валюта | [types/reports.types.ts:483](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L483) |
| <a id="datefrom"></a> `dateFrom?` | `string` | Дата начала отчёта | [types/reports.types.ts:485](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L485) |
| <a id="dateto"></a> `dateTo?` | `string` | Дата окончания отчёта | [types/reports.types.ts:487](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L487) |

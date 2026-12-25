[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / Measurement

# Interface: Measurement

Defined in: [types/reports.types.ts:287](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L287)

Warehouse-measurement report item (one element of `data.reports[]` in the
`WHM` response schema).

## See

EPIC 43 - Flattened to match swagger WHM `data.reports[]` item shape.
Response is single-wrapped by [WarehouseMeasurementsV2Response](WarehouseMeasurementsV2Response.md) (`{ data: { reports: Measurement[], total } }`).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmId?` | `number` | Артикул WB | [types/reports.types.ts:289](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L289) |
| <a id="subjectname"></a> `subjectName?` | `string` | Предмет | [types/reports.types.ts:291](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L291) |
| <a id="dimid"></a> `dimId?` | `number` | ID замера | [types/reports.types.ts:293](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L293) |
| <a id="volume"></a> `volume?` | `number` | Объём, л (фактические габариты) | [types/reports.types.ts:295](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L295) |
| <a id="width"></a> `width?` | `number` | Ширина, см (фактические габариты) | [types/reports.types.ts:297](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L297) |
| <a id="length"></a> `length?` | `number` | Длина, см (фактические габариты) | [types/reports.types.ts:299](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L299) |
| <a id="height"></a> `height?` | `number` | Высота, см (фактические габариты) | [types/reports.types.ts:301](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L301) |
| <a id="photourls"></a> `photoUrls?` | `string`[] | Фото замеров | [types/reports.types.ts:303](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L303) |
| <a id="dt"></a> `dt?` | `string` | Дата и время замера | [types/reports.types.ts:305](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L305) |

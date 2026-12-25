[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / TableOfficeItem

# Interface: TableOfficeItem

Defined in: [types/analytics.types.ts:1315](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1315)

Данные по складу

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="regionname"></a> `regionName` | `string` | Регион отгрузки | [types/analytics.types.ts:1317](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1317) |
| <a id="officeid"></a> `officeID` | `number` | ID склада | [types/analytics.types.ts:1319](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1319) |
| <a id="officename"></a> `officeName` | `string` | Название склада | [types/analytics.types.ts:1321](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1321) |
| <a id="countryname"></a> `countryName?` | `string` | Страна отгрузки (добавлено WB 2026-12-21, задача-279) | [types/analytics.types.ts:1323](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1323) |
| <a id="cargotype"></a> `cargoType?` | `number` | Тип груза (добавлено WB 2026-12-21, задача-279): `1` — малогабаритный, `2` — среднегабаритный (СГТ), `3` — крупногабаритный+ | [types/analytics.types.ts:1325](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1325) |
| <a id="metrics"></a> `metrics` | [`TableCommonMetrics`](TableCommonMetrics.md) | Метрики склада | [types/analytics.types.ts:1327](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1327) |

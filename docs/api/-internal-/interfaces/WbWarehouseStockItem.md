[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / WbWarehouseStockItem

# Interface: WbWarehouseStockItem

Defined in: [types/analytics.types.ts:1798](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1798)

Single inventory item — 1 size in 1 WB warehouse

## Since

3.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmId` | `number` | WB article ID | [types/analytics.types.ts:1800](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1800) |
| <a id="chrtid"></a> `chrtId` | `number` | Size ID | [types/analytics.types.ts:1802](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1802) |
| <a id="warehouseid"></a> `warehouseId` | `number` | WB warehouse ID | [types/analytics.types.ts:1804](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1804) |
| <a id="warehousename"></a> `warehouseName` | `string` | WB warehouse name | [types/analytics.types.ts:1806](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1806) |
| <a id="regionname"></a> `regionName` | `string` | Region name | [types/analytics.types.ts:1808](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1808) |
| <a id="countryname"></a> `countryName?` | `string` | Dispatch country (added by WB 2026-12-21) | [types/analytics.types.ts:1810](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1810) |
| <a id="cargotype"></a> `cargoType?` | `number` | Cargo type (added by WB 2026-12-21): `1` — small, `2` — medium (SGT), `3` — large+ | [types/analytics.types.ts:1812](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1812) |
| <a id="quantity"></a> `quantity` | `number` | Current quantity in warehouse | [types/analytics.types.ts:1814](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1814) |
| <a id="inwaytoclient"></a> `inWayToClient` | `number` | Quantity in transit to client | [types/analytics.types.ts:1816](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1816) |
| <a id="inwayfromclient"></a> `inWayFromClient` | `number` | Quantity in transit from client (returns) | [types/analytics.types.ts:1818](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1818) |

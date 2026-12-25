[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SellerWarehouseStockItem

# Interface: SellerWarehouseStockItem

Defined in: [types/analytics.types.ts:1850](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1850)

Single inventory item — 1 size in 1 seller warehouse.
Unlike the WB-warehouses report, no in-transit quantities are returned.

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmId` | `number` | WB article ID | [types/analytics.types.ts:1852](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1852) |
| <a id="chrtid"></a> `chrtId` | `number` | Size ID | [types/analytics.types.ts:1854](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1854) |
| <a id="warehouseid"></a> `warehouseId` | `number` | Seller warehouse ID | [types/analytics.types.ts:1856](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1856) |
| <a id="warehousename"></a> `warehouseName` | `string` | Seller warehouse name | [types/analytics.types.ts:1858](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1858) |
| <a id="regionname"></a> `regionName` | `string` | Region name | [types/analytics.types.ts:1860](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1860) |
| <a id="countryname"></a> `countryName?` | `string` | Dispatch country (added by WB 2026-12-21) | [types/analytics.types.ts:1862](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1862) |
| <a id="cargotype"></a> `cargoType?` | `number` | Cargo type (added by WB 2026-12-21): `1` — small, `2` — medium (SGT), `3` — large+ | [types/analytics.types.ts:1864](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1864) |
| <a id="quantity"></a> `quantity` | `number` | Current quantity in warehouse | [types/analytics.types.ts:1866](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1866) |

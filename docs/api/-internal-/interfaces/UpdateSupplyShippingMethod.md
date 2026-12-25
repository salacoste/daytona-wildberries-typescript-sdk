[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / UpdateSupplyShippingMethod

# Interface: UpdateSupplyShippingMethod

Defined in: [types/orders-fbs.types.ts:1322](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1322)

Per-supply shipping parameters entry.
Maps to swagger schema: UpdateSupplyShippingMethod

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="supplyid"></a> `supplyId` | `string` | Supply ID | [types/orders-fbs.types.ts:1324](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1324) |
| <a id="shippingdt"></a> `shippingDt?` | `string` | Planned supply shipping date, format `YYYY-MM-DD`. Optional since 2026-12-15 (WB news 2026-12-21): required ONLY for supplies of small-sized items (`cargoType: 1`, МГТ) and dimensional cargo+ (`cargoType: 3`, КГТ+) — otherwise the API may omit it. Pass it whenever the supply contains such orders, otherwise `updateSuppliesDeliver()` returns 409 | [types/orders-fbs.types.ts:1333](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1333) |
| <a id="shippingpointid"></a> `shippingPointId` | `number` | Shipping point ID — get it via `getSupplyShippingPoints()` | [types/orders-fbs.types.ts:1335](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1335) |
| <a id="shippingtype"></a> `shippingType` | [`SupplyShippingType`](../type-aliases/SupplyShippingType.md) | Type of shipping to the shipping point | [types/orders-fbs.types.ts:1337](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1337) |

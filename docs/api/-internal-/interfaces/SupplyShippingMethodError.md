[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SupplyShippingMethodError

# Interface: SupplyShippingMethodError

Defined in: [types/orders-fbs.types.ts:1353](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1353)

Per-supply error entry in the shipping-method response.
Maps to swagger schema: ReplyBatchError

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="code"></a> `code` | `number` | Error code (e.g. 400, 404, 409) | [types/orders-fbs.types.ts:1355](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1355) |
| <a id="detail"></a> `detail` | `string` | Additional error data (e.g. 'NotFound', 'SupplyAlreadyScanned', 'InvalidShippingDt'). For a supply without orders the API returns `409` here (since 2026-12-15) — the exact `detail` string is not published by WB, so branch on `error.code === 409` rather than on a specific detail value | [types/orders-fbs.types.ts:1363](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1363) |

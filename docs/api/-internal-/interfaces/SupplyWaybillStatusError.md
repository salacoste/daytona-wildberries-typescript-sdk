[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SupplyWaybillStatusError

# Interface: SupplyWaybillStatusError

Defined in: [types/orders-fbs.types.ts:1428](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1428)

Per-supply error entry in the waybill-status response.
`detail` is one of: `IncorrectRequestBody` (400 — malformed supply ID),
`NotFound` (404), `WaybillUUIDNotSpecified` (409 — no waybill ID set for the supply).
Maps to swagger schema: SupplyWaybillStatus.error

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="code"></a> `code` | `number` | Error code (400, 404 or 409) | [types/orders-fbs.types.ts:1430](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1430) |
| <a id="detail"></a> `detail` | `string` | Machine-readable error name (e.g. 'IncorrectRequestBody', 'NotFound', 'WaybillUUIDNotSpecified') | [types/orders-fbs.types.ts:1432](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1432) |

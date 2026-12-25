[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SupplyWaybillStatus

# Interface: SupplyWaybillStatus

Defined in: [types/orders-fbs.types.ts:1439](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1439)

Per-supply electronic waybill (ETrN) processing status.
Maps to swagger schema: SupplyWaybillStatus

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="supplyid"></a> `supplyId` | `string` | Supply ID | [types/orders-fbs.types.ts:1441](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1441) |
| <a id="status"></a> `status?` | [`SupplyWaybillProcessingStatus`](../type-aliases/SupplyWaybillProcessingStatus.md) | Waybill processing status (optional in the WB response) | [types/orders-fbs.types.ts:1443](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1443) |
| <a id="error"></a> `error?` | [`SupplyWaybillStatusError`](SupplyWaybillStatusError.md) | Per-supply request error — present when the status was not returned for this supply | [types/orders-fbs.types.ts:1445](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1445) |
| <a id="success"></a> `success?` | `boolean` | Whether the status was retrieved successfully for this supply. Can only be `true` | [types/orders-fbs.types.ts:1447](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1447) |
| <a id="waybilluuid"></a> `waybillUuid?` | `string` | Electronic waybill (ETrN) ID attached to the supply, UUID format | [types/orders-fbs.types.ts:1449](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1449) |

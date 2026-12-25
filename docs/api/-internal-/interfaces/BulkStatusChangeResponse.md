[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / BulkStatusChangeResponse

# Interface: BulkStatusChangeResponse

Defined in: [types/in-store-pickup.types.ts:307](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L307)

Response from batch status setters (confirm/prepare/receive/reject/cancel).

## Extended by

- [`PickupPrepareResponse`](../../interfaces/PickupPrepareResponse.md)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="requestid"></a> `requestId` | `string` | Unique request ID. | [types/in-store-pickup.types.ts:309](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L309) |
| <a id="results"></a> `results` | [`StatusSetResponse`](StatusSetResponse.md)[] | Per-order results. | [types/in-store-pickup.types.ts:311](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L311) |

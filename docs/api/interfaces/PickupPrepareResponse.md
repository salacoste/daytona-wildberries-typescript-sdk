[Wildberries API TypeScript SDK](../modules.md) / PickupPrepareResponse

# Interface: PickupPrepareResponse

Defined in: [types/in-store-pickup.types.ts:331](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L331)

HTTP 200 response from prepareBulk (api.MetaDetailsResponse).
Check each result even when the request succeeds.

## Since

7.1.0

## Extends

- [`BulkStatusChangeResponse`](../-internal-/interfaces/BulkStatusChangeResponse.md)

## Properties

| Property | Type | Description | Overrides | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ |
| <a id="requestid"></a> `requestId` | `string` | Unique request ID. | - | [`BulkStatusChangeResponse`](../-internal-/interfaces/BulkStatusChangeResponse.md).[`requestId`](../-internal-/interfaces/BulkStatusChangeResponse.md#requestid) | [types/in-store-pickup.types.ts:310](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L310) |
| <a id="results"></a> `results` | [`PickupPrepareResult`](../-internal-/interfaces/PickupPrepareResult.md)[] | Per-order results. | [`BulkStatusChangeResponse`](../-internal-/interfaces/BulkStatusChangeResponse.md).[`results`](../-internal-/interfaces/BulkStatusChangeResponse.md#results) | - | [types/in-store-pickup.types.ts:332](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L332) |

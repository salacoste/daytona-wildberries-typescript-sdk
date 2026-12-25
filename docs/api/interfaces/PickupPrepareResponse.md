[Wildberries API TypeScript SDK](../modules.md) / PickupPrepareResponse

# Interface: PickupPrepareResponse

Defined in: [types/in-store-pickup.types.ts:330](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L330)

HTTP 200 response from prepareBulk (api.MetaDetailsResponse).
Check each result even when the request succeeds.

## Since

7.1.0

## Extends

- [`BulkStatusChangeResponse`](../-internal-/interfaces/BulkStatusChangeResponse.md)

## Properties

| Property | Type | Description | Overrides | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ |
| <a id="requestid"></a> `requestId` | `string` | Unique request ID. | - | [`BulkStatusChangeResponse`](../-internal-/interfaces/BulkStatusChangeResponse.md).[`requestId`](../-internal-/interfaces/BulkStatusChangeResponse.md#requestid) | [types/in-store-pickup.types.ts:309](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L309) |
| <a id="results"></a> `results` | [`PickupPrepareResult`](../-internal-/interfaces/PickupPrepareResult.md)[] | Per-order results. | [`BulkStatusChangeResponse`](../-internal-/interfaces/BulkStatusChangeResponse.md).[`results`](../-internal-/interfaces/BulkStatusChangeResponse.md#results) | - | [types/in-store-pickup.types.ts:331](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L331) |

[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SupplySpotItem

# Interface: SupplySpotItem

Defined in: [types/orders-fbs.types.ts:1152](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1152)

Per-supply entry in the SPOT data list response.
Maps to swagger schema: SupplySpotDataResponse.supplies items

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="id"></a> `id` | `string` | Supply ID | [types/orders-fbs.types.ts:1154](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1154) |
| <a id="spot"></a> `spot?` | [`SupplySpotData`](SupplySpotData.md) | SPOT data; absent when the request failed for this supply (see `error`) | [types/orders-fbs.types.ts:1156](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1156) |
| <a id="error"></a> `error?` | [`SupplySpotError`](SupplySpotError.md) | Error details when SPOT data could not be returned for this supply | [types/orders-fbs.types.ts:1158](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1158) |

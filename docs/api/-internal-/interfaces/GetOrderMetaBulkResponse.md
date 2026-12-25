[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / GetOrderMetaBulkResponse

# Interface: GetOrderMetaBulkResponse

Defined in: [types/in-store-pickup.types.ts:380](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L380)

Historical 7.x return type of [InStorePickupModule.getMetaBulk](../../classes/InStorePickupModule.md#getmetabulk).
See [PickupMetaDetailsResponse](../../interfaces/PickupMetaDetailsResponse.md) for the documented body. The SDK does no flattening.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="requestid"></a> `requestId` | `string` | Unique request ID. | [types/in-store-pickup.types.ts:382](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L382) |
| <a id="orders"></a> `orders` | [`OrderMetaV2`](OrderMetaV2.md)[] | Label identifiers for each requested order. | [types/in-store-pickup.types.ts:384](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L384) |

[Wildberries API TypeScript SDK](../modules.md) / PickupMetaDetailsResponse

# Interface: PickupMetaDetailsResponse

Defined in: [types/in-store-pickup.types.ts:229](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L229)

Documented WB 200 body for pickup POST orders/meta/details (api.OrdersMetaDetailsResponse).
Both 7.x methods pass the body through. Their historical declarations differ from this schema.

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="requestid"></a> `requestId` | `string` | [types/in-store-pickup.types.ts:230](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L230) |
| <a id="orders"></a> `orders` | \{ `orderId`: `number`; `isError`: `boolean`; `errors?`: \{ `code`: `number`; `detail`: `string`; \}[]; `metaDetails`: \{ `key`: `string`; `value`: `string` \| `null`; `decision`: `string`; \}[]; \}[] | [types/in-store-pickup.types.ts:231](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L231) |

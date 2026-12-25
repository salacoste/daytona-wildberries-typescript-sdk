[Wildberries API TypeScript SDK](../modules.md) / PickupMetaDetailsResponse

# Interface: PickupMetaDetailsResponse

Defined in: [types/in-store-pickup.types.ts:230](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L230)

Documented WB 200 body for pickup POST orders/meta/details (api.OrdersMetaDetailsResponse).
Returned unchanged by both getMetaBulk and checkMetaValidation in 8.x.

## Since

7.1.0

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="requestid"></a> `requestId` | `string` | [types/in-store-pickup.types.ts:231](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L231) |
| <a id="orders"></a> `orders` | \{ `orderId`: `number`; `isError`: `boolean`; `errors?`: \{ `code`: `number`; `detail`: `string`; \}[]; `metaDetails`: \{ `key`: `string`; `value`: `string` \| `null`; `decision`: `string`; \}[]; \}[] | [types/in-store-pickup.types.ts:232](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L232) |

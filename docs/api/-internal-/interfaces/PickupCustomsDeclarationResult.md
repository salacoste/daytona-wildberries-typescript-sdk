[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PickupCustomsDeclarationResult

# Interface: PickupCustomsDeclarationResult

Defined in: [types/in-store-pickup.types.ts:255](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L255)

Per-order result in the setCustomsDeclarationBulk response.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orderid"></a> `orderId` | `number` | - | [types/in-store-pickup.types.ts:256](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L256) |
| <a id="iserror"></a> `isError` | `boolean` | - | [types/in-store-pickup.types.ts:257](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L257) |
| <a id="errors"></a> `errors?` | \{ `code`: `number`; `detail`: `string`; \}[] | Error entries (includes `InvalidOriginCountryCode` for B2B orders missing/invalid originCountryCode). | [types/in-store-pickup.types.ts:259](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L259) |

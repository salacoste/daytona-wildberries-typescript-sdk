[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PickupMetaDetail

# Interface: PickupMetaDetail

Defined in: [types/in-store-pickup.types.ts:202](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L202)

Per-order label-identifier validation detail (meta/details response).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="key"></a> `key` | `string` | Identifier name: imei | uin | gtin | sgtin | customsDeclaration | originCountryCode. | [types/in-store-pickup.types.ts:204](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L204) |
| <a id="value"></a> `value?` | `string` \| `null` | WB requires a string or null. Optional in the 7.x declaration for compatibility. | [types/in-store-pickup.types.ts:206](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L206) |
| <a id="decision"></a> `decision` | `string` | Validation status (filled, optional, pending, required, imeiInvalidFormat, sgtinNotFound, …). | [types/in-store-pickup.types.ts:208](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L208) |

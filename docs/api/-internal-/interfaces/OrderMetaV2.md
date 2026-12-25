[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / OrderMetaV2

# Interface: OrderMetaV2

Defined in: [types/in-store-pickup.types.ts:359](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L359)

Legacy 7.x declaration. WB documents metaDetails entries instead of these flat fields.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="error"></a> `error` | `string` | Error message (`""` = no errors, `NotFound` = order not found). | [types/in-store-pickup.types.ts:361](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L361) |
| <a id="gtin"></a> `gtin?` | `string` \| `null` | GTIN. | [types/in-store-pickup.types.ts:363](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L363) |
| <a id="imei"></a> `imei?` | `string` \| `null` | IMEI. | [types/in-store-pickup.types.ts:365](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L365) |
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID. | [types/in-store-pickup.types.ts:367](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L367) |
| <a id="sgtin"></a> `sgtin?` | `string`[] \| `null` | Chestny ZNAK labeling codes. | [types/in-store-pickup.types.ts:369](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L369) |
| <a id="uin"></a> `uin?` | `string` \| `null` | UIN. | [types/in-store-pickup.types.ts:371](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L371) |
| <a id="customsdeclaration"></a> `customsDeclaration?` | `string` \| `null` | Customs declaration number. | [types/in-store-pickup.types.ts:373](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L373) |

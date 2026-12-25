[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PickupCustomsDeclarationItem

# Interface: PickupCustomsDeclarationItem

Defined in: [types/in-store-pickup.types.ts:240](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L240)

Per-order item in a setCustomsDeclarationBulk request.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orderid"></a> `orderId` | `number` | - | [types/in-store-pickup.types.ts:241](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L241) |
| <a id="customsdeclaration"></a> `customsDeclaration` | `string` | Customs declaration number (17–29 chars). | [types/in-store-pickup.types.ts:243](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L243) |
| <a id="origincountrycode"></a> `originCountryCode` | `string` | Numeric country-of-origin code (ОКСМ, https://esnsi.gosuslugi.ru/classifiers/16269). REQUIRED for B2B since 2026-07-08. | [types/in-store-pickup.types.ts:245](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L245) |

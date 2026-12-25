[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PickupCustomsDeclarationItem

# Interface: PickupCustomsDeclarationItem

Defined in: [types/in-store-pickup.types.ts:241](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L241)

Per-order item in a setCustomsDeclarationBulk request.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orderid"></a> `orderId` | `number` | - | [types/in-store-pickup.types.ts:242](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L242) |
| <a id="customsdeclaration"></a> `customsDeclaration` | `string` | Customs declaration number (17–29 chars). | [types/in-store-pickup.types.ts:244](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L244) |
| <a id="origincountrycode"></a> `originCountryCode` | `string` | Numeric country-of-origin code (ОКСМ, https://esnsi.gosuslugi.ru/classifiers/16269). REQUIRED for B2B since 2026-07-08. | [types/in-store-pickup.types.ts:246](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L246) |

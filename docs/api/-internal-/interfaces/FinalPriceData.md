[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / FinalPriceData

# Interface: FinalPriceData

Defined in: [types/in-store-pickup.types.ts:458](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L458)

Seller prices and buyer-payable sums for one assembly order.

All amounts are multiplied by 100 (kopecks etc.). For calculations use
`originalFinalPrice` / `convertedOriginalFinalPrice` — the seller prices
(`originalPrice` / `convertedOriginalPrice`) exclude discounts, while the
final prices include ALL discounts and cashback.

## Since

4.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="originalprice"></a> `originalPrice?` | `number` | Seller price in the currency of sale, excluding discounts, multiplied by 100. | [types/in-store-pickup.types.ts:460](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L460) |
| <a id="convertedoriginalprice"></a> `convertedOriginalPrice?` | `number` | Seller price in the currency of the seller country, excluding discounts, multiplied by 100. | [types/in-store-pickup.types.ts:462](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L462) |
| <a id="originalfinalprice"></a> `originalFinalPrice?` | `number` | Sum charged to the buyer in the currency of sale including all discounts and cashback, multiplied by 100. Informational. | [types/in-store-pickup.types.ts:464](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L464) |
| <a id="convertedoriginalfinalprice"></a> `convertedOriginalFinalPrice?` | `number` | Sum charged to the buyer in the currency of the seller country including all discounts and cashback, multiplied by 100. Informational. | [types/in-store-pickup.types.ts:466](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L466) |
| <a id="currencycode"></a> `currencyCode?` | `number` | Sale currency code (ISO 4217 numeric, e.g. `643` for RUB). | [types/in-store-pickup.types.ts:468](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L468) |
| <a id="convertedcurrencycode"></a> `convertedCurrencyCode?` | `number` | Currency code of the seller country (ISO 4217 numeric). | [types/in-store-pickup.types.ts:470](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L470) |

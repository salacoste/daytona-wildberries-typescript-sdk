[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / FinalPriceData

# Interface: FinalPriceData

Defined in: [types/orders-dbs.types.ts:743](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L743)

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
| <a id="originalprice"></a> `originalPrice?` | `number` | Seller price in the currency of sale, excluding discounts, multiplied by 100. | [types/orders-dbs.types.ts:745](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L745) |
| <a id="convertedoriginalprice"></a> `convertedOriginalPrice?` | `number` | Seller price in the currency of the seller country, excluding discounts, multiplied by 100. | [types/orders-dbs.types.ts:747](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L747) |
| <a id="originalfinalprice"></a> `originalFinalPrice?` | `number` | Sum charged to the buyer in the currency of sale including all discounts and cashback, multiplied by 100. Informational. | [types/orders-dbs.types.ts:749](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L749) |
| <a id="convertedoriginalfinalprice"></a> `convertedOriginalFinalPrice?` | `number` | Sum charged to the buyer in the currency of the seller country including all discounts and cashback, multiplied by 100. Informational. | [types/orders-dbs.types.ts:751](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L751) |
| <a id="currencycode"></a> `currencyCode?` | `number` | Sale currency code (ISO 4217 numeric, e.g. `643` for RUB). | [types/orders-dbs.types.ts:753](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L753) |
| <a id="convertedcurrencycode"></a> `convertedCurrencyCode?` | `number` | Currency code of the seller country (ISO 4217 numeric). | [types/orders-dbs.types.ts:755](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-dbs.types.ts#L755) |

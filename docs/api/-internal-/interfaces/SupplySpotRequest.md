[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SupplySpotRequest

# Interface: SupplySpotRequest

Defined in: [types/orders-fbs.types.ts:1088](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1088)

Request body for adding SPOT data to a supply.
Maps to the inline request body of PUT /api/marketplace/v3/fbs/supplies/{supplyId}/spot

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="carriername"></a> `carrierName` | `string` | Carrier name (1-1000 chars) | [types/orders-fbs.types.ts:1090](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1090) |
| <a id="carriertaxnumber"></a> `carrierTaxNumber` | `string` | Carrier tax number (1-50 chars) | [types/orders-fbs.types.ts:1092](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1092) |
| <a id="carriercountrycode"></a> `carrierCountryCode` | `string` | Carrier country code in the OKSM classifier (exactly 3 digits) — see `getSpotCountries()` | [types/orders-fbs.types.ts:1094](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1094) |
| <a id="vehicleregistrationnumber"></a> `vehicleRegistrationNumber` | `string` | Vehicle registration number (1-30 chars) | [types/orders-fbs.types.ts:1096](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1096) |
| <a id="trailerregistrationnumber"></a> `trailerRegistrationNumber?` | `string` | Trailer registration number (1-30 chars) | [types/orders-fbs.types.ts:1098](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1098) |

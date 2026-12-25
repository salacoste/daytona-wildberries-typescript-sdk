[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SupplySpotData

# Interface: SupplySpotData

Defined in: [types/orders-fbs.types.ts:1126](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1126)

SPOT data for a single supply — echo of the data submitted via
`updateSupplySpot()` plus the DOPP formation status.
Maps to swagger schema: SupplySpotData

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="status"></a> `status` | [`SpotStatus`](../type-aliases/SpotStatus.md) | DOPP formation status: - `pending` — waiting for the DOPP (Declaration of Upcoming Supply) formation result - `completed` — DOPP formed successfully; the QR code can be fetched via `getSupplySpotStickers()` - `failed` — DOPP formation error; see `errorCode` | [types/orders-fbs.types.ts:1133](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1133) |
| <a id="carriername"></a> `carrierName` | `string` | Carrier name | [types/orders-fbs.types.ts:1135](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1135) |
| <a id="carriertaxnumber"></a> `carrierTaxNumber` | `string` | Carrier tax number | [types/orders-fbs.types.ts:1137](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1137) |
| <a id="carriercountrycode"></a> `carrierCountryCode` | `string` | Carrier country code in the OKSM classifier | [types/orders-fbs.types.ts:1139](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1139) |
| <a id="vehicleregistrationnumber"></a> `vehicleRegistrationNumber` | `string` | Vehicle registration number | [types/orders-fbs.types.ts:1141](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1141) |
| <a id="trailerregistrationnumber"></a> `trailerRegistrationNumber?` | `string` | Trailer registration number | [types/orders-fbs.types.ts:1143](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1143) |
| <a id="errorcode"></a> `errorCode?` | `"doppFailed"` | DOPP formation service error code; present when `status` is `failed`. Fix the SPOT data and re-submit via `updateSupplySpot()` | [types/orders-fbs.types.ts:1145](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1145) |

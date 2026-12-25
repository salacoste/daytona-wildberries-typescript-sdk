[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / OrderFeedOrder

# Interface: OrderFeedOrder

Defined in: [types/analytics.types.ts:2225](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2225)

A single order row in the Order Feed report (1 order = 1 assembly order = 1 item).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmId` | `number` | WB item number. | [types/analytics.types.ts:2227](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2227) |
| <a id="chrtid"></a> `chrtId` | `number` | Size ID. | [types/analytics.types.ts:2229](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2229) |
| <a id="srid"></a> `srid` | `string` | Order ID. | [types/analytics.types.ts:2231](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2231) |
| <a id="createdat"></a> `createdAt` | `string` | Order date and time. | [types/analytics.types.ts:2233](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2233) |
| <a id="updatedat"></a> `updatedAt` | `string` | Current status date and time. When `status` is `"created"`, the value of `createdAt` is returned. | [types/analytics.types.ts:2238](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2238) |
| <a id="status"></a> `status` | `"cancel"` \| `"created"` \| `"buyout"` \| `"return"` \| `"returnDefective"` | Order status: - `created` — placed - `buyout` — purchased - `cancel` — canceled - `return` — returned - `returnDefective` — returned due to defect | [types/analytics.types.ts:2247](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2247) |
| <a id="canceltype"></a> `cancelType?` | `"other"` \| `"app"` \| `"receipt"` \| `"expire"` | Cancellation type (only present when `status` is `"cancel"`): - `app` — refused prior to receipt - `receipt` — refused at pickup - `expire` — pickup period ended - `other` — technical cancellation | [types/analytics.types.ts:2255](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2255) |
| <a id="warehousename"></a> `warehouseName` | `string` | Warehouse name (`Склад WB` for WB warehouses). | [types/analytics.types.ts:2257](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2257) |
| <a id="warehouseregion"></a> `warehouseRegion` | `string` | The federal district where the warehouse is located; if the warehouse is not in Russia, the country is returned (`""` for WB warehouses). | [types/analytics.types.ts:2262](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2262) |
| <a id="ismp"></a> `isMp` | `boolean` | Warehouse type: `true` — seller warehouse, `false` — WB warehouse. | [types/analytics.types.ts:2264](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2264) |
| <a id="destinationcity"></a> `destinationCity` | `string` | Delivery location (city). | [types/analytics.types.ts:2266](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2266) |
| <a id="destinationdistrict"></a> `destinationDistrict` | `string` | The federal district to which the order is delivered (country if not in Russia). | [types/analytics.types.ts:2268](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2268) |
| <a id="sellerprice"></a> `sellerPrice` | `number` | Seller price with the seller discount applied — excluding the WB Club discount and the B2B wholesale discount. | [types/analytics.types.ts:2273](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2273) |
| <a id="isb2b"></a> `isB2b` | `boolean` | Sale type: `true` — B2B, `false` — B2C. | [types/analytics.types.ts:2275](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2275) |

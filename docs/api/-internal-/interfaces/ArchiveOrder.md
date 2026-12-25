[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / ArchiveOrder

# Interface: ArchiveOrder

Defined in: [types/orders-fbs.types.ts:990](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L990)

A single archived FBS assembly order
Maps to swagger schema: v3.ArchiveOrder

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="cargotype"></a> `cargoType` | `"mgt"` \| `"sgt"` \| `"kgtPlus"` | Cargo type: 'mgt' (small), 'sgt' (medium), 'kgtPlus' (large+) | [types/orders-fbs.types.ts:992](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L992) |
| <a id="colorcode"></a> `colorCode` | `string` \| `null` | Color code, or null when not applicable | [types/orders-fbs.types.ts:994](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L994) |
| <a id="createdat"></a> `createdAt` | `string` | Order creation timestamp (ISO 8601) | [types/orders-fbs.types.ts:996](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L996) |
| <a id="crossborder"></a> `crossBorder` | \| \{ `parcel?`: `string`; \} \| `null` | Cross-border delivery details, or null for non-cross-border orders | [types/orders-fbs.types.ts:998](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L998) |
| <a id="crossbordertype"></a> `crossBorderType` | `"local"` \| `"crossBorder"` | Cross-border type: 'local' (domestic) or 'crossBorder' | [types/orders-fbs.types.ts:1000](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1000) |
| <a id="id"></a> `id` | `number` | Numeric order identifier | [types/orders-fbs.types.ts:1002](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1002) |
| <a id="iszeroorder"></a> `isZeroOrder` | `boolean` | Whether this is a zero-price (free) order | [types/orders-fbs.types.ts:1004](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1004) |
| <a id="metadetails"></a> `metaDetails` | `unknown`[] | Additional metadata details | [types/orders-fbs.types.ts:1006](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1006) |
| <a id="options"></a> `options` | \{ `isB2B?`: `boolean`; \} | Order-level options | [types/orders-fbs.types.ts:1008](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1008) |
| `options.isB2B?` | `boolean` | - | [types/orders-fbs.types.ts:1008](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1008) |
| <a id="orderuid"></a> `orderUid` | `string` | Unique order UID | [types/orders-fbs.types.ts:1010](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1010) |
| <a id="priceinfo"></a> `priceInfo` | [`ArchiveOrderPriceInfo`](ArchiveOrderPriceInfo.md) | Price information for the order | [types/orders-fbs.types.ts:1012](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1012) |
| <a id="product"></a> `product` | [`ArchiveOrderProduct`](ArchiveOrderProduct.md) | Product details for the order | [types/orders-fbs.types.ts:1014](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1014) |
| <a id="rid"></a> `rid` | `string` | Request ID (rid) for tracing | [types/orders-fbs.types.ts:1016](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1016) |
| <a id="scanprice"></a> `scanPrice` | `number` \| `null` | Scan price, or null when not applicable | [types/orders-fbs.types.ts:1018](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1018) |
| <a id="status"></a> `status` | [`ArchiveOrderStatus`](ArchiveOrderStatus.md) | Supplier and WB statuses | [types/orders-fbs.types.ts:1020](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1020) |
| <a id="stickerid"></a> `stickerId` | `number` | Sticker (label) ID assigned to the order | [types/orders-fbs.types.ts:1022](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1022) |
| <a id="supplyid"></a> `supplyId` | `string` \| `null` | Supply ID the order is bound to, or null when not bound | [types/orders-fbs.types.ts:1024](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1024) |
| <a id="warehouseid"></a> `warehouseId` | `number` | Warehouse ID the order is fulfilled from | [types/orders-fbs.types.ts:1026](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L1026) |

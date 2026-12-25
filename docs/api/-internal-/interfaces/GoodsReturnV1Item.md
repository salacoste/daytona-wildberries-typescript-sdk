[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / GoodsReturnV1Item

# Interface: GoodsReturnV1Item

Defined in: [types/reports.types.ts:751](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L751)

Item of the goods-return report (v1, analytics)

Field renames vs the old report: `barcode`→`sku`, `status`→`returnStatus`,
`reason`→`returnReason` (now returned only for unidentified-item returns);
`isStatusActive` is replaced by the `status` query parameter.

## See

task-212 - WB news 2026-09-24 (#16)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="sku"></a> `sku` | `string` | SKU | [types/reports.types.ts:753](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L753) |
| <a id="brand"></a> `brand` | `string` | Brand | [types/reports.types.ts:755](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L755) |
| <a id="completeddt"></a> `completedDt` | `string` \| `null` | Date and time the seller received the return (null until received) | [types/reports.types.ts:757](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L757) |
| <a id="dstofficeaddress"></a> `dstOfficeAddress` | `string` | Address of the pick-up point where the seller receives returns | [types/reports.types.ts:759](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L759) |
| <a id="dstofficeid"></a> `dstOfficeId` | `number` | ID of the pick-up point where the seller receives returns | [types/reports.types.ts:761](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L761) |
| <a id="expireddt"></a> `expiredDt` | `string` \| `null` | Expiration date and time of the storage period (nullable) | [types/reports.types.ts:763](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L763) |
| <a id="kiz"></a> `kiz` | `string` \| `null` | Labeling code (Chestny ZNAK), nullable | [types/reports.types.ts:765](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L765) |
| <a id="nmid"></a> `nmId` | `number` | WB item number (nmID) | [types/reports.types.ts:767](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L767) |
| <a id="orderdt"></a> `orderDt` | `string` | Date of the return order (YYYY-MM-DD) | [types/reports.types.ts:769](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L769) |
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID | [types/reports.types.ts:771](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L771) |
| <a id="readytoreturndt"></a> `readyToReturnDt` | `string` \| `null` | Date and time when the return is ready for pickup (nullable) | [types/reports.types.ts:773](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L773) |
| <a id="repaymentmethod"></a> `repaymentMethod?` | `string` | Return method (e.g. `"I'll pick it up from a pickup point in Russia"`). Returned only for cross-border returns (sellers from China, Turkey, UAE); `undefined` otherwise. Localized by the `locale` query parameter. **See** task-265 - WB news 2026-12-21 (#reports) | [types/reports.types.ts:782](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L782) |
| <a id="returnreason"></a> `returnReason?` | `string` | Reason for the return. Returned only when `returnType` is `"Возврат неопознанного товара"`. | [types/reports.types.ts:787](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L787) |
| <a id="returntype"></a> `returnType` | `string` | Return type (e.g. `"Возврат заблокированного товара"`) | [types/reports.types.ts:789](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L789) |
| <a id="shkid"></a> `shkId` | `number` | Item unit number (ШК) | [types/reports.types.ts:791](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L791) |
| <a id="srid"></a> `srid` | `string` | Return order ID (srid) | [types/reports.types.ts:793](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L793) |
| <a id="returnstatus"></a> `returnStatus` | `string` | Return status (e.g. `"В пути в пвз"`) | [types/reports.types.ts:795](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L795) |
| <a id="stickerid"></a> `stickerId` | `string` | Sticker of the return order | [types/reports.types.ts:797](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L797) |
| <a id="subjectname"></a> `subjectName` | `string` | Subcategory (subject) | [types/reports.types.ts:799](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L799) |
| <a id="techsize"></a> `techSize` | `string` | Size | [types/reports.types.ts:801](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L801) |
| <a id="trackingnumber"></a> `trackingNumber?` | `string` | Tracking number of the return shipment. Returned only for cross-border returns (sellers from China, Turkey, UAE); `undefined` otherwise. **See** task-265 - WB news 2026-12-21 (#reports) | [types/reports.types.ts:810](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L810) |

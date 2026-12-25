[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / GoodsReturnV1Item

# Interface: GoodsReturnV1Item

Defined in: [types/reports.types.ts:786](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L786)

Item of the goods-return report (v1, analytics)

Field renames vs the old report: `barcode`→`sku`, `status`→`returnStatus`,
`reason`→`returnReason` (now returned only for unidentified-item returns);
`isStatusActive` is replaced by the `status` query parameter.

## See

task-212 - WB news 2026-09-24 (#16)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="sku"></a> `sku` | `string` | SKU | [types/reports.types.ts:788](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L788) |
| <a id="brand"></a> `brand` | `string` | Brand | [types/reports.types.ts:790](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L790) |
| <a id="completeddt"></a> `completedDt` | `string` \| `null` | Date and time the seller received the return (null until received) | [types/reports.types.ts:792](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L792) |
| <a id="dstofficeaddress"></a> `dstOfficeAddress` | `string` | Address of the pick-up point where the seller receives returns | [types/reports.types.ts:794](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L794) |
| <a id="dstofficeid"></a> `dstOfficeId` | `number` | ID of the pick-up point where the seller receives returns | [types/reports.types.ts:796](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L796) |
| <a id="expireddt"></a> `expiredDt` | `string` \| `null` | Expiration date and time of the storage period (nullable) | [types/reports.types.ts:798](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L798) |
| <a id="kiz"></a> `kiz` | `string` \| `null` | Labeling code (Chestny ZNAK), nullable | [types/reports.types.ts:800](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L800) |
| <a id="nmid"></a> `nmId` | `number` | WB item number (nmID) | [types/reports.types.ts:802](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L802) |
| <a id="orderdt"></a> `orderDt` | `string` | Date of the return order (YYYY-MM-DD) | [types/reports.types.ts:804](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L804) |
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID | [types/reports.types.ts:806](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L806) |
| <a id="readytoreturndt"></a> `readyToReturnDt` | `string` \| `null` | Date and time when the return is ready for pickup (nullable) | [types/reports.types.ts:808](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L808) |
| <a id="repaymentmethod"></a> `repaymentMethod?` | `string` | Return method (e.g. `"I'll pick it up from a pickup point in Russia"`). Returned only for cross-border returns (sellers from China, Turkey, UAE); `undefined` otherwise. Localized by the `locale` query parameter. **See** task-265 - WB news 2026-12-21 (#reports) | [types/reports.types.ts:817](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L817) |
| <a id="returnreason"></a> `returnReason?` | `string` | Reason for the return. Returned only when `returnType` is `"Возврат неопознанного товара"`. | [types/reports.types.ts:822](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L822) |
| <a id="returntype"></a> `returnType` | `string` | Return type (e.g. `"Возврат заблокированного товара"`) | [types/reports.types.ts:824](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L824) |
| <a id="shkid"></a> `shkId` | `number` | Item unit number (ШК) | [types/reports.types.ts:826](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L826) |
| <a id="srid"></a> `srid` | `string` | Return order ID (srid) | [types/reports.types.ts:828](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L828) |
| <a id="returnstatus"></a> `returnStatus` | `string` | Return status (e.g. `"В пути в пвз"`) | [types/reports.types.ts:830](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L830) |
| <a id="stickerid"></a> `stickerId` | `string` | Sticker of the return order | [types/reports.types.ts:832](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L832) |
| <a id="subjectname"></a> `subjectName` | `string` | Subcategory (subject) | [types/reports.types.ts:834](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L834) |
| <a id="techsize"></a> `techSize` | `string` | Size | [types/reports.types.ts:836](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L836) |
| <a id="trackingnumber"></a> `trackingNumber?` | `string` | Tracking number of the return shipment. Returned only for cross-border returns (sellers from China, Turkey, UAE); `undefined` otherwise. **See** task-265 - WB news 2026-12-21 (#reports) | [types/reports.types.ts:845](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/reports.types.ts#L845) |

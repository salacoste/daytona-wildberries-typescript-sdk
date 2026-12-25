[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / DistributionTableItemV2

# Interface: DistributionTableItemV2

Defined in: [types/analytics.types.ts:2117](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2117)

A product row returned by the v2 item-rating report.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmId` | `number` | WB item number. | [types/analytics.types.ts:2119](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2119) |
| <a id="title"></a> `title` | `string` | Product name. | [types/analytics.types.ts:2121](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2121) |
| <a id="vendorcode"></a> `vendorCode` | `string` | Seller vendor code. | [types/analytics.types.ts:2123](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2123) |
| <a id="subjectid"></a> `subjectId` | `number` | Subject ID. | [types/analytics.types.ts:2125](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2125) |
| <a id="subjectname"></a> `subjectName` | `string` | Subject name. | [types/analytics.types.ts:2127](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2127) |
| <a id="brandname"></a> `brandName` | `string` | Brand name. | [types/analytics.types.ts:2129](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2129) |
| <a id="tagname"></a> `tagName` | `string` | Label name. | [types/analytics.types.ts:2131](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2131) |
| <a id="tagid"></a> `tagId` | `number` | Label ID. | [types/analytics.types.ts:2133](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2133) |
| <a id="pinnedfeedback"></a> `pinnedFeedback` | `boolean` | Whether a feedback entry is pinned. | [types/analytics.types.ts:2135](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2135) |
| <a id="rating"></a> `rating` | `number` | Product-card rating. | [types/analytics.types.ts:2137](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2137) |
| <a id="feedbackrating"></a> `feedbackRating` | [`DistributionFeedbackRatingV2`](DistributionFeedbackRatingV2.md) | Feedback rating details. | [types/analytics.types.ts:2139](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2139) |
| <a id="feedbackcount"></a> `feedbackCount` | [`DistributionTableIndicator`](DistributionTableIndicator.md) | All feedback received during the period. | [types/analytics.types.ts:2141](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2141) |
| <a id="fivestar"></a> `fiveStar` | [`DistributionTableIndicator`](DistributionTableIndicator.md) | Five-star feedback received during the period. | [types/analytics.types.ts:2143](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2143) |
| <a id="fourstar"></a> `fourStar` | [`DistributionTableIndicator`](DistributionTableIndicator.md) | Four-star feedback received during the period. | [types/analytics.types.ts:2145](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2145) |
| <a id="threestar"></a> `threeStar` | [`DistributionTableIndicator`](DistributionTableIndicator.md) | Three-star feedback received during the period. | [types/analytics.types.ts:2147](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2147) |
| <a id="twostar"></a> `twoStar` | [`DistributionTableIndicator`](DistributionTableIndicator.md) | Two-star feedback received during the period. | [types/analytics.types.ts:2149](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2149) |
| <a id="onestar"></a> `oneStar` | [`DistributionTableIndicator`](DistributionTableIndicator.md) | One-star feedback received during the period. | [types/analytics.types.ts:2151](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2151) |
| <a id="disqualified"></a> `disqualified` | `number` | Feedback excluded from the rating. | [types/analytics.types.ts:2153](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2153) |
| <a id="isshadowed"></a> `isShadowed` | `boolean` | Whether the product is hidden from the catalog. | [types/analytics.types.ts:2155](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2155) |

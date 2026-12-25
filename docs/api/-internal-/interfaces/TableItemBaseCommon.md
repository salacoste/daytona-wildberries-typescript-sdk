[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / TableItemBaseCommon

# Interface: TableItemBaseCommon

Defined in: [types/analytics.types.ts:2005](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2005)

Base item fields shared by per-item rows.

## Extended by

- [`DistributionTableItem`](DistributionTableItem.md)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmId?` | `number` | WB item number. | [types/analytics.types.ts:2007](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2007) |
| <a id="title"></a> `title?` | `string` | Item name. | [types/analytics.types.ts:2009](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2009) |
| <a id="vendorcode"></a> `vendorCode?` | `string` | Seller item number (vendor code). | [types/analytics.types.ts:2011](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2011) |
| <a id="subjectid"></a> `subjectId?` | `number` | Subcategory ID. | [types/analytics.types.ts:2013](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2013) |
| <a id="subjectname"></a> `subjectName?` | `string` | Subcategory name. | [types/analytics.types.ts:2015](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2015) |
| <a id="brandname"></a> `brandName?` | `string` | Brand. | [types/analytics.types.ts:2017](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2017) |
| <a id="tagname"></a> `tagName?` | `string` | Label name. | [types/analytics.types.ts:2019](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2019) |
| <a id="tagid"></a> `tagId?` | `number` | Label ID. | [types/analytics.types.ts:2021](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2021) |
| <a id="pinnedfeedback"></a> `pinnedFeedback?` | `boolean` | Whether the review is pinned. | [types/analytics.types.ts:2023](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2023) |
| <a id="rating"></a> `rating?` | `number` | Listing rating. | [types/analytics.types.ts:2025](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2025) |
| <a id="feedbackrating"></a> `feedbackRating?` | [`DistributionFeedbackRating`](DistributionFeedbackRating.md) | Feedback rating (current + optional dynamics + optional percentile). | [types/analytics.types.ts:2027](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2027) |

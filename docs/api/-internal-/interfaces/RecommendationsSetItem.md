[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / RecommendationsSetItem

# Interface: RecommendationsSetItem

Defined in: [types/promotion.types.ts:3077](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3077)

A recommended-items assignment for one product card (`/set` request item).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmID` | `number` | WB item number of the product whose recommendations are being set. | [types/promotion.types.ts:3079](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3079) |
| <a id="tagsids"></a> `tagsIDs` | `number`[] | WB item numbers to display as recommendations for this product. Send an empty array to clear the product's recommendations. | [types/promotion.types.ts:3082](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3082) |

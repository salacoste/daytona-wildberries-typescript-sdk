[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / SetRecommendationsResponse

# Interface: SetRecommendationsResponse

Defined in: [types/promotion.types.ts:3094](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3094)

Response for POST /api/content/v1/recommendations/set.
 `data` is `null`. On PARTIAL success WB still returns HTTP 200 — inspect `errors`.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="data"></a> `data` | `null` | Always `null` for the set method. | [types/promotion.types.ts:3096](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3096) |
| <a id="errors"></a> `errors` | [`RecommendationError`](RecommendationError.md)[] | Per-item errors. Populated on partial success (HTTP 200); empty on full success. | [types/promotion.types.ts:3098](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3098) |
| <a id="additionalerrors"></a> `additionalErrors` | `unknown` | Additional error details (structure not documented in samples; `null` when absent). | [types/promotion.types.ts:3100](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3100) |

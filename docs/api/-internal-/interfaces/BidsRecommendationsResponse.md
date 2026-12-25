[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / BidsRecommendationsResponse

# Interface: BidsRecommendationsResponse

Defined in: [types/promotion.types.ts:2989](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2989)

Response from GET /api/advert/v0/bids/recommendations

The response shape depends on the campaign payment type (discriminated by
`paymentType`, WB news 2026-09):
- `cpm` (pay per impression): `normQueries` and optional `base`;
- `cpc` (pay per click): `levels` is populated (recommended bids per
  listing position range) — `base`/`normQueries` are absent.

The 7.x declaration assumes complete bids. For optional amounts and reach
objects in the WB schema see [V0BidsRecommendationsWireResponse](../../type-aliases/V0BidsRecommendationsWireResponse.md).

## Since

3.4.0; CPC variant since task-200 (WB news 2026-09)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | Campaign ID | [types/promotion.types.ts:2991](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2991) |
| <a id="nmid"></a> `nmId` | `number` | WB article ID | [types/promotion.types.ts:2993](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2993) |
| <a id="paymenttype"></a> `paymentType?` | `"cpm"` \| `"cpc"` | Payment type: `cpm` — for impressions; `cpc` — for clicks. **Since** 4.4.0 (WB news 2026-09) | [types/promotion.types.ts:2999](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2999) |
| <a id="base"></a> `base?` | [`BaseBidRecommendation`](BaseBidRecommendation.md) | Recommended base bids for the product card (CPM campaigns) | [types/promotion.types.ts:3001](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3001) |
| <a id="normqueries"></a> `normQueries?` | [`NormQueryBidRecommendation`](NormQueryBidRecommendation.md)[] | Recommended bids per search cluster (CPM campaigns) | [types/promotion.types.ts:3003](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3003) |
| <a id="levels"></a> `levels?` | [`CpcBidRecommendationLevel`](CpcBidRecommendationLevel.md)[] | Recommended bids per listing position range (CPC campaigns). **Since** 4.4.0 (WB news 2026-09) | [types/promotion.types.ts:3009](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3009) |

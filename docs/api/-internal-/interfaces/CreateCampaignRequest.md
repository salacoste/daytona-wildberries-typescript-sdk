[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / CreateCampaignRequest

# Interface: CreateCampaignRequest

Defined in: [types/promotion.types.ts:2394](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2394)

Request to create a campaign

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="name"></a> `name` | `string` | Campaign name | [types/promotion.types.ts:2396](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2396) |
| <a id="nms"></a> `nms` | `number`[] | WB article IDs (nmId), max 50 | [types/promotion.types.ts:2398](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2398) |
| <a id="bid_type"></a> `bid_type?` | [`BidType`](../type-aliases/BidType.md) | Bid type: manual or unified | [types/promotion.types.ts:2400](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2400) |
| <a id="payment_type"></a> `payment_type?` | `"cpm"` \| `"cpc"` | Payment type: cpm or cpc | [types/promotion.types.ts:2402](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2402) |
| <a id="placement_types"></a> `placement_types?` | [`CampaignPlacementType`](../type-aliases/CampaignPlacementType.md)[] | Placement types (only for manual bid campaigns) | [types/promotion.types.ts:2404](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2404) |

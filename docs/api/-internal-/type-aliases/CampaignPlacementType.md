[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / CampaignPlacementType

# Type Alias: CampaignPlacementType

```ts
type CampaignPlacementType = "combined" | "search" | "recommendation";
```

Defined in: [types/promotion.types.ts:2391](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2391)

Campaign placement types (per WB OpenAPI etalon `PlacementType` enum).
- `combined` — search and recommendation
- `search` — search only
- `recommendation` — recommendation only (singular)

Note: this is distinct from the bid `placement` field
(`UpdateBidsArticle.placement` = `'search' | 'recommendations' | 'combined'`,
plural `'recommendations'`), which is used by `updateBids`.

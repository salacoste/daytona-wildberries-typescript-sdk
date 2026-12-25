[Wildberries API TypeScript SDK](../modules.md) / V0BidsRecommendationsWireResponse

# Type Alias: V0BidsRecommendationsWireResponse

```ts
type V0BidsRecommendationsWireResponse = 
  | {
  advertId: number;
  nmId: number;
  paymentType: "cpm";
  base?: {
     competitiveBid?: WireBid;
     leadersBid?: WireBid;
     top2?: WireBid;
  };
  normQueries: {
     normQuery: string;
     reachMin?: WireReachBid;
     reachMedium?: WireReachBid;
     reachMax?: WireReachBid;
  }[];
}
  | {
  advertId: number;
  nmId: number;
  paymentType: "cpc";
  levels: {
     range1To2: WireBid;
     range3To10: WireBid;
     range11To34: WireBid;
  }[];
};
```

Defined in: [types/promotion.types.ts:3029](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3029)

WB HTTP 200 body for GET /api/advert/v0/bids/recommendations.
Result of getBidsRecommendations in 8.x. Narrow by paymentType.
Check each amount independently, including inside required CPC ranges.

## Since

7.1.0

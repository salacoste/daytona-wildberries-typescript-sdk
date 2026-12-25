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

Defined in: [types/promotion.types.ts:3025](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3025)

WB HTTP 200 body for GET /api/advert/v0/bids/recommendations.
The 7.x method still returns [BidsRecommendationsResponse](../-internal-/interfaces/BidsRecommendationsResponse.md).
Check each amount independently, including inside required CPC ranges.

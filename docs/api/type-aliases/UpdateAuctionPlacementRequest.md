[Wildberries API TypeScript SDK](../modules.md) / UpdateAuctionPlacementRequest

# Type Alias: UpdateAuctionPlacementRequest

```ts
type UpdateAuctionPlacementRequest = {
  placements: {
     advert_id: number;
     placements: {
        search: boolean;
        recommendations: boolean;
     };
  }[];
};
```

Defined in: [types/promotion.types.ts:1896](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1896)

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="placements"></a> `placements` | \{ `advert_id`: `number`; `placements`: \{ `search`: `boolean`; `recommendations`: `boolean`; \}; \}[] | [types/promotion.types.ts:1897](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1897) |

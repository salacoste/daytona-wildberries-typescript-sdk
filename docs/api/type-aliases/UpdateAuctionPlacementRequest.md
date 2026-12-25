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

Defined in: [types/promotion.types.ts:1898](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1898)

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="placements"></a> `placements` | \{ `advert_id`: `number`; `placements`: \{ `search`: `boolean`; `recommendations`: `boolean`; \}; \}[] | [types/promotion.types.ts:1899](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1899) |

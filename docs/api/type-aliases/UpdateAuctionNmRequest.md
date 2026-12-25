[Wildberries API TypeScript SDK](../modules.md) / UpdateAuctionNmRequest

# Type Alias: UpdateAuctionNmRequest

```ts
type UpdateAuctionNmRequest = {
  nms: {
     advert_id: number;
     nms: {
        add?: unknown;
        delete?: number[];
     };
  }[];
};
```

Defined in: [types/promotion.types.ts:1902](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1902)

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="nms"></a> `nms` | \{ `advert_id`: `number`; `nms`: \{ `add?`: `unknown`; `delete?`: `number`[]; \}; \}[] | [types/promotion.types.ts:1903](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1903) |

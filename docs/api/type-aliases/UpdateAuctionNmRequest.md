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

Defined in: [types/promotion.types.ts:1900](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1900)

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="nms"></a> `nms` | \{ `advert_id`: `number`; `nms`: \{ `add?`: `unknown`; `delete?`: `number`[]; \}; \}[] | [types/promotion.types.ts:1901](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1901) |

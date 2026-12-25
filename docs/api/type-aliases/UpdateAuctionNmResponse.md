[Wildberries API TypeScript SDK](../modules.md) / UpdateAuctionNmResponse

# Type Alias: UpdateAuctionNmResponse

```ts
type UpdateAuctionNmResponse = {
  nms: {
     advert_id: number;
     nms: {
        added: number[];
        deleted: number[];
     };
  }[];
};
```

Defined in: [types/promotion.types.ts:1904](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1904)

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="nms"></a> `nms` | \{ `advert_id`: `number`; `nms`: \{ `added`: `number`[]; `deleted`: `number`[]; \}; \}[] | [types/promotion.types.ts:1905](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1905) |

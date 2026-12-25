[Wildberries API TypeScript SDK](../modules.md) / BidsMinItem

# Type Alias: BidsMinItem

```ts
type BidsMinItem = {
  nm_id: number;
  bids: BidsMinPlacementBid[];
};
```

Defined in: [types/promotion.types.ts:3395](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3395)

Карточка товара со ставками в [BidsMinResponse](BidsMinResponse.md).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nm_id"></a> `nm_id` | `number` | Артикул WB | [types/promotion.types.ts:3397](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3397) |
| <a id="bids"></a> `bids` | [`BidsMinPlacementBid`](BidsMinPlacementBid.md)[] | Список ставок по местам размещения | [types/promotion.types.ts:3399](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3399) |

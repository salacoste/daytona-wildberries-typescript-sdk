[Wildberries API TypeScript SDK](../modules.md) / BidsMinItem

# Type Alias: BidsMinItem

```ts
type BidsMinItem = {
  nm_id: number;
  bids: BidsMinPlacementBid[];
};
```

Defined in: [types/promotion.types.ts:3401](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3401)

Карточка товара со ставками в [BidsMinResponse](BidsMinResponse.md).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nm_id"></a> `nm_id` | `number` | Артикул WB | [types/promotion.types.ts:3403](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3403) |
| <a id="bids"></a> `bids` | [`BidsMinPlacementBid`](BidsMinPlacementBid.md)[] | Список ставок по местам размещения | [types/promotion.types.ts:3405](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3405) |

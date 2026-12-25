[Wildberries API TypeScript SDK](../modules.md) / BidsMinResponse

# Type Alias: BidsMinResponse

```ts
type BidsMinResponse = {
  bids: BidsMinItem[];
};
```

Defined in: [types/promotion.types.ts:3414](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3414)

Ответ `POST /api/advert/v1/bids/min` — минимальные ставки для карточек товаров
([PromotionModule.getBidsMinV2](../classes/PromotionModule.md#getbidsminv2)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="bids"></a> `bids` | [`BidsMinItem`](BidsMinItem.md)[] | Список карточек товаров со ставками | [types/promotion.types.ts:3416](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3416) |

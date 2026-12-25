[Wildberries API TypeScript SDK](../modules.md) / BidsMinResponse

# Type Alias: BidsMinResponse

```ts
type BidsMinResponse = {
  bids: BidsMinItem[];
};
```

Defined in: [types/promotion.types.ts:3408](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3408)

Ответ `POST /api/advert/v1/bids/min` — минимальные ставки для карточек товаров
([PromotionModule.getBidsMinV2](../classes/PromotionModule.md#getbidsminv2)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="bids"></a> `bids` | [`BidsMinItem`](BidsMinItem.md)[] | Список карточек товаров со ставками | [types/promotion.types.ts:3410](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3410) |

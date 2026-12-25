[Wildberries API TypeScript SDK](../modules.md) / BidsMinRequest

# Type Alias: BidsMinRequest

```ts
type BidsMinRequest = {
  advert_id: number;
  nm_ids: number[];
  payment_type: "cpm" | "cpc";
  placement_types: PlacementType[];
};
```

Defined in: [types/promotion.types.ts:3360](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3360)

Тело запроса `POST /api/advert/v1/bids/min` — минимальные ставки для карточек товаров
([PromotionModule.getBidsMinV2](../classes/PromotionModule.md#getbidsminv2)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advert_id"></a> `advert_id` | `number` | ID кампании | [types/promotion.types.ts:3362](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3362) |
| <a id="nm_ids"></a> `nm_ids` | `number`[] | Список артикулов WB, от 1 до 100 | [types/promotion.types.ts:3364](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3364) |
| <a id="payment_type"></a> `payment_type` | `"cpm"` \| `"cpc"` | Тип оплаты: `cpm` — за показы, `cpc` — за клик | [types/promotion.types.ts:3366](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3366) |
| <a id="placement_types"></a> `placement_types` | [`PlacementType`](../-internal-/type-aliases/PlacementType.md)[] | Места размещения | [types/promotion.types.ts:3368](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3368) |

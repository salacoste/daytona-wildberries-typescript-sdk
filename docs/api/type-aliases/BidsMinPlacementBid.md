[Wildberries API TypeScript SDK](../modules.md) / BidsMinPlacementBid

# Type Alias: BidsMinPlacementBid

```ts
type BidsMinPlacementBid = {
  type: PlacementType;
  value: number;
  currency?: string;
};
```

Defined in: [types/promotion.types.ts:3376](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3376)

Минимальная ставка для одного места размещения в [BidsMinItem](BidsMinItem.md).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="type"></a> `type` | [`PlacementType`](../-internal-/type-aliases/PlacementType.md) | Место размещения | [types/promotion.types.ts:3378](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3378) |
| <a id="value"></a> `value` | `number` | Минимальная ставка, копейки | [types/promotion.types.ts:3380](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3380) |
| <a id="currency"></a> `currency?` | `string` | Код валюты по ISO 4217, например `RUB`. В схеме WB для ответа HTTP 200 каждая ставка в `bids[].bids[]` должна содержать `type`, `value` и `currency`. В SDK 7.x поле `currency` остаётся необязательным для совместимости. Сделать его обязательным можно только в следующей мажорной версии. | [types/promotion.types.ts:3387](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3387) |

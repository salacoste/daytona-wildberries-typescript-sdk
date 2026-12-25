[Wildberries API TypeScript SDK](../modules.md) / BidsMinPlacementBid

# Type Alias: BidsMinPlacementBid

```ts
type BidsMinPlacementBid = {
  type: PlacementType;
  value: number;
  currency?: string;
};
```

Defined in: [types/promotion.types.ts:3382](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3382)

Минимальная ставка для одного места размещения в [BidsMinItem](BidsMinItem.md).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="type"></a> `type` | [`PlacementType`](../-internal-/type-aliases/PlacementType.md) | Место размещения | [types/promotion.types.ts:3384](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3384) |
| <a id="value"></a> `value` | `number` | Минимальная ставка, копейки | [types/promotion.types.ts:3386](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3386) |
| <a id="currency"></a> `currency?` | `string` | Код валюты по ISO 4217, например `RUB`. В схеме WB для ответа HTTP 200 каждая ставка в `bids[].bids[]` должна содержать `type`, `value` и `currency`. В SDK 7.x поле `currency` остаётся необязательным для совместимости. Сделать его обязательным можно только в следующей мажорной версии. | [types/promotion.types.ts:3393](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3393) |

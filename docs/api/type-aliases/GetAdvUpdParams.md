[Wildberries API TypeScript SDK](../modules.md) / GetAdvUpdParams

# Type Alias: GetAdvUpdParams

```ts
type GetAdvUpdParams = {
  from: string;
  to: string;
};
```

Defined in: [types/promotion.types.ts:3273](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3273)

Query-параметры `GET /adv/v1/upd` — история затрат ([PromotionModule.getAdvUpd](../classes/PromotionModule.md#getadvupd)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="from"></a> `from` | `string` | Начало интервала, `YYYY-MM-DD` | [types/promotion.types.ts:3275](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3275) |
| <a id="to"></a> `to` | `string` | Конец интервала, `YYYY-MM-DD`. Минимальный интервал — 1 день, максимальный — 31 | [types/promotion.types.ts:3277](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3277) |

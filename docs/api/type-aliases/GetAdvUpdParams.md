[Wildberries API TypeScript SDK](../modules.md) / GetAdvUpdParams

# Type Alias: GetAdvUpdParams

```ts
type GetAdvUpdParams = {
  from: string;
  to: string;
};
```

Defined in: [types/promotion.types.ts:3269](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3269)

Query-параметры `GET /adv/v1/upd` — история затрат ([PromotionModule.getAdvUpd](../classes/PromotionModule.md#getadvupd)).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="from"></a> `from` | `string` | Начало интервала, `YYYY-MM-DD` | [types/promotion.types.ts:3271](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3271) |
| <a id="to"></a> `to` | `string` | Конец интервала, `YYYY-MM-DD`. Минимальный интервал — 1 день, максимальный — 31 | [types/promotion.types.ts:3273](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3273) |

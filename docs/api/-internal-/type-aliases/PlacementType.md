[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PlacementType

# Type Alias: PlacementType

```ts
type PlacementType = "combined" | "search" | "recommendation";
```

Defined in: [types/promotion.types.ts:32](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L32)

Места размещения (перечисление WB `PlacementType`):
 - `search` — поиск
 - `recommendation` — рекомендации
 - `combined` — поиск и рекомендации

Примечание: единственное число `recommendation` соответствует компоненту `PlacementType`
в WB OpenAPI etalon (08-promotion.yaml:4536-4541). Не путать с полем `placement` ответа
`updateBids`, которое использует множественное число `recommendations`.

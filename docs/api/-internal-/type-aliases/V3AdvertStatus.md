[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V3AdvertStatus

# Type Alias: V3AdvertStatus

```ts
type V3AdvertStatus = 4 | 7 | 9 | 11;
```

Defined in: [types/promotion.types.ts:1530](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1530)

Статус кампании в V3.
Статусы `-1` (удалена) и `8` (отменена), которые были в V2, больше не возвращаются.
- `4` — готова к запуску
- `7` — завершена
- `9` — активна
- `11` — на паузе

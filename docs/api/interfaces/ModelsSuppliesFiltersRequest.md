[Wildberries API TypeScript SDK](../modules.md) / ModelsSuppliesFiltersRequest

# Interface: ModelsSuppliesFiltersRequest

Defined in: [types/orders-fbw.types.ts:85](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L85)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="dates"></a> `dates?` | [`ModelsDateFilterRequest`](../-internal-/interfaces/ModelsDateFilterRequest.md)[] | Фильтр по датам | [types/orders-fbw.types.ts:87](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L87) |
| <a id="statusids"></a> `statusIDs?` | [`ModelsHandySupplyStatus`](../-internal-/type-aliases/ModelsHandySupplyStatus.md)[] | Фильтр поставок по статусам. Возможные значения: - `1` — Не запланировано - `2` — Запланировано - `3` — Отгрузка разрешена - `4` — Идёт приёмка - `5` — Принято - `6` — Отгружено на воротах | [types/orders-fbw.types.ts:89](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbw.types.ts#L89) |

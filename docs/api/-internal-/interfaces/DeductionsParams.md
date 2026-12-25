[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / DeductionsParams

# Interface: DeductionsParams

Defined in: [types/reports.types.ts:866](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L866)

Parameters for getDeductions

## See

EPIC 44 - Request params for new deductions endpoint

## Indexable

```ts
[key: string]: string | number | undefined
```

Index signature for Record<string, unknown> compatibility

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="datefrom"></a> `dateFrom?` | `string` | Дата начала периода (ISO 8601) | [types/reports.types.ts:870](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L870) |
| <a id="dateto"></a> `dateTo` | `string` | Дата окончания периода (ISO 8601, обязательный) | [types/reports.types.ts:872](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L872) |
| <a id="sort"></a> `sort?` | `"nmId"` \| `"dtBonus"` \| `"bonusSumm"` | Поле сортировки | [types/reports.types.ts:874](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L874) |
| <a id="order"></a> `order?` | `"asc"` \| `"desc"` | Направление сортировки | [types/reports.types.ts:876](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L876) |
| <a id="limit"></a> `limit` | `number` | Количество записей в ответе (max 1000) | [types/reports.types.ts:878](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L878) |
| <a id="offset"></a> `offset?` | `number` | Количество записей для пропуска (default 0) | [types/reports.types.ts:880](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L880) |

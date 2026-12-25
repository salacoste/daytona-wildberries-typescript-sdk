[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / MediaStatsBaseRequest

# Interface: MediaStatsBaseRequest

Defined in: [types/promotion.types.ts:1693](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1693)

Базовое тело запроса статистики WB Медиа.
`dateFrom` и `dateTo` включаются в период; при постраничном обходе
передавайте в каждом запросе те же значения, что и в первом.

## Extended by

- [`MediaGroupsStatsRequest`](MediaGroupsStatsRequest.md)
- [`MediaCreativesStatsRequest`](MediaCreativesStatsRequest.md)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="datefrom"></a> `dateFrom` | `string` | Начало периода, `YYYY-MM-DD` (включительно) | [types/promotion.types.ts:1695](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1695) |
| <a id="dateto"></a> `dateTo` | `string` | Конец периода, `YYYY-MM-DD` (включительно) | [types/promotion.types.ts:1697](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1697) |
| <a id="campaignids"></a> `campaignIds?` | `number`[] | ID кампаний, от 1 до 100 | [types/promotion.types.ts:1699](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1699) |

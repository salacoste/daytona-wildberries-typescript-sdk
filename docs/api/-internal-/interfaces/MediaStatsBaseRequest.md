[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / MediaStatsBaseRequest

# Interface: MediaStatsBaseRequest

Defined in: [types/promotion.types.ts:1691](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1691)

Базовое тело запроса статистики WB Медиа.
`dateFrom` и `dateTo` включаются в период; при постраничном обходе
передавайте в каждом запросе те же значения, что и в первом.

## Extended by

- [`MediaGroupsStatsRequest`](MediaGroupsStatsRequest.md)
- [`MediaCreativesStatsRequest`](MediaCreativesStatsRequest.md)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="datefrom"></a> `dateFrom` | `string` | Начало периода, `YYYY-MM-DD` (включительно) | [types/promotion.types.ts:1693](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1693) |
| <a id="dateto"></a> `dateTo` | `string` | Конец периода, `YYYY-MM-DD` (включительно) | [types/promotion.types.ts:1695](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1695) |
| <a id="campaignids"></a> `campaignIds?` | `number`[] | ID кампаний, от 1 до 100 | [types/promotion.types.ts:1697](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1697) |

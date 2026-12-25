[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / MediaCreativesStatsRequest

# Interface: MediaCreativesStatsRequest

Defined in: [types/promotion.types.ts:1721](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1721)

Тело запроса метода getMediaCreativesStats
(POST /advert/v1/media/creatives/stats).

## Extends

- [`MediaStatsBaseRequest`](MediaStatsBaseRequest.md)

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| <a id="datefrom"></a> `dateFrom` | `string` | Начало периода, `YYYY-MM-DD` (включительно) | [`MediaStatsBaseRequest`](MediaStatsBaseRequest.md).[`dateFrom`](MediaStatsBaseRequest.md#datefrom) | [types/promotion.types.ts:1695](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1695) |
| <a id="dateto"></a> `dateTo` | `string` | Конец периода, `YYYY-MM-DD` (включительно) | [`MediaStatsBaseRequest`](MediaStatsBaseRequest.md).[`dateTo`](MediaStatsBaseRequest.md#dateto) | [types/promotion.types.ts:1697](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1697) |
| <a id="campaignids"></a> `campaignIds?` | `number`[] | ID кампаний, от 1 до 100 | [`MediaStatsBaseRequest`](MediaStatsBaseRequest.md).[`campaignIds`](MediaStatsBaseRequest.md#campaignids) | [types/promotion.types.ts:1699](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1699) |
| <a id="creativeids"></a> `creativeIds?` | `number`[] | ID креативов, от 1 до 100 | - | [types/promotion.types.ts:1723](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1723) |

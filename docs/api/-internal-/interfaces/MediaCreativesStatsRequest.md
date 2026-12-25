[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / MediaCreativesStatsRequest

# Interface: MediaCreativesStatsRequest

Defined in: [types/promotion.types.ts:1719](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1719)

Тело запроса метода getMediaCreativesStats
(POST /advert/v1/media/creatives/stats).

## Extends

- [`MediaStatsBaseRequest`](MediaStatsBaseRequest.md)

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| <a id="datefrom"></a> `dateFrom` | `string` | Начало периода, `YYYY-MM-DD` (включительно) | [`MediaStatsBaseRequest`](MediaStatsBaseRequest.md).[`dateFrom`](MediaStatsBaseRequest.md#datefrom) | [types/promotion.types.ts:1693](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1693) |
| <a id="dateto"></a> `dateTo` | `string` | Конец периода, `YYYY-MM-DD` (включительно) | [`MediaStatsBaseRequest`](MediaStatsBaseRequest.md).[`dateTo`](MediaStatsBaseRequest.md#dateto) | [types/promotion.types.ts:1695](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1695) |
| <a id="campaignids"></a> `campaignIds?` | `number`[] | ID кампаний, от 1 до 100 | [`MediaStatsBaseRequest`](MediaStatsBaseRequest.md).[`campaignIds`](MediaStatsBaseRequest.md#campaignids) | [types/promotion.types.ts:1697](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1697) |
| <a id="creativeids"></a> `creativeIds?` | `number`[] | ID креативов, от 1 до 100 | - | [types/promotion.types.ts:1721](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1721) |

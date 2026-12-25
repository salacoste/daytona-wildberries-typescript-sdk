[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0PositionsRow

# Interface: V0PositionsRow

Defined in: [types/promotion.types.ts:3754](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3754)

Позиции в поисковой выдаче по одной кампании × артикул × дата —
строка ответа метода GET /api/advert/v0/positions.

Медианные позиции — целые числа. `posMedianDiff` — насколько медианная позиция
без буста (`posNoboostMedian`) ниже позиции с бустом (`posMedian`):
`posNoboostMedian - posMedian`.

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:3756](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3756) |
| <a id="nmid"></a> `nmId` | `number` | Артикул WB | [types/promotion.types.ts:3758](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3758) |
| <a id="date"></a> `date` | `string` | Дата, за которую приведена информация, `YYYY-MM-DD` | [types/promotion.types.ts:3760](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3760) |
| <a id="posmedian"></a> `posMedian` | `number` | Медианная позиция листинга в поиске с бустом | [types/promotion.types.ts:3762](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3762) |
| <a id="posnoboostmedian"></a> `posNoboostMedian` | `number` | Медианная позиция листинга в поиске без буста | [types/promotion.types.ts:3764](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3764) |
| <a id="posmediandiff"></a> `posMedianDiff` | `number` | Насколько буст поднял листинг в выдаче: `posNoboostMedian - posMedian` | [types/promotion.types.ts:3766](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3766) |
| <a id="ranges"></a> `ranges` | [`V0PositionsRange`](V0PositionsRange.md)[] | Диапазоны позиций | [types/promotion.types.ts:3768](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3768) |

[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0PositionsRow

# Interface: V0PositionsRow

Defined in: [types/promotion.types.ts:3748](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3748)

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
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:3750](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3750) |
| <a id="nmid"></a> `nmId` | `number` | Артикул WB | [types/promotion.types.ts:3752](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3752) |
| <a id="date"></a> `date` | `string` | Дата, за которую приведена информация, `YYYY-MM-DD` | [types/promotion.types.ts:3754](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3754) |
| <a id="posmedian"></a> `posMedian` | `number` | Медианная позиция листинга в поиске с бустом | [types/promotion.types.ts:3756](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3756) |
| <a id="posnoboostmedian"></a> `posNoboostMedian` | `number` | Медианная позиция листинга в поиске без буста | [types/promotion.types.ts:3758](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3758) |
| <a id="posmediandiff"></a> `posMedianDiff` | `number` | Насколько буст поднял листинг в выдаче: `posNoboostMedian - posMedian` | [types/promotion.types.ts:3760](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3760) |
| <a id="ranges"></a> `ranges` | [`V0PositionsRange`](V0PositionsRange.md)[] | Диапазоны позиций | [types/promotion.types.ts:3762](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3762) |

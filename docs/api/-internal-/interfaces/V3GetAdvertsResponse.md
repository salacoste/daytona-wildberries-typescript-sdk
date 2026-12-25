[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V3GetAdvertsResponse

# Interface: V3GetAdvertsResponse

Defined in: [types/promotion.types.ts:1637](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1637)

Ответ метода getAdvertsV3 (GET /api/advert/v3/adverts).
В отличие от V2 ответ постраничный: `next` — пустая строка, когда все кампании получены.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="adverts"></a> `adverts` | [`V3GetAdverts`](V3GetAdverts.md)[] | Список кампаний (не более `limit`) | [types/promotion.types.ts:1639](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1639) |
| <a id="next"></a> `next` | `string` | Курсор следующей страницы. Пустая строка `''` — все кампании получены. | [types/promotion.types.ts:1644](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1644) |

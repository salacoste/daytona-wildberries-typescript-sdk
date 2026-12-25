[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V3GetAdvertsResponse

# Interface: V3GetAdvertsResponse

Defined in: [types/promotion.types.ts:1639](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1639)

Ответ метода getAdvertsV3 (GET /api/advert/v3/adverts).
В отличие от V2 ответ постраничный: `next` — пустая строка, когда все кампании получены.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="adverts"></a> `adverts` | [`V3GetAdverts`](V3GetAdverts.md)[] | Список кампаний (не более `limit`) | [types/promotion.types.ts:1641](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1641) |
| <a id="next"></a> `next` | `string` | Курсор следующей страницы. Пустая строка `''` — все кампании получены. | [types/promotion.types.ts:1646](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1646) |

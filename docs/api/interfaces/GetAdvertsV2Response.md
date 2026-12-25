[Wildberries API TypeScript SDK](../modules.md) / GetAdvertsV2Response

# Interface: GetAdvertsV2Response

Defined in: [types/promotion.types.ts:1513](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1513)

Тип ответа устаревшего метода getAdvertsV2: Wildberries отключает
`GET /api/advert/v2/adverts` 2027-01-10. Для новых интеграций используйте
`getAdvertsV3()` и типы `V3GetAdverts*`.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="adverts"></a> `adverts` | [`AdvertV2`](../-internal-/interfaces/AdvertV2.md)[] | Список кампаний | [types/promotion.types.ts:1515](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1515) |

[Wildberries API TypeScript SDK](../modules.md) / GetAdvertsV2Response

# Interface: GetAdvertsV2Response

Defined in: [types/promotion.types.ts:1511](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1511)

Тип ответа устаревшего метода getAdvertsV2: Wildberries отключает
`GET /api/advert/v2/adverts` 2027-01-10. Для новых интеграций используйте
`getAdvertsV3()` и типы `V3GetAdverts*`.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="adverts"></a> `adverts` | [`AdvertV2`](../-internal-/interfaces/AdvertV2.md)[] | Список кампаний | [types/promotion.types.ts:1513](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1513) |

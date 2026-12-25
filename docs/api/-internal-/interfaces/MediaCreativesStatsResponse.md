[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / MediaCreativesStatsResponse

# Interface: MediaCreativesStatsResponse

Defined in: [types/promotion.types.ts:1878](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1878)

Ответ метода getMediaCreativesStats.
`next` — пустая строка, когда все данные получены.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="data"></a> `data` | [`MediaCreativeStats`](MediaCreativeStats.md)[] | Статистика по креативам (не более `limit`) | [types/promotion.types.ts:1880](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1880) |
| <a id="next"></a> `next` | `string` | Курсор следующей страницы (до 512 символов). Пустая строка `''` — все данные получены. | [types/promotion.types.ts:1885](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1885) |

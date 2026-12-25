[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / MediaGroupsStatsResponse

# Interface: MediaGroupsStatsResponse

Defined in: [types/promotion.types.ts:1864](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1864)

Ответ метода getMediaGroupsStats.
`next` — пустая строка, когда все данные получены.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="data"></a> `data` | [`MediaGroupStats`](MediaGroupStats.md)[] | Статистика по группам (не более `limit`) | [types/promotion.types.ts:1866](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1866) |
| <a id="next"></a> `next` | `string` | Курсор следующей страницы (до 512 символов). Пустая строка `''` — все данные получены. | [types/promotion.types.ts:1871](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1871) |

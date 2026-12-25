[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / MediaGroupsStatsResponse

# Interface: MediaGroupsStatsResponse

Defined in: [types/promotion.types.ts:1866](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1866)

Ответ метода getMediaGroupsStats.
`next` — пустая строка, когда все данные получены.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="data"></a> `data` | [`MediaGroupStats`](MediaGroupStats.md)[] | Статистика по группам (не более `limit`) | [types/promotion.types.ts:1868](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1868) |
| <a id="next"></a> `next` | `string` | Курсор следующей страницы (до 512 символов). Пустая строка `''` — все данные получены. | [types/promotion.types.ts:1873](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1873) |

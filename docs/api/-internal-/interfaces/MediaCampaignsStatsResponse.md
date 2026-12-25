[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / MediaCampaignsStatsResponse

# Interface: MediaCampaignsStatsResponse

Defined in: [types/promotion.types.ts:1852](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1852)

Ответ метода getMediaCampaignsStats.
`next` — пустая строка, когда все данные получены.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="data"></a> `data` | [`MediaCampaignStats`](MediaCampaignStats.md)[] | Статистика по кампаниям (не более `limit`) | [types/promotion.types.ts:1854](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1854) |
| <a id="next"></a> `next` | `string` | Курсор следующей страницы (до 512 символов). Пустая строка `''` — все данные получены. | [types/promotion.types.ts:1859](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1859) |

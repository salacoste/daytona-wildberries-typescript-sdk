[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / MediaCampaignsStatsResponse

# Interface: MediaCampaignsStatsResponse

Defined in: [types/promotion.types.ts:1850](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1850)

Ответ метода getMediaCampaignsStats.
`next` — пустая строка, когда все данные получены.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="data"></a> `data` | [`MediaCampaignStats`](MediaCampaignStats.md)[] | Статистика по кампаниям (не более `limit`) | [types/promotion.types.ts:1852](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1852) |
| <a id="next"></a> `next` | `string` | Курсор следующей страницы (до 512 символов). Пустая строка `''` — все данные получены. | [types/promotion.types.ts:1857](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1857) |

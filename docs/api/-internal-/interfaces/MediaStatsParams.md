[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / MediaStatsParams

# Interface: MediaStatsParams

Defined in: [types/promotion.types.ts:1675](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1675)

Query-параметры методов статистики WB Медиа
(`getMediaCampaignsStats()`, `getMediaGroupsStats()`, `getMediaCreativesStats()`).
Серверные значения по умолчанию: `next = ''`, `limit = 20`.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="next"></a> `next?` | `string` | Курсор следующей страницы из поля `next` предыдущего ответа (до 512 символов). Пустая строка — с начала. При постраничном обходе передавайте его без изменений. | [types/promotion.types.ts:1681](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1681) |
| <a id="limit"></a> `limit?` | `number` | Количество строк в ответе, от 1 до 50 (по умолчанию 20) | [types/promotion.types.ts:1683](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1683) |

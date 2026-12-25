[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / MediaCampaignStats

# Interface: MediaCampaignStats

Defined in: [types/promotion.types.ts:1787](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1787)

Строка статистики по кампании — ответ метода getMediaCampaignsStats.

Денежные поля (`sum`, `cpc`, `cpm`) приходят строками в валюте `currency`,
например `'5000.00'`, — не числами.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="campaignid"></a> `campaignId` | `number` | ID кампании | [types/promotion.types.ts:1789](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1789) |
| <a id="views"></a> `views` | `number` | Количество показов. Заполняется только для кампаний с оплатой `cpm` | [types/promotion.types.ts:1791](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1791) |
| <a id="clicks"></a> `clicks` | `number` | Количество кликов | [types/promotion.types.ts:1793](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1793) |
| <a id="ctr"></a> `ctr` | `number` | CTR, % | [types/promotion.types.ts:1795](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1795) |
| <a id="reach"></a> `reach` | `number` | Охват | [types/promotion.types.ts:1797](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1797) |
| <a id="attribution"></a> `attribution` | [`CampaignAttribution`](CampaignAttribution.md) | Атрибуция по кампании | [types/promotion.types.ts:1799](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1799) |
| <a id="sum"></a> `sum` | `string` | Списания за период, строка в валюте кабинета (напр. `'5000.00'`) | [types/promotion.types.ts:1801](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1801) |
| <a id="currency"></a> `currency` | `string` | Валюта кабинета продавца (ISO 4217, напр. `'RUB'`) | [types/promotion.types.ts:1803](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1803) |
| <a id="cpc"></a> `cpc` | `string` | Цена клика, строка в валюте кабинета | [types/promotion.types.ts:1805](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1805) |
| <a id="paymenttype"></a> `paymentType` | [`MediaStatsPaymentType`](../type-aliases/MediaStatsPaymentType.md) | Тип оплаты | [types/promotion.types.ts:1807](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1807) |
| <a id="campaigntype"></a> `campaignType` | [`MediaCampaignType`](../type-aliases/MediaCampaignType.md) | Тип медиакампании | [types/promotion.types.ts:1809](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1809) |
| <a id="cpm"></a> `cpm?` | `string` | Цена 1000 показов, строка в валюте кабинета. Только для кампаний с оплатой `cpm` | [types/promotion.types.ts:1811](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1811) |
| <a id="video"></a> `video?` | [`VideoStats`](VideoStats.md) | Видеометрика. Только для кампаний типа `video` | [types/promotion.types.ts:1813](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1813) |

[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / MediaCreativeStats

# Interface: MediaCreativeStats

Defined in: [types/promotion.types.ts:1843](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1843)

Строка статистики по креативу — ответ метода getMediaCreativesStats.

## Extends

- [`MediaGroupStats`](MediaGroupStats.md)

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| <a id="groupid"></a> `groupId` | `number` | ID группы | [`MediaGroupStats`](MediaGroupStats.md).[`groupId`](MediaGroupStats.md#groupid) | [types/promotion.types.ts:1823](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1823) |
| <a id="views"></a> `views` | `number` | Количество показов. Заполняется только для кампаний с оплатой `cpm` | [`MediaGroupStats`](MediaGroupStats.md).[`views`](MediaGroupStats.md#views) | [types/promotion.types.ts:1825](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1825) |
| <a id="clicks"></a> `clicks` | `number` | Количество кликов | [`MediaGroupStats`](MediaGroupStats.md).[`clicks`](MediaGroupStats.md#clicks) | [types/promotion.types.ts:1827](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1827) |
| <a id="ctr"></a> `ctr` | `number` | CTR, % | [`MediaGroupStats`](MediaGroupStats.md).[`ctr`](MediaGroupStats.md#ctr) | [types/promotion.types.ts:1829](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1829) |
| <a id="reach"></a> `reach` | `number` | Охват | [`MediaGroupStats`](MediaGroupStats.md).[`reach`](MediaGroupStats.md#reach) | [types/promotion.types.ts:1831](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1831) |
| <a id="campaignid"></a> `campaignId` | `number` | ID кампании, в которую входит группа | [`MediaGroupStats`](MediaGroupStats.md).[`campaignId`](MediaGroupStats.md#campaignid) | [types/promotion.types.ts:1833](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1833) |
| <a id="attribution"></a> `attribution` | [`Attribution`](Attribution.md) | Атрибуция по группе | [`MediaGroupStats`](MediaGroupStats.md).[`attribution`](MediaGroupStats.md#attribution) | [types/promotion.types.ts:1835](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1835) |
| <a id="video"></a> `video?` | [`VideoStats`](VideoStats.md) | Видеометрика | [`MediaGroupStats`](MediaGroupStats.md).[`video`](MediaGroupStats.md#video) | [types/promotion.types.ts:1837](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1837) |
| <a id="creativeid"></a> `creativeId` | `number` | ID креатива. `groupId` — группа, в которую входит креатив | - | [types/promotion.types.ts:1845](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1845) |

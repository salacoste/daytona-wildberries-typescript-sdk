[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / MediaGroupStats

# Interface: MediaGroupStats

Defined in: [types/promotion.types.ts:1821](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1821)

Строка статистики по группе — ответ метода getMediaGroupsStats.

## Extended by

- [`MediaCreativeStats`](MediaCreativeStats.md)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="groupid"></a> `groupId` | `number` | ID группы | [types/promotion.types.ts:1823](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1823) |
| <a id="views"></a> `views` | `number` | Количество показов. Заполняется только для кампаний с оплатой `cpm` | [types/promotion.types.ts:1825](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1825) |
| <a id="clicks"></a> `clicks` | `number` | Количество кликов | [types/promotion.types.ts:1827](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1827) |
| <a id="ctr"></a> `ctr` | `number` | CTR, % | [types/promotion.types.ts:1829](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1829) |
| <a id="reach"></a> `reach` | `number` | Охват | [types/promotion.types.ts:1831](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1831) |
| <a id="campaignid"></a> `campaignId` | `number` | ID кампании, в которую входит группа | [types/promotion.types.ts:1833](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1833) |
| <a id="attribution"></a> `attribution` | [`Attribution`](Attribution.md) | Атрибуция по группе | [types/promotion.types.ts:1835](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1835) |
| <a id="video"></a> `video?` | [`VideoStats`](VideoStats.md) | Видеометрика | [types/promotion.types.ts:1837](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1837) |

[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / CampaignGroup

# Interface: CampaignGroup

Defined in: [types/promotion.types.ts:2342](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2342)

Campaign group by type/status in count response

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="type"></a> `type` | `8` \| `9` | Campaign type: 8 - unified bid (deprecated), 9 - manual/unified bid | [types/promotion.types.ts:2344](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2344) |
| <a id="status"></a> `status` | `-1` \| `4` \| `7` \| `8` \| `9` \| `11` | Campaign status: -1, 4, 7, 8, 9, 11 | [types/promotion.types.ts:2346](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2346) |
| <a id="count"></a> `count` | `number` | Number of campaigns in this group | [types/promotion.types.ts:2348](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2348) |
| <a id="advert_list"></a> `advert_list` | [`CampaignListItem`](CampaignListItem.md)[] | List of campaigns | [types/promotion.types.ts:2350](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2350) |

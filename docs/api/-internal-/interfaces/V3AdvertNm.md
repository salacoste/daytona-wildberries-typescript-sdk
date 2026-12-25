[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V3AdvertNm

# Interface: V3AdvertNm

Defined in: [types/promotion.types.ts:1597](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1597)

Товар (артикул) кампании в V3.
Заменяет `NmSettingV2` из V2: `nm_id` → `nmId`, `bids_kopecks` → `bids`.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmId` | `number` | Артикул WB | [types/promotion.types.ts:1599](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1599) |
| <a id="subject"></a> `subject` | [`Subject`](Subject.md) | Предмет/категория | [types/promotion.types.ts:1601](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1601) |
| <a id="bids"></a> `bids` | [`V3AdvertBidsKopecks`](V3AdvertBidsKopecks.md)[] | Ставки в копейках | [types/promotion.types.ts:1603](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1603) |

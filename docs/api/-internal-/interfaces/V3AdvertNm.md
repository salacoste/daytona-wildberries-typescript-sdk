[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V3AdvertNm

# Interface: V3AdvertNm

Defined in: [types/promotion.types.ts:1595](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1595)

Товар (артикул) кампании в V3.
Заменяет `NmSettingV2` из V2: `nm_id` → `nmId`, `bids_kopecks` → `bids`.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmId` | `number` | Артикул WB | [types/promotion.types.ts:1597](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1597) |
| <a id="subject"></a> `subject` | [`Subject`](Subject.md) | Предмет/категория | [types/promotion.types.ts:1599](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1599) |
| <a id="bids"></a> `bids` | [`V3AdvertBidsKopecks`](V3AdvertBidsKopecks.md)[] | Ставки в копейках | [types/promotion.types.ts:1601](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1601) |

[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / AdvertV2

# Interface: AdvertV2

Defined in: [types/promotion.types.ts:1470](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1470)

Информация о кампании из V2 API.
Использует bid_type: 'unified' | 'manual' и ставки в копейках.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="bid_type"></a> `bid_type` | [`BidType`](../type-aliases/BidType.md) | Тип ставки: - `unified` — единая ставка (Type 8; ставкой управляет WB) - `manual` — ручная ставка (Type 9) | [types/promotion.types.ts:1476](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1476) |
| <a id="id"></a> `id` | `number` | ID кампании | [types/promotion.types.ts:1478](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1478) |
| <a id="nm_settings"></a> `nm_settings` | [`NmSettingV2`](NmSettingV2.md)[] | Настройки артикулов (с ставками в копейках) | [types/promotion.types.ts:1480](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1480) |
| <a id="settings"></a> `settings` | [`AdvertSettings`](AdvertSettings.md) | Настройки кампании | [types/promotion.types.ts:1482](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1482) |
| <a id="status"></a> `status` | `-1` \| `4` \| `7` \| `8` \| `9` \| `11` | Статус кампании: - `-1` — удалена - `4` — готова к запуску - `7` — завершена - `8` — отменена - `9` — активна - `11` — на паузе | [types/promotion.types.ts:1492](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1492) |
| <a id="timestamps"></a> `timestamps` | [`AdvertTimestamps`](AdvertTimestamps.md) | Временные метки | [types/promotion.types.ts:1494](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1494) |
| <a id="currency"></a> `currency?` | `string` | Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB'). **Since** 4.0.0 | [types/promotion.types.ts:1499](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1499) |

[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V3GetAdverts

# Interface: V3GetAdverts

Defined in: [types/promotion.types.ts:1618](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1618)

Информация о кампании из V3 API (GET /api/advert/v3/adverts).
Поля в camelCase; `advertId` вместо `id` из V2.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании (в V2 — `id`) | [types/promotion.types.ts:1620](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1620) |
| <a id="status"></a> `status` | [`V3AdvertStatus`](../type-aliases/V3AdvertStatus.md) | Статус кампании | [types/promotion.types.ts:1622](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1622) |
| <a id="timestamps"></a> `timestamps` | [`Timestamps`](Timestamps.md) | Временные метки | [types/promotion.types.ts:1624](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1624) |
| <a id="settings"></a> `settings` | [`V3AdvertSettings`](V3AdvertSettings.md) | Настройки кампании | [types/promotion.types.ts:1626](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1626) |
| <a id="nms"></a> `nms` | [`V3AdvertNm`](V3AdvertNm.md)[] | Товары кампании со ставками (в V2 — `nm_settings`) | [types/promotion.types.ts:1628](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1628) |
| <a id="currency"></a> `currency` | `string` | Валюта кабинета продавца (ISO 4217, напр. 'RUB') | [types/promotion.types.ts:1630](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1630) |
| <a id="restrictions"></a> `restrictions` | [`V3AdvertRestrictions`](V3AdvertRestrictions.md) | Ограничения кампании | [types/promotion.types.ts:1632](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1632) |

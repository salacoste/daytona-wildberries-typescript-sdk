[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0GetNormQueryBidsItem

# Interface: V0GetNormQueryBidsItem

Defined in: [types/promotion.types.ts:1305](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1305)

Элемент ставки поискового кластера

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advert_id"></a> `advert_id` | `number` | ID кампании | [types/promotion.types.ts:1307](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1307) |
| <a id="nm_id"></a> `nm_id` | `number` | Артикул WB | [types/promotion.types.ts:1309](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1309) |
| <a id="norm_query"></a> `norm_query` | `string` | Поисковый кластер | [types/promotion.types.ts:1311](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1311) |
| <a id="bid"></a> `bid` | `number` | Текущая ставка за тысячу показов, ₽ | [types/promotion.types.ts:1313](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1313) |
| <a id="bid_kopecks"></a> `bid_kopecks?` | `number` | Текущая ставка в минорных единцах валюты — 0.01 базовой единицы [валюты кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) за тысячу показов. **Since** 4.0.0 | [types/promotion.types.ts:1319](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1319) |
| <a id="id_kopecks"></a> `id_kopecks?` | `number` | Идентификатор ставки в минорных единицах валюты (0.01 базовой единицы за тысячу показов). Отличается от `bid_kopecks` — это отдельное поле идентификатора ставки. **Since** 4.0.0 | [types/promotion.types.ts:1325](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1325) |
| <a id="currency"></a> `currency?` | `string` | Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB'). **Since** 4.0.0 | [types/promotion.types.ts:1330](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1330) |

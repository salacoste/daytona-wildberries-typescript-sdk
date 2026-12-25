[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0GetNormQueryListRequest

# Interface: V0GetNormQueryListRequest

Defined in: [types/promotion.types.ts:1054](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1054)

Запрос списка активных и неактивных поисковых кластеров (v0)

POST /adv/v0/normquery/list — возвращает списки активных и неактивных
поисковых кластеров с количеством просмотров от 100.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="items"></a> `items` | [`V0GetNormQueryListRequestItem`](V0GetNormQueryListRequestItem.md)[] | Массив элементов запроса (макс. 100) | [types/promotion.types.ts:1056](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1056) |

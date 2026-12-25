[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V1SetNormQueryBidsResponse

# Interface: V1SetNormQueryBidsResponse

Defined in: [types/promotion.types.ts:2704](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2704)

Ответ метода POST /api/advert/v1/normquery/bids (V1, валюта кабинета).

## Since

4.0.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="success"></a> `success` | [`V1SetNormQueryBidsSuccessItem`](V1SetNormQueryBidsSuccessItem.md)[] | Успешно обработанные ставки | [types/promotion.types.ts:2706](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2706) |
| <a id="failed"></a> `failed` | [`V1SetNormQueryBidsFailItem`](V1SetNormQueryBidsFailItem.md)[] | Отклонённые ставки с указанием причины | [types/promotion.types.ts:2708](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2708) |

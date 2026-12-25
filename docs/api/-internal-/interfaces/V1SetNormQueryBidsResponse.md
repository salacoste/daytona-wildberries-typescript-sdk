[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V1SetNormQueryBidsResponse

# Interface: V1SetNormQueryBidsResponse

Defined in: [types/promotion.types.ts:2706](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2706)

Ответ метода POST /api/advert/v1/normquery/bids (V1, валюта кабинета).

## Since

4.0.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="success"></a> `success` | [`V1SetNormQueryBidsSuccessItem`](V1SetNormQueryBidsSuccessItem.md)[] | Успешно обработанные ставки | [types/promotion.types.ts:2708](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2708) |
| <a id="failed"></a> `failed` | [`V1SetNormQueryBidsFailItem`](V1SetNormQueryBidsFailItem.md)[] | Отклонённые ставки с указанием причины | [types/promotion.types.ts:2710](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2710) |

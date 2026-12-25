[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / GetV0PositionsParams

# Interface: GetV0PositionsParams

Defined in: [types/promotion.types.ts:3677](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3677)

Query-параметры метода getV0Positions (GET /api/advert/v0/positions).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertids"></a> `advertIds` | `number`[] | ID кампаний, от 1 до 50 значений. SDK сериализует массив через запятую (`style: form, explode: false`). | [types/promotion.types.ts:3682](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3682) |
| <a id="nmids"></a> `nmIds?` | `number`[] | Артикулы WB (необязательный параметр). SDK сериализует массив через запятую (`style: form, explode: false`). | [types/promotion.types.ts:3687](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3687) |
| <a id="begindate"></a> `beginDate` | `string` | Начало периода, `YYYY-MM-DD` | [types/promotion.types.ts:3689](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3689) |
| <a id="enddate"></a> `endDate` | `string` | Конец периода, `YYYY-MM-DD` | [types/promotion.types.ts:3691](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3691) |

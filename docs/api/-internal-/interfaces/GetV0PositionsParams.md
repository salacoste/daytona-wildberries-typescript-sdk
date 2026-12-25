[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / GetV0PositionsParams

# Interface: GetV0PositionsParams

Defined in: [types/promotion.types.ts:3671](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3671)

Query-параметры метода getV0Positions (GET /api/advert/v0/positions).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertids"></a> `advertIds` | `number`[] | ID кампаний, от 1 до 50 значений. SDK сериализует массив через запятую (`style: form, explode: false`). | [types/promotion.types.ts:3676](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3676) |
| <a id="nmids"></a> `nmIds?` | `number`[] | Артикулы WB (необязательный параметр). SDK сериализует массив через запятую (`style: form, explode: false`). | [types/promotion.types.ts:3681](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3681) |
| <a id="begindate"></a> `beginDate` | `string` | Начало периода, `YYYY-MM-DD` | [types/promotion.types.ts:3683](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3683) |
| <a id="enddate"></a> `endDate` | `string` | Конец периода, `YYYY-MM-DD` | [types/promotion.types.ts:3685](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3685) |

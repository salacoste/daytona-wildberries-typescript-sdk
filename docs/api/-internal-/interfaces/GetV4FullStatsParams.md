[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / GetV4FullStatsParams

# Interface: GetV4FullStatsParams

Defined in: [types/promotion.types.ts:737](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L737)

Query-параметры метода getAdvV4Fullstats (GET /api/advert/v4/fullstats).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertids"></a> `advertIds` | `number`[] | ID кампаний, от 1 до 50 значений. SDK сериализует массив через запятую (`style: form, explode: false`). | [types/promotion.types.ts:742](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L742) |
| <a id="begindate"></a> `beginDate` | `string` | Начало периода, `YYYY-MM-DD` (включительно) | [types/promotion.types.ts:744](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L744) |
| <a id="enddate"></a> `endDate` | `string` | Конец периода, `YYYY-MM-DD` (включительно). Максимальный период в запросе — 31 день; SDK не проверяет это на клиенте. | [types/promotion.types.ts:749](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L749) |

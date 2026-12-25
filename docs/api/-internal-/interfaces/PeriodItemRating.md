[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PeriodItemRating

# Interface: PeriodItemRating

Defined in: [types/analytics.types.ts:1885](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1885)

Current period for item rating.
Dates use `YYYY-MM-DD` format. `start` must not be later than `end`,
and neither may be earlier than 364 days before yesterday.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="start"></a> `start` | `string` | Start date of the period (`YYYY-MM-DD`). No later than `end`. | [types/analytics.types.ts:1887](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1887) |
| <a id="end"></a> `end` | `string` | End date of the period (`YYYY-MM-DD`). | [types/analytics.types.ts:1889](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1889) |

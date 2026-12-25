[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / OrderFeedSelectedPeriod

# Interface: OrderFeedSelectedPeriod

Defined in: [types/analytics.types.ts:2180](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2180)

Requested period for the Order Feed report — by date of the current order status.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="start"></a> `start` | `string` | Start date and time of the period (date-time). No later than `end`. No earlier than 31 days from today. | [types/analytics.types.ts:2185](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2185) |
| <a id="end"></a> `end?` | `string` | End date and time of the period (date-time). | [types/analytics.types.ts:2187](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2187) |

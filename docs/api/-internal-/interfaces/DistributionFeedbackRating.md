[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / DistributionFeedbackRating

# Interface: DistributionFeedbackRating

Defined in: [types/analytics.types.ts:1995](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1995)

Feedback rating value: current rating, optional dynamics, optional percentile.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="current"></a> `current` | `number` | Current rating. | [types/analytics.types.ts:1997](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1997) |
| <a id="dynamics"></a> `dynamics?` | `number` | Dynamics compared to the previous period (%). Optional. | [types/analytics.types.ts:1999](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1999) |
| <a id="percentile"></a> `percentile?` | `number` \| `null` | How many percent of other sellers' items of this subcategory have a lower feedback rating. Nullable. | [types/analytics.types.ts:2001](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L2001) |

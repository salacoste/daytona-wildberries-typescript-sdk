[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / FeedbacksIncreaseItem

# Interface: FeedbacksIncreaseItem

Defined in: [types/analytics.types.ts:1975](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1975)

Feedback increase summary: total plus per-star breakdown (1-5).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="current"></a> `current` | `number` | Feedback increase for the period. | [types/analytics.types.ts:1977](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1977) |
| <a id="total"></a> `total` | `number` | Total ratings. | [types/analytics.types.ts:1979](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1979) |
| <a id="dynamics"></a> `dynamics` | `number` | Dynamics compared to the previous period (%). | [types/analytics.types.ts:1981](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1981) |
| <a id="fivestar"></a> `fiveStar` | [`ItemRatingStarMetric`](ItemRatingStarMetric.md) | 5 star reviews. | [types/analytics.types.ts:1983](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1983) |
| <a id="fourstar"></a> `fourStar` | [`ItemRatingStarMetric`](ItemRatingStarMetric.md) | 4 star reviews. | [types/analytics.types.ts:1985](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1985) |
| <a id="threestar"></a> `threeStar` | [`ItemRatingStarMetric`](ItemRatingStarMetric.md) | 3 star reviews. | [types/analytics.types.ts:1987](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1987) |
| <a id="twostar"></a> `twoStar` | [`ItemRatingStarMetric`](ItemRatingStarMetric.md) | 2 star reviews. | [types/analytics.types.ts:1989](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1989) |
| <a id="onestar"></a> `oneStar` | [`ItemRatingStarMetric`](ItemRatingStarMetric.md) | 1 star reviews. | [types/analytics.types.ts:1991](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L1991) |

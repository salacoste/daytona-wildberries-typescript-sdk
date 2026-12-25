[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / DistributionTableIndicators

# Interface: DistributionTableIndicators

Defined in: [types/analytics.types.ts:2039](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2039)

Per-item indicator breakdown (feedback count + per-star counts + disqualified).

## Extended by

- [`DistributionTableItem`](DistributionTableItem.md)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="feedbackcount"></a> `feedbackCount?` | [`DistributionTableIndicator`](DistributionTableIndicator.md) | Feedback count. | [types/analytics.types.ts:2041](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2041) |
| <a id="fivestar"></a> `fiveStar?` | [`DistributionTableIndicator`](DistributionTableIndicator.md) | 5 star reviews. | [types/analytics.types.ts:2043](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2043) |
| <a id="fourstar"></a> `fourStar?` | [`DistributionTableIndicator`](DistributionTableIndicator.md) | 4 star reviews. | [types/analytics.types.ts:2045](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2045) |
| <a id="threestar"></a> `threeStar?` | [`DistributionTableIndicator`](DistributionTableIndicator.md) | 3 star reviews. | [types/analytics.types.ts:2047](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2047) |
| <a id="twostar"></a> `twoStar?` | [`DistributionTableIndicator`](DistributionTableIndicator.md) | 2 star reviews. | [types/analytics.types.ts:2049](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2049) |
| <a id="onestar"></a> `oneStar?` | [`DistributionTableIndicator`](DistributionTableIndicator.md) | 1 star reviews. | [types/analytics.types.ts:2051](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2051) |
| <a id="disqualified"></a> `disqualified?` | `number` | Excluded reviews. | [types/analytics.types.ts:2053](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2053) |

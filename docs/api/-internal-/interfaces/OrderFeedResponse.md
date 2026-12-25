[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / OrderFeedResponse

# Interface: OrderFeedResponse

Defined in: [types/analytics.types.ts:2279](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2279)

Response payload (the `data` object) for POST /api/analytics/v1/order-feed.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="snapshottime"></a> `snapshotTime` | `string` | Cursor — date and time of the last update of the data. | [types/analytics.types.ts:2281](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2281) |
| <a id="currency"></a> `currency` | `string` | Report currency (e.g. `"RUB"`). | [types/analytics.types.ts:2283](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2283) |
| <a id="orders"></a> `orders` | [`OrderFeedOrder`](OrderFeedOrder.md)[] | Orders matching the request filters. | [types/analytics.types.ts:2285](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L2285) |

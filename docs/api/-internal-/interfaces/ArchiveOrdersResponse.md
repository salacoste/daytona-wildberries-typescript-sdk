[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / ArchiveOrdersResponse

# Interface: ArchiveOrdersResponse

Defined in: [types/orders-fbs.types.ts:1033](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1033)

Response for GET /api/marketplace/v3/fbs/orders/archive
Maps to swagger schema: v3.ArchiveOrdersResponse

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="next"></a> `next` | `number` \| `null` | Pagination cursor for the next page, or null when the archive is exhausted | [types/orders-fbs.types.ts:1035](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1035) |
| <a id="orders"></a> `orders` | [`ArchiveOrder`](ArchiveOrder.md)[] | List of archived FBS orders for the current page | [types/orders-fbs.types.ts:1037](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1037) |

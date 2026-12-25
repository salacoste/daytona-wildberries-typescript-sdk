[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / ArchiveOrdersParams

# Interface: ArchiveOrdersParams

Defined in: [types/orders-fbs.types.ts:1044](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1044)

Query parameters for GET /api/marketplace/v3/fbs/orders/archive
Maps to swagger schema: v3.ArchiveOrdersParams

## Indexable

```ts
[key: string]: unknown
```

Index signature for compatibility with Record<string, unknown>

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="year"></a> `year` | `number` | Year of the archive period | [types/orders-fbs.types.ts:1046](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1046) |
| <a id="month"></a> `month` | `number` | Month of the archive period (1-12) | [types/orders-fbs.types.ts:1048](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1048) |
| <a id="next"></a> `next` | `number` | Pagination cursor (0 for the first page) | [types/orders-fbs.types.ts:1050](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1050) |
| <a id="limit"></a> `limit` | `number` | Maximum number of orders to return per page | [types/orders-fbs.types.ts:1052](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L1052) |

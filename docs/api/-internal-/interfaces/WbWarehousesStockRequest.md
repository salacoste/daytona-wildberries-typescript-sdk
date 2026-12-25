[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / WbWarehousesStockRequest

# Interface: WbWarehousesStockRequest

Defined in: [types/analytics.types.ts:1785](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1785)

Request for WB warehouses current inventory

## Since

3.4.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmids"></a> `nmIds?` | `number`[] | WB articles (0-1000 items). Empty = all products | [types/analytics.types.ts:1787](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1787) |
| <a id="chrtids"></a> `chrtIds?` | `number`[] | Size IDs. Only used for articles specified in nmIds | [types/analytics.types.ts:1789](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1789) |
| <a id="limit"></a> `limit?` | `number` | Number of rows in response (max 250000, default 250000) | [types/analytics.types.ts:1791](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1791) |
| <a id="offset"></a> `offset?` | `number` | How many results to skip (default 0) | [types/analytics.types.ts:1793](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L1793) |

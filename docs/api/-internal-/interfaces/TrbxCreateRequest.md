[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / TrbxCreateRequest

# Interface: TrbxCreateRequest

Defined in: [types/orders-fbs.types.ts:204](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L204)

Request body for creating boxes (trbx) in a supply

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="amount"></a> `amount` | `number` | Number of boxes (shipping units) to create, 1..1000. Count rule (WB news 2026-12-21, effective 2026-12-15): the total number of shipping units in the supply must be **at most half the number of orders** in it — 10 orders → max 5 units, 20 → 10, 21 → 11. One unit may hold several orders. Exceeding the limit returns `409` `FailedToAddSupplyTrbx` | [types/orders-fbs.types.ts:213](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L213) |

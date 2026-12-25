[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / TransferSupplyOrdersRequest

# Interface: TransferSupplyOrdersRequest

Defined in: [types/orders-fbs.types.ts:160](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L160)

Request body for moving assembly orders from delivery back to assembly.

## See

task-241

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orderids"></a> `orderIds` | `number`[] | Assembly order IDs to move back to assembly | [types/orders-fbs.types.ts:162](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L162) |
| <a id="newsupplyid"></a> `newSupplyId` | `string` | ID of the supply the orders are moved TO. The supply must NOT be transferred to delivery | [types/orders-fbs.types.ts:167](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L167) |

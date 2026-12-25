[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / TransferOrdersToAssemblyResponse

# Interface: TransferOrdersToAssemblyResponse

Defined in: [types/orders-fbs.types.ts:198](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L198)

Response for PATCH /api/marketplace/v3/fbs/supplies/{supplyId}/orders/transfer.
Maps to swagger schema: v3.TransferOrdersToAssemblyResponse

## See

task-241

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="transferredorders"></a> `transferredOrders?` | [`TransferOrderToAssembly`](TransferOrderToAssembly.md)[] | Per-order transfer results | [types/orders-fbs.types.ts:200](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/orders-fbs.types.ts#L200) |

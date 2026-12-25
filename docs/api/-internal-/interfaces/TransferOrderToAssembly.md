[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / TransferOrderToAssembly

# Interface: TransferOrderToAssembly

Defined in: [types/orders-fbs.types.ts:175](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L175)

Per-order result of moving an assembly order from delivery back to assembly.
Maps to swagger schema: v3.TransferOrderToAssembly

## See

task-241

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="orderid"></a> `orderId` | `number` | Assembly order ID | [types/orders-fbs.types.ts:177](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L177) |
| <a id="oldstickerid"></a> `oldStickerId` | `number` | Sticker ID in the old (closed) supply; `0` on error | [types/orders-fbs.types.ts:179](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L179) |
| <a id="newstickerid"></a> `newStickerId` | `number` | New sticker ID in the target supply; `0` on error | [types/orders-fbs.types.ts:181](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L181) |
| <a id="success"></a> `success?` | `boolean` | Whether the order was moved successfully (only `true` on success entries) | [types/orders-fbs.types.ts:183](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L183) |
| <a id="error"></a> `error?` | \{ `code`: `number`; `detail`: `string`; \} | Error details when the order could not be moved | [types/orders-fbs.types.ts:185](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L185) |
| `error.code` | `number` | Internal error code (e.g. 409) | [types/orders-fbs.types.ts:187](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L187) |
| `error.detail` | `string` | Error details | [types/orders-fbs.types.ts:189](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/orders-fbs.types.ts#L189) |

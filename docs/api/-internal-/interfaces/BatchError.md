[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / BatchError

# Interface: BatchError

Defined in: [types/in-store-pickup.types.ts:290](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L290)

Per-order error in a batch response.

## Extended by

- [`PickupPrepareError`](PickupPrepareError.md)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="code"></a> `code` | `number` | Error code (e.g. 404). | [types/in-store-pickup.types.ts:292](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L292) |
| <a id="detail"></a> `detail` | `string` | Error description (e.g. `NotFound`). | [types/in-store-pickup.types.ts:294](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L294) |

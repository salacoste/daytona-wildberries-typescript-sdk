[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / BatchError

# Interface: BatchError

Defined in: [types/in-store-pickup.types.ts:289](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L289)

Per-order error in a batch response.

## Extended by

- [`PickupPrepareError`](PickupPrepareError.md)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="code"></a> `code` | `number` | Error code (e.g. 404). | [types/in-store-pickup.types.ts:291](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L291) |
| <a id="detail"></a> `detail` | `string` | Error description (e.g. `NotFound`). | [types/in-store-pickup.types.ts:293](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L293) |

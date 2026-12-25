[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PickupPrepareError

# Interface: PickupPrepareError

Defined in: [types/in-store-pickup.types.ts:316](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L316)

## Since

7.1.0

## Extends

- [`BatchError`](BatchError.md)

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| <a id="code"></a> `code` | `number` | Error code (e.g. 404). | [`BatchError`](BatchError.md).[`code`](BatchError.md#code) | [types/in-store-pickup.types.ts:292](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L292) |
| <a id="detail"></a> `detail` | `string` | Error description (e.g. `NotFound`). | [`BatchError`](BatchError.md).[`detail`](BatchError.md#detail) | [types/in-store-pickup.types.ts:294](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L294) |
| <a id="metadetails"></a> `metaDetails?` | \{ `key?`: `string`; `value?`: `string` \| `null`; `decision?`: `string`; \}[] | Marking failures for this order when detail is `MetaValidationFail`. | - | [types/in-store-pickup.types.ts:318](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/in-store-pickup.types.ts#L318) |

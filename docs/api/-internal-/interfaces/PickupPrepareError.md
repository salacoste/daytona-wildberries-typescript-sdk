[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PickupPrepareError

# Interface: PickupPrepareError

Defined in: [types/in-store-pickup.types.ts:315](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L315)

## Since

7.1.0

## Extends

- [`BatchError`](BatchError.md)

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| <a id="code"></a> `code` | `number` | Error code (e.g. 404). | [`BatchError`](BatchError.md).[`code`](BatchError.md#code) | [types/in-store-pickup.types.ts:291](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L291) |
| <a id="detail"></a> `detail` | `string` | Error description (e.g. `NotFound`). | [`BatchError`](BatchError.md).[`detail`](BatchError.md#detail) | [types/in-store-pickup.types.ts:293](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L293) |
| <a id="metadetails"></a> `metaDetails?` | \{ `key?`: `string`; `value?`: `string` \| `null`; `decision?`: `string`; \}[] | Marking failures for this order when detail is `MetaValidationFail`. | - | [types/in-store-pickup.types.ts:317](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/in-store-pickup.types.ts#L317) |

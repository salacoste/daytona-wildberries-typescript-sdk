[Wildberries API TypeScript SDK](../modules.md) / PromotionMutationFailure

# Interface: PromotionMutationFailure

Defined in: [errors/promotion-mutation-error.ts:14](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/errors/promotion-mutation-error.ts#L14)

An application-level rejection reported by Wildberries.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="cluster"></a> `cluster?` | [`PromotionClusterKey`](PromotionClusterKey.md) | Search cluster identity, if reported by Wildberries. | [errors/promotion-mutation-error.ts:16](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/errors/promotion-mutation-error.ts#L16) |
| <a id="reason"></a> `reason` | `string` | Reason reported by Wildberries or a description of the rejection payload. | [errors/promotion-mutation-error.ts:18](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/errors/promotion-mutation-error.ts#L18) |
| <a id="details"></a> `details` | `unknown` | Original Wildberries error entry or envelope. | [errors/promotion-mutation-error.ts:20](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/errors/promotion-mutation-error.ts#L20) |

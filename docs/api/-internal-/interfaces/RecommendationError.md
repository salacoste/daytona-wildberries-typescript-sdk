[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / RecommendationError

# Interface: RecommendationError

Defined in: [types/promotion.types.ts:3065](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3065)

Per-item error returned in the `errors` array on partial success (HTTP 200).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmID` | `number` | WB item number that failed. | [types/promotion.types.ts:3067](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3067) |
| <a id="error"></a> `error` | `string` | Human-readable error reason (e.g. "Товар не найден"). | [types/promotion.types.ts:3069](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3069) |

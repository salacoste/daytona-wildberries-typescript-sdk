[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PlanBuilderPromotion

# Interface: PlanBuilderPromotion

Defined in: [types/general.types.ts:404](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/general.types.ts#L404)

Promo applied to a Plan Builder option.
Returned when the option is activated via a promo and the promo period has not expired.

## Since

3.16.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="commissionrate"></a> `commissionRate` | `number` | Cost of activating the option through a promo, % of turnover | [types/general.types.ts:406](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/general.types.ts#L406) |
| <a id="expiresat"></a> `expiresAt` | `string` | End date of the promo price (ISO 8601) | [types/general.types.ts:408](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/general.types.ts#L408) |

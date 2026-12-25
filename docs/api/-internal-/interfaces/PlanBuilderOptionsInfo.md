[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PlanBuilderOptionsInfo

# Interface: PlanBuilderOptionsInfo

Defined in: [types/general.types.ts:482](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/general.types.ts#L482)

Information about all options and option packages the seller activated in the
Plan Builder (Tariff Constructor). Returned by GET /api/common/v1/tariff-constructor/options.

Options included in activated packages are in `packages`; options activated
outside of packages are in `options`.

## Since

3.16.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="activeoptioncount"></a> `activeOptionCount` | `number` | Number of active options not included in packages | [types/general.types.ts:484](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/general.types.ts#L484) |
| <a id="activepackagecount"></a> `activePackageCount` | `number` | Number of active option packages | [types/general.types.ts:486](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/general.types.ts#L486) |
| <a id="totalcommissionrate"></a> `totalCommissionRate` | `number` | Final fee for activated options and packages, % of turnover | [types/general.types.ts:488](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/general.types.ts#L488) |
| <a id="packages"></a> `packages` | [`PlanBuilderPackage`](PlanBuilderPackage.md)[] | Activated option packages | [types/general.types.ts:490](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/general.types.ts#L490) |
| <a id="options"></a> `options` | [`PlanBuilderOption`](PlanBuilderOption.md)[] | Activated options | [types/general.types.ts:492](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/general.types.ts#L492) |

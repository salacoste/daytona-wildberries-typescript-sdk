[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PlanBuilderPackage

# Interface: PlanBuilderPackage

Defined in: [types/general.types.ts:453](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L453)

An option package activated in the Plan Builder.

## Since

3.16.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="id"></a> `id?` | `string` | Package ID (UUID) | [types/general.types.ts:455](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L455) |
| <a id="slug"></a> `slug` | `string` | Package code (slug) | [types/general.types.ts:457](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L457) |
| <a id="name"></a> `name` | `string` | Package name in the language specified in the `locale` parameter | [types/general.types.ts:459](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L459) |
| <a id="status"></a> `status` | [`PlanBuilderActivationStatus`](../type-aliases/PlanBuilderActivationStatus.md) | Package activation status | [types/general.types.ts:461](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L461) |
| <a id="activatedat"></a> `activatedAt?` | `string` | Package activation date (ISO 8601) | [types/general.types.ts:463](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L463) |
| <a id="expiresat"></a> `expiresAt?` | `string` | End date of the minimum duration period; the package cannot be deactivated before this date (ISO 8601) | [types/general.types.ts:465](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L465) |
| <a id="commissionrate"></a> `commissionRate?` | `number` | Fee for the package, % of turnover | [types/general.types.ts:467](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L467) |
| <a id="periodduration"></a> `periodDuration?` | `number` | Minimum duration of the package | [types/general.types.ts:469](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L469) |
| <a id="options"></a> `options?` | [`PlanBuilderOptionShort`](PlanBuilderOptionShort.md)[] | Options included in the package | [types/general.types.ts:471](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L471) |

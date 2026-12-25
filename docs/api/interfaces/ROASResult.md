[Wildberries API TypeScript SDK](../modules.md) / ROASResult

# Interface: ROASResult

Defined in: [utils/roas.ts:25](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/utils/roas.ts#L25)

Result of [computeROAS](../functions/computeROAS.md).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="roas"></a> `roas` | `number` \| `null` | ROAS = `revenue / spend`, or `null` when `spend === 0` (no ad spend → div-by-zero avoided). | [utils/roas.ts:30](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/utils/roas.ts#L30) |
| <a id="revenue"></a> `revenue` | `number` | Attributed order revenue over the window, in the cabinet currency — Σ `sum_price` (v3) or Σ `sumPrice` (v4). | [utils/roas.ts:35](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/utils/roas.ts#L35) |
| <a id="spend"></a> `spend` | `number` | Ad spend over the window, in the cabinet currency — Σ `sum`. | [utils/roas.ts:37](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/utils/roas.ts#L37) |
| <a id="daysused"></a> `daysUsed` | `number` | Number of days included in the sums. A day is a `date` present in the input: dates that have no rows at all are not counted. | [utils/roas.ts:42](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/utils/roas.ts#L42) |
| <a id="excludeddays"></a> `excludedDays` | `number` | Number of freshest days actually dropped (capped to the available day count). | [utils/roas.ts:44](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/utils/roas.ts#L44) |

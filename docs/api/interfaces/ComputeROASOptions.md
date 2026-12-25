[Wildberries API TypeScript SDK](../modules.md) / ComputeROASOptions

# Interface: ComputeROASOptions

Defined in: [utils/roas.ts:52](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/roas.ts#L52)

Options for [computeROAS](../functions/computeROAS.md).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="excludelastdays"></a> `excludeLastDays?` | `number` | Number of the most-recent (freshest) days to EXCLUDE from the window. Default `1`. WB attributes revenue to the click day, but finalization lags ~1-2 days — the freshest day's revenue is typically undercounted. Excluding it avoids the same-day-ROAS footgun (Q6). See the task-135(b) / task-136 findings. | [utils/roas.ts:60](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/roas.ts#L60) |
| <a id="windowdays"></a> `windowDays?` | `number` | Cap the window to the most recent N days (AFTER exclusion). Default: all remaining days. | [utils/roas.ts:64](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/roas.ts#L64) |

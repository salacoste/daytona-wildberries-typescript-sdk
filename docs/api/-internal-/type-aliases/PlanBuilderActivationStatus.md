[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / PlanBuilderActivationStatus

# Type Alias: PlanBuilderActivationStatus

```ts
type PlanBuilderActivationStatus = "active" | "pendingActivation" | "pendingDeactivation";
```

Defined in: [types/general.types.ts:382](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L382)

Activation status of a Plan Builder (Tariff Constructor) option or package.

- `'active'` — active
- `'pendingActivation'` — activated, will start working at 00:00 the next day
- `'pendingDeactivation'` — deactivated, will stop working at 00:00 the next day

## Since

3.16.0

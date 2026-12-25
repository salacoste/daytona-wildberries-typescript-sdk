[Wildberries API TypeScript SDK](../modules.md) / ROASStatsInput

# Type Alias: ROASStatsInput

```ts
type ROASStatsInput = 
  | FullStatsItem
  | DaysV3Item[]
  | V4FullStatsRow[];
```

Defined in: [utils/roas.ts:11](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/utils/roas.ts#L11)

Input accepted by [computeROAS](../functions/computeROAS.md):
- [FullStatsItem](../-internal-/interfaces/FullStatsItem.md) — one campaign of the deprecated v3 `getAdvFullstats()` response (uses its `.days`);
- `DaysV3Item[]` — v3 per-day rows (e.g. `FullStatsItem.days`);
- `V4FullStatsRow[]` — flat rows of the v4 `getAdvV4Fullstats()` response.

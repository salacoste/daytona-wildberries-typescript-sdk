[Wildberries API TypeScript SDK](../modules.md) / ReportTaskStatus

# Type Alias: ReportTaskStatus

```ts
type ReportTaskStatus = "new" | "processing" | "done" | "purged" | "canceled";
```

Defined in: [types/reports.types.ts:439](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L439)

Статус задания на генерацию отчёта (warehouse remains, paid acceptance, paid storage):
- `new` — новое
- `processing` — обрабатывается
- `done` — отчёт готов
- `purged` — отчёт удалён
- `canceled` — отклонено

Values are the ones enumerated by the WB spec for `GetTasksResponseData.status`.

## Since

7.1.0

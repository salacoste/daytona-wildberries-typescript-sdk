[Wildberries API TypeScript SDK](../modules.md) / AnalyticsReportStatus

# Type Alias: AnalyticsReportStatus

```ts
type AnalyticsReportStatus = "WAITING" | "PROCESSING" | "SUCCESS" | "RETRY" | "FAILED";
```

Defined in: [types/analytics.types.ts:883](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/analytics.types.ts#L883)

Статус отчёта в списке отчётов (`GET /api/v2/nm-report/downloads`, [AnalyticsModule.getNmReportDownloads](../classes/AnalyticsModule.md#getnmreportdownloads)):
- `WAITING` — в очереди на обработку
- `PROCESSING` — генерируется
- `SUCCESS` — готов
- `RETRY` — ожидает повторной обработки
- `FAILED` — не получилось сгенерировать, сгенерируйте повторно

## Since

7.1.0

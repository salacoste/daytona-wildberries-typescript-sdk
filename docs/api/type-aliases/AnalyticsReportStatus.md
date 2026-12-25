[Wildberries API TypeScript SDK](../modules.md) / AnalyticsReportStatus

# Type Alias: AnalyticsReportStatus

```ts
type AnalyticsReportStatus = "WAITING" | "PROCESSING" | "SUCCESS" | "RETRY" | "FAILED";
```

Defined in: [types/analytics.types.ts:883](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/analytics.types.ts#L883)

Статус отчёта в списке отчётов (`GET /api/v2/nm-report/downloads`, [AnalyticsModule.getNmReportDownloads](../classes/AnalyticsModule.md#getnmreportdownloads)):
- `WAITING` — в очереди на обработку
- `PROCESSING` — генерируется
- `SUCCESS` — готов
- `RETRY` — ожидает повторной обработки
- `FAILED` — не получилось сгенерировать, сгенерируйте повторно

## Since

7.1.0

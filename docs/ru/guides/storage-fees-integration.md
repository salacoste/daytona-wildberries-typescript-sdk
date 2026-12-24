# Интеграция сборов за хранение

Руководство по получению данных о платном хранении через Wildberries SDK и сверке с еженедельными отчётами.

## Быстрый старт

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Получить детализацию платного хранения за период
const storageData = await fetchStorageChunk(sdk, '2024-12-02', '2024-12-08');
```

---

## Два источника данных о хранении

### 1. Paid Storage API (Рекомендуется для детализации)

**Модуль:** `sdk.reports`

| Характеристика | Значение |
|----------------|----------|
| Детализация | По товару, складу, дню |
| Max период | **8 дней** за запрос |
| Ключевое поле | `warehousePrice` |
| Поля для Excel | Все поля совпадают |

### 2. Weekly Realization Report (Для сверки итогов)

**Модуль:** `sdk.finances`

| Характеристика | Значение |
|----------------|----------|
| Детализация | Агрегированные суммы по дням |
| Метод | `getSalesReportsDetailed` (v1) |
| Ключевое поле | `paidStorage` |
| Тип суммы | Строка, поле может отсутствовать |

---

## Реализация: Paid Storage API

### Типы

```typescript
type PaidStorageItem = Awaited<
  ReturnType<WildberriesSDK['reports']['downloadPaidStorageReport']>
>[number];
```

### Функция получения данных

В 7.0.0 проверяйте строку статуса. В релизе после 7.0.0 появится тип `ReportTaskStatus`. Продолжайте опрос только при `new` или `processing`. При `canceled` или `purged` скачивать отчёт нельзя.

```typescript
async function fetchStorageChunk(
  sdk: WildberriesSDK,
  dateFrom: string,
  dateTo: string
): Promise<PaidStorageItem[]> {
  // Шаг 1: Создать задание
  const task = await sdk.reports.paidStorage({ dateFrom, dateTo });
  const taskId = task.data?.taskId;
  if (!taskId) throw new Error('Missing task ID');

  // Шаг 2: Ожидать выполнения
  for (let attempt = 0; attempt < 60; attempt++) {
    await delay(5000);
    const { data } = await sdk.reports.getPaidStorageTaskStatus(taskId);
    const status = data?.status;
    if (status === 'done') {
      return sdk.reports.downloadPaidStorageReport(taskId);
    }
    if (status !== 'new' && status !== 'processing') {
      throw new Error(`Task ${taskId}: ${status ?? 'unknown status'}`);
    }
  }
  throw new Error(`Task ${taskId} timeout`);
}

const delay = (ms: number) => new Promise(r => setTimeout(r, ms));
```

---

## Rate Limits

| Метод | Лимит | Рекомендация |
|-------|-------|--------------|
| `paidStorage()` | 1 req/min | Создавать задания последовательно |
| `getPaidStorageTaskStatus()` | 1 req/5sec | Поллинг каждые 5 сек |
| `downloadPaidStorageReport()` | 1 req/min | — |
| `getSalesReportsDetailed()` | 1 req/min | Пагинация через `rrdId` |

---

## Важные замечания

1. **Paid Storage API ограничен 8 днями** — для недельного периода достаточно одного запроса, для месяца нужно ~4 запроса.

2. **Weekly Report агрегирует хранение** — поле `paidStorage` проверяйте для каждой строки, включая корректировки. Пропущенная сумма требует проверки.

3. **Порог расхождения** — 0,01% в примере служит условием сравнения. Проверяйте причины расхождений по строкам отчёта.

4. **Категория отсутствует в API** — только `subject` (Предмет). Если нужна категория, потребуется маппинг через справочник категорий.

5. **Время обработки** — задание Paid Storage обычно выполняется за 5-30 секунд.

---

## Источники данных о хранении

Wildberries предоставляет несколько API для работы с данными о хранении. Выбор зависит от задачи:

### Какой API выбрать?

| Сценарий | API | Эндпоинт |
|----------|-----|----------|
| Расчёт текущих затрат на хранение | common-api | `/api/v1/tariffs/box` |
| Планирование новой поставки | common-api | `/api/tariffs/v1/acceptance/coefficients` |
| Сверка с финансами (детализация) | seller-analytics-api | `/api/v1/paid_storage` |
| Сверка с финансами (агрегат) | finance-api | `/api/finance/v1/sales-reports/detailed` |

---

## См. также

- [Обзор тарифов Wildberries](./tariffs-overview) — полный обзор всех тарифных API
- [Комиссии и сборы](./commissions-fees) — тарифы и комиссии
- [Модуль отчётов](./reports-module) — работа с отчётами

---

[← Назад к руководствам](./index)

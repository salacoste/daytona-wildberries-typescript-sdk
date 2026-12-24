# Storage Fees Integration Guide

Руководство по получению данных о платном хранении через Wildberries SDK и сверке с еженедельными отчётами.

## Quick Start

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Получить детализацию платного хранения за период
const storageData = await getStorageFees(sdk, '2024-12-02', '2024-12-08');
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

In 7.0.0 check the status string. The release after 7.0.0 adds the `ReportTaskStatus` type. Poll only while the status is `new` or `processing`. A `canceled` or `purged` task cannot be downloaded.

```typescript
interface StorageFeesResult {
  items: PaidStorageItem[];
  totalAmount: number;
  periodStart: string;
  periodEnd: string;
  byDate: Record<string, number>;
  byProduct: Record<number, { subject: string; amount: number }>;
}

/**
 * Получить данные о платном хранении за период.
 * Автоматически разбивает запросы на чанки по 2 дня (рекомендуется)
 * из-за лимита API в 8 дней.
 */
async function getStorageFees(
  sdk: WildberriesSDK,
  dateFrom: string,
  dateTo: string,
  chunkDays: number = 2
): Promise<StorageFeesResult> {
  if (!Number.isInteger(chunkDays) || chunkDays < 1 || chunkDays > 8) throw new Error('Invalid chunk');
  const chunks = splitDateRange(dateFrom, dateTo, chunkDays);
  const allItems: PaidStorageItem[] = [];

  for (const chunk of chunks) {
    const items = await fetchStorageChunk(sdk, chunk.from, chunk.to);
    if (!items.length) throw new Error('No paid storage data for chunk');
    for (const item of items) allItems.push(item);

    // Rate limit: 1 req/min для создания задания
    if (chunks.indexOf(chunk) < chunks.length - 1) {
      await delay(65000);
    }
  }

  return aggregateStorageData(allItems, dateFrom, dateTo);
}

/**
 * Получить данные за один чанк (max 8 дней)
 */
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

/**
 * Разбить период на чанки
 */
function splitDateRange(
  dateFrom: string,
  dateTo: string,
  chunkDays: number
): Array<{ from: string; to: string }> {
  const chunks: Array<{ from: string; to: string }> = [];
  const start = new Date(dateFrom);
  const end = new Date(dateTo);

  if (!(start <= end)) throw new Error('Invalid period');
  const current = new Date(start);

  while (current <= end) {
    const chunkEnd = new Date(current);
    chunkEnd.setUTCDate(chunkEnd.getUTCDate() + chunkDays - 1);

    if (chunkEnd > end) {
      chunkEnd.setTime(end.getTime());
    }

    chunks.push({
      from: current.toISOString().split('T')[0],
      to: chunkEnd.toISOString().split('T')[0],
    });

    current.setUTCDate(current.getUTCDate() + chunkDays);
  }

  return chunks;
}

/**
 * Агрегировать данные
 */
function aggregateStorageData(
  items: PaidStorageItem[],
  periodStart: string,
  periodEnd: string
): StorageFeesResult {
  const byDate: Record<string, number> = {};
  const byProduct: Record<number, { subject: string; amount: number }> = {};

  let totalAmount = 0;

  for (const item of items) {
    const price = item.warehousePrice;
    if (!item.date || item.nmId == null || price == null || !Number.isFinite(price)) {
      throw new Error('Incomplete storage row');
    }
    totalAmount += price;

    // По датам
    byDate[item.date] = (byDate[item.date] || 0) + price;

    // По товарам
    if (!byProduct[item.nmId]) {
      byProduct[item.nmId] = { subject: item.subject ?? 'Unknown', amount: 0 };
    }
    byProduct[item.nmId].amount += price;
  }

  return {
    items,
    totalAmount,
    periodStart,
    periodEnd,
    byDate,
    byProduct,
  };
}

const delay = (ms: number) => new Promise(r => setTimeout(r, ms));
```

---

## Сверка с еженедельным отчётом

### Функция получения paidStorage из Weekly Report

Reuse `getFullRealizationReport` and `amount` from the [realization report guide](./realization-report.md). The helper follows `rrdId` until the end of the weekly report. Compare only complete RUB data for the same dates.

```typescript
interface WeeklyStorageResult {
  totalStorageFee: number;
  byDate: Record<string, number>;
  rawRecords: Array<{ date: string; paidStorage: number }>;
}

/**
 * Получить суммы хранения из еженедельного отчёта
 */
async function getWeeklyStorageFees(
  sdk: WildberriesSDK,
  dateFrom: string,
  dateTo: string
): Promise<WeeklyStorageResult> {
  const rows = await getFullRealizationReport(sdk, dateFrom, dateTo);
  if (!rows.length) throw new Error('No weekly report rows');
  const byDate: Record<string, number> = {};
  const rawRecords: WeeklyStorageResult['rawRecords'] = [];
  let totalStorageFee = 0;

  for (const row of rows) {
    const date = row.rrDate?.split('T')[0];
    if (!date || row.currency !== 'RUB') throw new Error('Check date and currency');
    const fee = amount(row.paidStorage);
    totalStorageFee += fee;
    byDate[date] = (byDate[date] ?? 0) + fee;
    rawRecords.push({ date, paidStorage: fee });
  }
  return { totalStorageFee, byDate, rawRecords };
}
```

### Функция сравнения

```typescript
interface ComparisonResult {
  match: boolean;
  paidStorageTotal: number;
  weeklyReportTotal: number;
  difference: number;
  differencePercent: number | null;
  byDate: Array<{
    date: string;
    paidStorage: number;
    weeklyReport: number;
    diff: number;
  }>;
}

/**
 * Сравнить данные из двух источников
 */
function compareStorageData(
  paidStorage: StorageFeesResult,
  weeklyReport: WeeklyStorageResult
): ComparisonResult {
  const diff = paidStorage.totalAmount - weeklyReport.totalStorageFee;
  const diffPercent = weeklyReport.totalStorageFee !== 0
    ? (diff / weeklyReport.totalStorageFee) * 100
    : null;

  // Собираем все даты
  const allDates = new Set([
    ...Object.keys(paidStorage.byDate),
    ...Object.keys(weeklyReport.byDate),
  ]);

  const byDate = Array.from(allDates)
    .sort()
    .map(date => {
      const paid = paidStorage.byDate[date];
      const weekly = weeklyReport.byDate[date];
      if (paid == null || weekly == null) throw new Error(`Incomplete date: ${date}`);
      return { date, paidStorage: paid, weeklyReport: weekly, diff: paid - weekly };
    });

  return {
    match: diffPercent === null ? diff === 0 : Math.abs(diffPercent) < 0.01,
    paidStorageTotal: paidStorage.totalAmount,
    weeklyReportTotal: weeklyReport.totalStorageFee,
    difference: diff,
    differencePercent: diffPercent,
    byDate,
  };
}
```

---

## Полный пример использования

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

async function main() {
  const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

  // Период W49 (2-8 декабря 2024)
  const dateFrom = '2024-12-02';
  const dateTo = '2024-12-08';

  console.log('Fetching Paid Storage data...');
  const paidStorage = await getStorageFees(sdk, dateFrom, dateTo);
  console.log(`Paid Storage Total: ${paidStorage.totalAmount.toFixed(2)}₽`);

  console.log('Fetching Weekly Report data...');
  const weeklyReport = await getWeeklyStorageFees(sdk, dateFrom, dateTo);
  console.log(`Weekly Report Total: ${weeklyReport.totalStorageFee.toFixed(2)}₽`);

  // Сравнение
  const comparison = compareStorageData(paidStorage, weeklyReport);

  console.log('\n=== COMPARISON ===');
  console.log(`Match: ${comparison.match ? '✅ YES' : '❌ NO'}`);
  console.log(`Difference: ${comparison.difference.toFixed(2)}₽ (${comparison.differencePercent?.toFixed(4) ?? 'n/a'}%)`);

  console.log('\nBy Date:');
  for (const day of comparison.byDate) {
    console.log(`  ${day.date}: PS=${day.paidStorage.toFixed(2)} WR=${day.weeklyReport.toFixed(2)} diff=${day.diff.toFixed(2)}`);
  }

  // Топ товаров по хранению
  const topProducts = Object.entries(paidStorage.byProduct)
    .sort((a, b) => b[1].amount - a[1].amount)
    .slice(0, 10);

  console.log('\nTop 10 Products by Storage:');
  for (const [nmId, data] of topProducts) {
    console.log(`  nm_id=${nmId} | ${data.subject} | ${data.amount.toFixed(2)}₽`);
  }
}

main().catch(console.error);
```

---

## Маппинг полей: API → Excel

| Excel Column | Paid Storage API Field | Weekly Report Field |
|--------------|------------------------|---------------------|
| Сумма хранения, руб | `warehousePrice` | `paidStorage` (агрегат) |
| Коэф. логистики и хранения | `logWarehouseCoef` | — |
| Коэффициент склада | `warehouseCoef` | — |
| Скидка программы лояльности | `loyaltyDiscount` | — |
| Дата | `date` | `rrDate` |
| Дата фиксации тарифа | `tariffFixDate` | — |
| Предмет | `subject` | — |
| Код размера | `chrtId` | — |
| Размер | `size` | — |
| Артикул WB | `nmId` | — |
| Баркод | `barcode` | — |
| Способ расчёта | `calcType` | — |
| **Категория** | **❌ НЕТ В API** | — |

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

### API тарифов на остаток (common-api)

```
GET https://common-api.wildberries.ru/api/v1/tariffs/box
```

**Возвращает:** `boxStorageBase`, `boxStorageLiter`, `boxStorageCoefExpr`

**Назначение:** Расчёт текущих затрат на хранение существующих товаров на складах WB.

**Пример использования:**
```typescript
const response = await sdk.tariffs.getTariffsBox('2025-01-25');
const tariffs = response.response?.data?.warehouseList ?? [];
// Используйте для расчёта: стоимость = объём × boxStorageLiter × коэффициент
```

### API тарифов на поставку (common-api)

```
GET https://common-api.wildberries.ru/api/tariffs/v1/acceptance/coefficients
```

**Возвращает:** `storageCoef`, `storageBaseLiter`, `storageAdditionalLiter`

**Назначение:** Прогнозирование затрат на хранение **НОВЫХ** поставок.

**Особенность:** Данные доступны на 14 дней вперёд — можно планировать поставки с учётом будущих тарифов.

**Пример использования:**
```typescript
const coefficients = await sdk.tariffs.getAcceptanceCoefficients({
  warehouseIDs: '130744'
});
// Используйте storageCoef для расчёта будущих затрат на хранение новой поставки
```

::: warning Критически важно: Парсинг чисел с запятой
API тарифов на поставку возвращает числа с **запятой** в качестве десятичного разделителя (например, `"0,13"`). Неправильный парсинг приведёт к тому, что `storage = 0`.

```typescript
// ❌ НЕПРАВИЛЬНО - вернёт 0
const wrong = parseFloat("0,13");  // 0

// ✅ ПРАВИЛЬНО - конвертируем запятую в точку
function parseWBNumber(value: string | null | undefined): number {
  if (!value?.trim()) throw new Error('Missing tariff');
  const parsed = Number(value.replace(',', '.'));
  if (!Number.isFinite(parsed)) throw new Error('Invalid tariff');
  return parsed;  // "0,13" → 0.13
}

const correct = parseWBNumber(tariff.storageBaseLiter);  // 0.13
```
:::

### Какой API выбрать?

| Сценарий | API | Эндпоинт | Модуль SDK |
|----------|-----|----------|-----------|
| Расчёт текущих затрат на хранение | common-api | `/api/v1/tariffs/box` | `sdk.tariffs` |
| Планирование новой поставки | common-api | `/api/tariffs/v1/acceptance/coefficients` | `sdk.tariffs` |
| Сверка с финансами (детализация) | seller-analytics-api | `/api/v1/paid_storage` | `sdk.reports` |
| Сверка с финансами (агрегат) | finance-api | `/api/finance/v1/sales-reports/detailed` | `sdk.finances` |

### Связь между источниками

```
┌─────────────────────────────────────────────────────────────────┐
│                    ХРАНЕНИЕ: ИСТОЧНИКИ ДАННЫХ                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ПЛАНИРОВАНИЕ          ТЕКУЩИЕ ТАРИФЫ        ФАКТИЧЕСКИЕ СУММЫ  │
│  ─────────────         ──────────────        ─────────────────  │
│  common-api      →     common-api      →     reports / finances │
│  (на 14 дней)          (актуальные)          (за период)        │
│                                                                  │
│  storageCoef           boxStorageLiter       warehousePrice     │
│  storageBaseLiter      boxStorageBase        paidStorage        │
│  storageAdditionalLiter boxStorageCoefExpr                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Расчёт стоимости хранения

### Типы упаковки и формулы расчёта

Wildberries использует разные формулы расчёта хранения в зависимости от типа упаковки:

#### Короба (Boxes, BoxTypeID: 2)

**Формула:**
```typescript
// Для коробов: оплачивается каждый литр объёма
function calculateBoxStorage(
  storageBaseLiter: string,
  storageAdditionalLiter: string,
  storageCoef: string,
  volume: number,
  days: number
): number {
  const base = parseWBNumber(storageBaseLiter);      // ₽ за первый литр
  const additional = parseWBNumber(storageAdditionalLiter);  // ₽ за доп. литр
  const coef = parseWBNumber(storageCoef);    // коэффициент %

  // (base + (volume-1) * additional) * (coef / 100) * days
  return (base + (volume - 1) * additional) * (coef / 100) * days;
}
```

**Пример:**
```typescript
// Для примера считаем ставки и коэффициент постоянными все 30 дней.
const storageBaseLiter = "0,13";      // ₽ за первый литр
const storageAdditionalLiter = "0,13"; // ₽ за каждый доп. литр
const storageCoef = "165";            // 165%
const volume = 50;                    // литров
const days = 30;                      // дней хранения

const cost = calculateBoxStorage(
  storageBaseLiter,
  storageAdditionalLiter,
  storageCoef,
  volume,
  days
);
// Результат: 321.75 ₽
// Расчёт: (0.13 + (50-1) * 0.13) * (165 / 100) * 30 = 321.75
```

#### Монопаллеты (Pallets, BoxTypeID: 5)

**Формула:**
```typescript
// Для паллет: фиксированная ставка за весь паллет
function calculatePalletStorage(
  storageBaseLiter: string,
  storageCoef: string,
  palletCount: number,
  days: number
): number {
  const base = parseWBNumber(storageBaseLiter);  // ₽ за весь паллет
  const coef = parseWBNumber(storageCoef); // коэффициент %

  // storageAdditionalLiter = null для паллетов
  // base * palletCount * (coef / 100) * days
  return base * palletCount * (coef / 100) * days;
}
```

**Пример:**
```typescript
// Краснодар (Тихорецкая), warehouseID: 130744
const storageBaseLiter = "41.25";  // ₽ за весь паллет (flat rate)
const storageCoef = "165";          // 165%
const palletCount = 2;              // количество паллет
const days = 30;                    // дней хранения

const cost = calculatePalletStorage(
  storageBaseLiter,
  storageCoef,
  palletCount,
  days
);
// Результат: 4083.75 ₽
// Расчёт: 41.25 * 2 * (165 / 100) * 30 = 4083.75
```

#### Суперсейф (Supersafe, BoxTypeID: 6)

Стоимость хранения рассчитывается по объёму в литрах, как и для коробов.

---

## Поиск и устранение неисправностей

### Проблема: storage = 0 в расчётах

**Симптомы:**
- Расчёт стоимости хранения возвращает 0
- Все остальные параметры верны
- API возвращает данные, но они не учитываются

**Причина:**
Неправильный парсинг чисел с запятой из API тарифов на поставку.

**Решение:**
```typescript
// Используйте эту функцию для всех чисел из SUPPLY API
function parseWBNumber(value: string | null | undefined): number {
  if (!value?.trim()) throw new Error('Missing tariff');
  const parsed = Number(value.replace(',', '.'));
  if (!Number.isFinite(parsed)) throw new Error('Invalid tariff');
  return parsed;
}

// Примените ко всем числовым полям
const storageCost = parseWBNumber(tariff.storageBaseLiter);
const storageCoef = parseWBNumber(tariff.storageCoef);
```

**Отладка:**
```typescript
// Добавьте логирование для проверки значений
console.log('Raw API values:', {
  storageBaseLiter: tariff.storageBaseLiter,
  storageAdditionalLiter: tariff.storageAdditionalLiter,
  storageCoef: tariff.storageCoef,
});

console.log('Parsed values:', {
  storageBaseLiter: parseWBNumber(tariff.storageBaseLiter),
  storageAdditionalLiter: tariff.boxTypeID === 5 ? null : parseWBNumber(tariff.storageAdditionalLiter),
  storageCoef: parseWBNumber(tariff.storageCoef),
});
```

### Проблема: Неверный расчёт для паллет

**Симптомы:**
- Слишком высокая стоимость хранения паллет
- Расчёт учитывает объём вместо фиксированной ставки

**Причина:**
Использование формулы для коробов вместо формулы для паллет.

**Решение:**
```typescript
function plannedStorage(
  tariff: Awaited<ReturnType<WildberriesSDK['tariffs']['getAcceptanceCoefficients']>>[number],
  volume: number, palletCount: number, days: number
) {
  const { storageBaseLiter, storageAdditionalLiter, storageCoef, boxTypeID } = tariff;
  if (!storageBaseLiter || !storageCoef) throw new Error('Missing tariff');
  if (boxTypeID === 5) {
    return calculatePalletStorage(storageBaseLiter, storageCoef, palletCount, days);
  }
  if ((boxTypeID === 2 || boxTypeID === 6) && storageAdditionalLiter) {
    return calculateBoxStorage(storageBaseLiter, storageAdditionalLiter, storageCoef, volume, days);
  }
  throw new Error('Check packaging and tariff');
}
```

### Проблема: Разница между API тарифов на остаток и на поставку

**Симптомы:**
- Разные значения хранения в двух API
- Невозможно свести данные

**Объяснение:**
Это нормальное поведение. API тарифов на остаток показывает **фактические** тарифы для товаров, уже находящихся на складе. API тарифов на поставку показывает **прогнозные** тарифы для планирования новых поставок.

**Рекомендация:**
- Используйте INVENTORY API для расчёта затрат на существующие товары
- Используйте SUPPLY API для планирования новых поставок

---

## См. также

- [Обзор тарифов Wildberries](./tariffs-overview.md) — полный обзор всех тарифных API
- [Supplies & Tariffs Guide](./supplies-tariffs.md) — подробное руководство по тарифам на поставку
- [Wildberries API Documentation](https://dev.wildberries.ru/) — официальная документация

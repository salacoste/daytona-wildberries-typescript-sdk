# Realization Report Guide

Руководство по получению отчёта о реализации (детализированный отчёт продавца) через Wildberries SDK.

## Overview

Отчёт о реализации — основной источник данных о продажах, возвратах, комиссиях и удержаниях. Содержит детализацию по каждой операции.

---

## Quick Start

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Получить отчёт за неделю
const report = await sdk.finances.getSalesReportsDetailed({
  dateFrom: '2024-12-01',
  dateTo: '2024-12-07',
});

console.log(`Записей на странице: ${report.length}`);
```

---

SDK 7.x uses the v1 finance API with a Personal or Service token. The quick start reads one page. For the entire period, use the pagination helper below.

## Метод API

### `getSalesReportsDetailed(params)`

**Модуль:** `sdk.finances`

| Параметр   | Тип    | Обязательный | Описание                        |
| ---------- | ------ | ------------ | ------------------------------- |
| `dateFrom` | string | Да           | Начало периода (YYYY-MM-DD)     |
| `dateTo`   | string | Да           | Конец периода (YYYY-MM-DD)      |
| `limit`    | number | Нет          | Лимит записей (default: 100000) |
| `rrdId`    | number | Нет          | ID для пагинации                |

**Rate Limit:** 1 запрос в минуту

---

## Структура ответа

```typescript
import type { SalesReportDetailedItem } from 'daytona-wildberries-typescript-sdk/finances';

// Optional fields in a v1 detail row
type ReportFields = Pick<
  SalesReportDetailedItem,
  | 'reportId'
  | 'rrdId'
  | 'rrDate'
  | 'currency'
  | 'sellerOperName'
  | 'nmId'
  | 'quantity'
  | 'retailAmount'
  | 'forPay'
  | 'paidStorage'
  | 'ppvzSalesCommission'
  | 'deliveryService'
  | 'penalty'
  | 'additionalPayment'
>;
```

---

See the [v5 to v1 field mapping](/guides/migration-finance-reports-v5-to-v1) for the other fields.

## Примеры использования

### 1. Базовый отчёт за период

```typescript
async function getRealizationReport(sdk: WildberriesSDK, dateFrom: string, dateTo: string) {
  const report = await sdk.finances.getSalesReportsDetailed({
    dateFrom,
    dateTo,
  });

  console.log(`Период: ${dateFrom} - ${dateTo}`);
  console.log(`Записей на странице: ${report.length}`);

  return report.length ? report : [];
}

// Использование
const report = await getRealizationReport(sdk, '2024-12-01', '2024-12-07');
```

### 2. Получение полного отчёта с пагинацией

Continue even after a short page. The Node client passes through an empty body on HTTP 204 despite the array declaration. Keep `rrdId` when selecting fields. The following examples reuse these helpers and assume a single currency. Missing amounts stop the calculation.

```typescript
import { parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';
import type { SalesReportDetailedItem } from 'daytona-wildberries-typescript-sdk/finances';

function amount(value: string | undefined) {
  if (!value?.trim()) throw new Error('Missing amount');
  const parsed = parseMoneyAmount(value);
  if (!Number.isFinite(parsed)) throw new Error('Invalid amount');
  return parsed;
}

async function getFullRealizationReport(
  sdk: WildberriesSDK,
  dateFrom: string,
  dateTo: string
): Promise<SalesReportDetailedItem[]> {
  const rows: SalesReportDetailedItem[] = [];
  let rrdId = 0;
  while (true) {
    const page = await sdk.finances.getSalesReportsDetailed({
      dateFrom,
      dateTo,
      period: 'weekly',
      limit: 100000,
      rrdId,
    });
    if (typeof page === 'string' && page === '') break; // HTTP 204 (Node.js)
    if (!Array.isArray(page)) throw new Error('Unexpected finance response');
    if (!page.length) break;

    const next = page[page.length - 1].rrdId;
    if (next == null || !Number.isSafeInteger(next) || next <= rrdId) {
      throw new Error('Invalid rrdId');
    }
    for (const row of page) rows.push(row);
    rrdId = next;
    await new Promise((resolve) => setTimeout(resolve, 61_000));
  }
  return rows;
}
```

### 3. Анализ продаж по типам операций

This RUB summary covers selected operations. Reconcile adjustments separately before reporting the final payout.

```typescript
async function analyzeSales(sdk: WildberriesSDK, dateFrom: string, dateTo: string) {
  const report = await getFullRealizationReport(sdk, dateFrom, dateTo);
  if (!report.length) throw new Error('No report rows');
  const totals = { sales: 0, returns: 0, logistics: 0, storage: 0, commission: 0, penalties: 0 };
  for (const item of report) {
    if (item.currency !== 'RUB' || !item.sellerOperName)
      throw new Error('Check currency and operation');
    switch (item.sellerOperName) {
      case 'Продажа':
        totals.sales += amount(item.forPay);
        break;
      case 'Возврат':
        totals.returns += Math.abs(amount(item.forPay));
        break;
      case 'Логистика':
        totals.logistics += amount(item.deliveryService);
        break;
      case 'Хранение':
        totals.storage += amount(item.paidStorage);
        break;
    }
    totals.commission += amount(item.ppvzSalesCommission);
    totals.penalties += amount(item.penalty);
  }
  return totals;
}

const analysis = await analyzeSales(sdk, '2024-12-01', '2024-12-07');
console.table(analysis);
```

### 4. Отчёт по товарам

```typescript
interface ProductSalesReport {
  nmId: number;
  subjectName: string;
  brandName: string;
  quantity: number;
  salesAmount: number;
  returnsAmount: number;
  netAmount: number;
}

async function getProductSalesReport(
  sdk: WildberriesSDK,
  dateFrom: string,
  dateTo: string
): Promise<ProductSalesReport[]> {
  const report = await getFullRealizationReport(sdk, dateFrom, dateTo);

  const productMap = new Map<number, ProductSalesReport>();

  for (const item of report) {
    if (!item.sellerOperName) throw new Error('Missing operation');
    if (!['Продажа', 'Возврат'].includes(item.sellerOperName)) continue;
    if (!item.nmId || item.currency !== 'RUB') throw new Error('Check product and currency');

    let product = productMap.get(item.nmId);
    if (!product) {
      product = {
        nmId: item.nmId,
        subjectName: item.subjectName || '',
        brandName: item.brandName || '',
        quantity: 0,
        salesAmount: 0,
        returnsAmount: 0,
        netAmount: 0,
      };
      productMap.set(item.nmId, product);
    }

    if (item.quantity == null) throw new Error('Missing quantity');
    const qty = Math.abs(item.quantity);
    const payout = amount(item.forPay);

    if (item.sellerOperName === 'Продажа') {
      product.quantity += qty;
      product.salesAmount += payout;
    } else {
      product.returnsAmount += Math.abs(payout);
    }
    product.netAmount = product.salesAmount - product.returnsAmount;
  }

  return Array.from(productMap.values()).sort((a, b) => b.netAmount - a.netAmount);
}

// Использование
const productReport = await getProductSalesReport(sdk, '2024-12-01', '2024-12-07');

console.log('=== Топ-10 товаров по продажам за вычетом возвратов ===');
productReport.slice(0, 10).forEach((p, i) => {
  console.log(`${i + 1}. nmId=${p.nmId} | ${p.subjectName}`);
  console.log(`   Продано: ${p.quantity} шт | Продажи минус возвраты: ${p.netAmount.toFixed(2)} ₽`);
});
```

### 5. Ежедневная разбивка

```typescript
interface DailyReport {
  date: string;
  salesCount: number;
  salesAmount: number;
  returnsCount: number;
  returnsAmount: number;
  netAmount: number;
}

async function getDailyBreakdown(
  sdk: WildberriesSDK,
  dateFrom: string,
  dateTo: string
): Promise<DailyReport[]> {
  const report = await getFullRealizationReport(sdk, dateFrom, dateTo);

  const dailyMap = new Map<string, DailyReport>();

  for (const item of report) {
    if (!item.sellerOperName) throw new Error('Missing operation');
    if (!['Продажа', 'Возврат'].includes(item.sellerOperName)) continue;
    const date = item.rrDate?.split('T')[0];
    if (!date || item.currency !== 'RUB') throw new Error('Check date and currency');

    let daily = dailyMap.get(date);
    if (!daily) {
      daily = {
        date,
        salesCount: 0,
        salesAmount: 0,
        returnsCount: 0,
        returnsAmount: 0,
        netAmount: 0,
      };
      dailyMap.set(date, daily);
    }

    if (item.quantity == null) throw new Error('Missing quantity');
    const qty = Math.abs(item.quantity);
    const payout = amount(item.forPay);

    if (item.sellerOperName === 'Продажа') {
      daily.salesCount += qty;
      daily.salesAmount += payout;
    } else {
      daily.returnsCount += Math.abs(qty);
      daily.returnsAmount += Math.abs(payout);
    }
    daily.netAmount = daily.salesAmount - daily.returnsAmount;
  }

  return Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date));
}

// Использование
const dailyReport = await getDailyBreakdown(sdk, '2024-12-01', '2024-12-07');

console.log('=== Ежедневный отчёт ===');
console.log('Дата       | Продаж | Возвратов | Продажи минус возвраты');
console.log('-'.repeat(50));
dailyReport.forEach((day) => {
  console.log(
    `${day.date} | ${day.salesCount.toString().padStart(6)} | ` +
      `${day.returnsCount.toString().padStart(9)} | ${day.netAmount.toFixed(2)} ₽`
  );
});
```

---

## Типы операций (sellerOperName)

| Значение                | Описание                   |
| ----------------------- | -------------------------- |
| `Продажа`               | Продажа товара покупателю  |
| `Возврат`               | Возврат товара покупателем |
| `Логистика`             | Стоимость доставки         |
| `Логистика сторно`      | Возврат стоимости доставки |
| `Хранение`              | Платное хранение           |
| `Штраф`                 | Штрафные санкции           |
| `Компенсация`           | Компенсации от WB          |
| `Частичная компенсация` | Частичная компенсация      |

---

## Ключевые поля для финансов

| Поле                  | Описание                | Тип    |
| --------------------- | ----------------------- | ------ |
| `forPay`              | К перечислению продавцу | string |
| `ppvzSalesCommission` | Комиссия WB             | string |
| `deliveryService`     | Стоимость логистики     | string |
| `paidStorage`         | Хранение                | string |
| `penalty`             | Штрафы                  | string |
| `additionalPayment`   | Доплаты                 | string |
| `retailAmount`        | Сумма продажи (розница) | string |

---

## 🆕 Новые поля: Программы лояльности продавца (Release #433)

**Добавлено:** 13 января 2026
**Доступно в отчетах:** Daily reports с 12 января 2026, Weekly reports с периода 12-18 января 2026

Wildberries добавил поддержку программ лояльности продавцов в отчеты о реализации. Теперь вы можете отслеживать скидки, предоставленные по вашей собственной программе лояльности.

### Новые поля

| Поле              | Тип    | Описание                                    | Пример  |
| ----------------- | ------ | ------------------------------------------- | ------- |
| `loyaltyId`       | number | Идентификатор программы лояльности продавца | `12345` |
| `loyaltyDiscount` | number | Скидка по программе лояльности продавца, %  | `5.5`   |

### Сравнение с существующими полями лояльности

**Программа лояльности Wildberries** (уже существующие поля):

- `cashbackAmount` — Сумма, удержанная за начисленные баллы программы лояльности **WB**
- `cashbackDiscount` — Компенсация скидки по программе лояльности **WB**
- `cashbackCommissionChange` — Стоимость участия в программе лояльности **WB**

**Программа лояльности продавца** (новые поля):

- `loyaltyId` — Идентификатор **вашей** программы лояльности
- `loyaltyDiscount` — Процент скидки от **вашей** программы лояльности

### Пример использования

```typescript
async function analyzeLoyaltyDiscounts(sdk: WildberriesSDK, dateFrom: string, dateTo: string) {
  const report = await getFullRealizationReport(sdk, dateFrom, dateTo);

  // Фильтруем заказы с программой лояльности продавца
  const loyaltyOrders = report.filter(
    (item) => item.loyaltyId !== undefined && item.loyaltyDiscount !== undefined
  );

  console.log(`Заказов с программой лояльности: ${loyaltyOrders.length}`);

  // Группируем по программе лояльности
  const loyaltyStats = new Map<
    number,
    {
      count: number;
      totalDiscount: number;
      avgDiscount: number;
    }
  >();

  for (const item of loyaltyOrders) {
    const id = item.loyaltyId!;

    if (!loyaltyStats.has(id)) {
      loyaltyStats.set(id, {
        count: 0,
        totalDiscount: 0,
        avgDiscount: 0,
      });
    }

    const stats = loyaltyStats.get(id)!;
    stats.count++;
    stats.totalDiscount += item.loyaltyDiscount!;
  }

  // Рассчитываем средние значения
  for (const [id, stats] of loyaltyStats) {
    stats.avgDiscount = stats.totalDiscount / stats.count;

    console.log(`\nПрограмма лояльности #${id}:`);
    console.log(`  Заказов: ${stats.count}`);
    console.log(`  Средняя скидка: ${stats.avgDiscount.toFixed(2)}%`);
  }

  return loyaltyStats;
}

// Использование
const stats = await analyzeLoyaltyDiscounts(sdk, '2026-01-12', '2026-01-18');
```

### Важные примечания

⚠️ **Опциональные поля**: `loyaltyId` и `loyaltyDiscount` являются опциональными и будут присутствовать только в заказах, где применялась программа лояльности продавца.

📅 **Доступность данных**: Данные доступны только начиная с 12 января 2026 года. В отчетах за предыдущие периоды эти поля отсутствуют.

🔗 **Дополнительная информация**: [Wildberries Release Notes #433](https://dev.wildberries.ru/en/release-notes?id=433)

---

## Rate Limits и рекомендации

| Аспект                      | Рекомендация                            |
| --------------------------- | --------------------------------------- |
| **Rate limit**              | 1 запрос в минуту                       |
| **Пагинация**               | Используйте `rrdId` из последней записи |
| **Начало доступных данных** | 29 января 2024                          |
| **Лимит записей**           | max 100000 за запрос                    |
| **Задержка**                | 61 сек между запросами при пагинации    |

---

## Связанные материалы

- [Storage Fees Integration](./storage-fees-integration.md) - Сравнение с Paid Storage API
- [Financial Reports](/examples/use-cases/financial-reports.md) - Финансовые отчёты
- [API Reference: FinancesModule](/api/classes/FinancesModule)

---

[← Back to Guides](./index.md)

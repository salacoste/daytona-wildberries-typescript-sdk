# Отчёт о реализации

Руководство по получению отчёта о реализации (детализированный отчёт продавца) через Wildberries SDK.

## Обзор

Отчёт о реализации — основной источник данных о продажах, возвратах, комиссиях и удержаниях. Содержит детализацию по каждой операции.

---

## Быстрый старт

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Получить отчёт за неделю
const report = await sdk.finances.getSalesReportsDetailed({
  dateFrom: '2024-12-01',
  dateTo: '2024-12-07'
});

console.log(`Записей на странице: ${report.length}`);
```

---

В SDK 7.x используется финансовый API v1. Нужен персональный или сервисный токен. Пример показывает одну страницу. Для всего периода используйте функцию ниже.

## Метод API

### `getSalesReportsDetailed(params)`

**Модуль:** `sdk.finances`

| Параметр | Тип | Обязательный | Описание |
|----------|-----|--------------|----------|
| `dateFrom` | string | Да | Начало периода (YYYY-MM-DD) |
| `dateTo` | string | Да | Конец периода (YYYY-MM-DD) |
| `limit` | number | Нет | Лимит записей (default: 100000) |
| `rrdId` | number | Нет | ID для пагинации |

**Rate Limit:** 1 запрос в минуту

---

## Типы операций (sellerOperName)

| Значение | Описание |
|----------|----------|
| `Продажа` | Продажа товара покупателю |
| `Возврат` | Возврат товара покупателем |
| `Логистика` | Стоимость доставки |
| `Логистика сторно` | Возврат стоимости доставки |
| `Хранение` | Платное хранение |
| `Штраф` | Штрафные санкции |
| `Компенсация` | Компенсации от WB |

---

## Ключевые поля для финансов

| Поле | Описание | Тип |
|------|----------|------|
| `forPay` | К перечислению продавцу | string |
| `ppvzSalesCommission` | Комиссия WB | string |
| `deliveryService` | Стоимость логистики | string |
| `paidStorage` | Хранение | string |
| `penalty` | Штрафы | string |
| `additionalPayment` | Доплаты | string |

---

## Пагинация и проверка сумм

Запрашивайте следующую страницу даже после короткой. В Node.js при HTTP 204 клиент может вернуть пустую строку, хотя в типах указан массив. При выборе полей сохраните `rrdId`. Для расчёта используйте одну валюту. Отсутствие суммы останавливает расчёт.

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
      dateFrom, dateTo, period: 'weekly', limit: 100000, rrdId,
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
    await new Promise(resolve => setTimeout(resolve, 61_000));
  }
  return rows;
}
```

## Анализ продаж по типам операций

Сводка выбранных операций в рублях. Для проверки итоговой выплаты сверьте все корректировки отдельно.

```typescript
async function analyzeSales(sdk: WildberriesSDK, dateFrom: string, dateTo: string) {
  const report = await getFullRealizationReport(sdk, dateFrom, dateTo);
  if (!report.length) throw new Error('No report rows');
  const totals = { sales: 0, returns: 0, logistics: 0, storage: 0, commission: 0, penalties: 0 };
  for (const item of report) {
    if (item.currency !== 'RUB' || !item.sellerOperName) throw new Error('Check currency and operation');
    switch (item.sellerOperName) {
      case 'Продажа': totals.sales += amount(item.forPay); break;
      case 'Возврат': totals.returns += Math.abs(amount(item.forPay)); break;
      case 'Логистика': totals.logistics += amount(item.deliveryService); break;
      case 'Хранение': totals.storage += amount(item.paidStorage); break;
    }
    totals.commission += amount(item.ppvzSalesCommission);
    totals.penalties += amount(item.penalty);
  }
  return totals;
}

const analysis = await analyzeSales(sdk, '2024-12-01', '2024-12-07');
console.table(analysis);
```

---

## Rate Limits и рекомендации

| Аспект | Рекомендация |
|--------|--------------|
| **Rate limit** | 1 запрос в минуту |
| **Пагинация** | Используйте `rrdId` из последней записи |
| **Начало доступных данных** | 29 января 2024 |
| **Лимит записей** | max 100000 за запрос |
| **Задержка** | 61 сек между запросами при пагинации |

---

## Связанные материалы

- [Платное хранение](./storage-fees-integration) - Сравнение с Paid Storage API
- [Комиссии и сборы](./commissions-fees) - Тарифы и комиссии
- [API Reference: FinancesModule](/api/classes/FinancesModule)

---

[← Назад к руководствам](./index)

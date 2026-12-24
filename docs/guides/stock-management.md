# Stock Management Guide

Руководство по управлению остатками товаров через Wildberries SDK.

## Overview

SDK предоставляет методы для:
- Управления остатками на складах продавца (FBS)
- Получения отчётов об остатках на складах WB (FBW)
- Управления складами продавца
- Синхронизации остатков с внешними системами

---

## Quick Start

Use the numeric size ID from the product card's `sizes[].chrtID`.
Use `chrtIds` for reads and deletions and `chrtId` for updates and response items.
Select a seller warehouse with `sdk.products.warehouses()`. Verify the warehouse,
size and quantity before writing. Omit `confirmedAmount` for a read-only call.
The function returns the previous amount and skips writes if it is unknown.

```typescript
import type { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

async function checkStock(
  sdk: WildberriesSDK,
  warehouseId: number,
  chrtId: number,
  confirmedAmount?: number
) {
  const { stocks } = await sdk.products.getStocks(warehouseId, { chrtIds: [chrtId] });
  const previous = stocks?.find(item => item.chrtId === chrtId)?.amount;
  if (confirmedAmount !== undefined && previous !== undefined && confirmedAmount !== previous) {
    await sdk.products.updateStock(warehouseId, {
      stocks: [{ chrtId, amount: confirmedAmount }]
    });
  }
  return previous;
}
```

---

## Архитектура складов WB

### Типы складов

| Тип | Описание | Управление остатками |
|-----|----------|---------------------|
| **FBW** (Склад WB) | Товары хранятся на складах WB | WB управляет автоматически |
| **FBS** (Маркетплейс) | Товары хранятся у продавца | Продавец управляет через API |
| **DBS** (Витрина) | Продавец хранит и доставляет | Продавец управляет через API |

### Связь модулей SDK

```
┌─────────────────────────────────────────────────────────┐
│                    Остатки товаров                       │
├─────────────────────┬───────────────────────────────────┤
│   FBS (Продавец)    │         FBW (Склад WB)            │
├─────────────────────┼───────────────────────────────────┤
│ sdk.products.*      │ sdk.reports.*                     │
│ - warehouses()      │ - warehouseRemains() (async)      │
│ - getStocks()       │ - getSupplierStocks() (sync)      │
│ - updateStock()     │                                   │
│ - deleteStock()     │                                   │
└─────────────────────┴───────────────────────────────────┘
```

---

## Управление складами продавца (FBS)

### Список складов

```typescript
/**
 * Получить все склады продавца
 */
async function getSellerWarehouses(sdk: WildberriesSDK) {
  const warehouses = await sdk.products.warehouses();

  for (const wh of warehouses) {
    console.log(`ID: ${wh.id}`);
    console.log(`  Название: ${wh.name}`);
    console.log(`  Офис: ${wh.officeId}`);
    console.log(`  Cargo Type: ${wh.cargoType}`);
    console.log(`  Delivery Type: ${wh.deliveryType}`);
  }

  return warehouses;
}
```

### Создание склада

```typescript
/**
 * Создать новый склад продавца
 */
async function createWarehouse(
  sdk: WildberriesSDK,
  name: string,
  officeId: number
) {
  const result = await sdk.products.createWarehouse({
    name,
    officeId
  });

  console.log(`Создан склад с ID: ${result.id}`);
  return result.id;
}
```

### Обновление и удаление склада

Оба примера только объявляют функции. Выберите одну операцию и передайте ей
`warehouseId` из списка складов продавца. Для обновления вызывать удаление не нужно.

**Обновление.** Вызов `updateSellerWarehouse` изменяет название склада и привязку
к офису WB. Проверьте `warehouseId` и `officeId` перед вызовом.

```typescript
async function updateSellerWarehouse(
  sdk: WildberriesSDK,
  warehouseId: number,
  name: string,
  officeId: number
) {
  if (!Number.isSafeInteger(warehouseId) || warehouseId <= 0) {
    throw new RangeError('Укажите ID склада продавца');
  }
  await sdk.products.updateWarehouse(warehouseId, { name, officeId });
}
```

**Удаление.** Вызов `deleteSellerWarehouse` удаляет сам склад продавца.
Перед удалением ещё раз сверьте название и ID склада в выбранном кабинете.

```typescript
async function deleteSellerWarehouse(sdk: WildberriesSDK, warehouseId: number) {
  if (!Number.isSafeInteger(warehouseId) || warehouseId <= 0) {
    throw new RangeError('Укажите ID склада продавца');
  }
  await sdk.products.deleteWarehouse(warehouseId);
}
```

---

## Управление остатками на складе продавца

### Read stock by size ID

```typescript
async function getStocksBySize(
  sdk: WildberriesSDK,
  warehouseId: number,
  chrtIds: number[]
) {
  const stockMap = new Map<number, number>();
  for (let i = 0; i < chrtIds.length; i += 1000) {
    const result = await sdk.products.getStocks(warehouseId, {
      chrtIds: chrtIds.slice(i, i + 1000)
    });
    for (const item of result.stocks ?? []) {
      if (item.chrtId !== undefined && item.amount !== undefined) {
        stockMap.set(item.chrtId, item.amount);
      }
    }
  }
  return stockMap;
}
```

### Обновить остатки

```typescript
interface StockUpdate {
  chrtId: number;
  amount: number;
}

/**
 * Массовое обновление остатков
 */
async function updateStocks(
  sdk: WildberriesSDK,
  warehouseId: number,
  updates: StockUpdate[]
) {
  const BATCH_SIZE = 1000;

  for (let i = 0; i < updates.length; i += BATCH_SIZE) {
    const batch = updates.slice(i, i + BATCH_SIZE);

    await sdk.products.updateStock(warehouseId, {
      stocks: batch
    });

    console.log(`Обновлено ${Math.min(i + BATCH_SIZE, updates.length)} / ${updates.length}`);

    // Пауза между батчами для rate limit
    if (i + BATCH_SIZE < updates.length) {
      await new Promise(r => setTimeout(r, 1000));
    }
  }
}
```

### Delete stock records

Deleting a record is irreversible. To keep the record with zero units, send
`{ chrtId: 12345678, amount: 0 }` to `updateStocks` in the updates array instead.

```typescript
async function deleteStocks(
  sdk: WildberriesSDK,
  warehouseId: number,
  chrtIds: number[]
) {
  if (chrtIds.length < 1 || chrtIds.length > 1000) {
    throw new RangeError('Select 1–1,000 size IDs for deletion');
  }
  await sdk.products.deleteStock(warehouseId, { chrtIds });
}
```

---

## Отчёты об остатках на складах WB (FBW)

### Синхронный метод: getSupplierStocks

Быстрый метод для получения остатков. Данные обновляются каждые 30 минут.

```typescript
/**
 * Получить остатки на складах WB
 */
async function getWBStocks(
  sdk: WildberriesSDK,
  dateFrom: string
) {
  const allStocks: StocksItem[] = [];
  let currentDate = dateFrom;
  while (true) {
    const stocks = await sdk.reports.getSupplierStocks({ dateFrom: currentDate });
    if (!stocks.length) break;

    const next = stocks[stocks.length - 1].lastChangeDate;
    if (!next || next === currentDate) throw new Error('Invalid lastChangeDate');
    for (const stock of stocks) allStocks.push(stock);
    currentDate = next;
    await new Promise(resolve => setTimeout(resolve, 61_000));
  }

  return allStocks;
}
```

### Структура StocksItem

```typescript
interface StocksItem {
  lastChangeDate?: string;    // Дата последнего изменения
  warehouseName?: string;     // Название склада WB
  supplierArticle?: string;   // Артикул продавца
  nmId?: number;              // Артикул WB
  barcode?: string;           // Баркод
  quantity?: number;          // Количество
  inWayToClient?: number;     // В пути к клиенту
  inWayFromClient?: number;   // В пути от клиента
  quantityFull?: number;      // Полное количество
  category?: string;          // Категория
  subject?: string;           // Предмет
  brand?: string;             // Бренд
  techSize?: string;          // Размер
  Price?: number;             // Цена
  Discount?: number;          // Скидка
  isSupply?: boolean;         // Доступен для поставки
  isRealization?: boolean;    // Доступен для реализации
  SCCode?: string;            // Код SC
}
```

### Асинхронный метод: warehouseRemains

Детализированный отчёт об остатках с возможностью группировки. В 7.0.0 проверяйте строку статуса. Тип `ReportTaskStatus` появится в релизе после 7.0.0. Скачивайте отчёт только при `done`. При `purged` или `canceled` завершите опрос.

```typescript
/**
 * Получить детальный отчёт об остатках
 */
async function getDetailedWarehouseRemains(
  sdk: WildberriesSDK
) {
  // 1. Создать задание на генерацию отчёта
  const task = await sdk.reports.warehouseRemains({
    locale: 'ru',
    groupByBrand: true,
    groupBySubject: true,
    groupByNm: true,
    groupByBarcode: true,
    groupBySize: true
  });

  const taskId = task.data?.taskId;
  if (!taskId) throw new Error('Не удалось создать задание');

  console.log(`Создано задание: ${taskId}`);

  // 2. Ожидать готовности
  for (let attempt = 0; attempt < 60; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    const { data } = await sdk.reports.getWarehouseRemainsTaskStatus(taskId);
    const status = data?.status;
    if (status === 'done') {
      return sdk.reports.downloadWarehouseRemainsReport(taskId);
    }
    if (status !== 'new' && status !== 'processing') {
      throw new Error(`Task ${taskId}: ${status ?? 'unknown status'}`);
    }
  }
  throw new Error(`Task ${taskId} timeout`);
}
```

---

## Аналитика остатков

### Сводка по складам

```typescript
interface WarehouseStockSummary {
  warehouseName: string;
  totalItems: number;
  totalQuantity: number;
  inWayToClient: number;
  inWayFromClient: number;
  uniqueProducts: number;
}

async function getStockSummaryByWarehouse(
  sdk: WildberriesSDK,
  dateFrom: string
): Promise<WarehouseStockSummary[]> {
  const stocks = await getWBStocks(sdk, dateFrom);

  const warehouseMap = new Map<string, WarehouseStockSummary>();

  for (const item of stocks) {
    const whName = item.warehouseName || 'Unknown';

    let summary = warehouseMap.get(whName);
    if (!summary) {
      summary = {
        warehouseName: whName,
        totalItems: 0,
        totalQuantity: 0,
        inWayToClient: 0,
        inWayFromClient: 0,
        uniqueProducts: 0
      };
      warehouseMap.set(whName, summary);
    }

    summary.totalItems++;
    summary.totalQuantity += item.quantity || 0;
    summary.inWayToClient += item.inWayToClient || 0;
    summary.inWayFromClient += item.inWayFromClient || 0;
    summary.uniqueProducts++;
  }

  return Array.from(warehouseMap.values())
    .sort((a, b) => b.totalQuantity - a.totalQuantity);
}

// Использование
const summary = await getStockSummaryByWarehouse(sdk, '2024-01-01');

console.log('=== Остатки по складам ===');
summary.forEach(s => {
  console.log(`${s.warehouseName}:`);
  console.log(`  Всего единиц: ${s.totalQuantity}`);
  console.log(`  В пути к клиенту: ${s.inWayToClient}`);
  console.log(`  В пути от клиента: ${s.inWayFromClient}`);
  console.log(`  Уникальных товаров: ${s.uniqueProducts}`);
});
```

### Товары с низким остатком

```typescript
interface LowStockItem {
  nmId: number;
  supplierArticle: string;
  barcode: string;
  quantity: number;
  brand: string;
  subject: string;
}

async function getLowStockItems(
  sdk: WildberriesSDK,
  dateFrom: string,
  threshold: number = 10
): Promise<LowStockItem[]> {
  const stocks = await getWBStocks(sdk, dateFrom);

  return stocks
    .filter(item => (item.quantity || 0) <= threshold && (item.quantity || 0) > 0)
    .map(item => ({
      nmId: item.nmId || 0,
      supplierArticle: item.supplierArticle || '',
      barcode: item.barcode || '',
      quantity: item.quantity || 0,
      brand: item.brand || '',
      subject: item.subject || ''
    }))
    .sort((a, b) => a.quantity - b.quantity);
}

// Использование
const lowStock = await getLowStockItems(sdk, '2024-01-01', 5);

console.log('=== Товары с низким остатком (≤5 шт) ===');
lowStock.forEach(item => {
  console.log(`nm_id=${item.nmId} | ${item.supplierArticle} | ${item.quantity} шт`);
});
```

### Товары без остатка (Out of Stock)

```typescript
async function getOutOfStockItems(
  sdk: WildberriesSDK,
  dateFrom: string
) {
  const stocks = await getWBStocks(sdk, dateFrom);

  return stocks
    .filter(item => (item.quantity || 0) === 0)
    .map(item => ({
      nmId: item.nmId || 0,
      supplierArticle: item.supplierArticle || '',
      barcode: item.barcode || '',
      brand: item.brand || '',
      subject: item.subject || '',
      warehouseName: item.warehouseName || ''
    }));
}
```

---

## Синхронизация с внешней системой

### Sync with an external system

Map each external item to a numeric `chrtId` first. This example uses
`getStocksBySize` and `updateStocks` above. It skips sizes with unknown stock
and returns the proposed changes by default. Pass `true` as the last argument
only after reviewing the data.

```typescript
interface ExternalStockItem {
  chrtId: number;
  quantity: number;
}

async function syncStocksFromExternalSystem(
  sdk: WildberriesSDK,
  warehouseId: number,
  externalStocks: ExternalStockItem[],
  applyChanges = false
) {
  const updates: StockUpdate[] = [];
  if (externalStocks.length === 0) return updates;

  const chrtIds = externalStocks.map(item => item.chrtId);
  const current = await getStocksBySize(sdk, warehouseId, chrtIds);
  for (const { chrtId, quantity } of externalStocks) {
    const amount = current.get(chrtId);
    if (amount !== undefined && amount !== quantity) {
      updates.push({ chrtId, amount: quantity });
    }
  }

  if (applyChanges && updates.length > 0) {
    await updateStocks(sdk, warehouseId, updates);
  }
  return updates;
}
```

### Webhook-based синхронизация

```typescript
/**
 * Обработчик изменения остатка из внешней системы
 */
async function handleStockChangeWebhook(
  sdk: WildberriesSDK,
  warehouseId: number,
  event: {
    chrtId: number;
    newQuantity: number;
    timestamp: string;
  }
) {
  try {
    await sdk.products.updateStock(warehouseId, {
      stocks: [{
        chrtId: event.chrtId,
        amount: event.newQuantity
      }]
    });

    console.log(`[${event.timestamp}] ${event.chrtId}: обновлено до ${event.newQuantity}`);
    return { success: true };
  } catch (error) {
    console.error(`Ошибка обновления ${event.chrtId}:`, error);
    return { success: false, error };
  }
}
```

---

## Rate Limits

| Метод | Лимит | Интервал |
|-------|-------|----------|
| `warehouses()` | 300 requests | 1 minute |
| `getStocks()` | 300 requests | 1 minute |
| `updateStock()` | 300 requests | 1 minute |
| `deleteStock()` | 10 requests | 1 minute |
| `getSupplierStocks()` | 1 запрос | 1 минута |
| `warehouseRemains()` | 1 запрос | 1 минута |

---

## Best Practices

### 1. Батчинг обновлений

Pass the full array of `{ chrtId, amount }` items to `updateStocks` above.
It sends every batch of up to 1,000 sizes, including the final partial batch.

### 2. Кэширование данных

```typescript
class StockCache {
  private cache = new Map<string, { data: any; expires: number }>();
  private TTL = 30 * 60 * 1000; // 30 минут (как у WB)

  async getStocks(sdk: WildberriesSDK, dateFrom: string) {
    const key = `stocks_${dateFrom}`;
    const cached = this.cache.get(key);

    if (cached && Date.now() < cached.expires) {
      return cached.data;
    }

    const data = await sdk.reports.getSupplierStocks({ dateFrom });
    this.cache.set(key, { data, expires: Date.now() + this.TTL });

    return data;
  }
}
```

### 3. Обработка ошибок

```typescript
async function safeUpdateStock(
  sdk: WildberriesSDK,
  warehouseId: number,
  stocks: StockUpdate[]
): Promise<{ success: boolean; error?: string }> {
  try {
    await sdk.products.updateStock(warehouseId, { stocks });
    return { success: true };
  } catch (error) {
    if (!(error instanceof Error && 'statusCode' in error)) throw error;
    if (error.statusCode === 429) {
      // Rate limit — повторить позже
      await new Promise(r => setTimeout(r, 60000));
      return safeUpdateStock(sdk, warehouseId, stocks);
    }

    if (error.statusCode === 400) {
      // Невалидные данные — логировать и пропустить
      console.error('Невалидные данные:', stocks);
      return { success: false, error: 'validation' };
    }

    throw error;
  }
}
```

---

## Связанные материалы

- [Reports Module Guide](./reports-module.md) - Отчёты (warehouseRemains, paidStorage)
- [Storage Fees Integration](./storage-fees-integration.md) - Платное хранение
- [API Reference: ProductsModule](/api/classes/ProductsModule)
- [API Reference: ReportsModule](/api/classes/ReportsModule)

---

[← Back to Guides](./index.md)

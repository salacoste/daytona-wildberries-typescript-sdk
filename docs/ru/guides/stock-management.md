# Управление остатками

Руководство по управлению остатками товаров через Wildberries SDK.

## Обзор

SDK предоставляет методы для:
- Управления остатками на складах продавца (FBS)
- Получения отчётов об остатках на складах WB (FBW)
- Управления складами продавца
- Синхронизации остатков с внешними системами

---

## Быстрый старт

Возьмите числовой идентификатор размера из `sizes[].chrtID` карточки товара.
Передайте его в `chrtIds` для чтения и удаления, в `chrtId` для обновления и разбора ответа.
Выберите склад продавца через `sdk.products.warehouses()`. Проверьте склад,
размер и количество перед записью. Без `confirmedAmount` функция только читает остатки.
Она возвращает прежнее количество и пропускает запись, если оно неизвестно.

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

### Остатки по размерам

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

### Массовое обновление остатков

```typescript
interface StockUpdate {
  chrtId: number;
  amount: number;
}

async function updateStocks(
  sdk: WildberriesSDK,
  warehouseId: number,
  updates: StockUpdate[]
) {
  const BATCH_SIZE = 1000;

  for (let i = 0; i < updates.length; i += BATCH_SIZE) {
    const batch = updates.slice(i, i + BATCH_SIZE);

    await sdk.products.updateStock(warehouseId, { stocks: batch });
    console.log(`Обновлено ${Math.min(i + BATCH_SIZE, updates.length)} / ${updates.length}`);

    if (i + BATCH_SIZE < updates.length) {
      await new Promise(r => setTimeout(r, 1000));
    }
  }
}
```

### Синхронизация с внешней системой

Сопоставьте каждую позицию с числовым `chrtId` заранее. Функция использует
`getStocksBySize` и `updateStocks` из примеров выше. Она пропускает размеры
без известного остатка и по умолчанию только возвращает список изменений.
Передайте `true` последним аргументом только после проверки данных.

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

---

## Rate Limits

| Метод | Лимит | Интервал |
|-------|-------|----------|
| `warehouses()` | 60 запросов | 1 минута |
| `getStocks()` | 600 запросов | 1 минута |
| `updateStock()` | 600 запросов | 1 минута |
| `deleteStock()` | 600 запросов | 1 минута |
| `getSupplierStocks()` | 1 запрос | 1 минута |
| `warehouseRemains()` | 1 запрос | 1 минута |

---

## Best Practices

### 1. Батчинг обновлений

Передавайте весь массив `{ chrtId, amount }` в `updateStocks` выше.
Функция отправит все позиции партиями до 1000 размеров за запрос.

### 2. Обработка ошибок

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
      await new Promise(r => setTimeout(r, 60000));
      return safeUpdateStock(sdk, warehouseId, stocks);
    }
    throw error;
  }
}
```

---

## Связанные материалы

- [Модуль отчётов](./reports-module) - Отчёты о складах
- [Платное хранение](./storage-fees-integration) - Сборы за хранение
- [API Reference: ProductsModule](/api/classes/ProductsModule)
- [API Reference: ReportsModule](/api/classes/ReportsModule)

---

[← Назад к руководствам](./index)

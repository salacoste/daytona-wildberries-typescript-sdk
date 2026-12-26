---
title: Рабочие процессы заказов DBS
description: Типичные рабочие процессы и паттерны обработки заказов DBS (доставка продавцом)
layout: doc
---

# Рабочие процессы заказов DBS

Это руководство описывает типичные рабочие процессы обработки заказов DBS (доставка продавцом) с помощью TypeScript SDK Wildberries.

> В v3.0.0 удалены методы статусов и метаданных для отдельных заказов. В v4.0.0 вместо `getMetaBulk()` остался `checkMetaValidation()`. Чтение значений маркировки и решений WB описано в [руководстве по миграции](/ru/guides/migration-dbs-legacy-to-bulk).

> В 8.x `checkMetaValidation({ orders: ids })` и `getMarkingDetails({ orders: ids })` (добавлен в 7.1.0) объявляют вложенный ответ WB с `requestId` и `orders`. В 7.x устаревший `checkMetaValidation` сохранял тип из 7.0.0 с полем `metaDetails` на верхнем уровне, которого WB не возвращает. Оба метода возвращают ответ WB без преобразований. Поле `ordersIds` также исправлено для `getStatusesBulk`, `confirmBulk`, `deliverBulk` и `cancelBulk`.

## Содержание

- [Обзор жизненного цикла заказа](#обзор-жизненного-цикла-заказа)
- [Обработка новых заказов](#обработка-новых-заказов)
- [Планирование маршрута доставки](#планирование-маршрута-доставки)
- [Массовая работа с метаданными](#массовая-работа-с-метаданными)
- [Соответствие требованиям к метаданным](#соответствие-требованиям-к-метаданным)
- [Переходы статусов](#переходы-статусов)
- [Обработка заказов B2B](#обработка-заказов-b2b)
- [Пакетная обработка](#пакетная-обработка)
- [Восстановление после ошибок](#восстановление-после-ошибок)
- [Миграция с устаревших методов](#миграция-с-устаревших-методов)

## Обзор жизненного цикла заказа

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│    НОВЫЙ    │────▶│ ПОДТВЕРЖДЕН │────▶│  ДОСТАВЛЕН  │────▶│   ПОЛУЧЕН   │────▶│   ПРОДАН    │
│             │     │             │     │             │     │             │     │             │
│(новый заказ)│     │  (принят)   │     │  (в пути)   │     │ (передача)  │     │ (завершен)  │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
       │                   │                   │                   │
       │                   │                   │                   │
       ▼                   ▼                   ▼                   ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   ОТМЕНЕН   │     │   ОТМЕНЕН   │     │   ОТМЕНЕН   │     │  ОТКЛОНЕН   │
│             │     │             │     │             │     │             │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
```

### Значения статусов

| Статус | Действие продавца | Описание |
|--------|-------------------|----------|
| `new` | - | Новый заказ, ожидающий обработки |
| `confirm` | `confirmBulk()` | Заказ принят к доставке |
| `deliver` | `deliverBulk()` | Заказ передан в доставку |
| `receive` | `receiveBulk()` | Покупатель получил товар |
| `reject` | `rejectBulk()` | Покупатель отказался от доставки |
| `cancel` | `cancelBulk()` | Заказ отменен |

## Обработка новых заказов

### Результаты массовой записи и удаления

В 8.x удаление и все пять методов записи маркировки возвращают `DBSBulkMetaWireResponse`. Этот тип также экспортируется из корня пакета для тестовых данных. Типы 7.x `DeleteMetaBulkResponse` и `SetMetaBulkResponse` описывали `orders[].success`, которого WB не возвращает; 9.0.0 удалил их. SDK передаёт ответ WB без преобразования. Для удаления и записи IMEI, SGTIN, UIN, GTIN и номера ДТ проверяйте `results[].isError` по каждому запрошенному ID.

Даже при HTTP 200 часть заказов может завершиться ошибкой. Смотрите `errors[].code` и `errors[].detail` в конкретной строке. Если строка отсутствует, повторяется или содержит ошибку, остановитесь и сверьте результаты перед повторной записью. Используйте функцию ниже во всех следующих примерах. См. [руководство по переходу с 7.x на 8.x](/guides/sdk-type-migration-next-major#dbs-bulk-marking-results).

```typescript
function requireMarkingSuccess(body: unknown, ids: number[]) {
  const pending = new Set(ids);
  if (!pending.size || pending.size !== ids.length ||
      !body || typeof body !== 'object' ||
      !('requestId' in body) || typeof body.requestId !== 'string' ||
      !('results' in body) || !Array.isArray(body.results)) {
    throw new Error('Нет подтверждения операции маркировки');
  }
  for (const row of body.results) {
    if (row?.isError !== false || !pending.delete(row.orderId) ||
        (row.errors !== undefined && (!Array.isArray(row.errors) || row.errors.length))) {
      throw new Error('Нет подтверждения маркировки заказа');
    }
  }
  if (pending.size) throw new Error('Нет результата маркировки заказа');
}
```

### Полный процесс обработки

`getMetadataFromInventory` обозначает поиск в вашей системе учёта. Для таможенных деклараций B2B укажите числовой код `originCountryCode`. Заказы с обязательной маркировкой оставьте на проверку до получения решений WB.

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY!, logLevel: 'error' });

async function processNewOrders() {
  // Шаг 1: Получение новых заказов
  const { orders } = await sdk.ordersDBS.getNewOrders();

  if (!orders?.length) {
    console.log('Новых заказов нет');
    return;
  }

  console.log(`Обработка ${orders.length} новых заказов`);

  // Шаг 2: Получение контактных данных покупателей
  const orderIds = orders.flatMap(o => o.id === undefined ? [] : [o.id]);
  if (!orderIds.length) return;
  const { orders: clients } = await sdk.ordersDBS.getClientInfo(orderIds);

  // Шаг 3: Создание карты заказов со всеми данными
  const orderMap = new Map();

  for (const order of orders) {
    if (order.id === undefined) continue;
    const client = clients?.find(c => c.orderID === order.id);

    orderMap.set(order.id, {
      order,
      client,
      address: order.address?.fullAddress,
      gps: order.address?.latitude && order.address?.longitude
        ? { lat: order.address.latitude, lng: order.address.longitude }
        : null,
      deliveryWindow: {
        date: order.ddate,
        from: order.dTimeFrom,
        to: order.dTimeTo
      },
      requiredMeta: order.requiredMeta ?? [],
      customerPhone: client?.phone
        ? `+${client.phoneCode}${client.phone}`
        : null
    });
  }

  // Шаг 4: Установка метаданных массовыми методами (сгруппированных по типу)
  await processMetadataBulk(orders);

  // Заказы с обязательной маркировкой оставьте на проверку до смены статуса.
  const confirmableIds = orders.flatMap(order =>
    order.id !== undefined && !order.requiredMeta?.length ? [order.id] : []
  );
  if (!confirmableIds.length) return orderMap;
  const result = await sdk.ordersDBS.confirmBulk(confirmableIds);

  for (const r of result.results ?? []) {
    if (r.isError) {
      console.error('Ошибка подтверждения', r.errors?.map(e => e.code));
    } else if (r.isError === false) {
      console.log('Заказ подтверждён');
    }
  }
  return orderMap;
}

async function processMetadataBulk(orders: { id?: number; requiredMeta?: string[] }[]) {
  // Группировка заказов по типу обязательных метаданных, затем массовая установка
  const imeiOrders = [];
  const sgtinOrders = [];
  const uinOrders = [];
  const gtinOrders = [];
  const cdOrders = [];

  for (const order of orders) {
    if (order.id === undefined || !order.requiredMeta?.length) continue;
    const meta = order.requiredMeta ?? [];
    const values = await getMetadataFromInventory(order.id);

    if (meta.includes('imei') && values.imei) {
      imeiOrders.push({ orderId: order.id, imei: values.imei });
    }
    if (meta.includes('sgtin') && values.sgtins?.length) {
      sgtinOrders.push({ orderId: order.id, sgtins: values.sgtins });
    }
    if (meta.includes('uin') && values.uin) {
      uinOrders.push({ orderId: order.id, uin: values.uin });
    }
    if (meta.includes('gtin') && values.gtin) {
      gtinOrders.push({ orderId: order.id, gtin: values.gtin });
    }
    if (meta.includes('customsDeclaration') && values.customsDeclaration) {
      cdOrders.push({
        orderId: order.id,
        customsDeclaration: values.customsDeclaration,
        originCountryCode: values.originCountryCode
      });
    }
  }

  // Массовая установка всех метаданных (один API-вызов на тип)
  if (imeiOrders.length > 0) {
    const result = await sdk.ordersDBS.setImeiBulk({ orders: imeiOrders });
    requireMarkingSuccess(result, imeiOrders.map(row => row.orderId));
  }
  if (sgtinOrders.length > 0) {
    const result = await sdk.ordersDBS.setSgtinBulk({ orders: sgtinOrders });
    requireMarkingSuccess(result, sgtinOrders.map(row => row.orderId));
  }
  if (uinOrders.length > 0) {
    const result = await sdk.ordersDBS.setUinBulk({ orders: uinOrders });
    requireMarkingSuccess(result, uinOrders.map(row => row.orderId));
  }
  if (gtinOrders.length > 0) {
    const result = await sdk.ordersDBS.setGtinBulk({ orders: gtinOrders });
    requireMarkingSuccess(result, gtinOrders.map(row => row.orderId));
  }
  if (cdOrders.length > 0) {
    const result = await sdk.ordersDBS.setCustomsDeclarationBulk({ orders: cdOrders });
    requireMarkingSuccess(result, cdOrders.map(row => row.orderId));
  }
}
```

## Планирование маршрута доставки

### Группировка заказов по местоположению

```typescript
interface DeliveryRoute {
  orders: Array<{
    orderId: number;
    address: string;
    gps: { lat: number; lng: number };
    deliveryWindow: { date: string; from: string; to: string };
    customerPhone: string;
  }>;
  totalDistance?: number;
  estimatedTime?: number;
}

async function planDeliveryRoutes(): Promise<DeliveryRoute[]> {
  const { orders } = await sdk.ordersDBS.getNewOrders();

  if (!orders?.length) return [];

  // Получение информации о покупателях
  const orderIds = orders.map(o => o.id!).filter(Boolean);
  const { orders: clients } = await sdk.ordersDBS.getClientInfo(orderIds);

  // Группировка по дате доставки
  const byDate = new Map<string, typeof orders>();

  for (const order of orders) {
    const date = order.ddate ?? 'unscheduled';
    if (!byDate.has(date)) {
      byDate.set(date, []);
    }
    byDate.get(date)!.push(order);
  }

  // Создание маршрутов для каждого дня
  const routes: DeliveryRoute[] = [];

  for (const [date, dayOrders] of byDate) {
    const routeOrders = dayOrders
      .filter(o => o.address?.latitude && o.address?.longitude)
      .map(order => {
        const client = clients?.find(c => c.orderID === order.id);
        return {
          orderId: order.id!,
          address: order.address!.fullAddress!,
          gps: {
            lat: order.address!.latitude!,
            lng: order.address!.longitude!
          },
          deliveryWindow: {
            date: order.ddate!,
            from: order.dTimeFrom!,
            to: order.dTimeTo!
          },
          customerPhone: client?.phone
            ? `+${client.phoneCode}${client.phone}`
            : ''
        };
      });

    // Сортировка по окну времени доставки
    routeOrders.sort((a, b) => {
      return a.deliveryWindow.from.localeCompare(b.deliveryWindow.from);
    });

    routes.push({
      orders: routeOrders
    });
  }

  return routes;
}

// Пример: экспорт в Google Maps
function generateGoogleMapsUrl(route: DeliveryRoute): string {
  const waypoints = route.orders
    .map(o => `${o.gps.lat},${o.gps.lng}`)
    .join('/');

  return `https://www.google.com/maps/dir/${waypoints}`;
}
```

### Оптимизация временных окон

```typescript
interface TimeSlot {
  from: string;
  to: string;
  orders: number[];
}

function groupByTimeSlot(orders: any[]): TimeSlot[] {
  const slots = new Map<string, number[]>();

  for (const order of orders) {
    const slotKey = `${order.dTimeFrom}-${order.dTimeTo}`;
    if (!slots.has(slotKey)) {
      slots.set(slotKey, []);
    }
    slots.get(slotKey)!.push(order.id);
  }

  return Array.from(slots.entries())
    .map(([key, orderIds]) => {
      const [from, to] = key.split('-');
      return { from, to, orders: orderIds };
    })
    .sort((a, b) => a.from.localeCompare(b.from));
}
```

## Массовая работа с метаданными

Массовые методы для работы с метаданными заменяют устаревшие методы для отдельных заказов и позволяют устанавливать, получать и удалять метаданные для нескольких заказов за один API-вызов.

### Паттерн «Установка — Проверка — Подтверждение»

`getMarkingDetails({ orders: ids })` принимает от 1 до 1000 ID. SDK отправляет их в поле `ordersIds`. Ответ содержит `requestId` и `orders`. Для каждого `orderId` проверьте `isError` и при наличии `errors`. Каждый элемент `orders[].metaDetails[]` содержит `key`, `value` (строка или `null`) и строку `decision`. Проверяйте решение для каждого ключа. Не записывайте значения маркировки в логи.

До изменения статуса разберите пропущенные заказы, ошибки, пустые результаты, незавершённые проверки и незнакомые решения. Успешный запрос сам по себе не разрешает доставку.

```typescript
// Требуется релиз 7.1.0.
async function setAndReview(orders: { id: number; requiredMeta?: string[] }[]) {
  await processMetadataBulk(orders);
  const { orders: checked } = await sdk.ordersDBS.getMarkingDetails({
    orders: orders.map(order => order.id)
  });
  return orders.map(({ id }) => {
    const order = checked.find(item => item.orderId === id);
    if (!order || order.isError) return { id, unavailable: true, codes: order?.errors?.map(e => e.code) };
    return { id, decisions: order.metaDetails.map(({ key, decision }) => ({ key, decision })) };
  });
}
```

### Массовое удаление и повторная установка метаданных

> В релизе 7.1.0 вызов `deleteMetaBulk({ orders, key })` остаётся прежним. SDK отправляет в WB `{ key, orderIds }`. Заменяйте значения только после подтверждения удаления для всех заказов.

```typescript
// Требуется релиз 7.1.0.
// Исправление метаданных для нескольких заказов одновременно
async function correctMetadata(
  orderIds: number[],
  metaType: 'imei' | 'gtin',
  newValues: Map<number, string>
) {
  if (!orderIds.length || new Set(orderIds).size !== orderIds.length ||
      orderIds.some(id => !newValues.get(id))) {
    throw new Error('Нет замены');
  }
  const deleted = await sdk.ordersDBS.deleteMetaBulk({ orders: orderIds, key: metaType });
  requireMarkingSuccess(deleted, orderIds);

  const updated = metaType === 'imei'
    ? await sdk.ordersDBS.setImeiBulk({
        orders: orderIds.map(orderId => ({ orderId, imei: newValues.get(orderId)! }))
      })
    : await sdk.ordersDBS.setGtinBulk({
        orders: orderIds.map(orderId => ({ orderId, gtin: newValues.get(orderId)! }))
      });
  requireMarkingSuccess(updated, orderIds);

  const { orders } = await sdk.ordersDBS.getMarkingDetails({ orders: orderIds });
  return orderIds.map(orderId => {
    const row = orders.find(item => item.orderId === orderId);
    if (!row || row.isError) return { orderId, unavailable: true };
    const decisions = row.metaDetails.filter(d => d.key === metaType).map(d => d.decision);
    return { orderId, decisions };
  });
}
```

## Соответствие требованиям к метаданным

### Автоматизированный процесс работы с метаданными

```typescript
// Требуется релиз 7.1.0.
async function reviewRequiredMarkings(orderIds: number[]) {
  const { orders } = await sdk.ordersDBS.getNewOrders();
  const { orders: checked } = await sdk.ordersDBS.getMarkingDetails({ orders: orderIds });
  const byId = new Map(checked.map(order => [order.orderId, order]));

  return orderIds.map(orderId => {
    const order = orders?.find(item => item.id === orderId);
    const check = byId.get(orderId);
    if (!order || !check || check.isError) {
      return { orderId, unavailable: true, codes: check?.errors?.map(e => e.code) };
    }
    const checks = (order.requiredMeta ?? []).map(key => ({
      key,
      decisions: check.metaDetails.filter(d => d.key === key).map(d => d.decision)
    }));
    return { orderId, checks };
  });
}
```

### Валидация SGTIN

```typescript
function validateSgtin(sgtin: string): { valid: boolean; error?: string } {
  if (sgtin.length < 16 || sgtin.length > 135) {
    return {
      valid: false,
      error: `Неверная длина: ${sgtin.length}. Должно быть 16-135 символов.`
    };
  }

  // Проверка формата: начинается с 01 (индикатор GTIN)
  if (!sgtin.startsWith('01')) {
    return {
      valid: false,
      error: 'SGTIN должен начинаться с "01" (индикатор GTIN)'
    };
  }

  return { valid: true };
}

async function setSgtinWithValidation(
  orders: Array<{ orderId: number; sgtins: string[] }>
): Promise<void> {
  // Сначала валидируем все SGTIN для всех заказов
  for (const order of orders) {
    const invalid = order.sgtins
      .map(validateSgtin)
      .filter(r => !r.valid);

    if (invalid.length > 0) {
      throw new Error(
        `Заказ ${order.orderId} недопустимые SGTIN: ${invalid.length}`
      );
    }

    if (order.sgtins.length > 24) {
      throw new Error(`Заказ ${order.orderId}: слишком много SGTIN (${order.sgtins.length}). Максимум 24.`);
    }
  }

  // Установка всех SGTIN одним массовым вызовом
  const result = await sdk.ordersDBS.setSgtinBulk({ orders });
  requireMarkingSuccess(result, orders.map(row => row.orderId));
}
```

## Переходы статусов

### Массовое обновление статусов

```typescript
interface StatusUpdateResult {
  successful: number[];
  failed: Array<{ orderId: number; error: string }>;
}

async function bulkConfirm(orderIds: number[]): Promise<StatusUpdateResult> {
  const result = await sdk.ordersDBS.confirmBulk(orderIds);

  const successful: number[] = [];
  const failed: Array<{ orderId: number; error: string }> = [];

  for (const r of result.results ?? []) {
    if (r.isError) {
      failed.push({
        orderId: r.orderId!,
        error: r.errors?.[0]?.detail ?? 'Неизвестная ошибка'
      });
    } else {
      successful.push(r.orderId!);
    }
  }

  return { successful, failed };
}

async function bulkDeliver(orderIds: number[]): Promise<StatusUpdateResult> {
  const result = await sdk.ordersDBS.deliverBulk(orderIds);

  const successful: number[] = [];
  const failed: Array<{ orderId: number; error: string }> = [];

  for (const r of result.results ?? []) {
    if (r.isError) {
      failed.push({
        orderId: r.orderId!,
        error: r.errors?.[0]?.detail ?? 'Неизвестная ошибка'
      });
    } else {
      successful.push(r.orderId!);
    }
  }

  return { successful, failed };
}

async function completeHandover(
  orderCodes: Array<{ orderId: number; code: string }>
): Promise<StatusUpdateResult> {
  const result = await sdk.ordersDBS.receiveBulk(orderCodes);

  const successful: number[] = [];
  const failed: Array<{ orderId: number; error: string }> = [];

  for (const r of result.results ?? []) {
    if (r.isError) {
      failed.push({
        orderId: r.orderId!,
        error: r.errors?.[0]?.detail ?? 'Неизвестная ошибка'
      });
    } else {
      successful.push(r.orderId!);
    }
  }

  return { successful, failed };
}
```

### Мониторинг статусов

```typescript
async function monitorOrderStatuses(orderIds: number[]): Promise<void> {
  const { orders } = await sdk.ordersDBS.getStatusesBulk(orderIds);

  const statusCounts = new Map<string, number>();

  for (const order of orders ?? []) {
    const status = order.supplierStatus ?? 'unknown';
    statusCounts.set(status, (statusCounts.get(status) ?? 0) + 1);

    // Логирование ошибок
    if (order.errors?.length) {
      console.error(`Ошибки заказа ${order.orderId}:`, order.errors.map(e => e.code));
    }
  }

  console.log('Сводка по статусам:');
  for (const [status, count] of statusCounts) {
    console.log(`  ${status}: ${count}`);
  }
}
```

## Обработка заказов B2B

### Определение и обработка заказов B2B

```typescript
interface B2BOrder {
  orderId: number;
  organization: {
    name: string;
    inn: string;
    kpp?: string;
  };
}

async function getB2BOrders(orderIds: number[]): Promise<B2BOrder[]> {
  const { results } = await sdk.ordersDBS.getB2BInfo(orderIds);

  const b2bOrders: B2BOrder[] = [];

  for (const result of results ?? []) {
    if (!result.isError && result.data) {
      b2bOrders.push({
        orderId: result.orderId!,
        organization: {
          name: result.data.orgName!,
          inn: result.data.inn!,
          kpp: result.data.kpp
        }
      });
    }
  }

  return b2bOrders;
}

// Формирование данных счета для заказов B2B
interface InvoiceData {
  orderRef: string;
  buyer: string;
  inn: string;
  kpp: string;
  isIndividualEntrepreneur: boolean;
}

function generateInvoiceData(b2bOrder: B2BOrder): InvoiceData {
  return {
    orderRef: `WB-DBS-${b2bOrder.orderId}`,
    buyer: b2bOrder.organization.name,
    inn: b2bOrder.organization.inn,
    kpp: b2bOrder.organization.kpp ?? '',
    // ИП имеют 12-значный ИНН и не имеют КПП
    isIndividualEntrepreneur:
      b2bOrder.organization.inn.length === 12 && !b2bOrder.organization.kpp
  };
}
```

## Пакетная обработка

### Обработка заказов пакетами

```typescript
const BATCH_SIZE = 1000;

function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

async function batchConfirmOrders(orderIds: number[]): Promise<{
  totalSuccessful: number;
  totalFailed: number;
  errors: Array<{ orderId: number; error: string }>;
}> {
  const batches = chunkArray(orderIds, BATCH_SIZE);

  let totalSuccessful = 0;
  let totalFailed = 0;
  const errors: Array<{ orderId: number; error: string }> = [];

  for (const batch of batches) {
    const result = await sdk.ordersDBS.confirmBulk(batch);

    for (const r of result.results ?? []) {
      if (r.isError) {
        totalFailed++;
        errors.push({
          orderId: r.orderId!,
          error: r.errors?.[0]?.detail ?? 'Неизвестная ошибка'
        });
      } else {
        totalSuccessful++;
      }
    }

    // Задержка между пакетами для предотвращения превышения лимитов
    if (batches.indexOf(batch) < batches.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  }

  return { totalSuccessful, totalFailed, errors };
}
```

### Получение всех выполненных заказов

```typescript
async function fetchAllCompletedOrders(
  dateFrom: Date,
  dateTo: Date
): Promise<any[]> {
  const fromTs = Math.floor(dateFrom.getTime() / 1000);
  const toTs = Math.floor(dateTo.getTime() / 1000);

  // Проверка диапазона дат (максимум 30 дней)
  const MAX_DAYS = 30 * 24 * 60 * 60;
  if (toTs - fromTs > MAX_DAYS) {
    throw new Error('Диапазон дат не может превышать 30 дней');
  }

  const allOrders: any[] = [];
  let next = 0;

  do {
    const result = await sdk.ordersDBS.getOrders({
      limit: 1000,
      next,
      dateFrom: fromTs,
      dateTo: toTs
    });

    allOrders.push(...(result.orders ?? []));
    next = result.next ?? 0;

  } while (next > 0);

  return allOrders;
}
```

## Учет лимитов запросов

### Штрафной множитель (ответы 409)

При смене статуса ответ `409 Conflict` расходует 10 запросов.

В релизе 7.1.0 у `getMarkingDetails()`, `checkMetaValidation()` и `deleteMetaBulk()` по умолчанию [общий лимит на маркировку DBS](/ru/guides/orders-dbs-getting-started#уровни-лимитов-запросов) в 150 запросов в минуту на клиент (интервал 400 мс, до 20 запросов сразу). Каждый ответ HTTP 4XX расходует 10 запросов. Координируйте нагрузку разных клиентов одного профиля продавца.

Это особенно важно для операций T2 (запись статуса), которые допускают только 60 запросов/минуту. Несколько ошибок 409 могут исчерпать весь ваш лимит запросов:

```typescript
// Всегда проверяйте статус перед переходом, чтобы избежать штрафа 409
const statuses = await sdk.ordersDBS.getStatusesBulk(orderIds);
const confirmable = (statuses.orders ?? [])
  .filter(o => o.supplierStatus === 'new')
  .map(o => o.orderId!);

// Подтверждаем только заказы, которые действительно в статусе "new"
if (confirmable.length > 0) {
  await sdk.ordersDBS.confirmBulk(confirmable);
}
```

## Восстановление после ошибок

### Повторные попытки неудачных операций

```typescript
interface RetryConfig {
  maxAttempts: number;
  delayMs: number;
  backoffMultiplier: number;
}

async function retryOperation<T>(
  operation: () => Promise<T>,
  config: RetryConfig = { maxAttempts: 3, delayMs: 1000, backoffMultiplier: 2 }
): Promise<T> {
  let lastError: Error | undefined;
  let delay = config.delayMs;

  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;

      console.warn(`Попытка ${attempt}/${config.maxAttempts} не удалась`);

      if (attempt < config.maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= config.backoffMultiplier;
      }
    }
  }

  throw lastError;
}

// Повторяйте чтение. Перед повторной записью проверьте статус.
async function readStatusesWithRetry(orderIds: number[]) {
  return retryOperation(
    () => sdk.ordersDBS.getStatusesBulk(orderIds),
    { maxAttempts: 3, delayMs: 1000, backoffMultiplier: 2 }
  );
}
```

### Обработка частичных ошибок

```typescript
async function processWithPartialFailureHandling(
  orderIds: number[]
): Promise<{
  processed: number[];
  retryLater: number[];
  permanentFailures: number[];
}> {
  const result = await sdk.ordersDBS.confirmBulk(orderIds);

  const processed: number[] = [];
  const retryLater: number[] = [];
  const permanentFailures: number[] = [];

  for (const r of result.results ?? []) {
    if (!r.isError) {
      processed.push(r.orderId!);
      continue;
    }

    const errorCode = r.errors?.[0]?.code;

    // Классификация ошибок
    if (isTransientError(errorCode)) {
      retryLater.push(r.orderId!);
    } else {
      permanentFailures.push(r.orderId!);
    }
  }

  return { processed, retryLater, permanentFailures };
}

function isTransientError(code?: number): boolean {
  // Определение, какие ошибки являются временными (можно повторить)
  const transientCodes = [
    429,  // Превышение лимита
    500,  // Ошибка сервера
    503,  // Сервис недоступен
  ];
  return code ? transientCodes.includes(code) : false;
}
```

## Миграция с устаревших методов

Если ваши рабочие процессы все еще используют устаревшие методы для отдельных заказов (`getMeta`, `deleteMeta`, `setSgtin`, `setImei`, `setUin`, `setGtin`, `setCustomsDeclaration`), перейдите на массовые методы.

### Краткая сводка по миграции

| Старый паттерн | Новый паттерн |
|----------------|---------------|
| `getMeta(orderId)` по одному | `getMarkingDetails({ orders: [id1, id2, ...] })` |
| `deleteMeta(orderId, key)` по одному | `deleteMetaBulk({ orders: [id1, id2], key })` |
| `setImei(orderId, imei)` по заказу | `setImeiBulk({ orders: [{orderId, imei}, ...] })` |
| `setSgtin(orderId, sgtins)` по заказу | `setSgtinBulk({ orders: [{orderId, sgtins}, ...] })` |
| `setUin(orderId, uin)` по заказу | `setUinBulk({ orders: [{orderId, uin}, ...] })` |
| `setGtin(orderId, gtin)` по заказу | `setGtinBulk({ orders: [{orderId, gtin}, ...] })` |
| `setCustomsDeclaration(orderId, cd)` по заказу | `setCustomsDeclarationBulk({ orders: [{orderId, customsDeclaration}, ...] })` |

### Пример «До» и «После»

```typescript
// sdk-call-check: historical
// ДО (метод удалён в v3.0.0)
for (const orderId of orderIds) {
  const meta = await sdk.ordersDBS.getMeta(orderId);      // N API-вызовов
  if (!meta.meta?.imei?.value) {
    await sdk.ordersDBS.setImei(orderId, getImei(orderId)); // еще N вызовов
  }
}
```

**После миграции.** Проверьте каждое решение перед дальнейшими действиями.

```typescript
// Требуется релиз 7.1.0.
// Проверьте заказы, для которых WB явно требует IMEI.
const { orders: checked } = await sdk.ordersDBS.getMarkingDetails({ orders: orderIds });
const needsImei = checked
  .filter(order => !order.isError && order.metaDetails.some(
    detail => detail.key === 'imei' && detail.decision === 'required'
  ))
  .map(order => order.orderId);
```

Полное руководство по миграции с описанием всех методов, изменениями в обработке ошибок и пошаговым чек-листом см. в [Руководстве по миграции: с устаревших на массовые методы](/ru/guides/migration-dbs-legacy-to-bulk).

## См. также

- [Справочник API OrdersDbsModule](/api/classes/OrdersDbsModule)
- [Руководство по началу работы с DBS](/guides/orders-dbs-getting-started)
- [Руководство по миграции: с устаревших на массовые методы](/ru/guides/migration-dbs-legacy-to-bulk)
- [Официальная документация WB DBS API](https://dev.wildberries.ru/openapi/orders-dbs)

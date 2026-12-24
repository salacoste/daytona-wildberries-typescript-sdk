---
title: Руководство по началу работы с самовывозом
description: Полное руководство по управлению заказами с самовывозом, когда покупатель забирает товар в точке продавца
layout: doc
---

# Руководство по началу работы с самовывозом

Это руководство охватывает всё, что нужно знать для работы с заказами на самовывоз (click-and-collect) в TypeScript SDK Wildberries.

## Содержание

- [Что такое самовывоз?](#что-такое-самовывоз)
- [Быстрый старт](#быстрый-старт)
- [Доступные методы](#доступные-методы)
- [Жизненный цикл заказа](#жизненный-цикл-заказа)
- [Верификация личности покупателя](#верификация-личности-покупателя)
- [Операции с метаданными](#операции-с-метаданными)
- [Лимиты запросов](#лимиты-запросов)
- [Обработка ошибок](#обработка-ошибок)
- [Лучшие практики](#лучшие-практики)
- [Связанные ресурсы](#связанные-ресурсы)

## Что такое самовывоз?

**Самовывоз** (click-and-collect) — это модель выполнения заказов, при которой:

1. **Покупатель заказывает онлайн**: Покупатель оформляет заказ через Wildberries
2. **Продавец готовит заказ**: Продавец собирает и подготавливает товар в своей физической точке
3. **Покупатель забирает лично**: Покупатель приходит в точку продавца и забирает заказ

### Ключевые особенности

| Особенность | Описание |
|-------------|----------|
| **Физическая точка** | У продавца есть магазин или пункт выдачи |
| **Верификация покупателя** | Проверка личности по коду перед выдачей |
| **Процесс сборки** | Структурированный жизненный цикл: новый, подтвердить, подготовить, выдать/отклонить |
| **Отслеживание метаданных** | Коды маркировки товаров (IMEI, SGTIN, UIN, GTIN) для соответствия требованиям |
| **Штраф за 409** | Ответы 409 Conflict засчитываются как **10 запросов** к лимиту |

## Быстрый старт

### Установка

```bash
npm install daytona-wildberries-typescript-sdk
```

### Базовая настройка

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  logLevel: 'error' // В 7.0.0 предупреждения о повторах могут содержать маркировку
});

// Используйте эту проверку во всех примерах записи ниже.
function checkResult(orderId: number, response: Awaited<ReturnType<typeof sdk.inStorePickup.confirmBulk>>) {
  const row = response.results.find(item => item.orderId === orderId);
  if (row?.isError !== false) throw new Error('Проверьте результат операции по заказу');
}

const { orders } = await sdk.inStorePickup.getOrdersNew();
const order = orders?.[0];
if (order?.id === undefined || !order.orderCode) throw new Error('Нет заказа для сборки');
const { id: orderId, orderCode } = order;
checkResult(orderId, await sdk.inStorePickup.confirmBulk([orderId]));

// Вызовите после сборки и проверки всей обязательной маркировки.
async function markReady() {
  checkResult(orderId, await sdk.inStorePickup.prepareBulk([orderId]));
}

// При выдаче используйте код именно этого заказа и пароль от покупателя.
async function handOver(passcode: string) {
  const identity = await sdk.inStorePickup.createClientIdentity({ orderCode, passcode });
  if (identity.ok !== true) throw new Error('Личность не подтверждена');
  checkResult(orderId, await sdk.inStorePickup.receiveBulk([orderId]));
}
```

### Настройка окружения

Создайте файл `.env`:

```bash
WB_API_KEY=your_api_key_here
```

## Доступные методы

### Задачи сборки (6 методов)

| Метод | Описание | Уровень лимита |
|-------|----------|----------------|
| `getOrdersNew()` | Получить новые заказы на самовывоз | T1 (300 в мин) |
| `confirmBulk(orderIds)` | Подтвердить заказ для сборки | T2 (100 в мин) |
| `prepareBulk(orderIds)` | Отметить заказ как подготовленный | T2 (100 в мин) |
| `receiveBulk(orderIds)` | Отметить как выданный покупателю | T2 (100 в мин) |
| `rejectBulk(orderIds)` | Отклонить заказ (покупатель отказался) | T2 (100 в мин) |
| `cancelBulk(orderIds)` | Отменить заказ (по инициативе продавца) | T2 (100 в мин) |

### Запросы заказов (2 метода)

| Метод | Описание | Уровень лимита |
|-------|----------|----------------|
| `getClickCollectOrders(params)` | Список выполненных заказов с пагинацией | T1 (300 в мин) |
| `getStatusesBulk(orderIds)` | Получить статусы заказов по ID | Статусы (150 в мин) |

### Взаимодействие с покупателем (2 метода)

| Метод | Описание | Уровень лимита |
|-------|----------|----------------|
| `createOrdersClient(data)` | Получить информацию о покупателе для заказов | T1 (300 в мин) |
| `createClientIdentity(data)` | Верифицировать личность покупателя по коду | T3 (30 в мин) |

### Операции с метаданными (7 методов)

| Метод | Описание | Уровень лимита |
|-------|----------|----------------|
| `getMetaBulk(request)` | Получить данные маркировки заказов | Общий (150 в мин) |
| `checkMetaValidation(orders)` | Получить коды маркировки, решения и ошибки проверки | Общий (150 в мин) |
| `deleteMetaBulk(request)` | Удалить метаданные заказов по ключу | Общий (150 в мин) |
| `setSgtinBulk(request)` | Установить коды маркировки SGTIN | T4 (20 в мин) |
| `setUinBulk(request)` | Установить коды UIN | T4 (20 в мин) |
| `setImeiBulk(request)` | Установить коды IMEI | T4 (20 в мин) |
| `setGtinBulk(request)` | Установить коды GTIN | T4 (20 в мин) |

## Жизненный цикл заказа

Заказы следуют строгой модели состояний с определёнными переходами:

```
                    +----------+
                    |   new    |
                    +----+-----+
                         |
                    confirm()
                         |
                    +----v-----+
                    | confirm  |
                    +----+-----+
                         |
                    prepare()
                         |
                    +----v-----+
              +---->| prepare  |<----+
              |     +----+-----+     |
              |          |           |
         reject()   receive()   (верификация
              |          |       перед выдачей)
              v          v
        +---------+ +---------+
        | reject  | | receive |
        +---------+ +---------+

        Любое состояние ----cancel()----> [ cancel ]
```

**Допустимые переходы состояний**:
- `new` --> `confirm` (начало сборки)
- `confirm` --> `prepare` (готов к выдаче)
- `prepare` --> `receive` (покупатель забрал) -- конечное состояние
- `prepare` --> `reject` (покупатель отказался) -- конечное состояние
- Любое состояние --> `cancel` (отмена продавцом) -- конечное состояние

### Пошаговая обработка заказов

Далее `getImeiFromInventory` и `getSgtinsFromInventory` обозначают функции вашей системы учёта. Используйте `checkResult` из быстрого старта для проверки каждой записи.

```typescript
const { orders } = await sdk.inStorePickup.getOrdersNew();

for (const order of orders ?? []) {
  const orderId = order.id;
  if (orderId === undefined) continue;
  checkResult(orderId, await sdk.inStorePickup.confirmBulk([orderId]));

  if (order.requiredMeta?.length) {
    // Здесь показан только IMEI. Обработайте остальные типы отдельно.
    if (order.requiredMeta.includes('imei') && order.article) {
      const imei = getImeiFromInventory(order.article);
      checkResult(orderId, await sdk.inStorePickup.setImeiBulk({ orders: [{ orderId, imei }] }));
    }
    continue; // Сначала проверьте решения WB по всем кодам
  }

  // После фактической сборки
  checkResult(orderId, await sdk.inStorePickup.prepareBulk([orderId]));
}
```

## Верификация личности покупателя

Перед выдачей подготовленного заказа необходимо проверить личность покупателя с помощью кода из приложения Wildberries.

### Как это работает

1. Покупатель получает **код** в приложении Wildberries для своего заказа
2. Когда покупатель приходит к вам, он сообщает **код заказа** и **пароль**
3. Вы вызываете `createClientIdentity()` для проверки совпадения кода
4. При `ok: true` можно выдать именно тот заказ, код которого проверили

### Процесс верификации

Возьмите `orderId` и `orderCode` из одного подготовленного заказа. Сравните код с тем, который предъявил покупатель.

```typescript
if (customerOrderCode !== orderCode) throw new Error('Код другого заказа');
const result = await sdk.inStorePickup.createClientIdentity({
  orderCode,
  passcode: customerPasscode
});

if (result.ok === true) {
  checkResult(orderId, await sdk.inStorePickup.receiveBulk([orderId]));
} else {
  console.error('Верификация не пройдена — попросите покупателя проверить приложение');
}
```

### Получение информации о покупателе

Также можно получить контактные данные покупателя для заказов в статусе `confirm` или `prepare`:

```typescript
const clientInfo = await sdk.inStorePickup.createOrdersClient({
  orders: [12345, 67890]
});

for (const client of clientInfo.orders ?? []) {
  console.log('Есть контакт для связи:', Boolean(client.phone));
}
```

## Операции с метаданными

Товары, требующие отслеживания для соответствия требованиям, должны иметь коды маркировки перед выдачей. Поле `requiredMeta` в новых заказах указывает, какие коды необходимы.

### Типы метаданных

| Тип | Описание | Формат |
|-----|----------|--------|
| `sgtin` | Коды маркировки (Честный Знак) | 16-135 символов, макс. 24 кода |
| `imei` | Идентификатор мобильного устройства | Ровно 15 цифр |
| `uin` | Уникальный идентификационный номер | Ровно 16 символов |
| `gtin` | Глобальный номер товара (Беларусь) | Ровно 13 символов |

### Установка метаданных

В статусе `confirm` выберите только нужный тип для заказа. Значения берите из своей системы учёта. Каждый вариант ниже независим.

```typescript
async function setMarking(orderId: number, key: 'imei' | 'sgtin' | 'uin' | 'gtin', code: string) {
  switch (key) {
    case 'imei':
      return checkResult(orderId, await sdk.inStorePickup.setImeiBulk({
        orders: [{ orderId, imei: code }]
      }));
    case 'sgtin':
      return checkResult(orderId, await sdk.inStorePickup.setSgtinBulk({
        orders: [{ orderId, sgtins: [code] }]
      }));
    case 'uin':
      return checkResult(orderId, await sdk.inStorePickup.setUinBulk({
        orders: [{ orderId, uin: code }]
      }));
    case 'gtin':
      return checkResult(orderId, await sdk.inStorePickup.setGtinBulk({
        orders: [{ orderId, gtin: code }]
      }));
  }
}
```

### Проверка метаданных

```typescript
const { orders } = await sdk.inStorePickup.checkMetaValidation([orderId]);
const row = orders.find(item => item.orderId === orderId);
if (!row || row.isError || !row.metaDetails.length) throw new Error('Проверьте маркировку');
for (const { key, decision, value } of row.metaDetails) {
  console.log(key, decision, 'Значение передано:', value != null);
}
// Наличие значения само по себе не означает разрешение на выдачу.
```

### Удаление метаданных

Перед удалением проверьте исправленное значение. В `deleteMetaBulk` передайте `key` и `ordersIds`. После записи заново проверьте решения WB.

```typescript
async function correctImei(orderId: number, imei: string) {
  if (!/^\d{15}$/.test(imei)) throw new Error('Проверьте формат IMEI');
  checkResult(orderId, await sdk.inStorePickup.deleteMetaBulk({ key: 'imei', ordersIds: [orderId] }));
  checkResult(orderId, await sdk.inStorePickup.setImeiBulk({ orders: [{ orderId, imei }] }));
}
```

## Лимиты запросов

В таблице приведены лимиты по умолчанию. У `getStatusesBulk` и каждого метода записи маркировки своя квота.
В следующем после 7.0.0 релизе SDK три метода чтения и удаления маркировки на одном клиенте
будут делить общую квоту и время ожидания после ответа 429. Каждый ответ 4xx для этих методов стоит 10 запросов.

### Уровни лимитов

| Уровень | Название | Запросов/мин | Интервал | Применяется к |
|---------|----------|-------------|----------|---------------|
| **T1** | Чтение сборки | 300 | 200 мс | `getOrdersNew`, `getClickCollectOrders`, `createOrdersClient` |
| **Статусы** | Чтение статусов | 150 | 400 мс | `getStatusesBulk` |
| **Общий** | Чтение и удаление маркировки | 150 | 400 мс | `getMetaBulk`, `checkMetaValidation`, `deleteMetaBulk` |
| **T2** | Переходы состояний | 100 | 600 мс | `confirmBulk`, `prepareBulk`, `receiveBulk`, `rejectBulk`, `cancelBulk` |
| **T3** | Проверка личности | 30 | 2 с | `createClientIdentity` |
| **T4** | Запись маркировки | 20 | 3 с | `setSgtinBulk`, `setUinBulk`, `setImeiBulk`, `setGtinBulk` |

### Штрафной множитель за 409 (ВАЖНО)

**Все эндпоинты** модуля самовывоза применяют **штрафной множитель 10x** для ответов 409 Conflict. Это означает:

- Один ответ 409 засчитывается как **10 запросов** к лимиту
- Для T2 (переходы состояний) при 100 запросов/мин, всего 10 конфликтов исчерпают всю квоту
- Для T3 (проверка личности) при 30 запросов/мин, всего 3 неудачные проверки исчерпают квоту

```typescript
try {
  checkResult(orderId, await sdk.inStorePickup.confirmBulk([orderId]));
} catch (error) {
  if (!(error instanceof WBAPIError && error.statusCode === 409)) throw error;
  console.error('Конфликт состояний — проверьте статус перед повтором');
}
```

### Советы по лимитам запросов

- **Проверяйте статус заказа перед сменой состояния**, чтобы избежать ошибок 409
- **T3 (проверка личности)** — 30 запросов в минуту. Не повторяйте неудачные верификации в цикле
- SDK обрабатывает лимиты автоматически. При достижении лимита запрос ставится в очередь и повторяется после необходимого интервала

## Обработка ошибок

### Специализированные классы ошибок

Специализированные классы экспортируются SDK, но методы выше не создают их автоматически. При ошибке HTTP проверяйте `statusCode` у `WBAPIError`. Даже при успешном HTTP-ответе проверяйте `results` по ID заказа через `checkResult` из быстрого старта.

```typescript
import { RateLimitError, WBAPIError } from 'daytona-wildberries-typescript-sdk';
```

### PickupOrderNotFoundError (404)

Если сервер вернул HTTP 404, проверьте ID заказа.

```typescript
try {
  checkResult(orderId, await sdk.inStorePickup.confirmBulk([orderId]));
} catch (error) {
  if (!(error instanceof WBAPIError && error.statusCode === 404)) throw error;
  console.error('Заказ не найден');
}
```

### InvalidOrderStateError (409)

При конфликте состояний проверьте статус перед повтором.

```typescript
try {
  checkResult(orderId, await sdk.inStorePickup.prepareBulk([orderId]));
} catch (error) {
  if (!(error instanceof WBAPIError && error.statusCode === 409)) throw error;
  const { orders } = await sdk.inStorePickup.getStatusesBulk([orderId]);
  console.log('Фактический статус:', orders.find(row => row.orderId === orderId)?.supplierStatus);
}
```

### CustomerVerificationError (409)

Откажитесь от выдачи при HTTP 409 или отсутствии подтверждения.

```typescript
try {
  const result = await sdk.inStorePickup.createClientIdentity({
    orderCode: customerOrderCode,
    passcode: customerPasscode
  });
  if (!result.ok) throw new Error('Личность не подтверждена');
} catch (error) {
  if (!(error instanceof WBAPIError && error.statusCode === 409)) throw error;
  console.error('Не выдавайте заказ. Попросите покупателя проверить пароль');
}
```

### MetadataValidationError (409)

При конфликте проверьте формат кода, тип маркировки и состояние заказа.

```typescript
try {
  checkResult(orderId, await sdk.inStorePickup.setImeiBulk({ orders: [{ orderId, imei }] }));
} catch (error) {
  if (!(error instanceof WBAPIError && error.statusCode === 409)) throw error;
  console.error('Проверьте IMEI и статус заказа');
}
```

### Комплексная обработка ошибок

```typescript
async function processPickupOrder(orderId: number) {
  try {
    checkResult(orderId, await sdk.inStorePickup.confirmBulk([orderId]));
    // Подготовьте заказ и проверьте обязательную маркировку
    checkResult(orderId, await sdk.inStorePickup.prepareBulk([orderId]));
  } catch (error) {
    if (error instanceof RateLimitError) {
      console.error('Лимит запросов, ожидание в мс:', error.retryAfter);
    } else if (error instanceof WBAPIError) {
      console.error('Ошибка API', error.statusCode);
    } else {
      throw error;
    }
  }
}
```

## Лучшие практики

### 1. Обрабатывайте заказы оперативно

Новые заказы на самовывоз следует подтверждать и подготавливать быстро. Покупатели ожидают своевременную обработку:

```typescript
// Регулярно проверяйте новые заказы
const { orders } = await sdk.inStorePickup.getOrdersNew();

for (const order of orders ?? []) {
  if (order.id === undefined) continue;
  checkResult(order.id, await sdk.inStorePickup.confirmBulk([order.id]));
  // Установите метаданные, затем подготовьте
}
```

### 2. Обрабатывайте 409 осторожно (штраф 10x)

Каждый ответ 409 Conflict стоит 10 запросов к лимиту. Всегда проверяйте статус перед попыткой перехода:

```typescript
const { orders } = await sdk.inStorePickup.getStatusesBulk([orderId]);
const row = orders.find(item => item.orderId === orderId);
if (!row || row.errors?.length) throw new Error('Не удалось проверить статус');

if (row.supplierStatus === 'new') {
  checkResult(orderId, await sdk.inStorePickup.confirmBulk([orderId]));
} else if (row.supplierStatus === 'confirm') {
  // Только после сборки и проверки маркировки
  checkResult(orderId, await sdk.inStorePickup.prepareBulk([orderId]));
}
```

### 3. Верифицируйте личность перед выдачей

Всегда проверяйте личность покупателя перед выдачей заказа:

```typescript
if (customerOrderCode !== orderCode) throw new Error('Код другого заказа');
const result = await sdk.inStorePickup.createClientIdentity({
  orderCode,
  passcode: customerPasscode
});

if (!result.ok) throw new Error('Личность не подтверждена');
checkResult(orderId, await sdk.inStorePickup.receiveBulk([orderId]));
```

### 4. Устанавливайте метаданные до подготовки

Установите обязательные коды в статусе `confirm`. Перед `prepareBulk()` проверьте решения WB по каждому коду. Пример оставляет заказы с маркировкой на проверку.

```typescript
const { orders } = await sdk.inStorePickup.getOrdersNew();

for (const order of orders ?? []) {
  const orderId = order.id;
  if (orderId === undefined) continue;
  checkResult(orderId, await sdk.inStorePickup.confirmBulk([orderId]));

  if (order.requiredMeta?.length) {
    if (!order.article) continue;
    if (order.requiredMeta.includes('imei')) {
      const imei = getImeiFromInventory(order.article);
      checkResult(orderId, await sdk.inStorePickup.setImeiBulk({ orders: [{ orderId, imei }] }));
    }
    if (order.requiredMeta.includes('sgtin')) {
      const sgtins = getSgtinsFromInventory(order.article);
      checkResult(orderId, await sdk.inStorePickup.setSgtinBulk({ orders: [{ orderId, sgtins }] }));
    }
    const check = await sdk.inStorePickup.checkMetaValidation([orderId]);
    const row = check.orders.find(item => item.orderId === orderId);
    if (!row || row.isError) throw new Error('Не удалось проверить маркировку');
    for (const { key, decision } of row.metaDetails) console.log(key, decision);
    continue;
  }

  checkResult(orderId, await sdk.inStorePickup.prepareBulk([orderId]));
}
```

### 5. Используйте пагинацию для исторических заказов

```typescript
const now = Math.floor(Date.now() / 1000);
const sevenDaysAgo = now - 7 * 24 * 60 * 60;

let allOrders = [];
let next = 0;

do {
  const result = await sdk.inStorePickup.getClickCollectOrders({
    limit: 1000,
    next,
    dateFrom: sevenDaysAgo,
    dateTo: now
  });

  allOrders.push(...(result.orders ?? []));
  next = result.next ?? 0;
} while (next > 0);

console.log(`Всего выполненных заказов на самовывоз: ${allOrders.length}`);
```

## Связанные ресурсы

- [Справочник API: InStorePickupModule](/api/classes/InStorePickupModule)
- [Справочник модуля самовывоза](/modules/in-store-pickup)
- [Официальное API WB Click-and-Collect](https://dev.wildberries.ru/openapi/orders-click-collect)

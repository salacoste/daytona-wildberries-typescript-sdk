# Учебное руководство 2: Рабочий процесс выполнения заказов

Узнайте, как обрабатывать заказы клиентов и управлять операциями выполнения.

## Что вы создадите

Полный скрипт выполнения заказов, который:
- Получает новые заказы клиентов (сборочные задания FBS)
- Проверяет детали заказа, обязательные метаданные и остатки
- Подтверждает заказы, добавляя их в поставку
- Печатает стикеры заказов и передаёт поставку в доставку

**Время выполнения:** 45 минут
**Сложность:** Средний уровень

---

## Цели обучения

К концу этого руководства вы сможете:
- ✅ Понимать разницу между моделями FBS и FBW
- ✅ Получать новые заказы и историю заказов
- ✅ Проводить заказы по реальным статусам FBS
- ✅ Генерировать стикеры заказов и QR-код поставки
- ✅ Корректно обрабатывать ошибки выполнения заказов

---

## Предварительные требования

Перед началом убедитесь, что у вас есть:
- ✅ Установленный Node.js ≥ 20.0.0
- ✅ API ключ Wildberries с категорией **Маркетплейс**
- ✅ Установленный SDK (`npm install daytona-wildberries-typescript-sdk`)
- ✅ Пройденное [Руководство по быстрому старту](../quickstart.md)
- ✅ Базовое понимание процессов выполнения заказов

> ⚠️ **Это руководство работает с реальными заказами.** Добавление заказов в поставку, отмена заказов и передача поставки в доставку меняют состояние настоящих заказов покупателей, и это нельзя отменить. Сначала попробуйте шаги, которые только читают данные, а шаги с записью запускайте только для заказов, которые вы действительно собираетесь отгрузить.

---

## Введение

Выполнение заказов - сердце операций электронной коммерции. Wildberries поддерживает две модели выполнения:

### FBS (Fulfillment by Seller — продажа со склада продавца)
- **Вы** храните товар на своём складе
- **Вы** собираете заказы, маркируете их и привозите в Wildberries
- **Вы** объединяете заказы в поставки
- **Больше контроля** над запасами и клиентским опытом

### FBW (Fulfillment by Wildberries — продажа со склада Wildberries)
- **Wildberries** хранит товар и отгружает заказы
- **Wildberries** управляет возвратами
- **Меньше контроля**, но проще операции
- **Фокус** на закупке товаров и маркетинге

**Это руководство фокусируется на FBS** (наиболее распространено для новых продавцов). Поставки FBW описаны в [руководстве по началу работы с FBW](../../guides/orders-fbw-getting-started.md).

---

## Понимание статусов заказа

У каждого заказа FBS (сборочного задания) два статуса:

- **`supplierStatus`** — статус на стороне продавца, который вы меняете через API
- **`wbStatus`** — статус на стороне Wildberries, показывающий, что происходит после передачи заказа

Статусы на стороне продавца:

```
┌─────────┐
│   new   │ ← Новый заказ, ожидает сборки
└────┬────┘
     │  sdk.ordersFBS.addOrdersToSupply()
     ▼
┌─────────────┐
│   confirm   │ ← На сборке: заказ в открытой поставке
└──────┬──────┘
       │  sdk.ordersFBS.updateSuppliesDeliver()
       ▼
┌────────────┐
│  complete  │ ← В доставке: поставка передана в Wildberries
└────────────┘

    ИЛИ

┌───────────┐
│  cancel   │ ← Отменён продавцом: sdk.ordersFBS.updateOrdersCancel()
└───────────┘
```

После передачи заказа следите за `wbStatus`: `waiting` (в обработке Wildberries), `sorted`, `ready_for_pickup`, `sold` (получен покупателем), `canceled`, `canceled_by_client`, `declined_by_client`, `defect`, `postponed_delivery`, а для трансграничных заказов — `delivering_by_carrier`.

**Важно:** Статусы меняются только вперёд. Вернуть заказ в `new` нельзя, а после передачи поставки в доставку добавить в неё заказы уже не получится.

---

## Шаг 1: Получение ожидающих заказов (10 минут)

Получим все заказы, которые нужно обработать.

### Списки заказов

SDK даёт два способа получить заказы FBS:
- **`sdk.ordersFBS.getOrdersNew()`** — все новые заказы, ожидающие сборки
- **`sdk.ordersFBS.orders({ limit, next, dateFrom, dateTo })`** — история заказов за период с пагинацией

Цены в заказах — целые числа, **умноженные на 100** (например, `price: 149900` означает 1 499,00).

### Пример кода

Создайте файл `order-fulfillment.ts`:

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

async function listNewOrders() {
  const response = await sdk.ordersFBS.getOrdersNew();
  const orders = response.orders ?? [];

  console.log(`Найдено новых заказов: ${orders.length}\n`);

  for (const order of orders) {
    console.log(`Заказ ${order.id}`);
    console.log(`  - Артикул: ${order.article} (nmID ${order.nmId})`);
    console.log(`  - Создан: ${order.createdAt}`);
    console.log(`  - Цена: ${(order.price ?? 0) / 100}`);
    console.log(`  - Склад продавца: ${order.warehouseId}`);
    console.log(`  - Обязательные метаданные: ${order.requiredMeta?.join(', ') || 'нет'}`);
  }

  return orders;
}

listNewOrders().catch(console.error);
```

### Ожидаемый вывод

Значения ниже приведены для примера.

```
Найдено новых заказов: 2

Заказ 1234567
  - Артикул: TB-PHONE-PRO15-BLK (nmID 123456789)
  - Создан: 2026-12-24T09:15:00Z
  - Цена: 1499
  - Склад продавца: 100001
  - Обязательные метаданные: нет

Заказ 1234568
  - Артикул: TB-PHONE-PRO15-BLK (nmID 123456789)
  - Создан: 2026-12-24T09:42:00Z
  - Цена: 1499
  - Склад продавца: 100001
  - Обязательные метаданные: imei
```

### Фильтрация по диапазону дат

Чтобы получить заказы за период (включая уже не новые), используйте `sdk.ordersFBS.orders()`. Даты — Unix-время в секундах; для первой страницы передайте `next: 0`, для следующих — значение `next` из ответа.

```typescript
async function getOrdersByDateRange(startDate: Date, endDate: Date) {
  const allOrders = [];
  let next = 0;

  while (true) {
    const page = await sdk.ordersFBS.orders({
      limit: 1000,
      next,
      dateFrom: Math.floor(startDate.getTime() / 1000),
      dateTo: Math.floor(endDate.getTime() / 1000)
    });

    const orders = page.orders ?? [];
    allOrders.push(...orders);

    if (orders.length < 1000 || !page.next) break;
    next = page.next;
  }

  console.log(`Найдено заказов с ${startDate.toISOString()} по ${endDate.toISOString()}: ${allOrders.length}`);
  return allOrders;
}

// Заказы за последние 7 дней
const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
await getOrdersByDateRange(weekAgo, new Date());
```

---

## Шаг 2: Получение деталей заказа (10 минут)

Перед сборкой заказа проверьте его текущий статус и метаданные, которые требует Wildberries.

### Структура деталей заказа

Объекты из `getOrdersNew()` уже содержат основные данные:
- **Товар:** `nmId`, `chrtId` (размер), `article` (ваш артикул), `skus` (баркоды)
- **Цены:** `price`, `finalPrice`, `salePrice` (все умножены на 100), `currencyCode`
- **Логистика:** `warehouseId` (ваш склад), `cargoType`, `offices`, `ddate`
- **Требования:** `requiredMeta` — метаданные, которые нужно заполнить до передачи заказа (например, `imei`, `uin`, `gtin`, `sgtin`)

Ещё два запроса показывают текущее состояние:
- **`sdk.ordersFBS.getOrderStatuses({ orders })`** — `supplierStatus`, `wbStatus` и `isCancellable` для до 100 заказов
- **`sdk.ordersFBS.getOrdersMetaBulk({ orders })`** — значения метаданных и результат их проверки (`decision`) для до 100 заказов

### Пример кода

```typescript
async function getOrderDetails(orderIds: number[]) {
  const [statuses, meta] = await Promise.all([
    sdk.ordersFBS.getOrderStatuses({ orders: orderIds }),
    sdk.ordersFBS.getOrdersMetaBulk({ orders: orderIds })
  ]);

  for (const status of statuses.orders ?? []) {
    console.log(`Заказ ${status.id}`);
    console.log(`  - Статус продавца: ${status.supplierStatus}`);
    console.log(`  - Статус Wildberries: ${status.wbStatus}`);
    console.log(`  - Можно отменить: ${status.isCancellable ? 'да' : 'нет'}`);

    const details = meta.orders?.find(m => m.id === status.id)?.metaDetails ?? [];
    for (const item of details) {
      console.log(`  - Метаданные ${item.key}: ${item.value || '(пусто)'} [${item.decision}]`);
    }
  }
}

await getOrderDetails([1234567, 1234568]);
```

### Ожидаемый вывод

```
Заказ 1234567
  - Статус продавца: new
  - Статус Wildberries: waiting
  - Можно отменить: да

Заказ 1234568
  - Статус продавца: new
  - Статус Wildberries: waiting
  - Можно отменить: да
  - Метаданные imei: (пусто) [required]
```

### Заполнение обязательных метаданных

Метаданные с `decision: 'required'` нужно заполнить до передачи поставки, иначе `updateSuppliesDeliver()` завершится ошибкой `MetaValidationFailError`. Например, укажите IMEI:

```typescript
await sdk.ordersFBS.updateMetaImei(1234568, { imei: '123456789012345' });
```

Для других ключей есть свои методы: `updateMetaUin()`, `updateMetaGtin()`, `updateMetaSgtin()`, `updateMetaExpiration()`, `setCustomsDeclaration()`. Подробнее — в [руководстве по кодам маркировки FBS](../../guides/fbs-marking-code-validation.md).

---

## Шаг 3: Обновление статуса заказа (10 минут)

Метода «установить статус» нет. Заказ переходит из `new` в `confirm`, когда вы добавляете его в поставку.

### Допустимые переходы

| Из | В | Как |
|----|---|-----|
| `new` | `confirm` | `sdk.ordersFBS.addOrdersToSupply(supplyId, { orders })` |
| `confirm` | `complete` | `sdk.ordersFBS.updateSuppliesDeliver(supplyId)` — для всей поставки |
| `new` или `confirm` | `cancel` | `sdk.ordersFBS.updateOrdersCancel(orderId)` |

Правила для поставок:
- Поставка получает тип груза первого добавленного в неё заказа
- Заказы с разных складов нельзя объединить в одну поставку
- За один запрос можно добавить до 100 заказов

### Пример кода

```typescript
async function confirmOrders(orderIds: number[]): Promise<string> {
  // 1. Создаём поставку
  const supply = await sdk.ordersFBS.createSupply({ name: `Поставка ${new Date().toISOString().slice(0, 10)}` });
  const supplyId = supply.id!;
  console.log(`Создана поставка ${supplyId}`);

  // 2. Добавляем заказы (переводит их в "confirm"), по 100 за запрос
  for (let i = 0; i < orderIds.length; i += 100) {
    await sdk.ordersFBS.addOrdersToSupply(supplyId, { orders: orderIds.slice(i, i + 100) });
  }
  console.log(`В поставку добавлено заказов: ${orderIds.length}`);

  // 3. Проверяем новый статус
  const statuses = await sdk.ordersFBS.getOrderStatuses({ orders: orderIds.slice(0, 100) });
  for (const status of statuses.orders ?? []) {
    console.log(`  Заказ ${status.id}: ${status.supplierStatus}`);
  }

  return supplyId;
}
```

### Ожидаемый вывод

```
Создана поставка WB-GI-1234567
В поставку добавлено заказов: 2
  Заказ 1234567: confirm
  Заказ 1234568: confirm
```

### Отмена заказов

Если вы не можете выполнить заказ, отмените его. Сначала проверьте `isCancellable`, чтобы не отправлять заведомо неудачный запрос.

> ⚠️ Отмена отменяет реальный заказ покупателя. Отмена заказов продавцом может привести к штрафам; заказы с `isZeroOrder: true` (оформленные, когда у вас был нулевой остаток) можно отменить без штрафа.

```typescript
async function cancelOrder(orderId: number) {
  const statuses = await sdk.ordersFBS.getOrderStatuses({ orders: [orderId] });
  const status = statuses.orders?.[0];

  if (!status?.isCancellable) {
    console.log(`Заказ ${orderId} уже нельзя отменить (статус: ${status?.supplierStatus})`);
    return;
  }

  await sdk.ordersFBS.updateOrdersCancel(orderId);
  console.log(`Заказ ${orderId} отменён`);
}
```

---

## Шаг 4: Создание транспортной этикетки (10 минут)

Каждому заказу нужен стикер, а поставке — QR-код, с которым вы привозите её в Wildberries.

### Процесс создания этикеток

1. **Стикеры заказов:** `sdk.ordersFBS.createOrdersSticker()` — только для заказов в статусе `confirm`, до 100 заказов за запрос. Форматы: `svg`, `zplv`, `zplh`, `png`; размеры 58x40 или 40x30 мм
2. **Короба (если требуются):** если поставка отгружается на ПВЗ, добавьте короба через `sdk.ordersFBS.createSuppliesTrbx(supplyId, { amount })`
3. **Передача:** `sdk.ordersFBS.updateSuppliesDeliver(supplyId)` закрывает поставку и переводит её заказы в `complete`
4. **QR-код поставки:** `sdk.ordersFBS.getSuppliesBarcode(supplyId, { type })` — доступен только после передачи поставки в доставку

### Пример кода

```typescript
import { writeFileSync } from 'node:fs';

async function printStickers(orderIds: number[]) {
  const result = await sdk.ordersFBS.createOrdersSticker(
    { type: 'png', width: 58, height: 40 },
    { orders: orderIds }
  );

  for (const sticker of result.stickers ?? []) {
    if (!sticker.file) continue;
    // Файл стикера закодирован в base64
    writeFileSync(`sticker-${sticker.orderId}.png`, Buffer.from(sticker.file, 'base64'));
    console.log(`Стикер заказа ${sticker.orderId}: ${sticker.partA} ${sticker.partB} (баркод ${sticker.barcode})`);
  }
}

async function handOverSupply(supplyId: string) {
  // ⚠️ Закрывает поставку; добавить в неё заказы больше нельзя
  await sdk.ordersFBS.updateSuppliesDeliver(supplyId);
  console.log(`Поставка ${supplyId} передана в доставку`);

  const qr = await sdk.ordersFBS.getSuppliesBarcode(supplyId, { type: 'png' });
  if (qr.file) {
    writeFileSync(`supply-${supplyId}.png`, Buffer.from(qr.file, 'base64'));
  }
  console.log(`QR-код поставки: ${qr.barcode}`);
}
```

### Ожидаемый вывод

```
Стикер заказа 1234567: 123456 7890 (баркод *AbCd1234)
Стикер заказа 1234568: 123456 7891 (баркод *AbCd1235)
Поставка WB-GI-1234567 передана в доставку
QR-код поставки: WB-GI-1234567
```

### Пакетная генерация этикеток

Один запрос стикеров принимает до 100 заказов, поэтому большие списки разбивайте на пачки:

```typescript
async function generateStickersInBatches(orderIds: number[]) {
  const stickers = [];

  for (let i = 0; i < orderIds.length; i += 100) {
    const result = await sdk.ordersFBS.createOrdersSticker(
      { type: 'zplv', width: 58, height: 40 },
      { orders: orderIds.slice(i, i + 100) }
    );
    stickers.push(...(result.stickers ?? []));
  }

  console.log(`Сгенерировано стикеров: ${stickers.length}`);
  return stickers;
}
```

---

## Полный пример

Вот полный рабочий код, объединяющий все шаги:

```typescript
import { WildberriesSDK, MetaValidationFailError } from 'daytona-wildberries-typescript-sdk';
import { writeFileSync } from 'node:fs';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

async function fulfillOrders() {
  // Шаг 1: Получаем новые заказы
  console.log('Шаг 1: Получение новых заказов...');
  const { orders = [] } = await sdk.ordersFBS.getOrdersNew();
  console.log(`✓ Найдено новых заказов: ${orders.length}\n`);
  if (orders.length === 0) return;

  // Заказы с разных складов нельзя объединить в поставку: берём один склад
  const warehouseId = orders[0].warehouseId;
  const batch = orders.filter(o => o.warehouseId === warehouseId).slice(0, 100);
  const orderIds = batch.map(o => o.id!);

  // Шаг 2: Проверяем обязательные метаданные
  console.log('Шаг 2: Проверка метаданных...');
  const meta = await sdk.ordersFBS.getOrdersMetaBulk({ orders: orderIds });
  const missing = (meta.orders ?? []).filter(m =>
    m.metaDetails?.some(d => d.decision === 'required' || d.decision === 'invalid')
  );
  if (missing.length > 0) {
    console.log(`Сначала заполните метаданные для заказов: ${missing.map(m => m.id).join(', ')}`);
    return;
  }
  console.log('✓ Метаданные заполнены\n');

  // Шаг 3: Создаём поставку и добавляем заказы (new -> confirm)
  console.log('Шаг 3: Подтверждение заказов...');
  const supply = await sdk.ordersFBS.createSupply({ name: `Поставка ${new Date().toISOString().slice(0, 10)}` });
  const supplyId = supply.id!;
  await sdk.ordersFBS.addOrdersToSupply(supplyId, { orders: orderIds });
  console.log(`✓ Заказов добавлено в поставку ${supplyId}: ${orderIds.length}\n`);

  // Шаг 4: Печатаем стикеры
  console.log('Шаг 4: Генерация стикеров...');
  const { stickers = [] } = await sdk.ordersFBS.createOrdersSticker(
    { type: 'png', width: 58, height: 40 },
    { orders: orderIds }
  );
  for (const sticker of stickers) {
    if (sticker.file) {
      writeFileSync(`sticker-${sticker.orderId}.png`, Buffer.from(sticker.file, 'base64'));
    }
  }
  console.log(`✓ Сохранено стикеров: ${stickers.length}\n`);

  // Шаг 5: Передаём поставку (confirm -> complete). ⚠️ Отменить нельзя.
  console.log('Шаг 5: Передача поставки...');
  try {
    await sdk.ordersFBS.updateSuppliesDeliver(supplyId);
  } catch (error) {
    if (error instanceof MetaValidationFailError) {
      error.metaDetails.forEach(d => console.log(`  ${d.key}: ${d.decision}`));
    }
    throw error;
  }
  const qr = await sdk.ordersFBS.getSuppliesBarcode(supplyId, { type: 'png' });
  if (qr.file) writeFileSync(`supply-${supplyId}.png`, Buffer.from(qr.file, 'base64'));
  console.log(`✓ Поставка передана, QR-код сохранён\n`);

  console.log('🎉 Выполнение заказов завершено!');
}

fulfillOrders().catch(error => {
  console.error('❌ Ошибка выполнения:', error instanceof Error ? error.message : error);
  process.exit(1);
});
```

### Запуск

```bash
# Установите API ключ
export WB_API_KEY='ваш_api_ключ'

# Запустите скрипт
npx tsx order-fulfillment.ts
```

### Ожидаемый вывод

```
Шаг 1: Получение новых заказов...
✓ Найдено новых заказов: 2

Шаг 2: Проверка метаданных...
✓ Метаданные заполнены

Шаг 3: Подтверждение заказов...
✓ Заказов добавлено в поставку WB-GI-1234567: 2

Шаг 4: Генерация стикеров...
✓ Сохранено стикеров: 2

Шаг 5: Передача поставки...
✓ Поставка передана, QR-код сохранён

🎉 Выполнение заказов завершено!
```

---

## Обработка ошибок

### Проверка статуса заказа

Проверяйте статус до действия над заказом, а не полагайтесь на ошибку:

```typescript
async function ensureStatus(orderId: number, expected: 'new' | 'confirm') {
  const statuses = await sdk.ordersFBS.getOrderStatuses({ orders: [orderId] });
  const current = statuses.orders?.[0]?.supplierStatus;

  if (current !== expected) {
    throw new Error(`Заказ ${orderId} в статусе "${current}", ожидался "${expected}"`);
  }
}
```

Запрос, отклонённый с конфликтом `409`, засчитывается в лимит как 10 запросов, поэтому предварительная проверка дешевле неудачного вызова.

### Обработка отсутствия товара

Перед подтверждением заказа проверьте, что размер есть в наличии на вашем складе, через `sdk.products.getStocks()`:

```typescript
type NewOrder = NonNullable<Awaited<ReturnType<typeof sdk.ordersFBS.getOrdersNew>>['orders']>[number];

async function hasStock(order: NewOrder): Promise<boolean> {
  if (!order.warehouseId || !order.chrtId) return false;

  const result = await sdk.products.getStocks(order.warehouseId, { chrtIds: [order.chrtId] });
  const amount = result.stocks?.find(s => s.chrtId === order.chrtId)?.amount ?? 0;
  return amount > 0;
}

async function processOrder(order: NewOrder, supplyId: string) {
  if (await hasStock(order)) {
    await sdk.ordersFBS.addOrdersToSupply(supplyId, { orders: [order.id!] });
    return;
  }

  // Не отменяйте автоматически: решайте по каждому заказу. Заказы с isZeroOrder
  // можно отменить без штрафа.
  console.warn(`Заказ ${order.id}: нет остатка для chrtID ${order.chrtId}` +
    (order.isZeroOrder ? ' (заказ при нулевом остатке, можно отменить без штрафа)' : ''));
}
```

Отменяйте заказ только после решения человека, через `sdk.ordersFBS.updateOrdersCancel(order.id!)`.

---

## Устранение неполадок

### Распространенные проблемы

**Проблема: "Не удаётся добавить заказ в поставку"**
- **Причина:** Заказ уже не в статусе `new`, или он с другого склада либо с другим типом груза, чем поставка
- **Решение:** Проверьте `getOrderStatuses()` и группируйте заказы по `warehouseId` и `cargoType` до создания поставок

**Проблема: "Не удаётся получить стикеры"**
- **Причина:** Стикеры доступны только для заказов в статусе `confirm`; `409` также может означать, что не приложена обязательная таможенная декларация (`CustomsDeclarationIsRequiredError`)
- **Решение:** Сначала добавьте заказ в поставку; при необходимости приложите декларацию через `setCustomsDeclaration()`

**Проблема: "Поставку не удаётся передать в доставку"**
- **Причина:** Не заполнены обязательные метаданные (`MetaValidationFailError`), поставка пуста, в поставке на ПВЗ нет коробов (`SupplyNeedBoxes`) или для доставки транспортной компанией не указан идентификатор ЭТрН (`WaybillRequired`)
- **Решение:** Заполните метаданные, добавьте короба через `createSuppliesTrbx()` или укажите ЭТрН через `updateSuppliesWaybill()`

**Проблема: "Превышен лимит запросов"**
- **Причина:** Методы FBS делят общий лимит 300 запросов в минуту; каждый `409` засчитывается как 10 запросов
- **Решение:** SDK ставит запросы в очередь и автоматически повторяет ответы `429`; используйте пакетные методы (100 заказов за запрос)

---

## Лучшие практики

### 1. Всегда проверяйте переходы статусов

```typescript
const { orders = [] } = await sdk.ordersFBS.getOrderStatuses({ orders: orderIds });
const ready = orders.filter(o => o.supplierStatus === 'new').map(o => o.id!);

if (ready.length > 0) {
  await sdk.ordersFBS.addOrdersToSupply(supplyId, { orders: ready });
}
```

### 2. Корректно обрабатывайте таймауты

```typescript
import { NetworkError } from 'daytona-wildberries-typescript-sdk';

try {
  await sdk.ordersFBS.addOrdersToSupply(supplyId, { orders: orderIds });
} catch (error) {
  if (error instanceof NetworkError) {
    // Запросы на запись не повторяются автоматически после сетевого сбоя.
    // Проверьте, прошёл ли запрос, прежде чем отправлять его снова.
    const { orders = [] } = await sdk.ordersFBS.getOrderStatuses({ orders: orderIds });
    const notAdded = orders.filter(o => o.supplierStatus === 'new').map(o => o.id!);
    if (notAdded.length > 0) {
      await sdk.ordersFBS.addOrdersToSupply(supplyId, { orders: notAdded });
    }
  } else {
    throw error;
  }
}
```

### 3. Логируйте все изменения статусов

```typescript
async function logStatuses(orderIds: number[], action: string) {
  const { orders = [] } = await sdk.ordersFBS.getOrderStatuses({ orders: orderIds });

  for (const order of orders) {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      action,
      orderId: order.id,
      supplierStatus: order.supplierStatus,
      wbStatus: order.wbStatus
    }));
  }
}

await logStatuses(orderIds, 'added-to-supply');
```

---

## Следующие шаги

Отличная работа! Теперь вы понимаете процессы выполнения заказов. Продолжайте обучение:

1. **[Учебное руководство 3: Панель аналитики](./analytics-dashboard.md)** - Отслеживайте эффективность заказов
2. **[Учебное руководство 4: Мульти-модульная интеграция](./multi-module-integration.md)** - Соединение товаров, заказов и финансов
3. **[Руководство по лучшим практикам](../../guides/best-practices.md)** - Паттерны для production
4. **[Справочник API](../../api/)** - Полная документация модуля заказов

---

## Ключевые выводы

✅ FBS означает, что вы сами собираете заказы и привозите их в Wildberries
✅ Статусы продавца: `new` → `confirm` → `complete` или `cancel`
✅ Заказы подтверждаются добавлением в поставку
✅ Стикеры доступны только для заказов в статусе `confirm`
✅ Проверяйте остатки и обязательные метаданные до подтверждения заказов
✅ Логируйте все изменения статусов для аудита
✅ SDK автоматически соблюдает лимиты и повторяет запросы

---

[← Назад к Началу работы](../index.md) | [Предыдущее руководство: Каталог товаров ←](./product-catalog-sync.md) | [English Version](../../../getting-started/tutorials/order-fulfillment.md)

---
title: Мультимодульная интеграция
description: Создавайте полноценные e-commerce рабочие процессы, интегрируя модули товаров, заказов, финансов и аналитики вместе
layout: doc
---

# Учебное руководство 4: Мультимодульная интеграция

Узнайте, как создавать полноценные e-commerce рабочие процессы, интегрируя несколько модулей SDK вместе.

## Что вы создадите

Полноценную e-commerce интеграцию, которая:
- Создаёт карточку товара и задаёт остатки на вашем складе
- Обрабатывает заказы покупателей на этот товар по схеме FBS
- Проверяет баланс и находит заказ в отчёте о продажах
- Получает аналитику воронки продаж по товару

**Время выполнения:** 60 минут
**Сложность:** Продвинутый уровень

---

## Цели обучения

К концу этого руководства вы сможете:
- ✅ Проектировать процессы, охватывающие несколько модулей SDK
- ✅ Координировать товары, заказы и финансы в одной системе
- ✅ Строить сквозную автоматизацию e-commerce
- ✅ Обрабатывать ошибки на стыке модулей
- ✅ Применять паттерны интеграции, готовые к production

---

## Предварительные требования

Перед началом убедитесь, что у вас есть:
- ✅ Установленный Node.js ≥ 20.0.0
- ✅ API ключ Wildberries с категориями **Контент**, **Маркетплейс**, **Финансы** и **Аналитика**. Для финансовых отчётов нужен персональный или сервисный токен
- ✅ Установленный SDK (`npm install daytona-wildberries-typescript-sdk`)
- ✅ Пройденные предыдущие руководства (1-3)
- ✅ Понимание async/await и Promise

> ⚠️ **Это руководство вносит изменения в ваш реальный кабинет продавца.** Оно создаёт настоящую карточку товара, задаёт реальные остатки (после установки цены товар становится доступен покупателям), а также подтверждает и передаёт в доставку настоящие заказы покупателей. Используйте тестовые данные, которые не жалко удалить, и проверяйте каждую запись перед запуском.

---

## Введение

Реальные e-commerce системы требуют совместной работы нескольких модулей. Это руководство демонстрирует:

### Полный поток

```
Создание товара → Настройка остатков → Обработка заказов → Отгрузка → Финансовая сверка → Аналитика
```

### Почему важна мультимодульная интеграция

- **Согласованность данных:** Остатки, заказы и финансы остаются синхронизированными
- **Автоматизация:** Меньше ручной работы за счёт связывания операций
- **Бизнес-аналитика:** Объединение данных из разных источников
- **Восстановление после ошибок:** Корректная обработка сбоев на границах модулей

**Это руководство строит полный процесс от товара до оплаты.**

---

## Обзор архитектуры

### Проектирование системы

```
┌─────────────────────────────────────────────────────┐
│              E-Commerce интеграция                   │
└─────────────────────────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Товары     │ │    Заказы    │ │   Финансы    │
│   Модуль     │ │   Модуль     │ │   Модуль     │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘
       │                │                │
       └────────────────┼────────────────┘
                        │
                        ▼
                ┌──────────────┐
                │  Аналитика   │
                │   Модуль     │
                └──────────────┘
```

### Поток данных

1. **Товар создан** → `sdk.products` создаёт карточку; вы задаёте остатки по размеру (`chrtID`) на своём складе
2. **Заказ оформлен** → Покупатель оформляет заказ; он появляется в `sdk.ordersFBS.getOrdersNew()`
3. **Заказ выполнен** → Вы добавляете заказ в поставку, печатаете стикер и передаёте поставку
4. **Оплата обработана** → После продажи заказ появляется в отчёте о продажах (`sdk.finances`)
5. **Аналитика обновлена** → Просмотры, корзины и заказы карточки появляются в `sdk.analytics`

Заказы создают покупатели, а не ваш код. Если за время запуска заказов на новый товар не поступило, шагам заказов и финансов просто пока нечего обрабатывать.

---

## Шаг 1: Создание товара и учёт остатков (15 минут)

Создайте карточку, найдите свой склад FBS и задайте остаток для размера карточки.

### Пример кода

Создайте файл `integration.ts`:

```typescript
import { WildberriesSDK, WITH_PHOTO_FILTER } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

const SUBJECT_ID = 101;                   // subjectID из Руководства 1
const VENDOR_CODE = 'TB-PHONE-PRO15-BLK'; // ваш артикул

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Общее состояние процесса (для отчёта и отката)
const workflowState: {
  nmId?: number;
  chrtId?: number;
  warehouseId?: number;
  previousStock?: number;
  orderIds: number[];
  supplyId?: string;
} = { orderIds: [] };

async function createProductWithInventory() {
  console.log('Шаг 1: Создание товара с остатками\n');

  // 1.1: Создаём карточку
  const barcodes = await sdk.products.createContentBarcode({ count: 1 });
  const upload = await sdk.products.createCardsUpload([{
    subjectID: SUBJECT_ID,
    variants: [{
      vendorCode: VENDOR_CODE,
      brand: 'TechBrand',
      title: 'Смартфон TechBrand Pro 15',
      description: 'Смартфон с экраном 6,5" и памятью 128 ГБ',
      dimensions: { length: 18, width: 10, height: 5, weightBrutto: 0.4 },
      characteristics: [{ id: 14177449, value: ['черный'] }],
      sizes: [{ price: 59999, skus: barcodes.data ?? [] }]
    }]
  }]);
  if (upload.error) throw new Error(`Загрузка карточки отклонена: ${upload.errorText}`);

  // 1.2: Ждём, пока Wildberries создаст карточку (до 30 минут)
  for (let i = 0; i < 60 && !workflowState.nmId; i++) {
    const list = await sdk.products.getCardsList({
      settings: {
        filter: { textSearch: VENDOR_CODE, withPhoto: WITH_PHOTO_FILTER.ALL },
        cursor: { limit: 10 }
      }
    });
    const card = list.cards?.find(c => c.vendorCode === VENDOR_CODE);
    if (card?.nmID) {
      workflowState.nmId = card.nmID;
      workflowState.chrtId = card.sizes?.[0]?.chrtID;
    } else {
      await sleep(30_000);
    }
  }
  if (!workflowState.nmId || !workflowState.chrtId) {
    throw new Error('Карточка ещё не создана - проверьте sdk.products.createErrorList()');
  }
  console.log(`✓ Товар создан: nmID ${workflowState.nmId}, chrtID ${workflowState.chrtId}`);

  // 1.3: Находим склад FBS (deliveryType 1 = доставка на склад Wildberries)
  const warehouses = await sdk.products.warehouses();
  const warehouse = warehouses.find(w => w.deliveryType === 1 && !w.isDeleting);
  if (!warehouse?.id) throw new Error('Склад FBS не найден - создайте его в личном кабинете');
  workflowState.warehouseId = warehouse.id;
  console.log(`✓ Склад: ${warehouse.name} (ID ${warehouse.id})`);

  // 1.4: Запоминаем текущий остаток (для отката) и задаём новый
  const before = await sdk.products.getStocks(warehouse.id, { chrtIds: [workflowState.chrtId] });
  workflowState.previousStock = before.stocks?.[0]?.amount ?? 0;

  // ⚠️ Задаёт реальный остаток: когда у карточки есть цена, товар можно заказать
  await sdk.products.updateStock(warehouse.id, {
    stocks: [{ chrtId: workflowState.chrtId, amount: 100 }]
  });

  const after = await sdk.products.getStocks(warehouse.id, { chrtIds: [workflowState.chrtId] });
  console.log(`✓ Остаток установлен: ${after.stocks?.[0]?.amount ?? 0} шт.`);

  console.log('\n--- Настройка товара завершена ---\n');
}
```

Установите цену, как показано в [Учебном руководстве 1, Шаг 4](./product-catalog-sync.md) — карточка без цены не продаётся.

### Ожидаемый вывод

Значения ниже приведены для примера.

```
Шаг 1: Создание товара с остатками

✓ Товар создан: nmID 123456789, chrtID 987654321
✓ Склад: Основной склад (ID 100001)
✓ Остаток установлен: 100 шт.

--- Настройка товара завершена ---
```

---

## Шаг 2: Обработка заказа на этот товар (15 минут)

Заберите новые заказы на товар и проведите их по процессу FBS из [Учебного руководства 2](./order-fulfillment.md).

### Пример кода

```typescript
async function processOrdersForProduct() {
  console.log('Шаг 2: Обработка заказов\n');

  // 2.1: Ищем новые заказы на нашу карточку
  const { orders = [] } = await sdk.ordersFBS.getOrdersNew();
  const productOrders = orders.filter(o =>
    o.nmId === workflowState.nmId && o.warehouseId === workflowState.warehouseId
  );

  if (productOrders.length === 0) {
    console.log('ℹ️  Новых заказов на этот товар пока нет. Заказы оформляют покупатели;');
    console.log('   запустите этот шаг позже.\n');
    return;
  }
  workflowState.orderIds = productOrders.map(o => o.id!);
  console.log(`✓ Найдено новых заказов: ${productOrders.length} (${workflowState.orderIds.join(', ')})`);

  // 2.2: Создаём поставку и добавляем заказы (new -> confirm)
  const supply = await sdk.ordersFBS.createSupply({ name: `Поставка ${VENDOR_CODE}` });
  workflowState.supplyId = supply.id!;
  await sdk.ordersFBS.addOrdersToSupply(workflowState.supplyId, { orders: workflowState.orderIds });
  console.log(`✓ Заказы добавлены в поставку ${workflowState.supplyId}`);

  // 2.3: Печатаем стикеры (доступны в статусе "confirm")
  const { stickers = [] } = await sdk.ordersFBS.createOrdersSticker(
    { type: 'png', width: 58, height: 40 },
    { orders: workflowState.orderIds }
  );
  console.log(`✓ Сгенерировано стикеров: ${stickers.length}`);

  // 2.4: Передаём поставку (confirm -> complete). ⚠️ Отменить нельзя.
  await sdk.ordersFBS.updateSuppliesDeliver(workflowState.supplyId);
  const statuses = await sdk.ordersFBS.getOrderStatuses({ orders: workflowState.orderIds });
  for (const status of statuses.orders ?? []) {
    console.log(`  Заказ ${status.id}: ${status.supplierStatus} / ${status.wbStatus}`);
  }

  // 2.5: Сверяем остаток с вашей учётной системой
  const stock = await sdk.products.getStocks(workflowState.warehouseId!, {
    chrtIds: [workflowState.chrtId!]
  });
  console.log(`\nОстаток по данным Wildberries: ${stock.stocks?.[0]?.amount ?? 0} шт.`);
  console.log('Если он расходится с вашей учётной системой, отправьте верное значение через updateStock().');

  console.log('\n--- Обработка заказов завершена ---\n');
}
```

### Ожидаемый вывод

```
Шаг 2: Обработка заказов

✓ Найдено новых заказов: 2 (1234567, 1234568)
✓ Заказы добавлены в поставку WB-GI-1234567
✓ Сгенерировано стикеров: 2
  Заказ 1234567: complete / waiting
  Заказ 1234568: complete / waiting

Остаток по данным Wildberries: 98 шт.
Если он расходится с вашей учётной системой, отправьте верное значение через updateStock().

--- Обработка заказов завершена ---
```

---

## Шаг 3: Проверка оплаты и финансовых отчётов (10 минут)

Проверьте баланс и найдите заказ в детализации отчёта о продажах.

Данные отчётов о продажах не обновляются в реальном времени: заказ попадает в отчёт после того, как продажа зафиксирована, а отчёты формируются по неделям (или по дням с `period: 'daily'`). Для детализации действует лимит 1 запрос в минуту.

### Пример кода

```typescript
import { parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

async function verifyFinancialTransactions() {
  console.log('Шаг 3: Проверка финансовых операций\n');

  // 3.1: Проверяем баланс
  console.log('Проверка баланса...');
  const balance = await sdk.finances.getAccountBalance();
  console.log(`Текущий баланс: ${(balance.current ?? 0).toLocaleString()} ${balance.currency ?? ''}`);
  console.log(`Доступно к выводу: ${(balance.for_withdraw ?? 0).toLocaleString()} ${balance.currency ?? ''}`);

  // 3.2: Ищем заказы в детализации отчёта о продажах (последние 30 дней)
  console.log('\nПолучение строк отчёта о продажах...');
  const dateTo = new Date();
  const dateFrom = new Date(dateTo.getTime() - 30 * 24 * 60 * 60 * 1000);
  const toDate = (d: Date) => d.toISOString().slice(0, 10);

  const rows = await sdk.finances.getSalesReportsDetailed({
    dateFrom: toDate(dateFrom),
    dateTo: toDate(dateTo),
    rrdId: 0
  });
  console.log(`Найдено строк отчёта: ${rows.length}`);

  // orderId в отчёте — это ID сборочного задания FBS
  const orderRows = rows.filter(r => r.orderId !== undefined && workflowState.orderIds.includes(r.orderId));

  if (orderRows.length > 0) {
    console.log('\n✓ Найдены строки отчёта по нашим заказам:');
    for (const row of orderRows) {
      console.log(`  Заказ ${row.orderId}: ${row.docTypeName} / ${row.sellerOperName}`);
      console.log(`    Сумма продажи: ${parseMoneyAmount(row.retailAmount)}`);
      console.log(`    К перечислению продавцу: ${parseMoneyAmount(row.forPay)}`);
      console.log(`    Дата продажи: ${row.saleDt}`);
    }
  } else {
    console.log('\nℹ️  Заказов пока нет в отчёте (они появляются после фиксации продажи)');
  }

  // 3.3: Итоги отчётов за период
  const reports = await sdk.finances.getSalesReportsList({
    dateFrom: toDate(dateFrom),
    dateTo: toDate(dateTo)
  });
  for (const report of reports) {
    console.log(`\nОтчёт ${report.reportId} (${report.dateFrom} - ${report.dateTo})`);
    console.log(`  Сумма продаж: ${parseMoneyAmount(report.retailAmountSum)}`);
    console.log(`  К перечислению: ${parseMoneyAmount(report.forPaySum)}`);
  }

  console.log('\n--- Финансовая проверка завершена ---\n');
  return orderRows;
}
```

Для большого периода получайте детализацию постранично: передавайте `rrdId` последней строки как следующий `rrdId` и повторяйте, пока ответ не станет пустым. См. [руководство по отчёту о реализации](/ru/guides/realization-report.md).

### Ожидаемый вывод

```
Шаг 3: Проверка финансовых операций

Проверка баланса...
Текущий баланс: 125 430 RUB
Доступно к выводу: 98 200 RUB

Получение строк отчёта о продажах...
Найдено строк отчёта: 412

✓ Найдены строки отчёта по нашим заказам:
  Заказ 1234567: Продажа / Продажа
    Сумма продажи: 1499
    К перечислению продавцу: 1274.15
    Дата продажи: 2026-12-20T15:30:00

Отчёт 100000001 (2026-12-14 - 2026-12-20)
  Сумма продаж: 234500
  К перечислению: 199325

--- Финансовая проверка завершена ---
```

---

## Полный пример интеграции

Вот полный процесс с аналитикой, учётом состояния и откатом:

```typescript
import { WildberriesSDK, WITH_PHOTO_FILTER, parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

const SUBJECT_ID = 101;
const VENDOR_CODE = 'TB-PHONE-PRO15-BLK';
const INITIAL_STOCK = 100;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const toDate = (d: Date) => d.toISOString().slice(0, 10);

class ECommerceWorkflow {
  private nmId?: number;
  private chrtId?: number;
  private warehouseId?: number;
  private previousStock?: number;
  private cardCreatedHere = false;
  private orderIds: number[] = [];

  async run() {
    console.log('🚀 Запуск мультимодульного e-commerce процесса\n');

    try {
      await this.setupProduct();
      await this.setupInventory();
      await this.processOrders();
      await this.verifyFinances();
      await this.showAnalytics();

      console.log('🎉 Процесс завершён!');
      console.log({ nmId: this.nmId, warehouseId: this.warehouseId, orders: this.orderIds });
    } catch (error) {
      console.error('❌ Ошибка процесса:', error instanceof Error ? error.message : error);
      await this.rollback();
      process.exit(1);
    }
  }

  // Фаза 1: Товар
  private async setupProduct() {
    console.log('Фаза 1: Настройка товара');
    const barcodes = await sdk.products.createContentBarcode({ count: 1 });
    const upload = await sdk.products.createCardsUpload([{
      subjectID: SUBJECT_ID,
      variants: [{
        vendorCode: VENDOR_CODE,
        brand: 'TechBrand',
        title: 'Смартфон TechBrand Pro 15',
        dimensions: { length: 18, width: 10, height: 5, weightBrutto: 0.4 },
        characteristics: [{ id: 14177449, value: ['черный'] }],
        sizes: [{ price: 59999, skus: barcodes.data ?? [] }]
      }]
    }]);
    if (upload.error) throw new Error(`Загрузка карточки отклонена: ${upload.errorText}`);
    this.cardCreatedHere = true;

    for (let i = 0; i < 60 && !this.nmId; i++) {
      const list = await sdk.products.getCardsList({
        settings: {
          filter: { textSearch: VENDOR_CODE, withPhoto: WITH_PHOTO_FILTER.ALL },
          cursor: { limit: 10 }
        }
      });
      const card = list.cards?.find(c => c.vendorCode === VENDOR_CODE);
      if (card?.nmID) {
        this.nmId = card.nmID;
        this.chrtId = card.sizes?.[0]?.chrtID;
      } else {
        await sleep(30_000);
      }
    }
    if (!this.nmId || !this.chrtId) throw new Error('Карточка ещё не создана');
    console.log(`✓ Товар создан: nmID ${this.nmId}\n`);
  }

  // Фаза 2: Остатки
  private async setupInventory() {
    console.log('Фаза 2: Настройка остатков');
    const warehouses = await sdk.products.warehouses();
    const warehouse = warehouses.find(w => w.deliveryType === 1 && !w.isDeleting);
    if (!warehouse?.id) throw new Error('Склад FBS не найден');
    this.warehouseId = warehouse.id;

    const before = await sdk.products.getStocks(warehouse.id, { chrtIds: [this.chrtId!] });
    this.previousStock = before.stocks?.[0]?.amount ?? 0;

    // ⚠️ Задаёт реальный остаток
    await sdk.products.updateStock(warehouse.id, {
      stocks: [{ chrtId: this.chrtId!, amount: INITIAL_STOCK }]
    });
    console.log(`✓ Остаток ${INITIAL_STOCK} шт. установлен на складе ${warehouse.id}\n`);
  }

  // Фаза 3: Заказы
  private async processOrders() {
    console.log('Фаза 3: Обработка заказов');
    const { orders = [] } = await sdk.ordersFBS.getOrdersNew();
    this.orderIds = orders
      .filter(o => o.nmId === this.nmId && o.warehouseId === this.warehouseId)
      .map(o => o.id!)
      .slice(0, 100);

    if (this.orderIds.length === 0) {
      console.log('ℹ️  Новых заказов на этот товар пока нет\n');
      return;
    }

    const supply = await sdk.ordersFBS.createSupply({ name: `Поставка ${VENDOR_CODE}` });
    await sdk.ordersFBS.addOrdersToSupply(supply.id!, { orders: this.orderIds });
    await sdk.ordersFBS.createOrdersSticker(
      { type: 'png', width: 58, height: 40 },
      { orders: this.orderIds }
    );
    // ⚠️ Передаёт поставку в доставку; отменить нельзя
    await sdk.ordersFBS.updateSuppliesDeliver(supply.id!);
    console.log(`✓ Заказов отгружено в поставке ${supply.id}: ${this.orderIds.length}\n`);
  }

  // Фаза 4: Финансы
  private async verifyFinances() {
    console.log('Фаза 4: Финансовая проверка');
    const balance = await sdk.finances.getAccountBalance();
    console.log(`  Баланс: ${balance.current ?? 0} ${balance.currency ?? ''}`);
    console.log(`  Доступно к выводу: ${balance.for_withdraw ?? 0}`);

    if (this.orderIds.length > 0) {
      const dateTo = new Date();
      const dateFrom = new Date(dateTo.getTime() - 30 * 24 * 60 * 60 * 1000);
      const rows = await sdk.finances.getSalesReportsDetailed({
        dateFrom: toDate(dateFrom),
        dateTo: toDate(dateTo),
        rrdId: 0
      });
      const forPay = rows
        .filter(r => r.orderId !== undefined && this.orderIds.includes(r.orderId))
        .reduce((sum, r) => sum + parseMoneyAmount(r.forPay), 0);
      console.log(`  К перечислению по нашим заказам (на текущий момент): ${forPay}`);
    }
    console.log('✓ Финансовая проверка завершена\n');
  }

  // Фаза 5: Аналитика
  private async showAnalytics() {
    console.log('Фаза 5: Аналитика');
    const end = new Date();
    const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);

    const funnel = await sdk.analytics.getSalesFunnelProducts({
      selectedPeriod: { start: toDate(start), end: toDate(end) },
      nmIds: [this.nmId!]
    });

    const stats = funnel.products?.[0]?.statistic.selected;
    if (stats) {
      console.log(`  Просмотры карточки: ${stats.openCount}`);
      console.log(`  Добавления в корзину: ${stats.cartCount}`);
      console.log(`  Заказы: ${stats.orderCount} (на сумму ${stats.orderSum})`);
      console.log(`  Выкупы: ${stats.buyoutCount}`);
    } else {
      console.log('  Данных аналитики по этой карточке пока нет');
    }
    console.log('');
  }

  // Откат: отменяем то, что изменил этот запуск. Отгруженные заказы откатить нельзя.
  private async rollback() {
    console.log('\n🔄 Откат...');

    if (this.warehouseId && this.chrtId && this.previousStock !== undefined) {
      try {
        await sdk.products.updateStock(this.warehouseId, {
          stocks: [{ chrtId: this.chrtId, amount: this.previousStock }]
        });
        console.log(`✓ Остаток восстановлен: ${this.previousStock}`);
      } catch (error) {
        console.error('Не удалось восстановить остаток:', error);
      }
    }

    if (this.cardCreatedHere && this.nmId && this.orderIds.length === 0) {
      try {
        await sdk.products.createDeleteTrash({ nmIDs: [this.nmId] });
        console.log(`✓ Карточка ${this.nmId} перемещена в корзину`);
      } catch (error) {
        console.error('Не удалось переместить карточку в корзину:', error);
      }
    }
  }
}

new ECommerceWorkflow().run();
```

### Запуск

```bash
# Установите API ключ
export WB_API_KEY='ваш_api_ключ'

# Запустите интеграцию
npx tsx integration.ts
```

---

## Обработка ошибок между модулями

### Паттерн кросс-модульной транзакции

После каждой успешной записи сохраняйте действие для её отмены и при сбое следующего шага выполняйте их в обратном порядке. Добавляйте только те действия, которые действительно можно отменить: остаток можно вернуть, карточку — переместить в корзину, но переданную в доставку поставку откатить нельзя, а отмена заказа покупателя — это бизнес-решение, а не автоматический откат.

```typescript
async function handleCrossModuleTransaction(warehouseId: number, chrtId: number, nmId: number) {
  const rollbackActions: Array<() => Promise<unknown>> = [];

  try {
    // Шаг 1: Задаём остаток, запомнив прежнее значение
    const before = await sdk.products.getStocks(warehouseId, { chrtIds: [chrtId] });
    const previous = before.stocks?.[0]?.amount ?? 0;
    await sdk.products.updateStock(warehouseId, { stocks: [{ chrtId, amount: 100 }] });
    rollbackActions.push(() =>
      sdk.products.updateStock(warehouseId, { stocks: [{ chrtId, amount: previous }] })
    );

    // Шаг 2: Подтверждаем новые заказы на карточку
    const { orders = [] } = await sdk.ordersFBS.getOrdersNew();
    const orderIds = orders
      .filter(o => o.nmId === nmId && o.warehouseId === warehouseId)
      .map(o => o.id!)
      .slice(0, 100);

    if (orderIds.length > 0) {
      const supply = await sdk.ordersFBS.createSupply({ name: 'Поставка интеграции' });
      // Пустую поставку можно удалить; после добавления заказов она остаётся
      rollbackActions.push(() => sdk.ordersFBS.deleteSupply(supply.id!));
      await sdk.ordersFBS.addOrdersToSupply(supply.id!, { orders: orderIds });
      rollbackActions.pop();
    }

    // Всё успешно
    return { success: true, orderIds };

  } catch (error) {
    console.error('Транзакция не удалась, выполняем откат...');

    // Выполняем откат в обратном порядке
    for (const rollback of rollbackActions.reverse()) {
      try {
        await rollback();
      } catch (rollbackError) {
        console.error('Откат не удался:', rollbackError instanceof Error ? rollbackError.message : rollbackError);
      }
    }

    throw error;
  }
}
```

---

## Лучшие практики

### 1. Управление состоянием

```typescript
import { writeFileSync } from 'node:fs';

class WorkflowState {
  private state = new Map<string, unknown>();

  set(key: string, value: unknown) {
    this.state.set(key, value);
    this.persist(); // Сохранение на диск/в базу данных
  }

  get<T>(key: string): T | undefined {
    return this.state.get(key) as T | undefined;
  }

  private persist() {
    writeFileSync('workflow-state.json', JSON.stringify(Object.fromEntries(this.state)));
  }
}
```

Сохраняйте такие ID, как `nmID`, `chrtID`, ID поставки и ID заказов, чтобы перезапущенный процесс продолжил работу, а не создал вторую карточку.

### 2. Логика повторов для критичных операций

SDK уже повторяет запросы на чтение при временных сбоях и любые запросы после ответа `429`. Запросы на запись после сетевого или серверного сбоя он не повторяет (если не включён `retryConfig.retryWrites`), потому что первая попытка могла пройти. Чтение можно оборачивать в повторы свободно; перед повтором записи проверяйте текущее состояние:

```typescript
async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt === maxRetries) throw error;

      console.log(`Попытка ${attempt} не удалась, повторяем...`);
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }

  throw new Error('Сюда выполнение не должно дойти');
}

// Безопасно: запрос на чтение
const balance = await retryOperation(() => sdk.finances.getAccountBalance());
```

### 3. Подробное логирование

```typescript
class WorkflowLogger {
  log(phase: string, message: string, data?: unknown) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${phase}] ${message}`);

    if (data) {
      console.log('  Данные:', JSON.stringify(data, null, 2));
    }

    // Также пишите в файл или сервис мониторинга
  }

  error(phase: string, error: Error, context?: unknown) {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] [${phase}] ОШИБКА: ${error.message}`);

    if (context) {
      console.error('  Контекст:', JSON.stringify(context, null, 2));
    }

    // Отправка в сервис отслеживания ошибок
  }
}
```

---

## Следующие шаги

Поздравляем! Вы освоили мультимодульную интеграцию. Продолжайте обучение:

1. **[Руководство по лучшим практикам](/ru/guides/best-practices.md)** - Готовые к production паттерны
2. **[Настройка производительности](/ru/guides/performance.md)** - Оптимизация для масштаба
3. **[Справочник API](/api/)** - Полная документация SDK
4. **[Примеры](/ru/examples/)** - Больше паттернов интеграции

---

## Ключевые выводы

✅ Мультимодульные процессы требуют тщательной координации
✅ Всегда сохраняйте состояние для восстановления после ошибок
✅ Остаток задаётся по размеру (`chrtID`) и складу; держите его в синхроне со своей системой
✅ Заказы создают покупатели; ваш код их подтверждает и отгружает
✅ Отчёты о продажах подтверждают поступление оплаты, но с задержкой
✅ Аналитика даёт обзор всей воронки
✅ Откатывайте только то, что действительно можно отменить
✅ Логирование критично для отладки сложных процессов

---

[← Назад к Началу работы](/ru/getting-started/index.md) | [Домашняя страница документации](/ru/index.md)

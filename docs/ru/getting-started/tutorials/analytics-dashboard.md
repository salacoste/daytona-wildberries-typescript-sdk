---
title: Панель аналитики
description: Отслеживайте эффективность продаж и анализируйте поведение покупателей - воронка продаж, эффективность в поиске, история остатков и CSV-отчеты
layout: doc
---

# Учебное руководство 3: Панель аналитики

Узнайте, как отслеживать эффективность продаж, анализировать поведение покупателей и принимать решения на основе данных.

## Что вы создадите

Полноценную панель аналитики, которая:
- Получает данные воронки продаж и метрики конверсии
- Анализирует позиции в поиске, видимость и топ поисковых запросов
- Получает историю остатков, оборачиваемость и текущие остатки по складам
- Выгружает CSV-отчет для глубокого анализа

**Ориентировочное время:** 30 минут
**Сложность:** Средний

---

## Цели обучения

По завершении этого учебного руководства вы сможете:
- ✅ Отслеживать метрики воронки продаж (переходы в карточку → корзина → заказы)
- ✅ Анализировать эффективность товаров в поиске
- ✅ Отслеживать текущие остатки и историю остатков
- ✅ Экспортировать данные в CSV для внешнего анализа
- ✅ Принимать бизнес-решения на основе данных

---

## Предварительные требования

Перед началом убедитесь, что у вас есть:
- ✅ Node.js ≥ 20.0.0 установлен
- ✅ API ключ Wildberries с доступом к аналитике
- ✅ SDK установлен (`npm install daytona-wildberries-typescript-sdk`)
- ✅ Завершено [Руководство по быстрому старту](/ru/getting-started/quickstart.md)
- ✅ Существующие товары и данные о продажах

---

## Введение

Аналитика критически важна для понимания эффективности вашего бизнеса. API аналитики продавца Wildberries охватывает:

### Аналитика воронки продаж
- **Переходы в карточку:** Сколько раз покупатели открыли карточки ваших товаров
- **Добавления в корзину:** Сколько раз товары добавили в корзину
- **Заказы:** Сколько товаров заказали и на какую сумму
- **Коэффициент конверсии:** Доля переходов в карточку, завершившихся заказом

### Аналитика поиска
- **Средняя позиция:** Где ваши товары находятся в результатах поиска
- **Видимость:** Вероятность того, что покупатель увидит карточку в поиске
- **Переходы из поиска:** Как часто покупатели открывают карточку из поиска
- **Поисковые запросы:** По каким запросам покупатели приходят к товару

### Аналитика остатков
- **Текущие остатки:** Количество на каждом складе, обновляется раз в 30 минут
- **История остатков:** Оборачиваемость, время отсутствия на складе и упущенные заказы за период
- **Доступность:** Оценка WB для каждого товара (дефицит, баланс, неликвид и т. д.)

**Это учебное руководство показывает, как извлекать и анализировать эти данные.**

---

## Шаг 1: Получение данных о продажах (10 минут)

Давайте начнем с получения метрик воронки продаж для ваших товаров.

### Понимание воронки продаж

Воронка продаж показывает путь покупателя:

```
Переходы в карточку (1000)
    ↓ 25% добавляют в корзину
Добавления в корзину (250)
    ↓ 30% оформляют заказ
Заказы (75)

Коэффициент конверсии: 7.5% (75/1000)
```

### Пример кода

Создайте файл `analytics-dashboard.ts`:

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

async function getSalesData() {
  try {
    // Определение диапазона дат (последние 30 дней)
    const dateTo = new Date();
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - 30);

    console.log(`Получение данных о продажах с ${dateFrom.toISOString().split('T')[0]} по ${dateTo.toISOString().split('T')[0]}\n`);

    // Получение данных воронки продаж (v3 API, SDK v2.7.0+)
    const salesFunnel = await sdk.analytics.getSalesFunnelProducts({
      selectedPeriod: {
        start: dateFrom.toISOString().split('T')[0],
        end: dateTo.toISOString().split('T')[0]
      },
      orderBy: { field: 'orderCount', mode: 'desc' },
      limit: 50,
      offset: 0,
    });

    console.log('=== Воронка продаж (последние 30 дней) ===\n');

    salesFunnel.products?.forEach(item => {
      const product = item.product;
      const stats = item.statistic?.selected;
      console.log(`Товар: ${product.title}`);
      console.log(`  nmId: ${product.nmId}`);
      console.log(`  Переходы в карточку: ${(stats?.openCount ?? 0).toLocaleString()}`);
      console.log(`  Добавлено в корзину: ${(stats?.cartCount ?? 0).toLocaleString()}`);
      console.log(`  Заказы: ${(stats?.orderCount ?? 0).toLocaleString()}`);
      console.log(`  Сумма заказов: ${(stats?.orderSum ?? 0).toLocaleString()} RUB`);
      console.log(`  Средняя цена: ${(stats?.avgPrice ?? 0).toFixed(2)} RUB`);
      console.log('');
    });

    // Расчет итогов
    const totals = (salesFunnel.products ?? []).reduce((acc, item) => {
      const stats = item.statistic?.selected;
      return {
        views: acc.views + (stats?.openCount ?? 0),
        orders: acc.orders + (stats?.orderCount ?? 0),
        revenue: acc.revenue + (stats?.orderSum ?? 0)
      };
    }, { views: 0, orders: 0, revenue: 0 });

    console.log('=== Итоги ===');
    console.log(`  Всего переходов в карточку: ${totals.views.toLocaleString()}`);
    console.log(`  Всего заказов: ${totals.orders.toLocaleString()}`);
    console.log(`  Общая выручка: ${totals.revenue.toLocaleString()} RUB`);
    console.log(`  Общая конверсия: ${totals.views > 0 ? ((totals.orders / totals.views) * 100).toFixed(2) : '0.00'}%`);

    return salesFunnel.products;

  } catch (error) {
    console.error('Ошибка получения данных о продажах:', error instanceof Error ? error.message : error);
    throw error;
  }
}

getSalesData();
```

### Ожидаемый вывод

```
Получение данных о продажах с 2024-09-26 по 2024-10-26

=== Воронка продаж (последние 30 дней) ===

Товар: TechBrand Smartphone Pro 15
  nmId: 12345678
  Переходы в карточку: 15,240
  Добавлено в корзину: 1,829
  Заказы: 427
  Сумма заказов: 1,279,273 RUB
  Средняя цена: 2996.00 RUB

Товар: Phone Case Premium
  nmId: 87654321
  Переходы в карточку: 8,430
  Добавлено в корзину: 952
  Заказы: 312
  Сумма заказов: 155,000 RUB
  Средняя цена: 496.79 RUB

=== Итоги ===
  Всего переходов в карточку: 23,670
  Всего заказов: 739
  Общая выручка: 1,434,273 RUB
  Общая конверсия: 3.12%
```

### Анализ самых успешных товаров

```typescript
async function getTopPerformers() {
  const dateFrom = new Date();
  dateFrom.setDate(dateFrom.getDate() - 30);

  const salesFunnel = await sdk.analytics.getSalesFunnelProducts({
    selectedPeriod: {
      start: dateFrom.toISOString().split('T')[0],
      end: new Date().toISOString().split('T')[0]
    },
    orderBy: { field: 'orderSum', mode: 'desc' },
    limit: 50,
    offset: 0,
  });

  const products = salesFunnel.products ?? [];

  // Сортировка по сумме заказов (выручке)
  const topByRevenue = [...products]
    .sort((a, b) => (b.statistic?.selected?.orderSum ?? 0) - (a.statistic?.selected?.orderSum ?? 0))
    .slice(0, 5);

  console.log('Топ-5 товаров по выручке:\n');
  topByRevenue.forEach((item, i) => {
    const stats = item.statistic?.selected;
    console.log(`${i + 1}. ${item.product.title}`);
    console.log(`   Выручка: ${(stats?.orderSum ?? 0).toLocaleString()} RUB`);
    console.log(`   Заказы: ${stats?.orderCount ?? 0}`);
  });

  // Сортировка по конверсии (заказы / переходы в карточку)
  const topByConversion = [...products]
    .filter(item => (item.statistic?.selected?.openCount ?? 0) > 0)
    .sort((a, b) => {
      const convA = (a.statistic?.selected?.orderCount ?? 0) / (a.statistic?.selected?.openCount ?? 1);
      const convB = (b.statistic?.selected?.orderCount ?? 0) / (b.statistic?.selected?.openCount ?? 1);
      return convB - convA;
    })
    .slice(0, 5);

  console.log('\nТоп-5 товаров по коэффициенту конверсии:\n');
  topByConversion.forEach((item, i) => {
    const stats = item.statistic?.selected;
    const conversion = (stats?.openCount ?? 0) > 0
      ? ((stats?.orderCount ?? 0) / (stats?.openCount ?? 1)) * 100
      : 0;
    console.log(`${i + 1}. ${item.product.title}`);
    console.log(`   Конверсия: ${conversion.toFixed(2)}%`);
    console.log(`   Переходы в карточку: ${(stats?.openCount ?? 0).toLocaleString()}`);
  });
}
```

---

## Шаг 2: Анализ эффективности в поиске (5 минут)

Узнайте, на каких позициях ваши товары находятся в поиске и какие из них покупатели находят, но редко добавляют в корзину.

### Метрики отчета по поисковым запросам

`createSearchReportReport()` возвращает основную страницу отчета WB по поисковым запросам:

- **Средняя / медианная позиция:** Где ваши товары находятся в результатах поиска
- **Видимость:** Вероятность (%) того, что покупатель увидит карточку в поиске
- **Переходы в карточку:** Как часто покупатели открывали карточку из поиска
- **Конверсия в корзину:** Доля переходов из поиска, завершившихся добавлением в корзину
- **Группы:** Группы по предмету и бренду, в каждой — товары (`items`) и их метрики

### Пример кода

```typescript
async function getSearchPerformance() {
  try {
    const toDate = (d: Date) => d.toISOString().split('T')[0];
    const dateTo = new Date();
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - 7); // Последние 7 дней

    const report = await sdk.analytics.createSearchReportReport({
      currentPeriod: { start: toDate(dateFrom), end: toDate(dateTo) },
      positionCluster: 'all',
      orderBy: { field: 'openCard', mode: 'desc' },
      includeSearchTexts: true,
      includeSubstitutedSKUs: false,
      limit: 10, // количество групп товаров
      offset: 0,
    });

    const { positionInfo, visibilityInfo, groups = [] } = report.data;

    console.log('=== Эффективность в поиске (последние 7 дней) ===\n');
    console.log(`Средняя позиция: ${positionInfo.average.current}`);
    console.log(`Медианная позиция: ${positionInfo.median.current}`);
    console.log(`Видимость: ${visibilityInfo.visibility.current}%`);
    console.log(`Переходы в карточку из поиска: ${visibilityInfo.openCard.current.toLocaleString()}`);
    console.log(`Товаров на позициях 1-100: ${positionInfo.clusters.firstHundred.current}\n`);

    // Товары из всех полученных групп
    const products = groups.flatMap(group => group.items);

    products.forEach(item => {
      console.log(`Товар: ${item.name} (nmId ${item.nmId})`);
      console.log(`  Средняя позиция: ${item.avgPosition?.current ?? '-'}`);
      console.log(`  Видимость: ${item.visibility?.current ?? 0}%`);
      console.log(`  Переходы в карточку: ${(item.openCard?.current ?? 0).toLocaleString()}`);
      console.log(`  Конверсия в корзину: ${item.openToCart?.current ?? 0}%`);
      console.log('');
    });

    // Товары, которые часто открывают из поиска, но редко добавляют в корзину (возможности для оптимизации)
    const lowConversion = products.filter(
      item => (item.openCard?.current ?? 0) > 100 && (item.openToCart?.current ?? 0) < 5
    );

    if (lowConversion.length > 0) {
      console.log('⚠️  Возможности для оптимизации (много переходов, низкая конверсия в корзину):\n');
      lowConversion.forEach(item => {
        console.log(`  - ${item.name} (nmId ${item.nmId})`);
        console.log(`    Переходы: ${item.openCard?.current}, конверсия в корзину: ${item.openToCart?.current}%`);
        console.log(`    → Попробуйте улучшить фото, описание или цену`);
      });
    }

    return products;

  } catch (error) {
    console.error('Ошибка получения отчета по поиску:', error instanceof Error ? error.message : error);
    throw error;
  }
}
```

### Ожидаемый вывод

```
=== Эффективность в поиске (последние 7 дней) ===

Средняя позиция: 24
Медианная позиция: 15
Видимость: 38%
Переходы в карточку из поиска: 6,920
Товаров на позициях 1-100: 42

Товар: TechBrand Smartphone Pro 15 (nmId 12345678)
  Средняя позиция: 12
  Видимость: 61%
  Переходы в карточку: 4,230
  Конверсия в корзину: 11%

Товар: Phone Case Premium (nmId 87654321)
  Средняя позиция: 37
  Видимость: 29%
  Переходы в карточку: 2,450
  Конверсия в корзину: 3%

⚠️  Возможности для оптимизации (много переходов, низкая конверсия в корзину):

  - Phone Case Premium (nmId 87654321)
    Переходы: 2450, конверсия в корзину: 3%
    → Попробуйте улучшить фото, описание или цену
```

Чтобы получить следующие страницы групп или все товары одной группы, используйте `createTableGroup()` и `createTableDetail()` — см. [руководство по аналитике поисковых запросов](/ru/guides/search-queries-analytics.md).

### Топ поисковых запросов по товару

`createProductSearchText()` возвращает поисковые запросы, по которым покупатели приходили к конкретным товарам. Метод требует подписки «Джем», а максимальное значение `limit` зависит от ее уровня — см. [Определение подписки «Джем»](/ru/guides/jam-subscription.md).

```typescript
async function getTopSearchQueries(nmId: number) {
  const toDate = (d: Date) => d.toISOString().split('T')[0];
  const dateTo = new Date();
  const dateFrom = new Date();
  dateFrom.setDate(dateFrom.getDate() - 7);

  const searchTexts = await sdk.analytics.createProductSearchText({
    currentPeriod: { start: toDate(dateFrom), end: toDate(dateTo) },
    nmIds: [nmId],
    topOrderBy: 'openCard', // запросы с наибольшим числом переходов в карточку
    orderBy: { field: 'openCard', mode: 'desc' },
    includeSearchTexts: true,
    includeSubstitutedSKUs: false,
    limit: 20,
  });

  console.log(`Топ поисковых запросов для nmId ${nmId}:`);
  for (const row of searchTexts.data.items) {
    // WB не присылает пустые поля, поэтому все поля верхнего уровня опциональны
    console.log(
      `«${row.text}»: ${row.frequency?.current ?? 0} запросов, ` +
        `медианная позиция ${row.medianPosition?.current ?? '-'}, ` +
        `${row.openCard?.current ?? 0} переходов в карточку, ${row.orders?.current ?? 0} заказов`
    );
  }
}

// Пример использования
getTopSearchQueries(12345678);
```

---

## Шаг 3: Получение истории остатков (5 минут)

Отслеживайте динамику остатков, чтобы поддерживать нужный запас и не допускать дефицита.

### Метрики истории остатков

`createProductsProduct()` возвращает данные отчета об остатках по каждому товару за период (не ранее 3 месяцев назад):

- **Остаток на сегодня:** Количество единиц на текущий день (`stockCount`)
- **Среднее число заказов в день:** Скорость продаж за период (`avgOrders`)
- **Оборачиваемость:** На сколько хватит текущего остатка (`saleRate`)
- **Время отсутствия:** Сколько времени товара не было на складах (`officeMissingTime`)
- **Упущенные заказы:** Заказы, потерянные из-за отсутствия товара (`lostOrdersCount`)

WB обновляет этот отчет раз в 2 часа.

### Пример кода

```typescript
type Duration = { days: number; hours: number };

// Особые случаи WB передает отрицательным числом часов
function formatDuration(d: Duration): string {
  if (d.hours === -1) return 'бесконечно';
  if (d.hours === -2) return 'нет';
  if (d.hours === -3) return 'не рассчитано';
  if (d.hours === -4) return 'весь период';
  return `${d.days} дн. ${d.hours} ч`;
}

// -2 означает ноль, другие отрицательные значения — «не рассчитано»
function formatLost(value: number): string {
  if (value === -2) return '0';
  return value < 0 ? 'не рассчитано' : String(value);
}

async function getStockHistory(nmIds?: number[]) {
  try {
    const toDate = (d: Date) => d.toISOString().split('T')[0];
    const dateTo = new Date();
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - 30);

    const history = await sdk.analytics.createProductsProduct({
      nmIDs: nmIds, // не указывайте, чтобы получить весь отчет
      currentPeriod: { start: toDate(dateFrom), end: toDate(dateTo) },
      stockType: '', // '' — все склады, 'wb' — склады WB, 'mp' — склады продавца
      skipDeletedNm: true,
      availabilityFilters: ['deficient', 'actual', 'balanced', 'nonActual', 'nonLiquid', 'invalidData'],
      orderBy: { field: 'stockCount', mode: 'asc' },
      limit: 100,
      offset: 0,
    });

    console.log('=== История остатков (последние 30 дней) ===\n');

    for (const item of history.data.items) {
      const m = item.metrics;
      console.log(`Товар: ${item.name} (nmId ${item.nmID})`);
      console.log(`  Остаток на сегодня: ${m.stockCount} шт.`);
      console.log(`  Заказов в день (в среднем): ${m.avgOrders.toFixed(1)}`);
      console.log(`  Оборачиваемость: ${formatDuration(m.saleRate)}`);
      console.log(`  Отсутствие на складе: ${formatDuration(m.officeMissingTime)}`);
      console.log(`  Упущенные заказы: ${formatLost(m.lostOrdersCount)}`);
      console.log(`  Доступность: ${m.availability}`);
      console.log('');
    }

    return history.data.items;

  } catch (error) {
    console.error('Ошибка получения истории остатков:', error instanceof Error ? error.message : error);
    throw error;
  }
}

// Пример использования
getStockHistory([12345678, 87654321]);
```

### Ожидаемый вывод

```
=== История остатков (последние 30 дней) ===

Товар: Phone Case Premium (nmId 87654321)
  Остаток на сегодня: 23 шт.
  Заказов в день (в среднем): 10.4
  Оборачиваемость: 2 дн. 5 ч
  Отсутствие на складе: 1 дн. 3 ч
  Упущенные заказы: 14
  Доступность: deficient

Товар: TechBrand Smartphone Pro 15 (nmId 12345678)
  Остаток на сегодня: 334 шт.
  Заказов в день (в среднем): 14.2
  Оборачиваемость: 23 дн. 12 ч
  Отсутствие на складе: нет
  Упущенные заказы: 0
  Доступность: balanced
```

### Оповещения о низких остатках

Для актуальных остатков используйте `getWbWarehousesStock()`: метод одним запросом возвращает текущее количество товара на складах WB (обновляется раз в 30 минут), по одной строке на каждый размер на каждом складе. Метод доступен только для токенов типа «Персональный» и «Сервисный». Для складов продавца (FBS) используйте `getSellerWarehousesStock()` — он возвращает такие же строки, но без количества в пути.

```typescript
async function checkLowStock(nmIds: number[], threshold: number = 30) {
  // Один запрос для всех товаров; пустой список nmIds вернет все товары
  const stock = await sdk.analytics.getWbWarehousesStock({ nmIds });

  // Суммируем количество по размерам и складам
  const totals = new Map<number, number>(nmIds.map(id => [id, 0]));
  for (const row of stock.data.items) {
    totals.set(row.nmId, (totals.get(row.nmId) ?? 0) + row.quantity);
  }

  const lowStock = [...totals].filter(([, quantity]) => quantity < threshold);

  if (lowStock.length > 0) {
    console.log('⚠️  Оповещение о низких остатках:\n');
    lowStock.forEach(([nmId, quantity]) => {
      console.log(`  - nmId ${nmId}`);
      console.log(`    Остаток: ${quantity} шт. (ниже порога ${threshold})`);
      stock.data.items
        .filter(row => row.nmId === nmId)
        .forEach(row => console.log(`      ${row.warehouseName} (${row.regionName}): ${row.quantity}`));
    });
  } else {
    console.log('✓ У всех товаров достаточный остаток');
  }
}

// Пример использования
checkLowStock([12345678, 87654321]);
```

---

## Шаг 4: Генерация CSV-отчетов (5 минут)

Экспортируйте аналитические данные в CSV для глубокого анализа в Excel, Google Sheets или BI-инструментах.

### Типы CSV-отчетов

API аналитики продавца формирует CSV-отчеты асинхронно: вы создаете задание, проверяете его статус, а затем скачиваете ZIP-архив с CSV-файлом внутри. Типы отчетов (`reportType`):
- **`DETAIL_HISTORY_REPORT`:** Воронка продаж по товарам — по дням, неделям или месяцам
- **`GROUPED_HISTORY_REPORT`:** Воронка продаж с группировкой по предметам, брендам и ярлыкам
- **`SEARCH_QUERIES_PREMIUM_REPORT_GROUP` / `_PRODUCT` / `_TEXT`:** Отчет по поисковым запросам
- **`STOCK_HISTORY_REPORT_CSV` / `STOCK_HISTORY_DAILY_CSV`:** История остатков

В день можно создать до 20 отчетов, а готовый отчет доступен для скачивания в течение 48 часов. У каждого типа отчета свой набор `params` — см. [руководство по CSV-отчетам аналитики продавца](/ru/guides/seller-analytics-csv.md).

### Пример кода

```typescript
import { randomUUID } from 'crypto';
import { writeFileSync } from 'fs';

async function generateCSVReport() {
  try {
    const toDate = (d: Date) => d.toISOString().split('T')[0];
    const dateTo = new Date();
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - 30);

    console.log('Генерация CSV-отчета...');

    // ID отчета — UUID, который вы генерируете сами
    const reportId = randomUUID();

    await sdk.analytics.createNmReportDownload({
      id: reportId,
      reportType: 'DETAIL_HISTORY_REPORT',
      userReportName: 'Воронка продаж за 30 дней',
      params: {
        startDate: toDate(dateFrom),
        endDate: toDate(dateTo),
        timezone: 'Europe/Moscow',
        aggregationLevel: 'day',
      },
    });

    console.log(`✓ Отчет запрошен`);
    console.log(`  ID отчета: ${reportId}`);

    // Проверка статуса до завершения (метод списка отчетов допускает 3 запроса в минуту)
    console.log('\nОжидание генерации отчета...');

    let status: string | undefined;
    const maxAttempts = 20; // около 10 минут

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 30_000)); // Ожидание 30 секунд

      const reports = await sdk.analytics.getNmReportDownloads({
        'filter[downloadIds]': [reportId],
      });
      status = reports.data.find(r => r.id === reportId)?.status;
      console.log(`  Попытка ${attempt}: ${status ?? 'еще нет в списке'}`);

      // WAITING, PROCESSING или RETRY — продолжаем проверять
      if (status === 'SUCCESS' || status === 'FAILED') break;
    }

    if (status === 'FAILED') {
      throw new Error('Генерация отчета не удалась; запустите ее повторно через createDownloadsRetry()');
    }
    if (status !== 'SUCCESS') {
      throw new Error('Отчет еще не готов; проверьте позже');
    }

    // Скачивание ZIP-архива с CSV-файлом
    console.log('Скачивание отчета...');

    const zip = await sdk.analytics.getDownloadsFile(reportId);
    const fileName = `sales-funnel-${toDate(dateTo)}.zip`;

    writeFileSync(fileName, Buffer.from(zip));

    console.log(`✓ Отчет сохранен в ${fileName}`);
    console.log(`  Размер файла: ${(zip.byteLength / 1024).toFixed(2)} KB`);

    return fileName;

  } catch (error) {
    console.error('Ошибка генерации отчета:', error instanceof Error ? error.message : error);
    throw error;
  }
}
```

### Ожидаемый вывод

```
Генерация CSV-отчета...
✓ Отчет запрошен
  ID отчета: 0f8e2c5a-1b3d-4e6f-9a7b-2c4d6e8f0a1b

Ожидание генерации отчета...
  Попытка 1: PROCESSING
  Попытка 2: SUCCESS
Скачивание отчета...
✓ Отчет сохранен в sales-funnel-2024-10-26.zip
  Размер файла: 245.67 KB
```

---

## Полный пример: Панель аналитики

Вот комплексная панель аналитики, объединяющая все метрики:

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
import { randomUUID } from 'crypto';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

const toDate = (d: Date) => d.toISOString().split('T')[0];

async function runAnalyticsDashboard() {
  try {
    console.log('=== Панель аналитики Wildberries ===\n');

    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - 30);
    const dateTo = new Date();

    // 1. Обзор продаж (v3 Sales Funnel API)
    console.log('📊 Обзор продаж (последние 30 дней)\n');

    const salesFunnel = await sdk.analytics.getSalesFunnelProducts({
      selectedPeriod: { start: toDate(dateFrom), end: toDate(dateTo) },
      orderBy: { field: 'orderCount', mode: 'desc' },
      limit: 50,
      offset: 0,
    });

    const products = salesFunnel.products ?? [];
    const totals = products.reduce((acc, item) => {
      const stats = item.statistic?.selected;
      return {
        views: acc.views + (stats?.openCount ?? 0),
        orders: acc.orders + (stats?.orderCount ?? 0),
        revenue: acc.revenue + (stats?.orderSum ?? 0)
      };
    }, { views: 0, orders: 0, revenue: 0 });

    console.log(`Всего переходов в карточку: ${totals.views.toLocaleString()}`);
    console.log(`Всего заказов: ${totals.orders.toLocaleString()}`);
    console.log(`Общая выручка: ${totals.revenue.toLocaleString()} RUB`);
    console.log(`Коэффициент конверсии: ${totals.views > 0 ? ((totals.orders / totals.views) * 100).toFixed(2) : '0.00'}%`);

    // 2. Самые успешные товары
    console.log('\n🏆 Топ-5 товаров по выручке\n');

    const topProducts = [...products]
      .sort((a, b) => (b.statistic?.selected?.orderSum ?? 0) - (a.statistic?.selected?.orderSum ?? 0))
      .slice(0, 5);

    topProducts.forEach((item, i) => {
      const stats = item.statistic?.selected;
      const conversion = (stats?.openCount ?? 0) > 0
        ? ((stats?.orderCount ?? 0) / (stats?.openCount ?? 1)) * 100
        : 0;
      console.log(`${i + 1}. ${item.product.title}`);
      console.log(`   Выручка: ${(stats?.orderSum ?? 0).toLocaleString()} RUB`);
      console.log(`   Конверсия: ${conversion.toFixed(2)}%\n`);
    });

    // 3. Эффективность в поиске
    console.log('🔍 Эффективность в поиске (последние 7 дней)\n');

    const dateFrom7 = new Date();
    dateFrom7.setDate(dateFrom7.getDate() - 7);

    const search = await sdk.analytics.createSearchReportReport({
      currentPeriod: { start: toDate(dateFrom7), end: toDate(dateTo) },
      positionCluster: 'all',
      orderBy: { field: 'openCard', mode: 'desc' },
      limit: 5,
      offset: 0,
    });

    console.log(`Средняя позиция: ${search.data.positionInfo.average.current}`);
    console.log(`Видимость: ${search.data.visibilityInfo.visibility.current}%`);
    console.log(`Переходы в карточку из поиска: ${search.data.visibilityInfo.openCard.current.toLocaleString()}\n`);

    // 4. Оповещения об остатках
    console.log('📦 Состояние остатков\n');

    const lowStockThreshold = 50;
    const nmIds = products.map(item => item.product.nmId);
    const stock = await sdk.analytics.getWbWarehousesStock({ nmIds });

    const stockByNmId = new Map<number, number>(nmIds.map(id => [id, 0]));
    for (const row of stock.data.items) {
      stockByNmId.set(row.nmId, (stockByNmId.get(row.nmId) ?? 0) + row.quantity);
    }

    for (const item of products) {
      const totalStock = stockByNmId.get(item.product.nmId) ?? 0;
      if (totalStock < lowStockThreshold) {
        console.log(`⚠️  ${item.product.title} (nmId ${item.product.nmId})`);
        console.log(`   Остаток: ${totalStock} шт. (НИЗКИЙ)\n`);
      }
    }

    // 5. Экспорт данных
    console.log('📄 Генерация CSV-отчета...\n');

    const reportId = randomUUID();
    await sdk.analytics.createNmReportDownload({
      id: reportId,
      reportType: 'DETAIL_HISTORY_REPORT',
      params: {
        startDate: toDate(dateFrom),
        endDate: toDate(dateTo),
        aggregationLevel: 'day',
      },
    });

    // Скачайте отчет позже, как показано в шаге 4 (отчеты хранятся 48 часов)
    console.log(`✓ Отчет запрошен: ${reportId}`);

    console.log('\n=== Панель завершена ===');

  } catch (error) {
    console.error('❌ Ошибка панели:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

// Запуск панели
runAnalyticsDashboard();
```

### Запуск

```bash
# Установите ваш API ключ
export WB_API_KEY='your_api_key_here'

# Запустите панель
npx tsx analytics-dashboard.ts
```

### Ожидаемый вывод

```
=== Панель аналитики Wildberries ===

📊 Обзор продаж (последние 30 дней)

Всего переходов в карточку: 45,230
Всего заказов: 1,234
Общая выручка: 3,678,900 RUB
Коэффициент конверсии: 2.73%

🏆 Топ-5 товаров по выручке

1. TechBrand Smartphone Pro 15
   Выручка: 1,279,273 RUB
   Конверсия: 2.80%

2. Laptop Pro 14
   Выручка: 987,450 RUB
   Конверсия: 3.12%

...

🔍 Эффективность в поиске (последние 7 дней)

Средняя позиция: 24
Видимость: 38%
Переходы в карточку из поиска: 6,920

📦 Состояние остатков

⚠️  Phone Case Premium (nmId 87654321)
   Остаток: 23 шт. (НИЗКИЙ)

📄 Генерация CSV-отчета...

✓ Отчет запрошен: 0f8e2c5a-1b3d-4e6f-9a7b-2c4d6e8f0a1b

=== Панель завершена ===
```

---

## Следующие шаги

Отличная работа! Вы создали комплексную панель аналитики. Продолжайте обучение:

1. **[Учебное руководство 4: Мультимодульная интеграция](/ru/getting-started/tutorials/multi-module-integration.md)** - Соедините все модули вместе
2. **[Аналитика поисковых запросов](/ru/guides/search-queries-analytics.md)** - Постраничная загрузка отчета по поиску и данные по отдельным запросам
3. **[CSV-отчеты аналитики продавца](/ru/guides/seller-analytics-csv.md)** - Все типы CSV-отчетов и их параметры
4. **[Руководство по лучшим практикам](/ru/guides/best-practices.md)** - Приемы работы с аналитикой в боевой среде
5. **[Справочник API](/api/)** - Полная документация модуля аналитики

---

## Ключевые выводы

✅ Воронка продаж показывает конверсию от переходов в карточку → заказов
✅ Отчет по поиску показывает позиции, видимость и товары, карточки которых стоит доработать
✅ История остатков показывает оборачиваемость, время отсутствия на складе и упущенные заказы
✅ Текущие остатки по складам приходят одним запросом и позволяют настроить оповещения о низких остатках
✅ CSV-отчеты формируются асинхронно и скачиваются в виде ZIP-архива
✅ Панель объединяет несколько метрик для целостного представления
✅ Коэффициент конверсии — ключевая метрика эффективности товаров

---

[← Назад к Началу работы](/ru/getting-started/index.md) | [Следующее учебное руководство: Мультимодульная интеграция →](/ru/getting-started/tutorials/multi-module-integration.md)

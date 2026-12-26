# Рекламные кампании

> Руководство по управлению рекламными кампаниями через Wildberries SDK

::: tip Language note — это руководство написано на русском
This page lives in the English docs tree (`docs/guides/`) but its text is **Russian**; it has not been translated. The Russian-tree copy of this guide is at [/ru/guides/advertising-campaigns](/ru/guides/advertising-campaigns). Method names, parameters and code samples are language-neutral.
:::

## Содержание

- [Обзор рекламных возможностей](#обзор-рекламных-возможностей)
- [Быстрый старт](#быстрый-старт)
- [Управление кампаниями](#управление-кампаниями)
- [Работа со ставками](#работа-со-ставками)
- [Поисковые кластеры](#поисковые-кластеры)
- [Минус-фразы](#минус-фразы)
- [Финансы и бюджеты](#финансы-и-бюджеты)
- [Статистика кампаний](#статистика-кампаний)
- [Календарь акций](#календарь-акций)
- [Медиакампании](#медиакампании)
- [Лимиты запросов](#лимиты-запросов)
- [Лучшие практики](#лучшие-практики)
- [Связанные руководства](#связанные-руководства)

---

## Обзор рекламных возможностей

SDK предоставляет полный доступ к рекламным инструментам Wildberries:

| Функция | Описание | Ключевые методы |
|---------|----------|-----------------|
| **Кампании** | Создание, запуск, пауза, остановка | `getAdvertsV3()`, `startCampaign()`, `pauseCampaign()` |
| **Ставки** | Управление ставками по товарам | `updateBids()`, `getBidsMinV2()` |
| **Поисковые кластеры** | Таргетинг по ключевым фразам | `getNormqueryStats()`, `setNormqueryBids()` |
| **Минус-фразы** | Исключение нежелательных запросов | `getNormqueryMinus()`, `setNormqueryMinus()` |
| **Финансы** | Баланс, бюджеты, пополнения | `getAdvBalance()`, `postV2Budget()` |
| **Статистика** | Аналитика эффективности | `getAdvV4Fullstats()`, `getMediaCampaignsStats()` |
| **Акции** | Участие в акциях WB | `getCalendarPromotions()` |

### Типы кампаний

| Тип | Описание | Статус |
|-----|----------|--------|
| `9` | Ручная или единая ставка | **Актуальный** |
| `4-8` | Устаревшие типы | **Deprecated** (отключение 02.02.2026) |

### Статусы кампаний

| Код | Статус | Описание |
|-----|--------|----------|
| `4` | Готова | Готова к запуску |
| `7` | Завершена | Кампания окончена |
| `8` | Отменена | Кампания отменена (V3 не возвращает) |
| `9` | Активна | Кампания работает |
| `11` | Пауза | Кампания приостановлена |
| `-1` | Удаление | В процессе удаления (3-10 мин; V3 не возвращает) |

---

## Быстрый старт

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Проверить баланс рекламного кабинета
const balance = await sdk.promotion.getAdvBalance();
console.log(`Баланс: ${balance.net}₽`);
console.log(`Бонусы: ${balance.bonus}₽`);

// Получить первую страницу активных кампаний (до 50 шт.)
const campaigns = await sdk.promotion.getAdvertsV3({
  statuses: '9', // Только активные
  paymentType: 'cpm'
});

console.log(`Активных кампаний на странице: ${campaigns.adverts.length}`);
```

---

## Управление кампаниями

### Получение списка кампаний

`getAdvertsV3()` — `GET /api/advert/v3/adverts`. Ответ постраничный: не более `limit` (1–50) кампаний и курсор `next`; повторяйте вызов, пока `next` не станет пустой строкой.

```typescript
let next = '';
do {
  const page = await sdk.promotion.getAdvertsV3({
    statuses: '9,11',     // Активные и на паузе (через запятую)
    paymentType: 'cpm',   // cpm или cpc
    next,
    limit: 50
  });
  for (const advert of page.adverts) {
    console.log(`ID: ${advert.advertId}`);
    console.log(`Название: ${advert.settings.name}`);
    console.log(`Статус: ${advert.status}`);
    console.log(`Тип оплаты: ${advert.settings.paymentType}`);
  }
  next = page.next;
} while (next !== ''); // '' — все кампании получены
```

Чтобы получить конкретные кампании, передайте `advertIds: '12345,23456'` — без `statuses` / `paymentType` (иначе 400 `ConflictingModes`).

Лимит: 5 req/s (интервал 200 мс, всплеск 5) для токенов Personal / Service / Base with secret; для класса токенов **Base** — всего 1 req/час.

::: info Миграция с getAdvertsV2()
SDK 9.0.0 удалил `getAdvertsV2()` — Wildberries отключает `GET /api/advert/v2/adverts` **2027-01-10** ([release-notes id 597](https://dev.wildberries.ru/en/release-notes?id=597)).

| `getAdvertsV2()` | `getAdvertsV3()` | Примечание |
|------------------|------------------|-----------|
| `ids` | `advertIds` | Нельзя совмещать с `statuses` / `paymentType` (400 `ConflictingModes`) |
| `payment_type` | `paymentType` | camelCase |
| `adverts[].id` | `adverts[].advertId` | camelCase |
| статусы `-1`, `8` | — | Удалены; V3 возвращает только `4`, `7`, `9`, `11` |
| `nm_settings[].bids_kopecks.search` / `.recommendations` | `nms[].bids[]` | Массив `{ type: 'search' \| 'recommendations' \| 'combined', value }` |
| один вызов возвращает всё | `limit` (1–50) + `next` | Цикл до `next === ''` |
:::

### Создание кампании

```typescript
// Создать кампанию с ручной ставкой
const campaignId = await sdk.promotion.createCampaign({
  name: 'Зимняя коллекция 2024',
  nms: [168120815, 173574852],      // Артикулы WB (до 50 шт)
  bid_type: 'manual',                // manual или unified
  payment_type: 'cpm',
  placement_types: ['search', 'recommendation']
});

console.log(`Создана кампания: ${campaignId}`);
```

### Управление статусом кампании

```typescript
const campaignId = 12345;

// Запустить кампанию (из статуса 4 или 11)
await sdk.promotion.startCampaign(campaignId);

// Поставить на паузу (из статуса 9)
await sdk.promotion.pauseCampaign(campaignId);

// Завершить кампанию
await sdk.promotion.getAdvStop({ id: campaignId });

// Удалить кампанию (только из статуса 4)
await sdk.promotion.getAdvDelete({ id: campaignId });
```

### Переименование кампании

```typescript
await sdk.promotion.createAdvRename({
  advertId: 12345,
  name: 'Новое название кампании'
});
```

### Управление товарами в кампании

```typescript
// Добавить и удалить товары из кампании
const result = await sdk.promotion.updateAuctionNm({
  nms: [{
    advert_id: 12345,
    nms: {
      add: [168120815, 173574852],    // Добавить товары
      delete: [155443322]              // Удалить товары
    }
  }]
});

console.log('Добавлено:', result.nms[0].nms.added);
console.log('Удалено:', result.nms[0].nms.deleted);
```

---

## Работа со ставками

### Получение минимальных ставок

```typescript
// Получить минимальные ставки для товаров (V1 API, в копейках)
const minBids = await sdk.promotion.getBidsMinV2({
  advert_id: 12345,
  nm_ids: [168120815, 173574852],
  payment_type: 'cpm',
  placement_types: ['combined', 'search', 'recommendation']
});

for (const item of minBids.bids) {
  console.log(`Товар ${item.nm_id}:`);
  for (const bid of item.bids) {
    console.log(`  ${bid.type}: ${bid.value / 100}₽`); // Перевод в рубли
  }
}
```

### Установка ставок

```typescript
// Изменить ставки в кампаниях (в копейках)
const result = await sdk.promotion.updateBids({
  bids: [{
    advert_id: 12345,
    nm_bids: [
      { nm_id: 168120815, bid_kopecks: 15000, placement: 'search' },        // 150₽
      { nm_id: 173574852, bid_kopecks: 10000, placement: 'recommendations' } // 100₽
    ]
  }]
});

console.log('Ставки обновлены');
```

### Изменение мест размещения

```typescript
// Изменить места размещения для кампаний с ручной ставкой
await sdk.promotion.updateAuctionPlacement({
  placements: [{
    advert_id: 12345,
    placements: {
      search: true,
      recommendations: false
    }
  }]
});
```

---

## Поисковые кластеры

Поисковые кластеры — группы похожих ключевых фраз для таргетирования рекламы.

### Получение статистики по кластерам

```typescript
const stats = await sdk.promotion.getNormqueryStats({
  from: '2025-01-01',
  to: '2025-01-07',
  items: [
    { advert_id: 12345, nm_id: 168120815 }
  ]
});

for (const stat of stats.stats ?? []) {
  console.log(`Кластер: ${stat.norm_query}`);
  console.log(`  Показы: ${stat.views}`);
  console.log(`  Клики: ${stat.clicks}`);
  console.log(`  CTR: ${stat.ctr}%`);
  console.log(`  Расход: ${stat.sum}₽`);
}
```

### Получение текущих ставок по кластерам

```typescript
const bids = await sdk.promotion.getNormqueryBids({
  items: [{ advert_id: 12345, nm_id: 168120815 }]
});

for (const item of bids.bids ?? []) {
  console.log(`Кампания ${item.advert_id}, товар ${item.nm_id}:`);
  for (const cluster of item.clusters ?? []) {
    console.log(`  ${cluster.norm_query}: ${cluster.bid / 100}₽`);
  }
}
```

### Установка ставок на кластеры

```typescript
// Установить ставки на конкретные поисковые кластеры
await sdk.promotion.setNormqueryBids({
  bids: [
    {
      advert_id: 12345,
      nm_id: 168120815,
      norm_query: 'платье женское',
      bid: 20000  // 200₽ в копейках
    },
    {
      advert_id: 12345,
      nm_id: 168120815,
      norm_query: 'платье летнее',
      bid: 15000  // 150₽
    }
  ]
});
```

### Удаление ставок с кластеров

```typescript
await sdk.promotion.deleteNormqueryBids({
  bids: [
    {
      advert_id: 12345,
      nm_id: 168120815,
      norm_query: 'платье женское',
      bid: 20000
    }
  ]
});
```

---

## Минус-фразы

Минус-фразы исключают показ рекламы по нежелательным поисковым запросам.

### Получение списка минус-фраз

```typescript
const minusPhrases = await sdk.promotion.getNormqueryMinus({
  items: [{ advert_id: 12345, nm_id: 168120815 }]
});

for (const item of minusPhrases.items ?? []) {
  console.log(`Кампания ${item.advert_id}:`);
  for (const phrase of item.minus ?? []) {
    console.log(`  - ${phrase}`);
  }
}
```

### Установка минус-фраз

```typescript
// Установить минус-фразы (пустой массив удаляет все)
await sdk.promotion.setNormqueryMinus({
  advert_id: 12345,
  nm_id: 168120815,
  norm_queries: ['дешево', 'бесплатно', 'скидка 90%']
});
```

---

## Финансы и бюджеты

### Проверка баланса

```typescript
const balance = await sdk.promotion.getAdvBalance();

console.log('=== Баланс рекламного кабинета ===');
console.log(`Счёт: ${balance.balance}₽`);          // Пополняется продавцом
console.log(`Взаиморасчёт: ${balance.net}₽`);      // Автоматический баланс
console.log(`Бонусы: ${balance.bonus}₽`);          // Бонусы от WB

// Информация о кешбэках
for (const cb of balance.cashbacks ?? []) {
  console.log(`Кешбэк ${cb.percent}%: ${cb.sum}₽ (до ${cb.expiration_date})`);
}
```

### Бюджет кампании

```typescript
// До 50 ID кампаний за один запрос
const budgets = await sdk.promotion.postV2Budget({ advertIds: [12345] });
const b = budgets.adverts[0]; // null, если по кампании нет данных

console.log('=== Бюджет кампании ===');
if (b) {
  console.log(`Кампания ${b.advertId}: ${b.total} ${b.currency}`);
} else {
  console.log('Нет данных (кампания не в статусе 4, 9 или 11)');
}
```

### Пополнение бюджета

```typescript
// Пополнить бюджет кампании (только для статуса 11 - пауза)
const result = await sdk.promotion.createBudgetDeposit(
  {
    sum: 5000,              // Сумма пополнения
    type: 1                 // Тип источника
  },
  { id: 12345 }             // ID кампании
);

console.log('Бюджет пополнен');
```

### История затрат

```typescript
const expenses = await sdk.promotion.getAdvUpd({
  from: '2025-01-01',
  to: '2025-01-31'
});

console.log('=== История затрат ===');
for (const item of expenses) {
  console.log(`${item.updTime}: ${item.campName} - ${item.updSum}₽`);
}
```

### История пополнений

```typescript
const paymentBody = await sdk.promotion.getAdvPayments({
  from: '2025-01-01',
  to: '2025-01-31'
});
// При HTTP 204 в Node.js приходит пустая строка.
const payments = Array.isArray(paymentBody) ? paymentBody : [];

console.log('=== История пополнений ===');
for (const payment of payments) {
  console.log(`${payment.date}: ${payment.sum}₽ (статус: ${payment.cardStatus})`);
}
```

---

## Статистика кампаний

### Полная статистика кампаний

`getAdvV4Fullstats()` — `GET /api/advert/v4/fullstats`. Возвращает плоские строки: кампания × товар × дата × размещение (`placement`) × тип конверсии (`conversionType`). До 50 кампаний за запрос, период — не более 31 дня. Денежные поля (`sum`, `cpc`, `sumPrice`) — числа в валюте `currency`.

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [12345, 23456],   // массив, 1–50 ID
  beginDate: '2025-01-01',
  endDate: '2025-01-31'        // макс. 31 день
});

for (const row of rows) {
  console.log(
    `${row.date} кампания=${row.advertId} товар=${row.nmId} ` +
    `${row.placement}/${row.conversionType}: показы=${row.views} клики=${row.clicks} ` +
    `CTR=${row.ctr}% заказы=${row.orders} CR=${row.cr}% расход=${row.sum} ${row.currency}`
  );
}
```

::: info Миграция с getAdvFullstats()
SDK 9.0.0 удалил `getAdvFullstats()` — Wildberries отключает `GET /adv/v3/fullstats` **2027-02-08**. В `getAdvV4Fullstats()`: `ids: string` → `advertIds: number[]`, `beginDate` / `endDate` без изменений, вложенный ответ `days[]` → плоские строки с измерениями `date`, `nmId`, `placement`, `conversionType`; `sum_price` → `sumPrice`. Полная таблица: [Модуль Promotion — миграция v3 → v4](/modules/promotion#migrating-from-getadvfullstats-v3-to-getadvv4fullstats).
:::

### Статистика по товарам

> Метод `getStatsKeywords()` **удалён в v4.0.0**. Разбивку по товарам и размещениям даёт `getAdvV4Fullstats()` (в каждой строке есть `nmId` и `placement`); статистика по поисковым кластерам — `getNormqueryStats()`, см. [Поисковые кластеры](#поисковые-кластеры).

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [12345],
  beginDate: '2025-01-01',
  endDate: '2025-01-07'
});

// Суммировать показы и клики по товарам (clicks заполняются только для conversionType = 'direct')
const byNm = new Map<number, { views: number; clicks: number }>();
for (const row of rows) {
  const acc = byNm.get(row.nmId) ?? { views: 0, clicks: 0 };
  acc.views += row.views;
  acc.clicks += row.clicks;
  byNm.set(row.nmId, acc);
}
for (const [nmId, t] of byNm) {
  console.log(`Товар ${nmId}: ${t.views} показов, ${t.clicks} кликов`);
}
```

---

## Календарь акций

### Список акций

```typescript
const promotions = await sdk.promotion.getCalendarPromotions({
  startDateTime: '2025-01-01T00:00:00Z',
  endDateTime: '2025-02-01T00:00:00Z',
  allPromo: true,
  limit: 100
});

console.log('=== Акции WB ===');
// Обработка результата
```

### Детали акции

В версии 7.0.0 поле `promotionIDs` принимает только строку (например, `{ promotionIDs: '12345' }`), а метод возвращает `Promise<unknown>`. Поддержка массива и типизированный ответ из примера ниже появятся в релизе 7.1.0.

```typescript
const details = await sdk.promotion.getPromotionsDetails({
  promotionIDs: [12345, 23456]
});

// Обработка деталей акции
```

### Товары для участия в акции

```typescript
const products = await sdk.promotion.getPromotionsNomenclatures({
  promotionID: 12345,
  inAction: false,   // false = можно добавить, true = уже участвуют
  limit: 100
});

// Список товаров, подходящих для акции
```

### Добавление товара в акцию

```typescript
const upload = await sdk.promotion.uploadPromotionProducts({
  data: {
    promotionID: 12345,
    uploadNow: true,                               // true = установить скидку сейчас, false = в момент старта акции
    nomenclatures: [75632091, 31322455, 642080796] // артикулы WB, от 1 до 1000 уникальных значений
  }
});

const uploadID = upload.data?.uploadID;
console.log(`ID загрузки: ${uploadID}, уже существует: ${upload.data?.alreadyExists}`);

// Состояние загрузки — методы раздела «Цены и скидки»
if (uploadID !== undefined) {
  const status = await sdk.products.getHistoryTasks({ uploadID });
  console.log(status.data?.status);
}
```

::: info Версии 7.x и 8.x
В 8.x `createPromotionsUpload(data)` требует тело запроса. `uploadPromotionProducts(data)` (добавлен в 7.1.0) принимает то же тело и возвращает тот же ответ. В 7.x устаревший `createPromotionsUpload(): Promise<unknown>` сохранял сигнатуру 7.0.0 без аргументов и отправлял пустой POST, который не добавляет товары. В версии 7.0.0 три метода чтения Calendar API возвращают `Promise<unknown>`. В релизе 7.1.0 у всех трёх методов типизированные ответы.
:::

::: warning Вызов меняет цены
Метод применяет акционную скидку к реальным товарам и неприменим для автоакций (`type: 'auto'`). Передавайте `uploadNow` явно — значение по умолчанию WB не документирует. Обработанную загрузку возвращает `sdk.products.getHistoryTasks({ uploadID })`, загрузку в обработке (скидки, которые применятся только в момент старта акции) — `sdk.products.getBufferTasks({ uploadID })`.
:::

---

## Медиакампании

Медиакампании — баннерная реклама на сайте и в приложении WB.

### Количество медиакампаний

```typescript
const count = await sdk.promotion.getAdvCount();

console.log(`Всего медиакампаний: ${count.all}`);
```

### Список медиакампаний

```typescript
const mediaAds = await sdk.promotion.getAdvAdverts({
  status: 9,      // Активные
  limit: 50,
  offset: 0
});

for (const ad of mediaAds) {
  console.log(`${ad.name} (${ad.brand})`);
  console.log(`  Статус: ${ad.status}`);
  console.log(`  Создана: ${ad.createTime}`);
}
```

### Информация о медиакампании

```typescript
const mediaAd = await sdk.promotion.getAdvAdvert({ id: 12345 });

console.log(`Название: ${mediaAd.name}`);
console.log(`Бренд: ${mediaAd.brand}`);
console.log(`Бюджет: ${mediaAd.extended?.budget}₽`);
console.log(`Расход: ${mediaAd.extended?.expenses}₽`);

for (const item of mediaAd.items ?? []) {
  console.log(`  Баннер: ${item.name}`);
  console.log(`    CPM: ${item.cpm}₽`);
  console.log(`    URL: ${item.url}`);
}
```

### Статистика медиакампаний

Статистика WB Медиа — по кампаниям (`getMediaCampaignsStats()`), группам (`getMediaGroupsStats()`) или креативам (`getMediaCreativesStats()`). SDK 9.0.0 удалил `createAdvStat()` — Wildberries отключает `POST /adv/v1/stats` **2027-02-15**.

```typescript
// Тело и limit не меняются внутри одной серии запросов — меняется только next
const request = { dateFrom: '2026-12-01', dateTo: '2026-12-21', campaignIds: [12345, 23456] };
let next = '';
do {
  const page = await sdk.promotion.getMediaCampaignsStats(request, { next, limit: 50 });
  for (const row of page.data) {
    // Денежные поля — строки, напр. '5000.00'
    const spend = Number(row.sum);
    console.log(
      `Кампания ${row.campaignId} (${row.campaignType}, ${row.paymentType}): ` +
        `клики=${row.clicks}, заказы=${row.attribution.postClick.orders}, ` +
        `ДРР=${row.attribution.postClick.drr}%, расход=${spend} ${row.currency}`
    );
  }
  next = page.next; // '' — все данные получены
} while (next !== '');
```

---

## Лимиты запросов

| Метод | Лимит | Интервал |
|-------|-------|----------|
| **Кампании** | | |
| `getAdvertsV3()` | 300 req/min | 200 мс (класс токена Base — 1 req/час) |
| `startCampaign()`, `pauseCampaign()`, `getAdvStop()` | 300 req/min | 200 мс |
| `createCampaign()` | 5 req/min | 12 сек |
| `getAdvDelete()` | 300 req/min | 200 мс |
| **Ставки** | | |
| `getBidsMinV2()` | 20 req/min | 3 сек |
| `updateBids()` | 300 req/min | 200 мс |
| `updateAuctionPlacement()` | 60 req/min | 1 сек |
| **Поисковые кластеры** | | |
| `getNormqueryStats()` | 10 req/min | 6 сек |
| `getNormqueryBids()` | 300 req/min | 200 мс |
| `setNormqueryBids()` | 120 req/min | 500 мс |
| `deleteNormqueryBids()` | 300 req/min | 200 мс |
| `getNormqueryMinus()`, `setNormqueryMinus()` | 300 req/min | 200 мс |
| **Финансы** | | |
| `getAdvBalance()` | 60 req/min | 1 сек |
| `postV2Budget()` | 20 req/min | 3 сек |
| `createBudgetDeposit()` | 60 req/min | 1 сек |
| `getAdvUpd()`, `getAdvPayments()` | 60 req/min | 1 сек |
| **Статистика** | | |
| `getAdvV4Fullstats()` | 3 req/min | 20 сек (класс токена Base — 1 req/час) |
| **Акции** | | |
| `getCalendarPromotions()` | 100 req/min | 600 мс |
| **Медиа** | | |
| `getAdvCount()`, `getAdvAdverts()`, `getAdvAdvert()` | 600 req/min | 100 мс |
| `getMediaCampaignsStats()`, `getMediaGroupsStats()`, `getMediaCreativesStats()` | 10 req/min | 6 сек (всплеск 10) |

---

## Лучшие практики

### 1. Используйте актуальные методы

```typescript
// ✅ Правильно: актуальные методы
const campaigns = await sdk.promotion.getAdvertsV3({ statuses: '9' });
const minBids = await sdk.promotion.getBidsMinV2({ ... });
await sdk.promotion.updateBids({ ... });

// ❌ Удалены в v4.0.0: методы V0/V1 (см. /guides/migration-v4)
// ❌ Удалены в 9.0.0: getAdvertsV2(), getAdvFullstats(), createAdvStat()
```

### 2. Проверяйте баланс перед запуском

```typescript
async function safeLaunchCampaign(campaignId: number) {
  // Проверить баланс
  const balance = await sdk.promotion.getAdvBalance();
  if ((balance.net ?? 0) < 1000) {
    throw new Error('Недостаточно средств на балансе');
  }

  // Проверить бюджет кампании
  const budgets = await sdk.promotion.postV2Budget({ advertIds: [campaignId] });
  const b = budgets.adverts[0];
  if (!b || b.total < 500) {
    throw new Error('Недостаточный бюджет кампании');
  }

  // Запустить
  await sdk.promotion.startCampaign(campaignId);
}
```

### 3. Обрабатывайте rate limit ошибки

```typescript
import { RateLimitError } from 'daytona-wildberries-typescript-sdk';

async function updateBidsWithRetry(data: any, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await sdk.promotion.updateBids(data);
    } catch (error) {
      if (error instanceof RateLimitError && attempt < maxRetries - 1) {
        const delay = error.retryAfter || 1000;
        console.log(`Rate limit, ожидание ${delay}мс...`);
        await new Promise(r => setTimeout(r, delay));
        continue;
      }
      throw error;
    }
  }
}
```

### 4. Мониторинг эффективности кампаний

```typescript
interface CampaignMetrics {
  id: number;
  name: string;
  roi: number;
  ctr: number;
  cpc: number;
  orders: number;
}

async function analyzeCampaigns(): Promise<CampaignMetrics[]> {
  const page = await sdk.promotion.getAdvertsV3({ statuses: '9', limit: 50 });
  if (page.adverts.length === 0) return [];

  // Один запрос на все кампании страницы (до 50 ID) — лимит 3 req/min
  const { rows } = await sdk.promotion.getAdvV4Fullstats({
    advertIds: page.adverts.map(a => a.advertId),
    beginDate: getLastWeekDate(),
    endDate: getTodayDate()
  });

  const metrics = page.adverts.map(advert => {
    const totals = aggregateStats(rows.filter(r => r.advertId === advert.advertId));
    return {
      id: advert.advertId,
      name: advert.settings.name,
      roi: calculateROI(totals),
      ctr: totals.ctr,
      cpc: totals.cpc,
      orders: totals.orders
    };
  });

  return metrics.sort((a, b) => b.roi - a.roi);
}
```

### 5. Оптимизация ставок по кластерам

```typescript
async function optimizeClusterBids(campaignId: number, nmId: number) {
  // Получить статистику за неделю
  const stats = await sdk.promotion.getNormqueryStats({
    from: getLastWeekDate(),
    to: getTodayDate(),
    items: [{ advert_id: campaignId, nm_id: nmId }]
  });

  const bidsToUpdate: any[] = [];

  for (const stat of stats.stats ?? []) {
    const ctr = stat.ctr ?? 0;
    const orders = stat.orders ?? 0;

    // Повысить ставку для эффективных кластеров
    if (ctr > 2 && orders > 0) {
      bidsToUpdate.push({
        advert_id: campaignId,
        nm_id: nmId,
        norm_query: stat.norm_query,
        bid: Math.min((stat.bid ?? 10000) * 1.2, 50000) // +20%, макс 500₽
      });
    }

    // Понизить ставку для неэффективных
    if (ctr < 0.5 && orders === 0) {
      bidsToUpdate.push({
        advert_id: campaignId,
        nm_id: nmId,
        norm_query: stat.norm_query,
        bid: Math.max((stat.bid ?? 10000) * 0.8, 5000) // -20%, мин 50₽
      });
    }
  }

  if (bidsToUpdate.length > 0) {
    await sdk.promotion.setNormqueryBids({ bids: bidsToUpdate });
    console.log(`Обновлено ${bidsToUpdate.length} ставок`);
  }
}
```

---

## Связанные руководства

- [Комиссии и сборы](./commissions-fees.md) — тарифы и комиссии WB
- [Отчёт о реализации](./realization-report.md) — детализация продаж и удержаний
- [Promotion Getting Started](./promotion-getting-started.md) — быстрый старт с модулем
- [API Reference: PromotionModule](/api/classes/PromotionModule) — справочник по API

---

[← К списку руководств](./index.md)

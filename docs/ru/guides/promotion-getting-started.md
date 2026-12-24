---
title: Руководство по началу работы с модулем Promotion
description: Полное руководство по использованию модуля Promotion для управления рекламными кампаниями, ставками и поисковыми кластерами на Wildberries
layout: doc
---

# Руководство по началу работы с модулем Promotion

Это руководство охватывает всё, что нужно знать для работы с рекламными кампаниями и продвижением в TypeScript SDK для Wildberries.

> **Версии SDK** — В 7.0.0 для получения данных кампаний используйте `getAdvertsV2()` до отключения 10 января 2027 года. Для примеров с `getAdvertsV3()` и `getAdvV4Fullstats()` нужен релиз после 7.0.0. См. [миграцию на v4.0.0](/guides/migration-v4) и [переход с типа 8 на тип 9](/guides/migration-v2.4-promotion-deprecation).

## Содержание

- [Что такое модуль Promotion?](#что-такое-модуль-promotion)
- [Основные возможности](#основные-возможности)
- [Предварительные требования](#предварительные-требования)
- [Базовое использование](#базовое-использование)
- [Управление кампаниями](#управление-кампаниями)
- [Поисковые кластеры (NormQuery)](#поисковые-кластеры-normquery)
- [Операции со ставками](#операции-со-ставками)
- [Финансы кампаний](#финансы-кампаний)
- [Статистика и аналитика](#статистика-и-аналитика)
- [Удалённые методы (v3.0.0)](#удалённые-методы-v3-0-0)
- [Удалённые методы (v4.0.0)](#удалённые-методы-v4-0-0)
- [Обработка ошибок](#обработка-ошибок)
- [Лимиты запросов](#лимиты-запросов)
- [Лучшие практики](#лучшие-практики)

## Что такое модуль Promotion?

Модуль **Promotion** обеспечивает полный контроль над рекламными кампаниями на Wildberries, включая:

- **Управление кампаниями**: Создание, запуск, приостановка, остановка и удаление рекламных кампаний
- **Ставки**: Установка и управление ставками для товаров на разных площадках (поиск, рекомендации)
- **Поисковые кластеры (NormQuery)**: Таргетирование конкретных кластеров ключевых слов с пользовательскими ставками
- **Минус-фразы**: Исключение нежелательных поисковых запросов из кампаний
- **Статистика**: Отслеживание эффективности кампаний с детальными метриками
- **Финансы**: Мониторинг баланса, бюджетов и истории расходов

## Основные возможности

| Функция | Описание | Ключевые методы |
|---------|----------|-----------------|
| **Список кампаний** | Получение всех кампаний с фильтрацией | `getAdvertsV3()` (`getAdvertsV2()` депрекирован), `getCampaignCount()` |
| **Управление кампаниями** | Запуск, пауза, остановка, удаление | `startCampaign()`, `pauseCampaign()`, `getAdvStop()`, `getAdvDelete()` |
| **Ставки** | Управление ставками в копейках | `getBidsMinV2()`, `updateBids()` |
| **Поисковые кластеры** | Таргетирование кластеров ключевых слов | `getNormqueryStats()`, `setNormqueryBids()` |
| **Минус-фразы** | Управление негативными ключевыми словами | `getNormqueryMinus()`, `setNormqueryMinus()` |
| **Финансы** | Управление балансом и бюджетом | `getAdvBalance()`, `postV2Budget()`, `createBudgetDeposit()` |
| **Статистика** | Метрики эффективности | `getAdvFullstats()`, `getAdvV4Fullstats()`, `getNormqueryStats()` |

## Предварительные требования

### Установка SDK

```bash
npm install daytona-wildberries-typescript-sdk
```

### Настройка API-ключа

Вам потребуется действующий API-ключ Wildberries с разрешениями на работу с рекламой. Создайте файл `.env`:

```bash
WB_API_KEY=your_api_key_here
```

### Импорт и инициализация

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});
```

## Базовое использование

### Быстрый старт

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

async function main() {
  // Получаем все активные кампании через эндпоинт V3 (одна страница — до 50 кампаний)
  const campaigns = await sdk.promotion.getAdvertsV3({
    statuses: '9', // Статус 9 = активная
    paymentType: 'cpm'
  });

  console.log(`Найдено ${campaigns.adverts.length} активных кампаний`);

  for (const campaign of campaigns.adverts) {
    console.log(`Кампания ${campaign.advertId}: ${campaign.settings.name}`);
    console.log(`  Статус: ${campaign.status}`);
    console.log(`  Тип оплаты: ${campaign.settings.paymentType}`);
  }
}

main();
```

## Управление кампаниями

### Получение списка кампаний (V3 — рекомендуется)

Используйте `getAdvertsV3()` для современного получения кампаний с фильтрацией и пагинацией (`getAdvertsV2()` устарел — WB отключает его 2027-01-10):

```typescript
// Получаем страницу кампаний (по умолчанию 50; page.next === '' — все кампании получены)
const firstPage = await sdk.promotion.getAdvertsV3();

// Фильтрация по статусу (9 = активная, 11 = на паузе)
const activeCampaigns = await sdk.promotion.getAdvertsV3({
  statuses: '9,11'
});

// Фильтрация по конкретным ID (нельзя совмещать с statuses / paymentType)
const specificCampaigns = await sdk.promotion.getAdvertsV3({
  advertIds: '12345,23456,34567'
});

// Фильтрация по типу оплаты
const cpmCampaigns = await sdk.promotion.getAdvertsV3({
  paymentType: 'cpm' // или 'cpc' для оплаты за клик
});
```

::: warning getAdvertsV2() устарел — WB отключает его 2027-01-10
Wildberries отключает `GET /api/advert/v2/adverts` **2027-01-10** ([release-notes id 597](https://dev.wildberries.ru/en/release-notes?id=597)). В релизе после 7.0.0 вызов `getAdvertsV2()` выводит предупреждение один раз за процесс. Переходите на **`getAdvertsV3()`** — `GET /api/advert/v3/adverts`.

| `getAdvertsV2()` | `getAdvertsV3()` | Примечание |
|------------------|------------------|-----------|
| `ids: string` | `advertIds: string` | ID через запятую. В V3 передавайте `advertIds` без других параметров, иначе получите HTTP 400 (`ConflictingModes`). |
| `payment_type` | `paymentType` | camelCase |
| `adverts[].id` | `adverts[].advertId` | camelCase |
| статусы `-1`, `8` | — | Удалены; V3 возвращает только `4`, `7`, `9`, `11` |
| `nm_settings[].bids_kopecks.search` / `.recommendations` | `nms[].bids[]` | Массив `{ type: 'search' \| 'recommendations' \| 'combined', value }` |
| один вызов возвращает всё | `limit` (1–50) + `next` | Цикл до `next === ''` |

```typescript
let next = '';
do {
  const page = await sdk.promotion.getAdvertsV3({ statuses: '9,11', paymentType: 'cpm', next, limit: 50 });
  for (const advert of page.adverts) {
    console.log(advert.advertId, advert.status, advert.settings.name);
  }
  next = page.next;
} while (next !== ''); // '' — все кампании получены
```

Лимит: 5 req/s (интервал 200 мс, всплеск 5) для токенов Personal / Service / Base with secret; для класса токенов **Base** — всего 1 req/час.
:::

Примеры с `getAdvertsV2()` ниже рассчитаны на SDK 7.0.0 и работают до 10 января 2027 года.

::: warning createAdvStat() устарел — WB отключает его 2027-02-15
Wildberries отключает `POST /adv/v1/stats` **2027-02-15**. До этой даты `createAdvStat()` работает и выводит одно предупреждение о депрекации на процесс. Переходите на новую статистику WB Медиа — **`getMediaCampaignsStats()`**, **`getMediaGroupsStats()`** или **`getMediaCreativesStats()`** (`POST /advert/v1/media/{campaigns|groups|creatives}/stats`).

| `createAdvStat()` | `getMedia*Stats()` | Примечание |
|-------------------|--------------------|------------|
| массив в теле `[{ id, dates: [...] }]` / `[{ id, interval: { begin, end } }]` | объект `{ dateFrom, dateTo, campaignIds? }` | Один закрытый период на запрос |
| — | `groupIds?` / `creativeIds?` | Новые разрезы: по группам и по креативам |
| весь результат одним ответом | `limit` (1–50) + `next` | Цикл до `next === ''`; тело и `limit` не меняются |
| денежные поля — числа | `sum`, `cpc`, `cpm` — **строки** (`'5000.00'`) | Преобразуйте через `Number()` |
| `stats[].orders`, `stats[].atbs` | `attribution.postClick` / `attribution.postView` (+ `drr` для кампаний) | Метрики разделены по клику и по просмотру |

```typescript
const request = { dateFrom: '2026-12-01', dateTo: '2026-12-21', campaignIds: [1234567] };
let next = '';
do {
  const page = await sdk.promotion.getMediaCampaignsStats(request, { next, limit: 50 });
  for (const row of page.data) {
    console.log(row.campaignId, row.clicks, row.attribution.postClick.orders, `${row.sum} ${row.currency}`);
  }
  next = page.next;
} while (next !== ''); // '' — все данные получены
```

Лимит: 10 req/min (интервал 6 с, всплеск 10) для каждого метода. Подробнее: [Модуль Promotion — статистика WB Медиа](/modules/promotion#wb-media-statistics-getmedia-stats).
:::
### Количество кампаний

> **Примечание**: `getCampaignCount()` возвращает количество кампаний в разрезе типа и статуса. Для отфильтрованного списка кампаний используйте `getAdvertsV3()`.

```typescript
// Получаем количество кампаний по типам и статусам
const counts = await sdk.promotion.getCampaignCount();
console.log(`Всего кампаний: ${counts.all}`);

// Проверяем наличие кампаний типа 8, требующих миграции
const type8 = counts.adverts?.filter(a => a.type === 8);
if (type8?.length) {
  console.warn(`Внимание: ${type8.length} кампаний типа 8 требуют миграции на тип 9`);
}
```

### Управление состоянием кампаний

```typescript
const campaignId = 12345;

// Запуск кампании (должна быть в статусе 4 или 11)
await sdk.promotion.startCampaign(campaignId);
console.log('Кампания запущена');

// Приостановка активной кампании (статус 9)
await sdk.promotion.pauseCampaign(campaignId);
console.log('Кампания приостановлена');

// Полная остановка кампании
await sdk.promotion.getAdvStop({ id: campaignId });
console.log('Кампания остановлена');

// Удаление кампании (только в статусе 4 — готова к запуску)
await sdk.promotion.getAdvDelete({ id: campaignId });
console.log('Кампания удалена');

// Переименование кампании
await sdk.promotion.createAdvRename({
  advertId: campaignId,
  name: 'Новое название кампании'
});
```

### Управление товарами в кампаниях

```typescript
// Добавление и удаление товаров из кампаний типа 9
await sdk.promotion.updateAuctionNm({
  nms: [{
    advert_id: campaignId,
    nms: {
      add: [111111, 222222],     // Артикулы WB для добавления
      delete: [333333, 444444]   // Артикулы WB для удаления
    }
  }]
});

// Можно обновлять несколько кампаний одновременно
await sdk.promotion.updateAuctionNm({
  nms: [
    { advert_id: 12345, nms: { add: [111111] } },
    { advert_id: 23456, nms: { add: [222222] } },
    { advert_id: 34567, nms: { delete: [333333] } }
  ]
});
```

## Поисковые кластеры (NormQuery)

Поисковые кластеры (NormQuery) позволяют таргетировать конкретные группы ключевых слов с пользовательскими ставками. Это мощная функция для CPM-кампаний с ручным управлением ставками.

### Статистика поисковых кластеров

```typescript
// Получаем статистику поисковых кластеров за период
const stats = await sdk.promotion.getNormqueryStats({
  from: '2025-01-01',
  to: '2025-01-31',
  items: [
    { advert_id: 12345, nm_id: 983512347 },
    { advert_id: 12345, nm_id: 123456789 }
  ]
});

console.log('Статистика поисковых кластеров:');
for (const stat of stats.stats ?? []) {
  console.log(`  Кампания ${stat.advert_id}, товар ${stat.nm_id}:`);
  console.log(`    Показы: ${stat.views}`);
  console.log(`    Клики: ${stat.clicks}`);
  console.log(`    Заказы: ${stat.orders}`);
}
```

### Текущие ставки по кластерам

```typescript
// Получаем текущие ставки для поисковых кластеров
const bids = await sdk.promotion.getNormqueryBids({
  items: [
    { advert_id: 12345, nm_id: 983512347 }
  ]
});

console.log('Текущие ставки по кластерам:');
for (const item of bids.bids ?? []) {
  console.log(`Кампания ${item.advert_id}, товар ${item.nm_id}:`);
  for (const cluster of item.clusters ?? []) {
    console.log(`  "${cluster.norm_query}": ${cluster.bid} копеек`);
  }
}
```

### Установка ставок для поисковых кластеров

```typescript
// Устанавливаем пользовательские ставки для конкретных кластеров ключевых слов
// Только для CPM-кампаний с ручным управлением ставками
await sdk.promotion.setNormqueryBids({
  bids: [
    {
      advert_id: 12345,
      nm_id: 983512347,
      norm_query: 'Популярная фраза',  // Кластер ключевых слов
      bid: 1500  // Ставка в копейках (15 рублей)
    },
    {
      advert_id: 12345,
      nm_id: 983512347,
      norm_query: 'Другая фраза',
      bid: 1000  // 10 рублей
    }
  ]
});
console.log('Ставки по кластерам успешно установлены');
```

### Удаление ставок по кластерам

```typescript
// Удаляем пользовательские ставки из кластеров (возврат к ставке по умолчанию)
await sdk.promotion.deleteNormqueryBids({
  bids: [
    {
      advert_id: 12345,
      nm_id: 983512347,
      norm_query: 'Фраза для удаления',
      bid: 1000  // Указываем текущую ставку
    }
  ]
});
```

### Управление минус-фразами

```typescript
// Получаем текущие минус-фразы для кампаний
const minusPhrases = await sdk.promotion.getNormqueryMinus({
  items: [
    { advert_id: 12345, nm_id: 983512347 }
  ]
});

for (const item of minusPhrases.items ?? []) {
  console.log(`Кампания ${item.advert_id}:`);
  console.log(`  Минус-фразы: ${item.norm_queries?.join(', ')}`);
}

// Устанавливаем минус-фразы (исключают указанные ключевые слова)
// Отправка пустого массива удаляет все минус-фразы
await sdk.promotion.setNormqueryMinus({
  advert_id: 12345,
  nm_id: 983512347,
  norm_queries: ['Конкурент', 'Нежелательная фраза', 'Дешевый']
});
```

## Операции со ставками

### Минимальные ставки (V2 — копейки)

Методы V2 работают в **копейках** (1 рубль = 100 копеек) для точности:

```typescript
// Получаем минимально допустимые ставки для товаров по площадкам
const minBids = await sdk.promotion.getBidsMinV2({
  advert_id: 12345,
  nm_ids: [983512347, 123456789],
  payment_type: 'cpm',  // или 'cpc'
  placement_types: ['combined', 'search', 'recommendation']
});

console.log('Минимальные ставки:');
for (const product of minBids.bids) {
  console.log(`Товар ${product.nm_id}:`);
  for (const bid of product.bids) {
    console.log(`  ${bid.type}: ${bid.value} копеек (${bid.value / 100} рублей)`);
  }
}
```

### Обновление ставок (в копейках)

```typescript
// Обновляем ставки для товаров в кампаниях
// Работает для кампаний в статусах 4, 9 и 11
const result = await sdk.promotion.updateBids({
  bids: [{
    advert_id: 12345,
    nm_bids: [
      {
        nm_id: 983512347,
        bid_kopecks: 500,  // 5 рублей
        placement: 'search'
      },
      {
        nm_id: 983512347,
        bid_kopecks: 300,  // 3 рубля
        placement: 'recommendations'
      },
      {
        nm_id: 123456789,
        bid_kopecks: 450,  // 4,5 рубля
        placement: 'combined'  // Поиск и рекомендации
      }
    ]
  }]
});

console.log('Ставки обновлены:', result.bids);
```

> Метод `updateAuctionBid()`, работавший в рублях, удалён в v4.0.0. Для всех обновлений ставок используйте `updateBids()` (копейки).

## Финансы кампаний

### Проверка баланса аккаунта

```typescript
// Получаем баланс рекламного аккаунта
const balance = await sdk.promotion.getAdvBalance();

console.log('Рекламный аккаунт:');
console.log(`  Баланс: ${balance.balance} рублей`);
console.log(`  Взаимозачёт: ${balance.net} рублей`);
console.log(`  Бонусы: ${balance.bonus} рублей`);

// Информация о кешбэке
for (const cb of balance.cashbacks ?? []) {
  console.log(`  Кешбэк: ${cb.sum} (${cb.percent}%), действует до ${cb.expiration_date}`);
}
```

### Проверка бюджета кампании

```typescript
// Получаем бюджет конкретной кампании
const budgets = await sdk.promotion.postV2Budget({ advertIds: [12345] });
const budget = budgets.adverts[0];

if (!budget) {
  // null — кампания не в статусе 4/9/11 или не принадлежит продавцу
  console.log('Нет данных о бюджете кампании');
} else {
  console.log(`Бюджет кампании:`);
  console.log(`  Кампания: ${budget.advertId}`);
  console.log(`  Итого: ${budget.total} ${budget.currency}`);  // Сумма в рублях, не в копейках
}
```

### Пополнение бюджета кампании

```typescript
// Добавляем средства в бюджет кампании (кампания должна быть в статусе 11 — на паузе)
const deposit = await sdk.promotion.createBudgetDeposit(
  {
    sum: 10000,           // Сумма в рублях
    type: 0,              // 0 = с баланса, 1 = из взаимозачёта
    return: false         // Не возвращать средства на баланс
  },
  { id: 12345 }           // ID кампании
);

console.log('Пополнение прошло успешно');

// Запускаем кампанию после пополнения
await sdk.promotion.startCampaign(12345);
```

### Просмотр истории расходов

```typescript
// Получаем историю расходов за период
const spending = await sdk.promotion.getAdvUpd({
  from: '2025-01-01',
  to: '2025-01-31'
});

console.log('История расходов:');
for (const upd of spending) {
  console.log(`${upd.updTime}: Кампания ${upd.advertId} (${upd.campName})`);
  console.log(`  Сумма: ${upd.updSum} рублей`);
  console.log(`  Тип оплаты: ${upd.paymentType}`);
}
```

### Просмотр истории платежей

```typescript
// Получаем историю пополнений аккаунта
const paymentBody = await sdk.promotion.getAdvPayments({
  from: '2025-01-01',
  to: '2025-01-31'
});
// При HTTP 204 в Node.js приходит пустая строка.
const payments = Array.isArray(paymentBody) ? paymentBody : [];

console.log('История платежей:');
for (const payment of payments) {
  console.log(`${payment.date}: ${payment.sum} рублей (Статус: ${payment.cardStatus})`);
}
```

## Статистика и аналитика

### Полная статистика кампаний

::: warning getAdvFullstats() депрекирован — дедлайн 2027-02-08
Wildberries отключает `GET /adv/v3/fullstats` **2027-02-08**. До этой даты `getAdvFullstats()` работает и выводит одно предупреждение о депрекации на процесс. Переходите на `getAdvV4Fullstats()`: `ids: string` становится `advertIds: number[]`, `beginDate` / `endDate` не меняются, а вложенный ответ `days[]` / `boosterStats[]` становится плоскими строками с измерениями `date`, `nmId`, `placement` и `conversionType`. Полная таблица соответствия: [Migrating from getAdvFullstats() (v3) to getAdvV4Fullstats()](/modules/promotion#migrating-from-getadvfullstats-v3-to-getadvv4fullstats).
:::

```typescript
// Получаем комплексную статистику по кампаниям (v3 — депрекирован, до 2027-02-08 перейдите на getAdvV4Fullstats())
const stats = await sdk.promotion.getAdvFullstats({
  ids: '12345,23456',  // ID кампаний
  beginDate: '2025-01-01',
  endDate: '2025-01-31'
});

console.log('Эффективность кампаний:', stats);
```

### Плоская статистика кампаний (V4 — рекомендуется для новых интеграций)

`getAdvV4Fullstats()` возвращает плоские строки — кампания × товар × дата × размещение (`search` / `recommendation`) × тип конверсии (`direct` / `multicard` / `associated`) — вместо вложенной структуры `days[]`. Заменяет `getAdvFullstats()` (v3), который Wildberries отключает **2027-02-08**.

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [12345, 23456],  // массив, 1–50 ID (в v3 — строка через запятую)
  beginDate: '2025-01-01',
  endDate: '2025-01-31'       // макс. 31 день
});

for (const row of rows) {
  console.log(
    `${row.date} кампания=${row.advertId} товар=${row.nmId} ${row.placement}/${row.conversionType}: ` +
      `показы=${row.views} клики=${row.clicks} заказы=${row.orders} расход=${row.sum} ${row.currency}`
  );
}
```

### Статистика по ключевым словам

> Отдельный метод `getStatsKeywords()` **удалён в v4.0.0** (Wildberries отключил базовый v0/v1 advert API). Для оценки эффективности кампаний используйте `getAdvFullstats()` — он возвращает разбивку по дням, площадкам и артикулам, включая показы, клики, CTR и расход.

```typescript
// Статистика по кампании (используется для оценки эффективности на уровне ключевых слов/артикулов)
const stats = await sdk.promotion.getAdvFullstats({
  ids: '12345',
  beginDate: '2025-01-01',
  endDate: '2025-01-07'  // максимум 7 дней
});

for (const campaign of stats) {
  console.log(`Кампания ${campaign.advertId}: показов ${campaign.views}, кликов ${campaign.clicks}, CTR ${campaign.ctr}%`);
}
```

## Удалённые методы (v3.0.0)

В таблице приведены замены для методов, удалённых в v3.0.0. В этой версии также удалили `getAuctionAdverts()`, но к v3.1.0 метод вернулся.

| Удалённый метод | Замена | Примечания |
|-------------------|-------------|-------|
| `getPromotionCount()` | `getCampaignCount()` | Количество по типу и статусу |
| `createBidsMin()` | `getBidsMinV2()` | V2 работает в копейках |
| `updateAdvBid()` | `updateBids()` | Копейки |
| `getAdvStart()` | `startCampaign(id)` | Переименован |
| `getAdvPause()` | `pauseCampaign(id)` | Переименован |
| `createSeacatSaveAd()` | `createCampaign(data)` | Переименован |
| `getAutoGetnmtoadd()` | `getSupplierNms(subjectIds)` | Кампании типа 9 |
| `getAutoStatWords()` | `getAdvFullstats()` | Универсальная статистика |
| `getStatWords()` | `getAdvFullstats()` | Статистика через полную статистику |
| `createAdvFullstat()` | `getAdvFullstats()` | v2 POST → v3 GET |

## Удалённые методы (v4.0.0)

В SDK 7.0.0 запрашивайте данные кампаний через `getAdvertsV2({ ids: '12345,23456' })` до отключения 10 января 2027 года. В релизе после 7.0.0 появится `getAdvertsV3({ advertIds: '12345,23456' })`.

| Удалённый метод | Замена | Примечания |
|-------------------|-------------|-------|
| `getAuctionAdverts()` | `getAdvertsV3()` | К v3.1.0 вернулся с новой сигнатурой, в v4.0.0 снова удалён |
| `getPromotionAdverts()` | `getAdvertsV3()` | Данные кампаний |
| `updateBidsV2()` | `updateBids()` | Удалённый псевдоним |
| `updateAuctionBid()` | `updateBids()` | Рубли → копейки |
| `createAutoUpdatenm()` | `updateCampaignProducts()` | Кампании типа 9 |
| `createAutoSetExcluded()` | `setMinusPhrases()` | Управление минус-фразами |
| `getStatsKeywords()` | `getAdvFullstats()` | Статистика через полную статистику |

### Пример миграции

```typescript
// Удалён в v3.0.0
// const oldCampaigns = await sdk.promotion.getPromotionCount();

// Количество кампаний
const counts = await sdk.promotion.getCampaignCount();
// Данные кампаний в релизе после 7.0.0
const campaigns = await sdk.promotion.getAdvertsV3({ advertIds: '12345,23456' });
```

```typescript
// ❌ СТАРЫЙ (удалён, использовал рубли)
// const oldMinBids = await sdk.promotion.createBidsMin({
//   advert_id: 12345,
//   nm_ids: [983512347],
//   payment_type: 'cpm',
//   placement_types: ['search', 'recommendation']
// });

// ✅ НОВЫЙ (использует копейки)
const newMinBids = await sdk.promotion.getBidsMinV2({
  advert_id: 12345,
  nm_ids: [983512347],
  payment_type: 'cpm',
  placement_types: ['search', 'recommendation']
});
```

Полные инструкции по миграции см. в [Руководстве по миграции](/guides/migration-v2.4-promotion-deprecation).

## Обработка ошибок

### Комплексная обработка ошибок

```typescript
import {
  WildberriesSDK,
  RateLimitError,
  AuthenticationError,
  ValidationError,
  NetworkError,
  WBAPIError
} from 'daytona-wildberries-typescript-sdk';

async function manageCampaign(campaignId: number) {
  try {
    const campaigns = await sdk.promotion.getAdvertsV2({ ids: String(campaignId) });
    // Обрабатываем кампании...
  } catch (error) {
    if (error instanceof RateLimitError) {
      console.error('Превышен лимит запросов');
      console.error(`Повторить через: ${error.retryAfter} мс`);
      // SDK обрабатывает повторные попытки автоматически
    } else if (error instanceof AuthenticationError) {
      console.error('Недействительный API-ключ — проверьте учётные данные');
    } else if (error instanceof ValidationError) {
      console.error('Некорректный запрос:', error.message);
      // Исправьте параметры запроса
    } else if (error instanceof NetworkError) {
      console.error('Сетевая ошибка:', error.message);
      // Проверьте подключение к сети
    } else if (error instanceof WBAPIError) {
      console.error(`Ошибка API ${error.statusCode}: ${error.message}`);
    }
  }
}
```

### Обработка конкретных сценариев

```typescript
// Кампания не найдена
try {
  await sdk.promotion.startCampaign(999999999);
} catch (error) {
  if (error instanceof WBAPIError && error.statusCode === 404) {
    console.error('Кампания не найдена');
  }
}

// Недопустимое состояние кампании
try {
  // Попытка приостановить уже приостановленную кампанию
  await sdk.promotion.pauseCampaign(pausedCampaignId);
} catch (error) {
  if (error instanceof WBAPIError && error.statusCode === 400) {
    console.error('Кампания не находится в допустимом состоянии для этой операции');
  }
}
```

## Лимиты запросов

API рекламы использует различные лимиты запросов для разных категорий эндпоинтов:

### Уровни лимитов

| Категория | Запросов/мин | Интервал | Всплеск | Методы |
|-----------|-------------|----------|---------|--------|
| **Управление кампаниями** | 300 | 200 мс | 5 | `startCampaign`, `pauseCampaign`, `getAdvStop`, `getAdvDelete` |
| **Информация о кампаниях (V3)** | 300 | 200 мс | 5 | `getAdvertsV3`, `getCampaignCount` (класс токена Base — 1 req/час) |
| **Информация о кампаниях (V2, устарел)** | 300 | 200 мс | 5 | `getAdvertsV2` |
| **Обновление ставок** | 300 | 200 мс | 5 | `updateBids` |
| **Минимальные ставки** | 20 | 3 с | 5 | `getBidsMinV2` |
| **Баланс** | 60 | 1 с | 5 | `getAdvBalance` |
| **Бюджет кампаний** | 20 | 3 с | 4 | `postV2Budget` |
| **Статистика NormQuery** | 10 | 6 с | 20 | `getNormqueryStats` |
| **Ставки NormQuery** | 300 | 200 мс | 10 | `getNormqueryBids`, `deleteNormqueryBids` |
| **Установка ставок NormQuery** | 120 | 500 мс | 4 | `setNormqueryBids` |
| **Полная статистика** | 3 | 20 с | 1 | `getAdvFullstats`, `getAdvV4Fullstats` (класс токена Base — 1 req/час) |
| **Статистика WB Медиа** | 10 | 6 с | 10 | `getMediaCampaignsStats`, `getMediaGroupsStats`, `getMediaCreativesStats` (замена устаревшего `createAdvStat`) |

### Советы по лимитам

- SDK автоматически управляет лимитами с помощью очередей и повторных попыток
- **Методы статистики самые медленные** — `getAdvFullstats()` и `getAdvV4Fullstats()` допускают всего 3 запроса в минуту
- **Статистика NormQuery** также ограничена 10 запросами в минуту
- **Объединяйте операции в пакеты** по возможности для сокращения обращений к API
- Фильтруйте кампании на сервере. Пример для SDK 7.0.0 использует `getAdvertsV2()`. В релизе после 7.0.0 используйте `getAdvertsV3()` с параметром `paymentType`.

```typescript
// Эффективно: фильтрация на стороне сервера
const activeCampaigns = await sdk.promotion.getAdvertsV2({
  statuses: '9', // Только активные
  payment_type: 'cpm'
});

// Неэффективно: получаем всё и фильтруем локально
const allCampaigns = await sdk.promotion.getAdvertsV2();
const filtered = allCampaigns.adverts?.filter(c => c.status === 9);
```

## Лучшие практики

### 1. Используйте актуальные методы

Начиная с релиза после 7.0.0 получайте данные кампаний через `getAdvertsV3()`.

```typescript
// ✅ Рекомендуется
const campaigns = await sdk.promotion.getAdvertsV3();
// Минимальные ставки — getBidsMinV2(), обновление ставок — updateBids().

// Удалены в v3.0.0
// const oldCampaigns = await sdk.promotion.getPromotionCount();
// const oldMinBids = await sdk.promotion.createBidsMin({ ... });
// Удалён в v4.0.0
// await sdk.promotion.updateBidsV2({ ... });
```

### 2. Соблюдайте лимиты запросов

```typescript
// Используйте фильтрацию для сокращения обращений
const campaigns = await sdk.promotion.getAdvertsV3({
  statuses: '9,11' // Только активные и на паузе
});

// Не запрашивайте статистику слишком часто
// getAdvFullstats и getAdvV4Fullstats имеют интервал 20 секунд
```

### 3. Работайте с кампаниями типа 9

Все новые кампании должны быть типа 9 (ручные/единые ставки):

```typescript
// Создание кампании типа 9 с ручными ставками
const campaignId = await sdk.promotion.createCampaign({
  name: 'Моя кампания',
  nms: [983512347, 123456789],
  bid_type: 'manual',
  payment_type: 'cpm',
  placement_types: ['search', 'recommendation']
});
```

### 4. Мониторьте эффективность кампаний

```typescript
async function monitorCampaigns() {
  const campaigns = await sdk.promotion.getAdvertsV2({ statuses: '9' });

  const advertIds = (campaigns.adverts ?? []).map(campaign => campaign.id);
  if (advertIds.length === 0) return;

  // Проверяем бюджеты одним запросом (до 50 ID за вызов)
  const budgets = await sdk.promotion.postV2Budget({ advertIds });

  for (const budget of budgets.adverts) {
    if (!budget) continue; // Нет данных по кампании (не тот статус)

    if (budget.total < 1000) {
      console.warn(`У кампании ${budget.advertId} низкий бюджет: ${budget.total} ${budget.currency}`);
    }
  }
}
```

### 5. Используйте поисковые кластеры для оптимизации

```typescript
// Анализируем эффективность кластеров
const stats = await sdk.promotion.getNormqueryStats({
  from: '2025-01-01',
  to: '2025-01-31',
  items: [{ advert_id: 12345, nm_id: 983512347 }]
});

// Повышаем ставки для высокоэффективных кластеров
const highPerformers = stats.stats?.filter(s => (s.orders ?? 0) > 10);

if (highPerformers?.length) {
  await sdk.promotion.setNormqueryBids({
    bids: highPerformers.map(stat => ({
      advert_id: stat.advert_id!,
      nm_id: stat.nm_id!,
      norm_query: stat.norm_query!,
      bid: (stat.bid ?? 500) + 200 // Увеличиваем на 2 рубля
    }))
  });
}
```

## Связанные ресурсы

- [Справочник API: PromotionModule](/api/classes/PromotionModule)
- [Руководство по миграции: с типа 8 на тип 9](/guides/migration-v2.4-promotion-deprecation)
- [Лучшие практики рекламы](/guides/best-practices-advertising)
- [Руководство по статистике рекламы](/guides/advertising-statistics-guide)
- [Официальный API рекламы WB](https://dev.wildberries.ru/openapi/promotion)

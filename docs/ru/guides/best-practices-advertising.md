---
title: "Лучшие практики работы с рекламными кампаниями"
description: "Полное руководство по эффективному управлению рекламными кампаниями на Wildberries — жизненный цикл кампаний, оптимизация бюджета, стратегии ставок, управление ключевыми словами и мониторинг эффективности"
layout: doc
---

# Лучшие практики работы с рекламными кампаниями

Полное руководство по управлению рекламными кампаниями Wildberries через SDK — от создания кампании до оптимизации эффективности.

**Целевая аудитория**: разработчики e-commerce, создающие инструменты управления рекламой для маркетплейса Wildberries
**Требования**: базовая настройка SDK, знание TypeScript и async/await
**Время чтения**: 30 минут

---

## Содержание

1. [Архитектура рекламных кампаний](#архитектура-рекламных-кампаний)
2. [Жизненный цикл кампании](#жизненный-цикл-кампании)
3. [Управление бюджетом](#управление-бюджетом)
4. [Оптимизация ставок](#оптимизация-ставок)
5. [Управление ключевыми словами и фразами](#управление-ключевыми-словами-и-фразами)
6. [Статистика и мониторинг кампаний](#статистика-и-мониторинг-кампаний)
7. [Акции маркетплейса WB](#акции-маркетплейса-wb)
8. [Стратегия Rate Limiting](#стратегия-rate-limiting)
9. [Обработка ошибок](#обработка-ошибок)
10. [Полный рабочий пример](#полный-рабочий-пример)

---

## Архитектура рекламных кампаний

### Типы кампаний

| Тип | Описание | Статус |
|-----|----------|--------|
| `4` | В каталоге | **Устарел** |
| `5` | В карточке товара | **Устарел** |
| `6` | В поиске | **Устарел** |
| `7` | В рекомендациях | **Устарел** |
| `8` | Единая ставка | **Устарел** |
| `9` | Единая или ручная ставка | **Текущий** |

::: warning Типы 4–8 устарели
Все новые кампании должны использовать тип `9`. Типы 4–8 устарели. Отдельные методы получения списка кампаний типа 9 и типов 4–8 удалены в [v4.0.0](/guides/migration-v4). Список кампаний получайте через `getAdvertsV3()` (SDK 9.0.0 удалил `getAdvertsV2()`, эндпоинт которого WB отключает 10 января 2027 года).
:::

### Статусы кампаний

| Статус | Код | Описание |
|--------|-----|----------|
| Готова | `4` | Кампания создана, готова к запуску |
| Завершена | `7` | Кампания завершена |
| Отменена | `8` | Кампания отменена |
| Активна | `9` | Кампания работает |
| На паузе | `11` | Кампания приостановлена |
| Удаляется | `-1` | Кампания удаляется (3–10 мин) |

### Типы ставок

| Тип ставки | Описание | Когда применять |
|------------|----------|-----------------|
| `manual` | Отдельная ставка по товару и месту размещения | Тонкий контроль расходов |
| `unified` | Одна ставка для всех товаров и мест | Проще управлять, шире охват |

### Типы размещения

| Место | Описание |
|-------|----------|
| `search` | Реклама в результатах поиска |
| `recommendations` | Реклама в блоках рекомендаций |
| `combined` | И поиск, и рекомендации |

### Диаграмма переходов статусов

```
┌─────────┐     запуск     ┌─────────┐
│ Готова  │ ──────────────>│ Активна │
│   (4)   │                │   (9)   │
└────┬────┘                └────┬────┘
     │                          │
     │ удаление                 │ пауза
     ▼                          ▼
┌───────────┐            ┌──────────┐
│ Удаляется │            │ На паузе │
│   (-1)    │            │   (11)   │
└───────────┘            └────┬─────┘
                              │
     ┌────────────────────────┤ запуск
     │                        │
     │      остановка         ▼
     │    ◄───────────────────┘
     ▼
┌───────────┐
│ Завершена │
│    (7)    │
└───────────┘
```

---

## Жизненный цикл кампании

### Чек-лист перед запуском

Перед созданием кампании:

1. **Проверьте баланс аккаунта** — средств должно хватать
2. **Проверьте товары** — товары должны быть в наличии и подходить для рекламы
3. **Выберите тип ставки** — `manual` для тонкого контроля, `unified` для простоты
4. **Выберите размещение** — `search` для трафика с намерением купить, `recommendation` для охвата

### Создание кампании

```typescript
import { WildberriesSDK, RateLimitError, ValidationError } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Шаг 1: Проверяем баланс перед созданием
const balance = await sdk.promotion.getAdvBalance();
console.log(`Доступный баланс: ${balance.net}₽`);

if ((balance.net ?? 0) < 500) {
  throw new Error('Недостаточно средств для рекламы');
}

// Шаг 2: Создаём кампанию — метод возвращает ID кампании (number)
const campaignId = await sdk.promotion.createCampaign({
  name: 'Зимняя коллекция 2026',
  nms: [168120815, 173574852], // Артикулы WB (макс. 50)
  bid_type: 'manual',
  payment_type: 'cpm',
  placement_types: ['search']
});

console.log(`Кампания создана: ID ${campaignId}`);
```

### Последовательность запуска

Правильная последовательность: **Создать → Пополнить бюджет → Запустить**.

```typescript
const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

// 1. Создаём кампанию (возвращается в статусе 4 = готова)
const campaignId = await sdk.promotion.createCampaign({
  name: 'Весенняя распродажа 2026',
  nms: [168120815],
  bid_type: 'unified',
  payment_type: 'cpm',
  placement_types: ['search', 'recommendation']  // здесь 'recommendation' в единственном числе
});
await delay(5000);

// 2. Пополняем бюджет (кампания должна быть в статусе 4 или 11)
await sdk.promotion.createBudgetDeposit(
  { sum: 1000, type: 1 }, // type: 0=счёт, 1=баланс кабинета, 3=бонусы
  { id: campaignId }
);
await delay(5000);

// 3. Запускаем кампанию (переход из статуса 4 → 9)
await sdk.promotion.startCampaign(campaignId);
console.log('Кампания запущена!');
```

::: danger После пополнения бюджета
После пополнения бюджета кампания может перейти в статус «На паузе» (11). Явно вызовите `startCampaign(id)`, чтобы её активировать.
:::

### Методы управления кампанией

```typescript
// Поставить активную кампанию на паузу (статус 9 → 11)
await sdk.promotion.pauseCampaign(campaignId);

// Возобновить кампанию с паузы (статус 11 → 9)
await sdk.promotion.startCampaign(campaignId);

// Остановить кампанию окончательно (статус 4/9/11 → 7)
await sdk.promotion.getAdvStop({ id: campaignId });

// Удалить кампанию (только статус 4 → -1)
await sdk.promotion.getAdvDelete({ id: campaignId });

// Переименовать кампанию (любой статус)
await sdk.promotion.createAdvRename({
  advertId: campaignId,
  name: 'Новое название кампании'
});
```

::: danger Требования к статусу
- **Пополнение бюджета**: кампания должна быть на паузе (статус `11`) или готова (статус `4`)
- **Удаление**: работает только для статуса `4` (готова). Активную кампанию сначала нужно остановить.
- **Управление фразами**: кампания должна быть активной (статус `9`)
:::

### Получение списка всех кампаний

```typescript
// Все кампании, сгруппированные по типу и статусу
const overview = await sdk.promotion.getCampaignCount();
console.log(`Всего кампаний: ${overview.all}`);

overview.adverts?.forEach(group => {
  console.log(`Тип ${group.type}, Статус ${group.status}: ${group.count} кампаний`);
  group.advert_list?.forEach(ad => {
    console.log(`  ID: ${ad.advertId}, Последнее изменение: ${ad.changeTime}`);
  });
});
```

### Получение деталей кампании

Начиная с релиза 7.1.0 используйте `getAdvertsV3()` для фильтрации кампаний. Если курсор `next` непустой, передайте его с теми же фильтрами для получения следующей страницы.

```typescript
// Активные CPM-кампании
const activeDetails = await sdk.promotion.getAdvertsV3({
  statuses: '9',      // Фильтр: только активные
  paymentType: 'cpm'  // Фильтр: CPM-кампании
});
```

---

## Управление бюджетом

### Проверка баланса рекламного счета

```typescript
const balance = await sdk.promotion.getAdvBalance();
console.log(`Баланс (счёт): ${balance.balance}₽`);
console.log(`Баланс (кабинет): ${balance.net}₽`);
console.log(`Бонусы: ${balance.bonus}₽`);

if (balance.cashbacks?.length) {
  balance.cashbacks.forEach(cb => {
    console.log(`Кэшбэк: ${cb.percent}% (макс ${cb.sum}₽)`);
  });
}
```

### Пополнение бюджета кампании

::: tip Лучшая практика
Всегда ставьте кампанию на паузу перед пополнением бюджета, чтобы избежать состояния гонки.
:::

```typescript
// Сначала ставим кампанию на паузу
await sdk.promotion.pauseCampaign(campaignId);
await delay(2000);

// Пополняем на 1000₽ с баланса кабинета
await sdk.promotion.createBudgetDeposit(
  {
    sum: 1000,
    type: 1  // 0 = счёт, 1 = баланс кабинета, 3 = бонусы
  },
  { id: campaignId }
);

// Проверяем бюджет
const budgets = await sdk.promotion.postV2Budget({ advertIds: [campaignId] });
const b = budgets.adverts[0]; // null, если по кампании нет данных о бюджете
console.log(`Бюджет кампании: итого=${b?.total ?? 'н/д'} ${b?.currency ?? ''}`);

// Возобновляем кампанию
await sdk.promotion.startCampaign(campaignId);
```

### История расходов

```typescript
const to = new Date();
const from = new Date();
from.setDate(from.getDate() - 30);

// История затрат (УПД)
const expenses = await sdk.promotion.getAdvUpd({
  from: from.toISOString().split('T')[0],
  to: to.toISOString().split('T')[0]
});

let totalSpent = 0;
expenses.forEach(record => {
  console.log(`${record.campName}: ${record.updSum}₽`);
  totalSpent += record.updSum || 0;
});
console.log(`Всего потрачено за 30 дней: ${totalSpent}₽`);

// История пополнений счёта
const paymentBody = await sdk.promotion.getAdvPayments({
  from: from.toISOString().split('T')[0],
  to: to.toISOString().split('T')[0]
});
// При HTTP 204 в Node.js приходит пустая строка.
const payments = Array.isArray(paymentBody) ? paymentBody : [];
```

### Мониторинг бюджета

```typescript
async function monitorBudget(sdk: WildberriesSDK, campaignId: number, threshold: number) {
  const budgets = await sdk.promotion.postV2Budget({ advertIds: [campaignId] });
  const b = budgets.adverts[0];
  const budget = b?.total ?? 0;

  if (budget < threshold) {
    console.warn(`⚠️ Низкий бюджет кампании ${campaignId}: ${budget}₽ (порог: ${threshold}₽)`);

    // Автопополнение с баланса кабинета
    const balance = await sdk.promotion.getAdvBalance();
    if ((balance.net ?? 0) >= 500) {
      await sdk.promotion.pauseCampaign(campaignId);
      await delay(2000);
      await sdk.promotion.createBudgetDeposit(
        { sum: 500, type: 1 },
        { id: campaignId }
      );
      await sdk.promotion.startCampaign(campaignId);
      console.log(`✅ Кампания ${campaignId} пополнена на 500₽`);
    } else {
      console.error(`❌ Недостаточно средств на балансе кабинета: ${balance.net}₽`);
    }
  }
}
```

---

## Оптимизация ставок

### Минимальные ставки по товарам

Перед установкой ставок проверьте минимально допустимые (значения в копейках):

```typescript
const minBids = await sdk.promotion.getBidsMinV2({
  advert_id: campaignId,
  nm_ids: [168120815, 173574852],
  payment_type: 'cpm',  // 'cpm' (за 1000 показов) или 'cpc' (за клик)
  placement_types: ['search']
});

// Ответ: { bids: [{ nm_id, bids: [{ type, value, currency? }] }] }
minBids.bids.forEach(item => {
  item.bids.forEach(({ type, value, currency }) => {
    console.log(`Артикул ${item.nm_id} (${type}): мин. ставка = ${value} ${currency ?? ''}`);
  });
});
```

### Обновление ставок (в копейках)

Для единой и ручной ставки используйте `updateBids()` и передавайте значения в копейках. Из методов со ставками в рублях `updateAdvBid()` удалили в v3.0.0, а `updateAuctionBid()` — в v4.0.0.

Для кампаний с `bid_type: 'manual'` ставки задаются по товару и месту размещения:

```typescript
await sdk.promotion.updateBids({
  bids: [{
    advert_id: campaignId,
    nm_bids: [
      {
        nm_id: 168120815,
        bid_kopecks: 30000,  // 300₽ в копейках
        placement: 'search'
      },
      {
        nm_id: 168120815,
        bid_kopecks: 20000,  // 200₽
        placement: 'recommendations'
      },
      {
        nm_id: 173574852,
        bid_kopecks: 25000,  // 250₽
        placement: 'search'
      }
    ]
  }]
});
```

### CPM vs CPC: выбор стратегии

| Стратегия | Когда применять | Преимущество |
|-----------|-----------------|--------------|
| **CPM** (за 1000 показов) | Узнаваемость бренда, новые товары | Предсказуемая стоимость, максимальный охват |
| **CPC** (за клик) | Performance-кампании, проверенные товары | Оплата только за вовлечение |

::: tip Стратегия оптимизации ставок
1. Начните с минимальных ставок, чтобы проверить эффективность
2. Следите за CTR и конверсией 3–5 дней
3. Постепенно повышайте ставки для товаров с хорошими показателями
4. Снижайте или убирайте ставки для товаров с низким ROAS
:::

---

## Управление ключевыми словами и фразами

::: warning Нужна активная кампания
Методы управления ключевыми словами и фразами требуют, чтобы кампания была в **активном** статусе (`9`). Запустите кампанию перед изменением ключевых слов.
:::

### Минус-фразы (исключённые запросы)

Уберите нерелевантные поисковые запросы, чтобы улучшить таргетинг рекламы. Удалённые методы `createSearchSetExcluded()` / `createAutoSetExcluded()` заменены на `setMinusPhrases()` на базе normquery:

```typescript
// Установить минус-фразы для пары кампания+товар
await sdk.promotion.setMinusPhrases({
  advert_id: campaignId,
  nm_id: 168120815,
  norm_queries: ['дёшево', 'скидка', 'б/у', 'битый']
});

// Очистить все минус-фразы (передайте пустой массив)
await sdk.promotion.setMinusPhrases({
  advert_id: campaignId,
  nm_id: 168120815,
  norm_queries: []
});
```

### Фиксированные фразы (удалены в v3.0.0)

Методы управления фиксированными фразами (`createSearchSetPlu()`, `getSearchSetPlus()`) **удалены в v3.0.0** — WB отключил соответствующие эндпоинты search-phrase v1. Прямой замены нет. Для статистики по поисковым кластерам используйте `getNormqueryStats()`, по артикулам — `getAdvV4Fullstats()`.

### Управление товарами в кампании

```typescript
// Товары, доступные для добавления (по категории)
const available = await sdk.promotion.getSupplierNms([subjectId]);
console.log(`Доступно товаров: ${available.length}`);

// Добавить/удалить товары
await sdk.promotion.updateCampaignProducts({
  campaigns: [{
    advert_id: campaignId,
    add_nms: [168120815, 173574852],    // Добавить эти товары
    delete_nms: [111111111]              // Удалить этот товар
  }]
});
```

### Итеративная работа с ключевыми словами

::: tip Пошаговая оптимизация
1. Запустите кампанию с широким таргетингом
2. Через 3–5 дней проверьте эффективность по ключевым словам и артикулам через `getAdvV4Fullstats()`
3. Добавьте неэффективные запросы в минус-фразы через `setMinusPhrases()`
4. Повторяйте каждые 1–2 недели
:::

---

## Статистика и мониторинг кампаний

### Полная статистика кампании

`getAdvV4Fullstats()` (`GET /api/advert/v4/fullstats`) возвращает **плоские строки**: по одной на кампанию × артикул × дату × размещение (`search` / `recommendation`) × тип конверсии (`direct` / `multicard` / `associated`). До 50 кампаний за запрос, период — не более 31 дня. Денежные поля (`sum`, `cpc`, `sumPrice`) — числа в валюте `currency`. Подробнее — в [руководстве по рекламной статистике](./advertising-statistics-guide.md).

::: info Удалено в SDK 9.0.0
SDK 9.0.0 удалил `getAdvFullstats()` — WB отключает `GET /adv/v3/fullstats` **2027-02-08**. В `getAdvV4Fullstats()` параметр `ids: string` стал `advertIds: number[]`, а вложенные `days[]` — плоскими строками.
:::

::: danger Строгий лимит запросов
`getAdvV4Fullstats()` допускает только **3 запроса в минуту** с интервалом **20 секунд**. При более частых вызовах получите ошибку 429.
:::

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [campaignId],     // 1–50 ID
  beginDate: '2026-01-01',
  endDate: '2026-01-31'        // Макс 31 день от beginDate
});

rows.forEach(row => {
  console.log(`${row.date} кампания ${row.advertId}, артикул ${row.nmId} (${row.placement}/${row.conversionType}):`);
  console.log(`  Показы: ${row.views}, Клики: ${row.clicks}, CTR: ${row.ctr}%`);
  console.log(`  CPC: ${row.cpc} ${row.currency}, Заказы: ${row.orders}, Добавлений в корзину: ${row.atbs}`);
  console.log(`  Конверсия: ${row.cr}%, Расход: ${row.sum} ${row.currency}`);
});
```

### Детализация по артикулам (SKU)

В каждой строке уже есть `nmId`, поэтому свод по артикулам — один проход. `clicks` и `sum` заполняются только для `conversionType = 'direct'`.

```typescript
interface SkuMetrics {
  nmId: number;
  clicks: number;
  views: number;
  orders: number;
  spent: number;
}

const skuMap = new Map<number, SkuMetrics>();

for (const row of rows) {
  const existing = skuMap.get(row.nmId) ?? { nmId: row.nmId, clicks: 0, views: 0, orders: 0, spent: 0 };
  existing.clicks += row.clicks;
  existing.views += row.views;
  existing.orders += row.orders;
  existing.spent += row.sum;
  skuMap.set(row.nmId, existing);
}

for (const [nmId, metrics] of skuMap) {
  const cpa = metrics.orders > 0 ? (metrics.spent / metrics.orders).toFixed(2) : 'н/д';
  console.log(`Артикул ${nmId}: ${metrics.clicks} кликов, ${metrics.orders} заказов, расход ${metrics.spent}, CPA=${cpa}`);
}
```

### Статистика по ключевым словам

> Отдельный метод `getStatsKeywords()` **удалён в v4.0.0**, а `getStatWords()` (ручная ставка) и `getAutoStatWords()` (единая ставка) — в **v3.0.0**. Статистику по поисковым кластерам (ключевым словам) даёт `getNormqueryStats()`; разбивку по дням, размещениям и артикулам — `getAdvV4Fullstats()`.

```typescript
// Эффективность кампании за последние 7 дней, свод по датам
const { rows: weekRows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [campaignId],
  beginDate: '2026-01-25',
  endDate: '2026-01-31'     // Диапазон не более 31 дня
});

const byDate = new Map<string, { views: number; clicks: number; spend: number }>();
for (const row of weekRows) {
  const day = byDate.get(row.date) ?? { views: 0, clicks: 0, spend: 0 };
  day.views += row.views;
  day.clicks += row.clicks;
  day.spend += row.sum;
  byDate.set(row.date, day);
}
for (const [date, day] of byDate) {
  console.log(`  ${date}: показы=${day.views}, клики=${day.clicks}, расход=${day.spend}`);
}
```

### Опрос статистики с учётом лимитов

```typescript
const SAFE_DELAY = 21000; // 21 секунда между запросами

async function getStatsForCampaigns(sdk: WildberriesSDK, campaignIds: number[], period: { start: string; end: string }) {
  const results = [];

  // Пакет: до 50 ID за запрос
  for (let i = 0; i < campaignIds.length; i += 50) {
    const batch = campaignIds.slice(i, i + 50);

    try {
      const { rows } = await sdk.promotion.getAdvV4Fullstats({
        advertIds: batch,
        beginDate: period.start,
        endDate: period.end
      });
      results.push(...rows);
    } catch (error) {
      if (error instanceof RateLimitError) {
        console.log(`Превышен лимит, ждём ${error.retryAfter}мс`);
        await delay(error.retryAfter);
        i -= 50; // Повторяем этот пакет
        continue;
      }
      throw error;
    }

    // Ждём между пакетами
    if (i + 50 < campaignIds.length) {
      await delay(SAFE_DELAY);
    }
  }

  return results;
}
```

---

## Акции маркетплейса WB

::: info Акции ≠ Рекламные кампании
**Акции маркетплейса WB** — это распродажи, организованные Wildberries (например, «Чёрная пятница», «Экспресс-скидки»). Они отличаются от **рекламных кампаний**, которые продавцы создают и ведут сами.

| Аспект | Акции | Реклама |
|--------|-------|---------|
| Создатель | Wildberries | Продавец |
| API домен | `dp-calendar-api.wildberries.ru` | `advert-api.wildberries.ru` |
| Цель | Распродажи всего маркетплейса | Платная реклама товаров |
| Стоимость | Обычно бесплатное участие | Оплата за клик/показ |
:::

### Работа с календарём акций

```typescript
// Локальная форма — в версии 7.0.0 метод SDK возвращает `unknown`
// (см. «Типы ответов Calendar API» в руководстве по модулю Promotion).
// В релизе 7.1.0 метод возвращает типизированный `PromotionsListResponse`,
// локальная форма и приведение типа там не нужны.
interface CalendarPromotionsResponse {
  data?: { promotions?: Array<{ name?: string; type?: string; startDateTime?: string; endDateTime?: string }> };
}

const promotions = (await sdk.promotion.getCalendarPromotions({
  startDateTime: '2026-01-01T00:00:00Z',
  endDateTime: '2026-12-31T23:59:59Z',
  allPromo: true,
  limit: 100,
  offset: 0
})) as CalendarPromotionsResponse;

promotions.data?.promotions?.forEach(promo => {
  console.log(`${promo.name} (${promo.type}): ${promo.startDateTime} — ${promo.endDateTime}`);
});
```

### Детали акции

В версии 7.0.0 поле `promotionIDs` принимает только строку (например, `{ promotionIDs: '1854' }`), а метод возвращает `Promise<unknown>`. Поддержка массива и типизированный ответ из примера ниже появятся в релизе 7.1.0.

```typescript
const details = await sdk.promotion.getPromotionsDetails({
  promotionIDs: [1854, 1852, 1851]
});

details.data?.promotions?.forEach(promo => {
  console.log(`${promo.name}:`);
  console.log(`  В акции: ${promo.inPromoActionTotal} товаров`);
  console.log(`  Доступно: ${promo.notInPromoActionTotal} товаров`);
});
```

### Добавление товаров в акцию

В версии 7.0.0 метод `getPromotionsNomenclatures()` возвращает `Promise<unknown>`. В релизе 7.1.0 он возвращает `Promise<PromotionsNomenclaturesResponse>`. У каждого товара типа `PromotionsGoodsList` артикул WB указан в необязательном поле `id`. Пропускайте товары без артикула.

```typescript
// Сначала проверяем подходящие товары
const eligible = await sdk.promotion.getPromotionsNomenclatures({
  promotionID: 1854,
  inAction: false,  // false = ещё не добавлены, можно добавить
  limit: 100,
  offset: 0
});

console.log(`Подходящих товаров: ${eligible.data?.nomenclatures?.length}`);

// Добавляем подходящие товары (тело запроса — релиз 7.1.0, см. примечание ниже)
const nmIDs = (eligible.data?.nomenclatures ?? [])
  .map(product => product.id)
  .filter((id): id is number => typeof id === 'number');

if (nmIDs.length > 0) {
  const upload = await sdk.promotion.uploadPromotionProducts({
    data: {
      promotionID: 1854,
      uploadNow: true,      // true = установить скидку сейчас, false = в момент старта акции
      nomenclatures: nmIDs  // от 1 до 1000 уникальных артикулов WB за запрос
    }
  });

  // Сохраните ID загрузки — по нему проверяется её состояние
  console.log(`ID загрузки: ${upload.data?.uploadID}, уже существует: ${upload.data?.alreadyExists}`);
}
```

::: info Версии 7.x и 8.x
В 8.x `createPromotionsUpload(data)` требует тело запроса. `uploadPromotionProducts(data)` (добавлен в 7.1.0) принимает то же тело и возвращает тот же ответ. В 7.x устаревший `createPromotionsUpload(): Promise<unknown>` сохранял сигнатуру 7.0.0 без аргументов и отправлял пустой POST, который не добавляет товары. В версии 7.0.0 три метода чтения Calendar API возвращают `Promise<unknown>`. В релизе 7.1.0 у всех трёх методов типизированные ответы.
:::

::: warning Вызов меняет цены
`uploadPromotionProducts(data)` применяет акционную скидку к реальным товарам. Метод неприменим для автоакций (`type: 'auto'`). Передавайте `uploadNow` явно — значение по умолчанию WB не документирует. Результат проверяйте по ID загрузки: `sdk.products.getHistoryTasks({ uploadID })` — обработанная загрузка, `sdk.products.getBufferTasks({ uploadID })` — загрузка в обработке (скидки, которые применятся только в момент старта акции).
:::

::: tip Совмещайте акции с рекламой
Участие в акциях маркетплейса WB вместе с рекламными кампаниями усиливает видимость. Товары в акциях получают органический буст — платная реклама поверх повышает конверсию.
:::

---

## Стратегия Rate Limiting

### Справочник лимитов

| Метод | Лимит | Интервал |
|-------|-------|----------|
| Большинство операций с кампаниями | 5 запр/сек | 200мс |
| `createCampaign()` | 5 запр/мин | 12с |
| `createBudgetDeposit()` | 1 запр/сек | 1с |
| `getAdvV4Fullstats()` | 3 запр/мин | 20с |
| `getMediaCampaignsStats()`, `getMediaGroupsStats()`, `getMediaCreativesStats()` | 10 запр/мин | 6с |
| `getBidsMinV2()` | 20 запр/мин | 3с |
| `getAdvBalance()` | 60 запр/мин | — |
| `postV2Budget()` | 20 запр/мин | 3с |
| `getCampaignCount()` | 300 запр/мин | — |
| `getAdvertsV3()` | 300 запр/мин | 200мс |

### Обработка RateLimitError

```typescript
import { RateLimitError } from 'daytona-wildberries-typescript-sdk';

async function safeApiCall<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (error instanceof RateLimitError) {
        const waitTime = error.retryAfter || 21000;
        console.log(`Превышен лимит (попытка ${attempt + 1}), ждём ${waitTime}мс`);
        await delay(waitTime);
        continue;
      }
      throw error;
    }
  }
  throw new Error('Исчерпано число повторов');
}

// Использование
const stats = await safeApiCall(() =>
  sdk.promotion.getAdvV4Fullstats({
    advertIds: [12345],
    beginDate: '2026-01-01',
    endDate: '2026-01-31'
  })
);
```

---

## Обработка ошибок

### Типичные ошибки

| Ошибка | Причина | Решение |
|--------|---------|---------|
| Ошибка валидации при пополнении бюджета | Кампания не в статусе 11 | Сначала поставьте кампанию на паузу: `pauseCampaign(id)` |
| Ошибка валидации при работе с фразами | Кампания не активна (статус 9) | Сначала запустите кампанию: `startCampaign(id)` |
| Ошибка авторизации при операциях записи | У API-ключа нет прав на рекламу | Запросите расширенные права в личном кабинете WB |
| Кампания создана со статусом 7 | Товар не подходит для рекламы | Проверьте наличие и остатки товара |
| Не удаётся удалить кампанию | Кампания не в статусе 4 | Сначала остановите её: `getAdvStop()` |
| `getAdvV4Fullstats()` возвращает пустой `rows` | У кампании не было активности за период | Проверьте даты и статус кампании (7/9/11) |
| Ошибки 429 (rate limit) | Слишком много запросов | Добавьте задержки (см. «Стратегия Rate Limiting») |

### Паттерн обработки

```typescript
import {
  WildberriesSDK,
  ValidationError,
  AuthenticationError,
  RateLimitError,
  NetworkError,
  WBAPIError
} from 'daytona-wildberries-typescript-sdk';

async function safeCampaignOperation(sdk: WildberriesSDK, campaignId: number) {
  try {
    await sdk.promotion.startCampaign(campaignId);
    console.log('Кампания запущена');
  } catch (error) {
    if (error instanceof ValidationError) {
      console.error(`Недопустимая операция: ${error.message}`);
      // Проверьте статус кампании и повторите с правильным состоянием
    } else if (error instanceof AuthenticationError) {
      console.error('У API-ключа нет нужных прав');
      // Сообщите администратору о проблеме с правами
    } else if (error instanceof RateLimitError) {
      console.error(`Превышен лимит, повтор через ${error.retryAfter}мс`);
      await delay(error.retryAfter);
      // Повторите операцию
    } else if (error instanceof NetworkError) {
      console.error('Сетевая ошибка, проверьте соединение');
      // Реализуйте повтор с экспоненциальной задержкой
    } else if (error instanceof WBAPIError) {
      console.error(`Ошибка API ${error.statusCode}: ${error.message}`);
    } else {
      throw error;
    }
  }
}
```

---

## Полный рабочий пример

Сквозное управление кампанией с обработкой ошибок и учётом лимитов:

```typescript
import {
  WildberriesSDK,
  RateLimitError,
  ValidationError
} from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });
const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

async function runCampaignWorkflow() {
  let campaignId: number | null = null;

  try {
    // ── Шаг 1: Проверка баланса ──
    const balance = await sdk.promotion.getAdvBalance();
    console.log(`\n=== Баланс аккаунта ===`);
    console.log(`Кабинет: ${balance.net}₽, Бонусы: ${balance.bonus}₽`);
    if ((balance.net ?? 0) < 1000) {
      throw new Error(`Недостаточно средств: ${balance.net}₽ (нужно 1000₽)`);
    }
    await delay(1000);

    // ── Шаг 2: Создание кампании ──
    console.log(`\n=== Создание кампании ===`);
    campaignId = await sdk.promotion.createCampaign({
      name: 'SDK Best Practices Demo',
      nms: [168120815],
      bid_type: 'manual',
      payment_type: 'cpm',
      placement_types: ['search']
    });
    console.log(`Кампания создана: ${campaignId}`);
    await delay(5000);

    // ── Шаг 3: Пополнение бюджета ──
    console.log(`\n=== Пополнение бюджета ===`);
    await sdk.promotion.createBudgetDeposit(
      { sum: 1000, type: 1 },
      { id: campaignId }
    );
    const budgets = await sdk.promotion.postV2Budget({ advertIds: [campaignId] });
    const b = budgets.adverts[0];
    console.log(`Бюджет: ${b?.total ?? 'н/д'}₽`);
    await delay(5000);

    // ── Шаг 4: Проверка минимальных ставок ──
    console.log(`\n=== Проверка ставок ===`);
    const minBids = await sdk.promotion.getBidsMinV2({
      advert_id: campaignId,
      nm_ids: [168120815],
      payment_type: 'cpm',
      placement_types: ['search']
    });
    const minBid = minBids.bids[0]?.bids[0]?.value ?? 100;  // копейки
    console.log(`Минимальная ставка: ${minBid} (копейки)`);
    await delay(5000);

    // ── Шаг 5: Установка ставок ──
    console.log(`\n=== Установка ставок ===`);
    await sdk.promotion.updateBids({
      bids: [{
        advert_id: campaignId,
        nm_bids: [{
          nm_id: 168120815,
          bid_kopecks: minBid + 5000,  // минимум + 50₽, в копейках
          placement: 'search'
        }]
      }]
    });
    console.log(`Ставка установлена: ${minBid + 5000} копеек`);
    await delay(5000);

    // ── Шаг 6: Запуск кампании ──
    console.log(`\n=== Запуск кампании ===`);
    await sdk.promotion.startCampaign(campaignId);
    console.log('Кампания запущена!');
    await delay(5000);

    // ── Шаг 7: Минус-фразы ──
    console.log(`\n=== Управление ключевыми словами ===`);
    await sdk.promotion.setMinusPhrases({
      advert_id: campaignId,
      nm_id: 168120815,
      norm_queries: ['дёшево', 'б/у', 'битый', 'подделка']
    });
    console.log('Минус-фразы установлены');
    await delay(5000);

    // ── Шаг 8: Мониторинг эффективности ──
    console.log(`\n=== Эффективность кампании ===`);
    // Ждём, пока кампания накопит данные (в продакшене опрашивайте периодически)
    const { rows } = await sdk.promotion.getAdvV4Fullstats({
      advertIds: [campaignId],
      beginDate: new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0]
    });

    if (rows.length > 0) {
      // Свод плоских строк (clicks и sum заполняются только для conversionType = 'direct')
      const t = rows.reduce(
        (acc, r) => ({
          views: acc.views + r.views,
          clicks: acc.clicks + r.clicks,
          orders: acc.orders + r.orders,
          sum: acc.sum + r.sum
        }),
        { views: 0, clicks: 0, orders: 0, sum: 0 }
      );
      const ctr = t.views > 0 ? (t.clicks / t.views) * 100 : 0;
      const cpc = t.clicks > 0 ? t.sum / t.clicks : 0;
      const cr = t.clicks > 0 ? (t.orders / t.clicks) * 100 : 0;
      const currency = rows[0].currency;
      console.log(`Показы: ${t.views}, Клики: ${t.clicks}, CTR: ${ctr.toFixed(2)}%`);
      console.log(`Заказы: ${t.orders}, Расход: ${t.sum} ${currency}`);
      console.log(`CPC: ${cpc.toFixed(2)} ${currency}, Конверсия: ${cr.toFixed(2)}%`);

      // ── Шаг 9: Оптимизация по данным ──
      if (ctr < 1.0) {
        console.log('\n⚠️ Низкий CTR — скорректируйте ставку или добавьте минус-фразы');
      }
      if (t.orders > 0 && t.sum / t.orders > 500) {
        console.log('\n⚠️ Высокий CPA — рассмотрите снижение ставки');
      }
    }

  } catch (error) {
    if (error instanceof RateLimitError) {
      console.error(`Превышен лимит. Повтор через: ${error.retryAfter}мс`);
    } else if (error instanceof ValidationError) {
      console.error(`Ошибка валидации: ${error.message}`);
    } else {
      console.error('Неожиданная ошибка:', error);
    }
  } finally {
    // ── Очистка ──
    if (campaignId) {
      try {
        await sdk.promotion.pauseCampaign(campaignId);
        await delay(2000);
        await sdk.promotion.getAdvStop({ id: campaignId });
        console.log(`\nКампания ${campaignId} остановлена`);
      } catch {
        console.log('Очистка: кампания уже может быть остановлена');
      }
    }
  }
}

runCampaignWorkflow();
```

---

## Связанные ресурсы

- [Лучшие практики по аналитике воронки продаж](./best-practices-sales-funnel.md) — анализ органической и рекламной воронки
- [Руководство по рекламной статистике](./advertising-statistics-guide.md) — подробный справочник по методам статистики
- [Руководство по модулю Promotion](./promotion-advertising.md) — полный справочник по API модуля Promotion
- [Лучшие практики для продакшена](./best-practices.md) — общие рекомендации по SDK
- [Устранение неполадок](./troubleshooting.md) — типичные проблемы и решения
- [Миграция v4.0.0](/guides/migration-v4) — удалённые методы и поддерживаемые замены

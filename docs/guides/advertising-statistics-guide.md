# Рекламная статистика: Полное руководство

Подробная инструкция по получению всех данных рекламной статистики через SDK для фронт-энд и бэк-энд сервисов.

::: tip Language note — это руководство написано на русском
This page lives in the English docs tree (`docs/guides/`) but its text is **Russian**; it has not been translated. A short Russian summary lives at [/ru/guides/advertising-statistics-guide](/ru/guides/advertising-statistics-guide). Method names, parameters and code samples are language-neutral.
:::

## Содержание

[[toc]]

## Карта методов

| Метод | Что возвращает | Rate Limit | HTTP |
|-------|---------------|------------|------|
| [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат) | Статистика кампаний в плоском формате: клики, показы, заказы, расходы по строке на кампанию × товар × дату × размещение × тип конверсии | **3 req/min, интервал 20с** | GET |
| [`getMediaCampaignsStats()`](#getmedia-stats-новая-статистика-wb-медиа) | Статистика медиакампаний по кампаниям | **10 req/min, интервал 6с** | POST |
| [`getMediaGroupsStats()`](#getmedia-stats-новая-статистика-wb-медиа) | Статистика медиакампаний по группам | **10 req/min, интервал 6с** | POST |
| [`getMediaCreativesStats()`](#getmedia-stats-новая-статистика-wb-медиа) | Статистика медиакампаний по креативам | **10 req/min, интервал 6с** | POST |
| [`getAdvBalance()`](#getadvbalance) | Баланс рекламного кабинета | 60 req/min | GET |
| [`postV2Budget()`](#postv2budget) | Бюджеты кампаний (до 50 ID за запрос) | 20 req/min | POST |
| [`getAdvUpd()`](#getadvupd) | История расходов (УПД) | 60 req/min | GET |
| [`getAdvPayments()`](#getadvpayments) | История пополнений | 60 req/min | GET |
| [`getCampaignCount()`](#getcampaigncount) | Список всех кампаний с ID | 300 req/min | GET |

::: danger Удалённые методы SDK
В v3.0.0 удалили `createAdvFullstat()`, `getStatWords()`, `getAutoStatWords()` и `getPromotionCount()`. В v4.0.0 удалили `getStatsKeywords()` и повторно удалили `getAuctionAdverts()`.

В v9.0.0 удалили методы, которые Wildberries отключает: `getAdvFullstats()` (`GET /adv/v3/fullstats`, 2027-02-08) → [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат); `createAdvStat()` (`POST /adv/v1/stats`, 2027-02-15) → [`getMedia*Stats()`](#getmedia-stats-новая-статистика-wb-медиа); `getAdvertsV2()` (`GET /api/advert/v2/adverts`, 2027-01-10) → `getAdvertsV3()`.

Для подсчёта кампаний используйте `getCampaignCount()`, для [данных кампаний](#getauctionadverts-удалён-в-v4-0-0) — `getAdvertsV3()`.
:::

---

## Инициализация SDK

```typescript
import { WildberriesSDK, RateLimitError } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  retryConfig: {
    maxRetries: 3,
    retryDelay: 1000,
    exponentialBackoff: true,
  },
});
```

---

## getAdvV4Fullstats: новый плоский формат

Статистика кампаний — `GET /api/advert/v4/fullstats`, домен `advert-api.wildberries.ru`. Возвращает показы, клики, CTR, CPC, заказы и расходы: одна строка на комбинацию кампания × товар × дата × размещение × тип конверсии.

::: info Удалено в SDK 9.0.0
SDK 9.0.0 удалил `getAdvFullstats()` (WB отключает `GET /adv/v3/fullstats` 2027-02-08); используйте `getAdvV4Fullstats()`. Таблица соответствия — [ниже](#отличия-от-getadvfullstats-v3).
:::

### Параметры

| Параметр | Тип | Обязательный | Описание |
|----------|-----|:---:|-----------|
| `advertIds` | `number[]` | Да | ID кампаний, от **1 до 50** значений. SDK сериализует массив через запятую |
| `beginDate` | `string` | Да | Начало периода, формат `YYYY-MM-DD` |
| `endDate` | `string` | Да | Конец периода, формат `YYYY-MM-DD` |

::: warning Ограничения
- Максимальный период: **31 день** от `beginDate` (SDK не проверяет на клиенте — режьте длинные диапазоны сами)
- Работает только для кампаний в статусах: **7** (завершена), **9** (активна), **11** (на паузе)
- Rate limit: **3 запроса в минуту**, интервал **20 секунд**, всплеск 1 (для токенов класса Base без секретного ключа — 1 запрос в час)
- Ошибка `400` возвращает тело `StandardizedBatchError` (`title`, `detail`, `request_id`, `origin`, `status`) → в SDK это `ValidationError`
:::

### Отличия от getAdvFullstats (v3)

| getAdvFullstats() (v3) | getAdvV4Fullstats() (v4) |
|------------------------|--------------------------|
| `GET /adv/v3/fullstats` | `GET /api/advert/v4/fullstats` — тот же домен `advert-api` |
| `beginDate`, `endDate` (`YYYY-MM-DD`, период до 31 дня) | `beginDate`, `endDate` — без изменений |
| вложенные `days[]` и `boosterStats[]` | плоские строки: `date` и `nmId` в каждой строке |
| `ids: string` через запятую | `advertIds: number[]` (1–50) — передаётся массив, SDK склеивает через запятую |
| `sum_price` | `sumPrice` |
| нет разбивки по размещению | `placement`: `search` \| `recommendation` |
| нет типа конверсии | `conversionType`: `direct` \| `multicard` \| `associated` |
| `currency?` | `currency` (обязателен) |

### Структура ответа

`V4FullStatsResponse { rows: V4FullStatsRow[] }` — одна строка на комбинацию кампания × товар × дата × размещение × тип конверсии.

| Поле | Тип | Заполнение |
|------|-----|-----------|
| `advertId`, `nmId`, `date` | `number`, `number`, `string` | всегда |
| `placement` | `'search'` \| `'recommendation'` | всегда |
| `conversionType` | `'direct'` \| `'multicard'` \| `'associated'` | всегда |
| `currency` | `string` | всегда, ISO 4217 (напр. `RUB`) |
| `views` | `number` | `0` для `multicard` / `associated`, если показ засчитан на другом товаре |
| `clicks`, `sum` | `number` | только для `direct` |
| `ctr`, `cpc`, `atbs`, `orders`, `cr`, `shks`, `sumPrice`, `canceled` | `number` | всегда |
| `avgPos` | `number?` | только `placement = 'search'` **и** `conversionType = 'direct'` |

::: tip Денежные поля — числа
`sum`, `cpc`, `sumPrice` в V4 приходят **числами**, а не строками, как в статистике WB Медиа (`getMedia*Stats()`).
:::

### Пример

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [1234567, 2345678],
  beginDate: '2026-12-01',
  endDate: '2026-12-21', // не более 31 дня
});

for (const row of rows) {
  console.log(
    row.date,
    row.advertId,
    row.nmId,
    row.placement,
    row.conversionType,
    `views=${row.views} clicks=${row.clicks} orders=${row.orders} sum=${row.sum} ${row.currency}`,
  );
  if (row.avgPos !== undefined) console.log('  средняя позиция:', row.avgPos);
}

// Расход по кампаниям: списания несут только строки direct
const spendByAdvert = new Map<number, number>();
for (const row of rows) {
  if (row.conversionType !== 'direct') continue;
  spendByAdvert.set(row.advertId, (spendByAdvert.get(row.advertId) ?? 0) + row.sum);
}
```

### Дневная статистика

Измерение `date` есть в каждой строке — сгруппируйте по нему:

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [24483511],
  beginDate: '2026-12-01',
  endDate: '2026-12-07',
});

const byDate = new Map<string, { views: number; clicks: number; sum: number; orders: number }>();
for (const row of rows) {
  const day = byDate.get(row.date) ?? { views: 0, clicks: 0, sum: 0, orders: 0 };
  day.views += row.views;
  day.clicks += row.clicks; // clicks и sum заполнены только в строках direct
  day.sum += row.sum;
  day.orders += row.orders;
  byDate.set(row.date, day);
}

for (const [date, day] of [...byDate.entries()].sort(([a], [b]) => a.localeCompare(b))) {
  const ctr = day.views > 0 ? (day.clicks / day.views) * 100 : 0;
  console.log(`${date}: показы=${day.views}, клики=${day.clicks}, CTR=${ctr.toFixed(2)}%, ` +
    `расход=${day.sum}, заказы=${day.orders}`);
}
```

### Статистика по размещению и типу конверсии

V4 не делит статистику по платформам (сайт / Android / iOS). Вместо этого есть `placement` (`search` / `recommendation`) и `conversionType` (`direct` / `multicard` / `associated`):

```typescript
const bySlice = new Map<string, { views: number; clicks: number; orders: number }>();
for (const row of rows) {
  const key = `${row.placement}/${row.conversionType}`;
  const slice = bySlice.get(key) ?? { views: 0, clicks: 0, orders: 0 };
  slice.views += row.views;
  slice.clicks += row.clicks;
  slice.orders += row.orders;
  bySlice.set(key, slice);
}

for (const [key, slice] of bySlice) {
  console.log(`${key}: показы=${slice.views}, клики=${slice.clicks}, заказы=${slice.orders}`);
}
```

### Статистика по SKU (товарам)

```typescript
// Агрегация по товарам за весь период
interface SkuAggregated {
  nmId: number;
  views: number;
  clicks: number;
  orders: number;
  sum: number;
}

const skuMap = new Map<number, SkuAggregated>();
for (const row of rows) {
  const sku = skuMap.get(row.nmId) ?? { nmId: row.nmId, views: 0, clicks: 0, orders: 0, sum: 0 };
  sku.views += row.views;
  sku.clicks += row.clicks;
  sku.orders += row.orders;
  sku.sum += row.sum;
  skuMap.set(row.nmId, sku);
}

// Вывод по убыванию расходов
const sorted = [...skuMap.values()].sort((a, b) => b.sum - a.sum);
for (const sku of sorted) {
  console.log(`SKU ${sku.nmId}: ${sku.views} показов, ${sku.clicks} кликов, ` +
    `${sku.orders} заказов, расход ${sku.sum}`);
}
```

Названий товаров в ответе нет — при необходимости подтяните их по `nmId` из карточек товаров.

### Обработка rate limit

```typescript
import { RateLimitError, type V4FullStatsRow } from 'daytona-wildberries-typescript-sdk';

const DELAY_BETWEEN_REQUESTS = 21_000; // 21 секунда
const MAX_IDS_PER_REQUEST = 50;

/**
 * Получает статистику для произвольного количества кампаний
 * батчами по 50 ID с обработкой rate limit.
 */
async function getAllCampaignStats(
  campaignIds: number[],
  beginDate: string,
  endDate: string,
) {
  const results: V4FullStatsRow[] = [];

  for (let i = 0; i < campaignIds.length; i += MAX_IDS_PER_REQUEST) {
    const batch = campaignIds.slice(i, i + MAX_IDS_PER_REQUEST);

    let attempt = 0;
    while (attempt < 3) {
      try {
        const { rows } = await sdk.promotion.getAdvV4Fullstats({
          advertIds: batch,
          beginDate,
          endDate,
        });
        results.push(...rows);
        break; // Успешно, выходим из retry loop
      } catch (error) {
        if (error instanceof RateLimitError) {
          const waitMs = error.retryAfter ?? DELAY_BETWEEN_REQUESTS;
          console.warn(`Rate limit, ожидание ${waitMs}ms (попытка ${attempt + 1})`);
          await new Promise(r => setTimeout(r, waitMs));
          attempt++;
        } else {
          throw error; // Другие ошибки пробрасываем
        }
      }
    }

    // Пауза между батчами
    if (i + MAX_IDS_PER_REQUEST < campaignIds.length) {
      await new Promise(r => setTimeout(r, DELAY_BETWEEN_REQUESTS));
    }
  }

  return results;
}
```

### Миграция: до и после

До (v3, удалён в SDK 9.0.0) — вложенная структура:

```typescript
// sdk-call-check: historical
const stats = await sdk.promotion.getAdvFullstats({
  ids: '1234567,2345678',
  beginDate: '2026-12-01',
  endDate: '2026-12-21',
});
```

После (v4) — плоские строки, те же даты и те же ID кампаний:

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [1234567, 2345678],
  beginDate: '2026-12-01',
  endDate: '2026-12-21',
});
```

Подробная таблица миграции — в [Promotion Module](/modules/promotion#migrating-from-getadvfullstats-v3-to-getadvv4fullstats).

---

## getAdvFullstats (удалён в v9.0.0)

::: danger Удалено в v9.0.0
Метод `getAdvFullstats()` (`GET /adv/v3/fullstats`) **удалён в v9.0.0**: Wildberries отключает endpoint 2027-02-08. Используйте [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат) — параметр `advertIds: number[]` вместо `ids: string`, плоские строки `rows[]` вместо вложенных `days[]`. Таблица соответствия — [Отличия от getAdvFullstats (v3)](#отличия-от-getadvfullstats-v3).
:::

---

## getStatsKeywords (удалён в v4.0.0)

::: danger Удалено в v4.0.0
Метод `getStatsKeywords()` **удалён в v4.0.0** (WB отключил v0/v1 advert API). Для статистики по кампаниям и SKU используйте [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат) — он возвращает строки по дням, товарам и размещениям, включая показы, клики, CTR и расход.
:::

Ранее метод возвращал статистику по ключевым словам из поиска (параметры `advert_id`, `from`, `to`, макс. 7 дней, домен `api.wildberries.ru`). Замена:

```typescript
const format = (d: Date) => d.toISOString().slice(0, 10); // YYYY-MM-DD
const today = new Date();
const weekAgo = new Date(today);
weekAgo.setDate(today.getDate() - 7);

const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [24483511],
  beginDate: format(weekAgo),
  endDate: format(today),
});

for (const row of rows) {
  console.log(`${row.date} SKU ${row.nmId} (${row.placement}): показы=${row.views}, клики=${row.clicks}, CTR=${row.ctr}%`);
}
```

---

## getStatWords (удалён в v3.0.0)

::: danger Удалено в v3.0.0
Метод `getStatWords()` **удалён в v3.0.0**. Для статистики по SKU используйте [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат).
:::

Ранее метод возвращал статистику по ключевым словам для кампаний с ручной ставкой (параметр `id`, обновление каждые 30 минут). Замена — `getAdvV4Fullstats()`, который возвращает статистику по дням, товарам и размещениям.

---

## getAutoStatWords (удалён в v3.0.0)

::: danger Удалено в v3.0.0
Метод `getAutoStatWords()` **удалён в v3.0.0**. Используйте [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат).
:::

Ранее метод возвращал кластеры ключевых фраз для кампаний с единой ставкой (type 8). Замена — `getAdvV4Fullstats()`.

---

## getMedia*Stats: новая статистика WB Медиа

::: info Удалено в SDK 9.0.0
SDK 9.0.0 удалил `createAdvStat()` (WB отключает `POST /adv/v1/stats` 2027-02-15); используйте `getMediaCampaignsStats()`, `getMediaGroupsStats()` или `getMediaCreativesStats()`. Таблица соответствия — [ниже](#миграция-с-createadvstat).
:::

Новая статистика [WB Медиа](https://cmp.wildberries.ru/cmpf/statistics) — три метода с общей формой запроса. Тот же домен: `advert-media-api.wildberries.ru`.

| Метод | Endpoint | Разрез |
|-------|----------|--------|
| `getMediaCampaignsStats()` | `POST /advert/v1/media/campaigns/stats` | По кампаниям |
| `getMediaGroupsStats()` | `POST /advert/v1/media/groups/stats` | По группам |
| `getMediaCreativesStats()` | `POST /advert/v1/media/creatives/stats` | По креативам |

**Тело запроса** (обязательное, даты `YYYY-MM-DD`, обе включительно):

| Поле | Тип | Обязателен | Методы | Описание |
|------|-----|-----------|--------|----------|
| `dateFrom` | string | да | все | Начало периода |
| `dateTo` | string | да | все | Конец периода |
| `campaignIds` | number[] | нет | все | ID кампаний, 1–100 |
| `groupIds` | number[] | нет | `getMediaGroupsStats()` | ID групп, 1–100 |
| `creativeIds` | number[] | нет | `getMediaCreativesStats()` | ID креативов, 1–100 |

**Query-параметры:** `next` — курсор из предыдущего ответа (по умолчанию `''`), `limit` — строк в ответе, 1–50 (по умолчанию 20).

### Пример

```typescript
// Тело и limit не меняются внутри одной серии запросов — меняется только next
const request = { dateFrom: '2026-12-01', dateTo: '2026-12-21', campaignIds: [1234567] };
let next = '';
do {
  const page = await sdk.promotion.getMediaCampaignsStats(request, { next, limit: 50 });
  for (const row of page.data) {
    const spend = Number(row.sum); // денежные поля — строки
    console.log(
      row.campaignId,
      row.campaignType,
      row.paymentType,
      `views=${row.views} clicks=${row.clicks} ctr=${row.ctr}%`,
      `orders=${row.attribution.postClick.orders} drr=${row.attribution.postClick.drr}%`,
      `spend=${spend} ${row.currency}`
    );
  }
  next = page.next; // '' — все данные получены
} while (next !== '');
```

Группы и креативы — та же форма вызова, без денежных полей и без `drr` в атрибуции:

```typescript
const groups = await sdk.promotion.getMediaGroupsStats(
  { dateFrom: '2026-12-01', dateTo: '2026-12-21', groupIds: [987654] },
  { limit: 50 }
);
for (const row of groups.data) {
  console.log(row.groupId, row.campaignId, row.clicks, row.attribution.postClick.orders);
}

const creatives = await sdk.promotion.getMediaCreativesStats(
  { dateFrom: '2026-12-01', dateTo: '2026-12-21', creativeIds: [555] },
  { limit: 50 }
);
for (const row of creatives.data) {
  console.log(row.creativeId, row.groupId, row.video?.completionRate);
}
```

### Структура ответа

```typescript
{
  data: Array<{
    campaignId: number;
    views: number;              // заполняется только для кампаний с оплатой cpm
    clicks: number;
    ctr: number;                // %
    reach: number;
    attribution: {              // для групп и креативов — без drr
      postClick: { orders: number; atbs: number; drr: number };
      postView: { orders: number; atbs: number; drr: number };
    };
    sum: string;                // списания, напр. '5000.00' — СТРОКА
    currency: string;           // ISO 4217, напр. 'RUB'
    cpc: string;                // СТРОКА
    cpm?: string;               // только для кампаний cpm
    paymentType: 'cpm' | 'cpc';
    campaignType: 'video' | 'banner' | 'context_banner' | 'push' | 'brand_shelf' | 'pvz_banner' | 'product_banner';
    video?: {                   // для кампаний типа video
      videoStarted: number;
      vp25: number;
      vp50: number;
      vp75: number;
      vp100: number;
      completionRate: number;   // vp100 / videoStarted, 0 — если не было запусков
    };
  }>;
  next: string;                 // '' — все данные получены
}
```

::: warning Денежные поля — строки
`sum`, `cpc` и `cpm` приходят **строками** (`'5000.00'`), в отличие от числовых денежных полей `getAdvV4Fullstats()`. Преобразуйте их через `Number()` или decimal-библиотеку перед арифметикой.
:::

**Rate limit:** 10 запросов в минуту (интервал 6 секунд, всплеск 10) для каждого из трёх методов.

### Миграция с createAdvStat()

| `createAdvStat()` | `getMedia*Stats()` | Примечание |
|-------------------|--------------------|------------|
| массив `[{ id, dates: [...] }]` или `[{ id, interval: { begin, end } }]` | объект `{ dateFrom, dateTo, campaignIds? }` | Один закрытый период на запрос |
| до 100 кампаний в одном запросе | `campaignIds` (1–100) | ID переехали в тело |
| — | `groupIds` / `creativeIds` | Новые разрезы: по группам и креативам |
| весь результат одним ответом | `limit` (1–50) + `next` | Цикл до `next === ''` |
| массив кампаний со `stats[]` | `MediaCampaignsStatsResponse` и т.д. | `{ data, next }` |
| денежные поля — числа | `sum`, `cpc`, `cpm` — **строки** | Нужно преобразование |
| `stats[].orders`, `stats[].atbs` | `attribution.postClick` / `attribution.postView` | Метрики разделены по клику и по просмотру, у кампаний добавлен `drr` |

---

## createAdvStat (удалён в v9.0.0)

::: danger Удалено в v9.0.0
Метод `createAdvStat()` (`POST /adv/v1/stats`, статистика медиакампаний) **удалён в v9.0.0**: Wildberries отключает endpoint 2027-02-15. Используйте [`getMedia*Stats()`](#getmedia-stats-новая-статистика-wb-медиа); таблица соответствия — [Миграция с createAdvStat()](#миграция-с-createadvstat).
:::

---

## createAdvFullstat (удалён в v3.0.0)

::: danger Удалено в v3.0.0
Метод `createAdvFullstat()` (v2, POST) **удалён в v3.0.0**. Его преемник `getAdvFullstats()` (v3) удалён в v9.0.0 — используйте [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат).
:::

```typescript
// ✅ ИСПОЛЬЗУЙТЕ:
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [24483511],
  beginDate: '2025-12-01',
  endDate: '2025-12-07',
});
```

---

## getAdvBalance

Баланс рекламного кабинета.

```typescript
const balance = await sdk.promotion.getAdvBalance();

console.log(`Баланс: ${balance.balance}₽`);     // Средства продавца
console.log(`Взаимозачет: ${balance.net}₽`);     // Из будущих продаж
console.log(`Бонусы: ${balance.bonus}₽`);        // Бонусы от WB

// Детали бонусов
if (balance.cashbacks) {
  for (const cb of balance.cashbacks) {
    console.log(`  Бонус: ${cb.sum}₽ (${cb.percent}%), до ${cb.expiration_date}`);
  }
}
```

---

## postV2Budget

Бюджеты кампаний: от 1 до 50 ID за один запрос.

::: warning Элемент может быть null
Бюджет возвращается только для кампаний в статусах `4` (готова к запуску), `9` (активна) и `11` (на паузе). Если по кампании нет данных — соответствующий элемент массива равен `null`.
:::

```typescript
const budgets = await sdk.promotion.postV2Budget({ advertIds: [24483511] });
const b = budgets.adverts[0];

if (b) {
  console.log(`Кампания ${b.advertId}: ${b.total} ${b.currency}`); // total — в базовых единицах валюты
} else {
  console.log('Нет данных по кампании');
}

// Несколько кампаний за один запрос
const many = await sdk.promotion.postV2Budget({ advertIds: [24483511, 12345678] });
for (const advert of many.adverts) {
  if (advert) console.log(`${advert.advertId}: ${advert.total} ${advert.currency}`);
}
```

---

## getAdvUpd

История расходов (акты УПД) за период.

```typescript
const expenses = await sdk.promotion.getAdvUpd({
  from: '2025-12-01',
  to: '2025-12-31',
});

let totalExpenses = 0;
for (const record of expenses) {
  totalExpenses += record.updSum ?? 0;
  console.log(`${record.updTime}: кампания "${record.campName}" (${record.advertId}) — ${record.updSum}₽`);
}
console.log(`\nИтого расходов: ${totalExpenses}₽`);
```

### Структура ответа

```typescript
Array<{
  updNum?: number;        // Номер УПД
  updTime?: string;       // Дата/время
  updSum?: number;        // Сумма, ₽
  advertId?: number;      // ID кампании
  campName?: string;      // Название кампании
  advertType?: number;    // Тип кампании
  paymentType?: string;   // Тип оплаты
  advertStatus?: number;  // Статус кампании
}>
```

---

## getAdvPayments

История пополнений рекламного кабинета за 1–31 день. В 8.x метод возвращает
`Promise<AdvPaymentsResponse>`. При HTTP 200 приходит массив, в том числе
пустой, а при HTTP 204 без тела в Node.js приходит `''`.
Перед вызовом `reduce` или `map` проверьте результат через
`Array.isArray`. См. [план миграции](./sdk-type-migration-next-major.md#promotion-payment-history).

```typescript
const paymentBody = await sdk.promotion.getAdvPayments({
  from: '2025-01-01',
  to: '2025-01-31',
});
// При HTTP 204 в Node.js приходит пустая строка.
const payments = Array.isArray(paymentBody) ? paymentBody : [];

for (const p of payments) {
  console.log(`${p.date}: пополнение ${p.sum}₽, тип=${p.type}, статус=${p.statusId}`);
}
```

---

## getCampaignCount

Метод возвращает список кампаний с ID, типами и статусами. Используйте его перед запросом статистики. Старый метод `getPromotionCount()` удалили в v3.0.0.

```typescript
const campaigns = await sdk.promotion.getCampaignCount();

console.log(`Всего кампаний: ${campaigns.all}`);

// Собираем все ID кампаний
const allIds: number[] = [];

for (const group of campaigns.adverts ?? []) {
  console.log(`Тип ${group.type}, статус ${group.status}: ${group.count} шт.`);

  for (const ad of group.advert_list ?? []) {
    allIds.push(ad.advertId!);
  }
}

console.log(`\nСобрано ID: ${allIds.length}`);
console.log(`ID кампаний: ${allIds.join(', ')}`);
```

---

## getAuctionAdverts (удалён в v4.0.0)

::: danger Удалено в v4.0.0
Метод `getAuctionAdverts()` удалили в v3.0.0, вернули с новой сигнатурой к v3.1.0 и снова удалили в v4.0.0. Используйте `getAdvertsV3()` (`getAdvertsV2()` удалён в v9.0.0 — WB отключает `GET /api/advert/v2/adverts` 2027-01-10). Передавайте `advertIds` отдельно от других параметров, иначе API вернёт HTTP 400 (`ConflictingModes`). Ответ постраничный: передавайте курсор `next`, пока он не станет пустой строкой.
:::

```typescript
const active = await sdk.promotion.getAdvertsV3({ statuses: '9' });
const specific = await sdk.promotion.getAdvertsV3({ advertIds: '24483511,23332267' });
const cpmCampaigns = await sdk.promotion.getAdvertsV3({ paymentType: 'cpm' });
```

---

## Полные рабочие примеры

### Пример 1: Ежедневный отчет по рекламе (бэк-энд сервис)

```typescript
import { WildberriesSDK, RateLimitError } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

async function generateDailyReport(date: string) {
  const report: Record<string, unknown>[] = [];

  // 1. Получаем список всех кампаний
  const campaigns = await sdk.promotion.getCampaignCount();
  const activeIds = (campaigns.adverts ?? [])
    .filter(g => g.status === 9 || g.status === 11) // Активные и на паузе
    .flatMap(g => g.advert_list?.map(a => a.advertId!) ?? []);

  if (activeIds.length === 0) {
    console.log('Нет активных кампаний');
    return [];
  }

  // 2. Получаем статистику (батчами по 50)
  for (let i = 0; i < activeIds.length; i += 50) {
    const batch = activeIds.slice(i, i + 50);

    try {
      const { rows } = await sdk.promotion.getAdvV4Fullstats({
        advertIds: batch,
        beginDate: date,
        endDate: date,
      });

      // Строки плоские: собираем их по кампаниям
      for (const advertId of new Set(rows.map(row => row.advertId))) {
        const campaignRows = rows.filter(row => row.advertId === advertId);
        const total = (pick: (row: (typeof rows)[number]) => number) =>
          campaignRows.reduce((acc, row) => acc + pick(row), 0);

        const views = total(row => row.views);
        const clicks = total(row => row.clicks);
        const spent = total(row => row.sum);
        const revenue = total(row => row.sumPrice);

        report.push({
          campaign_id: advertId,
          date,
          views,
          clicks,
          ctr: views > 0 ? (clicks / views) * 100 : 0,
          cpc: clicks > 0 ? spent / clicks : 0,
          orders: total(row => row.orders),
          spent,
          revenue,
          roi: spent > 0 ? (((revenue - spent) / spent) * 100).toFixed(2) : 0,

          // По размещениям (search / recommendation)
          placements: (['search', 'recommendation'] as const).map(placement => {
            const slice = campaignRows.filter(row => row.placement === placement);
            return {
              placement,
              views: slice.reduce((acc, row) => acc + row.views, 0),
              clicks: slice.reduce((acc, row) => acc + row.clicks, 0),
              orders: slice.reduce((acc, row) => acc + row.orders, 0),
            };
          }),

          // Топ товаров по расходу (расход несут строки direct)
          top_skus: campaignRows
            .filter(row => row.conversionType === 'direct')
            .map(row => ({
              nmId: row.nmId,
              placement: row.placement,
              clicks: row.clicks,
              orders: row.orders,
              spent: row.sum,
            }))
            .sort((x, y) => y.spent - x.spent)
            .slice(0, 5),
        });
      }
    } catch (error) {
      if (error instanceof RateLimitError) {
        await new Promise(r => setTimeout(r, error.retryAfter ?? 21000));
        i -= 50; // Повторяем этот батч
        continue;
      }
      throw error;
    }

    // Пауза 21с между батчами
    if (i + 50 < activeIds.length) {
      await new Promise(r => setTimeout(r, 21000));
    }
  }

  // 3. Баланс
  const balance = await sdk.promotion.getAdvBalance();

  return { report, balance: { cash: balance.balance, net: balance.net, bonus: balance.bonus } };
}

// Использование
const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);
const dateStr = yesterday.toISOString().split('T')[0];

const result = await generateDailyReport(dateStr);
console.log(JSON.stringify(result, null, 2));
```

### Пример 2: Аналитика по SKU (фронт-энд)

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

interface SkuReport {
  nmId: number;
  totalViews: number;
  totalClicks: number;
  totalSpent: number;
  totalOrders: number;
  avgCtr: number;
}

async function getSkuAnalytics(campaignId: number, days: number = 7) {
  const to = new Date();
  const from = new Date();
  from.setDate(to.getDate() - days);

  const format = (d: Date) => d.toISOString().split('T')[0];

  // getAdvV4Fullstats — замена getStatsKeywords (удалён в v4.0.0)
  const { rows } = await sdk.promotion.getAdvV4Fullstats({
    advertIds: [campaignId],
    beginDate: format(from),
    endDate: format(to),
  });

  // Агрегация по SKU (nmId) — строки уже плоские
  const skuMap = new Map<number, SkuReport>();

  for (const row of rows) {
    const existing = skuMap.get(row.nmId) ?? {
      nmId: row.nmId,
      totalViews: 0,
      totalClicks: 0,
      totalSpent: 0,
      totalOrders: 0,
      avgCtr: 0,
    };

    existing.totalViews += row.views;
    existing.totalClicks += row.clicks;
    existing.totalSpent += row.sum;
    existing.totalOrders += row.orders;

    skuMap.set(row.nmId, existing);
  }

  // Расчет среднего CTR
  for (const sku of skuMap.values()) {
    sku.avgCtr = sku.totalViews > 0
      ? (sku.totalClicks / sku.totalViews) * 100
      : 0;
  }

  return [...skuMap.values()].sort((a, b) => b.totalSpent - a.totalSpent);
}

// Использование
const skus = await getSkuAnalytics(24483511, 7);
for (const sku of skus.slice(0, 20)) {
  console.log(`SKU ${sku.nmId}: ${sku.totalViews} показов, ` +
    `${sku.totalClicks} кликов, CTR=${sku.avgCtr.toFixed(2)}%, ${sku.totalSpent}₽`);
}
```

### Пример 3: Финансовый дашборд

```typescript
async function getFinancialDashboard(fromDate: string, toDate: string) {
  const [balance, expenses, paymentBody] = await Promise.all([
    sdk.promotion.getAdvBalance(),
    sdk.promotion.getAdvUpd({ from: fromDate, to: toDate }),
    sdk.promotion.getAdvPayments({ from: fromDate, to: toDate }),
  ]);

  // Итоги
  const totalExpenses = expenses.reduce((sum, e) => sum + (e.updSum ?? 0), 0);
  const payments = Array.isArray(paymentBody) ? paymentBody : [];
  const totalDeposits = payments.reduce((sum, p) => sum + (p.sum ?? 0), 0);

  // Расходы по кампаниям
  const byCampaign = new Map<number, { name: string; total: number }>();
  for (const e of expenses) {
    const existing = byCampaign.get(e.advertId!) ?? { name: e.campName ?? '', total: 0 };
    existing.total += e.updSum ?? 0;
    byCampaign.set(e.advertId!, existing);
  }

  return {
    balance: {
      cash: balance.balance,
      netting: balance.net,
      bonus: balance.bonus,
      total: (balance.balance ?? 0) + (balance.net ?? 0) + (balance.bonus ?? 0),
    },
    period: { from: fromDate, to: toDate },
    totalExpenses,
    totalDeposits,
    netCashflow: totalDeposits - totalExpenses,
    topCampaignsBySpend: [...byCampaign.entries()]
      .sort(([, a], [, b]) => b.total - a.total)
      .slice(0, 10)
      .map(([id, data]) => ({ id, name: data.name, spent: data.total })),
  };
}
```

---

## Типичные ошибки и решения

### Ошибка: HTTP 400 на getAdvV4Fullstats

**Причина #1: Неправильные имена параметров**

```typescript
// ❌ НЕПРАВИЛЬНО — частая ошибка (TypeScript тоже отклонит)
await sdk.promotion.getAdvV4Fullstats({
  advertIds: [123],
  from: '2025-12-01',      // ❌ Нет такого параметра — нужен beginDate
  to: '2025-12-31',        // ❌ Нужен endDate
});

// ✅ ПРАВИЛЬНО
await sdk.promotion.getAdvV4Fullstats({
  advertIds: [123],
  beginDate: '2025-12-01', // ✅ beginDate
  endDate: '2025-12-31',   // ✅ endDate
});
```

**Причина #2: `advertIds` строкой, а не массивом**

```typescript
// ❌ НЕПРАВИЛЬНО — строка через запятую (так было в удалённом getAdvFullstats)
await sdk.promotion.getAdvV4Fullstats({
  advertIds: '24483511,23332267', // ❌ Нужен массив чисел
  beginDate: '2025-12-01',
  endDate: '2025-12-31',
});

// ✅ ПРАВИЛЬНО — массив, от 1 до 50 ID
await sdk.promotion.getAdvV4Fullstats({
  advertIds: [24483511, 23332267], // ✅ SDK сам склеит через запятую
  beginDate: '2025-12-01',
  endDate: '2025-12-31',
});
```

**Причина #3: Период больше 31 дня**

```typescript
// ❌ Период 60 дней — вернет 400 (SDK не проверяет период на клиенте)
await sdk.promotion.getAdvV4Fullstats({
  advertIds: [24483511],
  beginDate: '2025-10-01',  // ❌ >31 дня
  endDate: '2025-12-01',
});

// ✅ Разбейте на несколько запросов
for (const [begin, end] of [
  ['2025-10-01', '2025-10-31'],
  ['2025-11-01', '2025-12-01'],
]) {
  const { rows } = await sdk.promotion.getAdvV4Fullstats({
    advertIds: [24483511],
    beginDate: begin,
    endDate: end,
  });
  // ... обработка rows
  await new Promise(r => setTimeout(r, 21000)); // Rate limit
}
```

### Ошибка: HTTP 429 (Rate Limit)

**Проблема:** Слишком частые запросы.

```typescript
import { RateLimitError } from 'daytona-wildberries-typescript-sdk';

// ✅ Правильная обработка
try {
  const { rows } = await sdk.promotion.getAdvV4Fullstats({
    advertIds: [24483511],
    beginDate: '2025-12-01',
    endDate: '2025-12-07',
  });
} catch (error) {
  if (error instanceof RateLimitError) {
    // SDK автоматически ретраит, но если лимит исчерпан:
    console.warn(`Rate limit! Ждать: ${error.retryAfter}ms`);
    await new Promise(r => setTimeout(r, error.retryAfter));
    // Повторить запрос
  }
}
```

**Рекомендуемые интервалы между запросами:**

| Метод | Минимальный интервал |
|-------|---------------------|
| `getAdvV4Fullstats()` | 21 секунда |
| `getAdvBalance()` | 1 секунда |
| `getAdvUpd()` | 1 секунда |
| `postV2Budget()` | 3 секунды |
| `getMediaCampaignsStats()`, `getMediaGroupsStats()`, `getMediaCreativesStats()` | 6 секунд |

### Ошибка: Пустой массив в ответе

**Причины:**
1. Кампания не в статусе 7, 9 или 11
2. За указанный период не было активности
3. ID кампании не существует или принадлежит другому продавцу

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [24483511],
  beginDate: '2025-12-01',
  endDate: '2025-12-07',
});

if (rows.length === 0) {
  // Проверяем: существует ли кампания?
  const campaigns = await sdk.promotion.getCampaignCount();
  const allIds = campaigns.adverts?.flatMap(g =>
    g.advert_list?.map(a => a.advertId) ?? []
  ) ?? [];

  if (!allIds.includes(24483511)) {
    console.error('Кампания 24483511 не найдена в аккаунте');
  } else {
    console.log('Кампания существует, но за период нет данных');
  }
}
```

---

## Сводная таблица параметров

| Метод | Параметр даты начала | Параметр даты конца | Параметр ID | Макс. период |
|-------|---------------------|--------------------|----|--------------|
| `getAdvV4Fullstats()` | `beginDate` | `endDate` | `advertIds` (массив, 1–50) | 31 день |
| `getAdvUpd()` | `from` | `to` | — | без лимита |
| `getAdvPayments()` | `from` | `to` | — | 31 день |

::: danger ЗАПОМНИТЕ
В `getAdvertsV3()` параметр `advertIds` принимает строку через запятую. В `getAdvV4Fullstats()` передавайте `advertIds` как массив чисел (1–50 ID). Не путайте `beginDate` с `from` и `advert_id` с `id`.
:::

---

## Статусы кампаний

| Код | Статус | Статистика доступна |
|-----|--------|:---:|
| `4` | Готова к запуску | Нет |
| `7` | Завершена | **Да** |
| `8` | Отменена | Нет |
| `9` | Активна | **Да** |
| `11` | На паузе | **Да** |
| `-1` | Удаляется | Нет |

---

## Типы кампаний

| Тип | Описание | Статус |
|-----|----------|--------|
| `4` | В каталоге | **Deprecated** |
| `5` | В карточке товара | **Deprecated** |
| `6` | В поиске | **Deprecated** |
| `7` | В рекомендациях | **Deprecated** |
| `8` | Единая ставка | **Deprecated** (02.02.2026) |
| `9` | Единая или ручная ставка | **Текущий** |

---

## API домены

Разные методы используют **разные домены API**:

| Домен | Методы |
|-------|--------|
| `advert-api.wildberries.ru` | `getAdvV4Fullstats`, `getAdvBalance`, `postV2Budget`, `getAdvUpd`, `getAdvPayments`, `getCampaignCount`, `getAdvertsV3` |
| `advert-media-api.wildberries.ru` | `getMediaCampaignsStats`, `getMediaGroupsStats`, `getMediaCreativesStats`, `getAdvCount`, `getAdvAdverts`, `getAdvAdvert` |

::: info
SDK автоматически направляет запросы на нужный домен. Знать домены нужно только для отладки сетевых проблем.
:::

---

## Связанные ресурсы

- [Promotion & Advertising Module Guide](/guides/promotion-advertising) — полное руководство по управлению рекламой
- [Migration v2.4 - Promotion API Deprecation](/guides/migration-v2.4-promotion-deprecation) — миграция устаревших методов
- [PromotionModule API Reference](/api/classes/PromotionModule) — полный API reference

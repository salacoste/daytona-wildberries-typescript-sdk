# Рекламная статистика: Полное руководство

Подробная инструкция по получению всех данных рекламной статистики через SDK для фронт-энд и бэк-энд сервисов.

::: tip Language note — это руководство написано на русском
This page lives in the English docs tree (`docs/guides/`) but its text is **Russian**; it has not been translated. A short Russian summary lives at [/ru/guides/advertising-statistics-guide](/ru/guides/advertising-statistics-guide). Method names, parameters and code samples are language-neutral.
:::

## Содержание

[[toc]]

## Карта методов

В SDK 7.0.0 для статистики кампаний используйте `getAdvFullstats()`. Методы `getAdvV4Fullstats()` и `getAdvertsV3()` появятся в релизе 7.1.0.

| Метод | Что возвращает | Rate Limit | HTTP |
|-------|---------------|------------|------|
| [`getAdvFullstats()`](#getadvfullstats) | Полная статистика кампаний (клики, показы, заказы, по дням/платформам/SKU). **Deprecated** — WB отключает метод **2027-02-08**; используйте `getAdvV4Fullstats()` | **3 req/min, интервал 20с** | GET |
| [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат) | Статистика кампаний в плоском формате (кампания × товар × дата × размещение × тип конверсии). Замена для `getAdvFullstats()` | **3 req/min, интервал 20с** | GET |

::: warning getAdvFullstats() депрекирован — дедлайн 2027-02-08
Wildberries отключает `GET /adv/v3/fullstats` **2027-02-08**. До этой даты `getAdvFullstats()` работает и выводит одно предупреждение о депрекации на процесс. Переходите на [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат): `ids: string` → `advertIds: number[]`, `beginDate` / `endDate` без изменений, вложенный ответ `days[]` → плоские строки с измерениями `date`, `nmId`, `placement`, `conversionType`. Полная таблица соответствия — [Модуль Promotion — миграция v3 → v4](/modules/promotion#migrating-from-getadvfullstats-v3-to-getadvv4fullstats).
:::
| [`getMediaCampaignsStats()`](#getmedia-stats-новая-статистика-wb-медиа) | Статистика медиакампаний по кампаниям (замена `createAdvStat()`) | **10 req/min, интервал 6с** | POST |
| [`getMediaGroupsStats()`](#getmedia-stats-новая-статистика-wb-медиа) | Статистика медиакампаний по группам | **10 req/min, интервал 6с** | POST |
| [`getMediaCreativesStats()`](#getmedia-stats-новая-статистика-wb-медиа) | Статистика медиакампаний по креативам | **10 req/min, интервал 6с** | POST |
| [`createAdvStat()`](#createadvstat) | Статистика медиа-кампаний (баннеры). **Deprecated** — WB отключает метод 2027-02-15 | 600 req/min | POST |
| [`getAdvBalance()`](#getadvbalance) | Баланс рекламного кабинета | 60 req/min | GET |
| [`postV2Budget()`](#postv2budget) | Бюджеты кампаний (до 50 ID за запрос) | 20 req/min | POST |
| [`getAdvUpd()`](#getadvupd) | История расходов (УПД) | 60 req/min | GET |
| [`getAdvPayments()`](#getadvpayments) | История пополнений | 60 req/min | GET |
| [`getCampaignCount()`](#getcampaigncount) | Список всех кампаний с ID | 300 req/min | GET |

::: danger Удалённые методы SDK
В v3.0.0 удалили `createAdvFullstat()`, `getStatWords()`, `getAutoStatWords()` и `getPromotionCount()`. В v4.0.0 удалили `getStatsKeywords()` и повторно удалили `getAuctionAdverts()`.

Для подсчёта кампаний используйте `getCampaignCount()`. Для [данных кампаний](#getauctionadverts-удалён-в-v4-0-0) в SDK 7.0.0 используйте `getAdvertsV2()` до 10 января 2027 года, а в релизе 7.1.0 — `getAdvertsV3()`.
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

## getAdvFullstats

::: danger Депрекирован — Wildberries отключает метод 2027-02-08
`getAdvFullstats()` (`GET /adv/v3/fullstats`) помечен `@deprecated`: метод работает до **2027-02-08** и выводит одно предупреждение о депрекации на процесс, после даты каждый вызов завершается ошибкой. Для новых интеграций используйте [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат); таблица соответствия — [ниже](#отличия-от-getadvfullstats-v3). Разделы ниже описывают v3-метод для существующих интеграций.
:::

Возвращает полные данные по кампаниям: клики, показы, CTR, CPC, заказы, расходы — с разбивкой по дням, платформам и SKU.

### Параметры

| Параметр | Тип | Обязательный | Описание |
|----------|-----|:---:|-----------|
| `ids` | `string` | Да | ID кампаний через запятую. Максимум **50** |
| `beginDate` | `string` | Да | Начало периода, формат `YYYY-MM-DD` |
| `endDate` | `string` | Да | Конец периода, формат `YYYY-MM-DD` |

::: warning Ограничения
- Максимальный период: **31 день** от `beginDate`
- Работает только для кампаний в статусах: **7** (завершена), **9** (активна), **11** (на паузе)
- Rate limit: **3 запроса в минуту**, интервал **20 секунд**
:::

### Базовый пример

```typescript
const stats = await sdk.promotion.getAdvFullstats({
  ids: '24483511,23332267',     // ⚠️ Строка, НЕ число!
  beginDate: '2025-12-01',      // ⚠️ Именно beginDate, НЕ nDate, НЕ from
  endDate: '2025-12-31',        // ⚠️ Именно endDate, НЕ to
});

for (const campaign of stats) {
  console.log(`Кампания ${campaign.advertId}:`);
  console.log(`  Показы: ${campaign.views}`);
  console.log(`  Клики: ${campaign.clicks}`);
  console.log(`  CTR: ${campaign.ctr}%`);
  console.log(`  CPC: ${campaign.cpc}₽`);
  console.log(`  Заказы: ${campaign.orders}`);
  console.log(`  Расход: ${campaign.sum}₽`);
  console.log(`  В корзину: ${campaign.atbs}`);
  console.log(`  CR: ${campaign.cr}%`);
  console.log(`  Отмены: ${campaign.canceled}`);
}
```

### Структура ответа

```typescript
// Каждый элемент массива — одна кампания
interface FullStatsItem {
  advertId: number;    // ID кампании
  views: number;       // Общее количество показов
  clicks: number;      // Общее количество кликов
  ctr: number;         // Click-through rate, %
  cpc: number;         // Cost per click, ₽
  sum: number;         // Общий расход, ₽
  atbs: number;        // Добавлений в корзину
  orders: number;      // Заказы
  cr: number;          // Conversion rate, %
  shks: number;        // Количество товаров в заказах
  sum_price: number;   // Сумма заказов, ₽
  canceled: number;    // Отмены

  // Разбивка по дням
  days: Array<{
    date: string;          // "2025-12-17T00:00:00Z"
    views: number;
    clicks: number;
    ctr: number;
    cpc: number;
    sum: number;
    atbs: number;
    orders: number;
    cr: number;
    shks: number;
    sum_price: number;
    canceled: number;

    // Разбивка по платформам
    apps: Array<{
      appType: number;   // 1 = сайт, 32 = Android, 64 = iOS
      views: number;
      clicks: number;
      orders: number;
      sum: number;

      // Разбивка по SKU (товарам)
      nms: Array<{
        nmId: number;    // Артикул WB
        name: string;    // Название товара
        views: number;
        clicks: number;
        orders: number;
        sum: number;
      }>;
    }>;
  }>;

  // Средняя позиция (для кампаний с единой ставкой)
  boosterStats: Array<{
    date: string;
    nm: number;
    avg_position: number;
  }>;
}
```

### Дневная статистика (adv_daily_stats)

Для получения ежедневной статистики используйте поле `days` из ответа:

```typescript
const stats = await sdk.promotion.getAdvFullstats({
  ids: '24483511',
  beginDate: '2025-12-01',
  endDate: '2025-12-07',
});

// Ежедневная статистика
for (const campaign of stats) {
  console.log(`\n=== Кампания ${campaign.advertId} ===`);

  for (const day of campaign.days) {
    const date = day.date.split('T')[0]; // "2025-12-01"
    console.log(`${date}: показы=${day.views}, клики=${day.clicks}, ` +
      `CTR=${day.ctr}%, расход=${day.sum}₽, заказы=${day.orders}`);
  }
}
```

### Статистика по платформам

```typescript
const PLATFORMS: Record<number, string> = {
  1: 'Сайт',
  32: 'Android',
  64: 'iOS',
};

for (const campaign of stats) {
  for (const day of campaign.days) {
    const date = day.date.split('T')[0];
    console.log(`\n--- ${date} ---`);

    for (const app of day.apps) {
      const platform = PLATFORMS[app.appType] ?? `Unknown(${app.appType})`;
      console.log(`  ${platform}: показы=${app.views}, клики=${app.clicks}, ` +
        `заказы=${app.orders}, расход=${app.sum}₽`);
    }
  }
}
```

### Статистика по SKU (товарам)

```typescript
// Агрегация данных по товарам за весь период
interface SkuAggregated {
  nmId: number;
  name: string;
  views: number;
  clicks: number;
  orders: number;
  sum: number;
}

const skuMap = new Map<number, SkuAggregated>();

for (const campaign of stats) {
  for (const day of campaign.days) {
    for (const app of day.apps) {
      for (const nm of app.nms) {
        const existing = skuMap.get(nm.nmId) ?? {
          nmId: nm.nmId,
          name: nm.name,
          views: 0, clicks: 0, orders: 0, sum: 0,
        };

        existing.views += nm.views;
        existing.clicks += nm.clicks;
        existing.orders += nm.orders;
        existing.sum += nm.sum;

        skuMap.set(nm.nmId, existing);
      }
    }
  }
}

// Вывод по убыванию расходов
const sorted = [...skuMap.values()].sort((a, b) => b.sum - a.sum);
for (const sku of sorted) {
  console.log(`SKU ${sku.nmId} "${sku.name}": ` +
    `${sku.views} показов, ${sku.clicks} кликов, ` +
    `${sku.orders} заказов, ${sku.sum}₽`);
}
```

### Обработка rate limit

```typescript
import { RateLimitError } from 'daytona-wildberries-typescript-sdk';

const DELAY_BETWEEN_REQUESTS = 21_000; // 21 секунда
const MAX_IDS_PER_REQUEST = 50;

/**
 * Получает статистику для произвольного количества кампаний
 * с автоматической пагинацией и обработкой rate limit.
 */
async function getAllCampaignStats(
  campaignIds: number[],
  beginDate: string,
  endDate: string,
) {
  const results: FullStatsItem[] = [];

  // Разбиваем на батчи по 50 ID
  for (let i = 0; i < campaignIds.length; i += MAX_IDS_PER_REQUEST) {
    const batch = campaignIds.slice(i, i + MAX_IDS_PER_REQUEST);

    let attempt = 0;
    while (attempt < 3) {
      try {
        const stats = await sdk.promotion.getAdvFullstats({
          ids: batch.join(','),
          beginDate,
          endDate,
        });
        results.push(...stats);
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

---

## getStatsKeywords (удалён в v4.0.0)

::: danger Удалено в v4.0.0
Метод `getStatsKeywords()` **удалён в v4.0.0** (WB отключил v0/v1 advert API). Для статистики по ключевым словам и SKU используйте [`getAdvFullstats()`](#getadvfullstats) (сам метод депрекирован — переходите на [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат)) — он возвращает данные по дням, платформам и SKU, включая показы, клики, CTR и расход.
:::

Ранее метод возвращал статистику по ключевым словам из поиска (параметры `advert_id`, `from`, `to`, макс. 7 дней, домен `api.wildberries.ru`). Замена:

```typescript
const format = (d: Date) => d.toISOString().slice(0, 10); // YYYY-MM-DD
const today = new Date();
const weekAgo = new Date(today);
weekAgo.setDate(today.getDate() - 7);

const stats = await sdk.promotion.getAdvFullstats({
  ids: '24483511',
  beginDate: format(weekAgo),
  endDate: format(today),
});

for (const campaign of stats) {
  console.log(`Кампания ${campaign.advertId}: показы=${campaign.views}, клики=${campaign.clicks}, CTR=${campaign.ctr}%`);
}
```

---

## getStatWords (удалён в v3.0.0)

::: danger Удалено в v3.0.0
Метод `getStatWords()` **удалён в v3.0.0**. Для статистики по ключевым словам/SKU используйте [`getAdvFullstats()`](#getadvfullstats) (сам метод депрекирован — переходите на [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат)).
:::

Ранее метод возвращал статистику по ключевым словам для кампаний с ручной ставкой (параметр `id`, обновление каждые 30 минут). Замена — `getAdvFullstats()`, который возвращает универсальную статистику по дням, платформам и SKU.

---

## getAutoStatWords (удалён в v3.0.0)

::: danger Удалено в v3.0.0
Метод `getAutoStatWords()` **удалён в v3.0.0**. Используйте [`getAdvFullstats()`](#getadvfullstats) (сам метод депрекирован — переходите на [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат)).
:::

Ранее метод возвращал кластеры ключевых фраз для кампаний с единой ставкой (type 8). Замена — `getAdvFullstats()`.

---

## getAdvV4Fullstats: новый плоский формат

**Новый формат статистики кампаний** — `GET /api/advert/v4/fullstats`, тот же домен `advert-api.wildberries.ru`. Это **замена для `getAdvFullstats()`** (v3), который Wildberries отключает **2027-02-08**.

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
`sum`, `cpc`, `sumPrice` в V4 приходят **числами** (как в v3 `getAdvFullstats()`), а не строками, как в статистике WB Медиа (`getMedia*Stats()`).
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

### Миграция: до и после

```typescript
// До (v3) — вложенная структура
const stats = await sdk.promotion.getAdvFullstats({
  ids: '1234567,2345678',
  beginDate: '2026-12-01',
  endDate: '2026-12-21',
});

// После (v4) — плоские строки, те же даты и те же ID кампаний
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [1234567, 2345678],
  beginDate: '2026-12-01',
  endDate: '2026-12-21',
});
```

Подробная таблица миграции — в [Promotion Module](/modules/promotion#migrating-from-getadvfullstats-v3-to-getadvv4fullstats).

---

## getMedia*Stats: новая статистика WB Медиа

::: danger createAdvStat() отключается 2027-02-15
Wildberries отключает `POST /adv/v1/stats` **2027-02-15**. Метод `createAdvStat()` работает до этой даты и выводит одно предупреждение о депрекации на процесс, удаление запланировано в следующем мажорном релизе. Переходите на `getMediaCampaignsStats()`, `getMediaGroupsStats()` или `getMediaCreativesStats()`.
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
`sum`, `cpc` и `cpm` приходят **строками** (`'5000.00'`), в отличие от числовых денежных полей `getAdvFullstats()`. Преобразуйте их через `Number()` или decimal-библиотеку перед арифметикой.
:::

**Rate limit:** 10 запросов в минуту (интервал 6 секунд, всплеск 10) для каждого из трёх методов.

### Миграция с createAdvStat()

| `createAdvStat()` | `getMedia*Stats()` | Примечание |
|-------------------|--------------------|------------|
| массив `[{ id, dates: [...] }]` или `[{ id, interval: { begin, end } }]` | объект `{ dateFrom, dateTo, campaignIds? }` | Один закрытый период на запрос |
| до 100 кампаний в одном запросе | `campaignIds` (1–100) | ID переехали в тело |
| — | `groupIds` / `creativeIds` | Новые разрезы: по группам и креативам |
| весь результат одним ответом | `limit` (1–50) + `next` | Цикл до `next === ''` |
| `Stat` / `StatDate` / `StatInterval` | `MediaCampaignsStatsResponse` и т.д. | `{ data, next }` |
| денежные поля — числа | `sum`, `cpc`, `cpm` — **строки** | Нужно преобразование |
| `stats[].orders`, `stats[].atbs` | `attribution.postClick` / `attribution.postView` | Метрики разделены по клику и по просмотру, у кампаний добавлен `drr` |

---

## createAdvStat

::: warning Deprecated — WB отключает метод 2027-02-15
Используйте [`getMedia*Stats()`](#getmedia-stats-новая-статистика-wb-медиа). Метод работает до отключения и выводит одно предупреждение о депрекации на процесс.
:::

Статистика для **медиа-кампаний** (баннерная реклама WB Media). Отдельный API домен: `advert-media-api.wildberries.ru`.

### Параметры

Принимает три формата запроса:

**Формат 1: По датам**
```typescript
const stats = await sdk.promotion.createAdvStat([
  { id: 12345, dates: ['2025-12-01', '2025-12-02', '2025-12-03'] }
]);
```

**Формат 2: По интервалу**
```typescript
const stats = await sdk.promotion.createAdvStat([
  { id: 12345, interval: { begin: '2025-12-01', end: '2025-12-07' } }
]);
```

**Формат 3: Только по ID кампании (вся история)**
```typescript
const stats = await sdk.promotion.createAdvStat([
  { id: 12345 }
]);
```

::: tip Типы параметра
Массив с элементами `{ id, dates }` и `{ id, interval }` проходит проверку типов в релизе 7.1.0. В версии 7.0.0 тип параметра допускает в массиве только элементы `{ id }`, поэтому форматы 1 и 2 там не компилируются. Тело запроса SDK отправляет без изменений в обеих версиях.
:::

### Структура ответа

```typescript
Array<{
  stats?: Array<{
    item_id?: number;          // ID баннера
    item_name?: string;        // Название
    category_name?: string;    // Категория
    advert_type?: number;      // Тип рекламы
    place?: string;            // Место размещения
    views?: number;
    clicks?: number;
    cr?: number;               // Conversion rate
    ctr?: number;
    atbs?: number;
    orders?: number;
    price?: number;
    cpc?: number;
    status?: number;
    expenses?: number;         // Расходы

    // Ежедневная разбивка по платформам
    daily_stats?: Array<{
      date?: string;
      app_type_stats?: Array<{
        app_type?: number;     // 1=сайт, 32=Android, 64=iOS
        stats?: {
          views?: number;
          clicks?: number;
          atbs?: number;
          ctr?: number;
        };
      }>;
    }>;
  }>;
}>
```

---

## createAdvFullstat (удалён в v3.0.0)

::: danger Удалено в v3.0.0
Метод `createAdvFullstat()` (v2, POST) **удалён в v3.0.0**. Используйте [`getAdvFullstats()`](#getadvfullstats) (v3, GET).
:::

```typescript
// ✅ ИСПОЛЬЗУЙТЕ:
const stats = await sdk.promotion.getAdvFullstats({
  ids: '24483511',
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
Метод `getAuctionAdverts()` удалили в v3.0.0, вернули с новой сигнатурой к v3.1.0 и снова удалили в v4.0.0. В SDK 7.0.0 используйте `getAdvertsV2({ ids: '24483511,23332267' })` до отключения 10 января 2027 года. В релизе 7.1.0 используйте `getAdvertsV3()`. Передавайте `advertIds` отдельно от других параметров, иначе API вернёт HTTP 400 (`ConflictingModes`).
:::

```typescript
// 7.1.0
const active = await sdk.promotion.getAdvertsV3({ statuses: '9' });
const specific = await sdk.promotion.getAdvertsV3({ advertIds: '24483511,23332267' });
const cpmCampaigns = await sdk.promotion.getAdvertsV3({ paymentType: 'cpm' });
```

---

## Полные рабочие примеры

::: warning Примеры ниже используют депрекированный `getAdvFullstats()`
Рабочие примеры 1–3 и раздел типичных ошибок построены на `getAdvFullstats()` (`GET /adv/v3/fullstats`), который Wildberries отключает **2027-02-08**. До этой даты они работают и выводят одно предупреждение о депрекации на процесс. Для новых интеграций берите [`getAdvV4Fullstats()`](#getadvv4fullstats-новый-плоский-формат) — плоские строки `rows[]` вместо вложенных `days[]`.
:::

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
      const stats = await sdk.promotion.getAdvFullstats({
        ids: batch.join(','),
        beginDate: date,
        endDate: date,
      });

      for (const campaign of stats) {
        const dayData = campaign.days?.[0]; // Один день

        report.push({
          campaign_id: campaign.advertId,
          date,
          views: campaign.views,
          clicks: campaign.clicks,
          ctr: campaign.ctr,
          cpc: campaign.cpc,
          orders: campaign.orders,
          spent: campaign.sum,
          revenue: campaign.sum_price,
          roi: campaign.sum > 0
            ? ((campaign.sum_price - campaign.sum) / campaign.sum * 100).toFixed(2)
            : 0,

          // По платформам
          platforms: dayData?.apps?.map(app => ({
            type: app.appType === 1 ? 'web' : app.appType === 32 ? 'android' : 'ios',
            views: app.views,
            clicks: app.clicks,
            orders: app.orders,
          })) ?? [],

          // Топ товаров
          top_skus: dayData?.apps?.flatMap(app =>
            app.nms.map(nm => ({
              nmId: nm.nmId,
              name: nm.name,
              clicks: nm.clicks,
              orders: nm.orders,
              spent: nm.sum,
            }))
          )?.sort((a, b) => b.spent - a.spent)
            .slice(0, 5) ?? [],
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

### Пример 2: Мониторинг ключевых слов (фронт-энд)

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

interface SkuReport {
  nmId: number;
  name: string;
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

  // getAdvFullstats заменил getStatsKeywords (удалён в v4.0.0)
  const stats = await sdk.promotion.getAdvFullstats({
    ids: String(campaignId),
    beginDate: format(from),
    endDate: format(to),
  });

  // Агрегация по SKU (nmId) — days[] -> apps[] -> nms[]
  const skuMap = new Map<number, SkuReport>();

  for (const campaign of stats) {
    for (const day of campaign.days ?? []) {
      for (const app of day.apps ?? []) {
        for (const nm of app.nms ?? []) {
          const existing = skuMap.get(nm.nmId) ?? {
            nmId: nm.nmId,
            name: nm.name,
            totalViews: 0,
            totalClicks: 0,
            totalSpent: 0,
            totalOrders: 0,
            avgCtr: 0,
          };

          existing.totalViews += nm.views ?? 0;
          existing.totalClicks += nm.clicks ?? 0;
          existing.totalSpent += nm.sum ?? 0;
          existing.totalOrders += nm.orders ?? 0;

          skuMap.set(nm.nmId, existing);
        }
      }
    }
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
  console.log(`SKU ${sku.nmId} "${sku.name}": ${sku.totalViews} показов, ` +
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

### Ошибка: HTTP 400 на getAdvFullstats

**Причина #1: Неправильные имена параметров**

```typescript
// ❌ НЕПРАВИЛЬНО — частая ошибка
await sdk.promotion.getAdvFullstats({
  ids: '123',
  nDate: '2025-12-01',     // ❌ Нет такого параметра!
  endDate: '2025-12-31',
});

// ❌ НЕПРАВИЛЬНО — другие варианты ошибок
await sdk.promotion.getAdvFullstats({
  ids: '123',
  from: '2025-12-01',      // ❌ Это не getStatsKeywords!
  to: '2025-12-31',
});

// ✅ ПРАВИЛЬНО
await sdk.promotion.getAdvFullstats({
  ids: '123',
  beginDate: '2025-12-01', // ✅ beginDate
  endDate: '2025-12-31',   // ✅ endDate
});
```

**Причина #2: `ids` как число, не строка**

```typescript
// ❌ НЕПРАВИЛЬНО
await sdk.promotion.getAdvFullstats({
  ids: 24483511,            // ❌ Число, а нужна строка
  beginDate: '2025-12-01',
  endDate: '2025-12-31',
});

// ✅ ПРАВИЛЬНО
await sdk.promotion.getAdvFullstats({
  ids: '24483511',          // ✅ Строка
  beginDate: '2025-12-01',
  endDate: '2025-12-31',
});

// ✅ Несколько кампаний
await sdk.promotion.getAdvFullstats({
  ids: '24483511,23332267', // ✅ Через запятую
  beginDate: '2025-12-01',
  endDate: '2025-12-31',
});
```

**Причина #3: Период больше 31 дня**

```typescript
// ❌ Период 60 дней — вернет 400
await sdk.promotion.getAdvFullstats({
  ids: '24483511',
  beginDate: '2025-10-01',  // ❌ >31 дня
  endDate: '2025-12-01',
});

// ✅ Разбейте на несколько запросов
for (const [begin, end] of [
  ['2025-10-01', '2025-10-31'],
  ['2025-11-01', '2025-12-01'],
]) {
  const stats = await sdk.promotion.getAdvFullstats({
    ids: '24483511',
    beginDate: begin,
    endDate: end,
  });
  // ... обработка
  await new Promise(r => setTimeout(r, 21000)); // Rate limit
}
```

### Ошибка: HTTP 429 (Rate Limit)

**Проблема:** Слишком частые запросы.

```typescript
import { RateLimitError } from 'daytona-wildberries-typescript-sdk';

// ✅ Правильная обработка
try {
  const stats = await sdk.promotion.getAdvFullstats({
    ids: '24483511',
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
| `getAdvFullstats()` | 21 секунда |
| `getAdvV4Fullstats()` | 21 секунда |
| `getAdvBalance()` | 1 секунда |
| `getAdvUpd()` | 1 секунда |
| `postV2Budget()` | 3 секунды |
| `createAdvStat()` | 100 мс |
| `getMediaCampaignsStats()`, `getMediaGroupsStats()`, `getMediaCreativesStats()` | 6 секунд |

### Ошибка: Пустой массив в ответе

**Причины:**
1. Кампания не в статусе 7, 9 или 11
2. За указанный период не было активности
3. ID кампании не существует или принадлежит другому продавцу

```typescript
const stats = await sdk.promotion.getAdvFullstats({
  ids: '24483511',
  beginDate: '2025-12-01',
  endDate: '2025-12-07',
});

if (stats.length === 0) {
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

### Ошибка: getAdvFullstats — неправильные параметры

> `getStatsKeywords()` удалён в v4.0.0. Ниже — типичные ошибки параметров `getAdvFullstats()`.

```typescript
// ❌ НЕПРАВИЛЬНО — путаница с типами параметров
await sdk.promotion.getAdvFullstats({
  ids: 24483511,            // ❌ ids — строка, не число
  from: '2025-12-01',       // ❌ Параметр называется beginDate
  to: '2025-12-07',         // ❌ Параметр называется endDate
});

// ✅ ПРАВИЛЬНО
await sdk.promotion.getAdvFullstats({
  ids: '24483511',          // ✅ строка
  beginDate: '2025-12-01',  // ✅ beginDate
  endDate: '2025-12-07',    // ✅ endDate (макс 31 день)
});
```

---

## Сводная таблица параметров

| Метод | Параметр даты начала | Параметр даты конца | Параметр ID | Макс. период |
|-------|---------------------|--------------------|----|--------------|
| `getAdvFullstats()` | `beginDate` | `endDate` | `ids` (строка) | 31 день |
| `getAdvV4Fullstats()` | `beginDate` | `endDate` | `advertIds` (массив, 1–50) | 31 день |
| `getAdvUpd()` | `from` | `to` | — | без лимита |
| `getAdvPayments()` | `from` | `to` | — | 31 день |

::: danger ЗАПОМНИТЕ
В `getAdvFullstats()` и `getAdvertsV2()` передавайте `ids` строкой через запятую. В `getAdvertsV3()` параметр `advertIds` тоже принимает строку через запятую. Для `getAdvV4Fullstats()` передавайте `advertIds` как массив чисел (1–50 ID). Не путайте `beginDate` с `from` и `advert_id` с `id`.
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
| `advert-api.wildberries.ru` | `getAdvFullstats`, `getAdvV4Fullstats`, `getAdvBalance`, `postV2Budget`, `getAdvUpd`, `getAdvPayments`, `getCampaignCount`, `getAdvertsV2`, `getAdvertsV3` |
| `advert-media-api.wildberries.ru` | `createAdvStat` (deprecated), `getMediaCampaignsStats`, `getMediaGroupsStats`, `getMediaCreativesStats`, `getAdvCount`, `getAdvAdverts`, `getAdvAdvert` |

::: info
SDK автоматически направляет запросы на нужный домен. Знать домены нужно только для отладки сетевых проблем.
:::

---

## Связанные ресурсы

- [Promotion & Advertising Module Guide](/guides/promotion-advertising) — полное руководство по управлению рекламой
- [Migration v2.4 - Promotion API Deprecation](/guides/migration-v2.4-promotion-deprecation) — миграция устаревших методов
- [PromotionModule API Reference](/api/classes/PromotionModule) — полный API reference

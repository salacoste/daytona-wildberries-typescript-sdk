# Руководство по модулю Promotion (Реклама)

> ⚠️ **v3.0.0**: Это руководство обновлено для SDK v3.0.0.
> Если вы используете v2.x, см. [руководство по миграции](./migration-v3.md).

Это руководство описывает модуль Promotion (Реклама) SDK Wildberries, включая управление кампаниями, контроль ставок, бюджетные операции и аналитику.

## Обзор

Модуль Promotion предоставляет полный доступ к рекламным возможностям Wildberries:

- **Управление кампаниями**: Создание, запуск, пауза, остановка и удаление рекламных кампаний
- **Бюджетные операции**: Пополнение средств и отслеживание расходов кампании
- **Управление ставками**: Установка и управление ставками для поиска и рекомендаций
- **Управление фразами**: Управление фиксированными и минус-фразами
- **Аналитика**: Получение статистики кампании по ключевым словам и метрикам эффективности

## Быстрый старт

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

// Получить баланс рекламного кабинета
const balance = await sdk.promotion.getAdvBalance();
console.log(`Баланс: ${balance.net}₽`);

// Получить обзор всех кампаний
const campaigns = await sdk.promotion.getCampaignCount();
console.log(`Всего кампаний: ${campaigns.all}`);
```

## Жизненный цикл кампании

### Статусы кампаний

| Статус | Код | Описание |
|--------|-----|----------|
| Готова | `4` | Кампания создана, готова к запуску |
| Завершена | `7` | Кампания завершена |
| Отменена | `8` | Кампания отменена |
| Активна | `9` | Кампания работает |
| На паузе | `11` | Кампания приостановлена |
| Удаляется | `-1` | Кампания удаляется (3-10 мин) |

### Типы кампаний

| Тип | Описание | Статус |
|-----|----------|--------|
| `4` | В каталоге | **Устарел** |
| `5` | В карточке товара | **Устарел** |
| `6` | В поиске | **Устарел** |
| `7` | В рекомендациях | **Устарел** |
| `8` | Единая ставка | **Устарел** |
| `9` | Единая или ручная ставка | **Текущий** |

::: warning Важно: получение списка кампаний
Wildberries перенёс получение списка кампаний на эндпоинт V2. Используйте **`getAdvertsV2()`**, чтобы получить кампании любого типа с фильтрацией по `statuses`, `payment_type` или `ids`. устаревшие методы получения списка кампаний (тип 9 и типы 4–8) удалены в v4.0.0 — см. [руководство по миграции на v4.0.0](/guides/migration-v4).
:::

### Типы ставок

| Тип ставки | Описание |
|------------|----------|
| `manual` | Ручная ставка - управление ставками по местам размещения |
| `unified` | Единая ставка - одна ставка для всех мест |

### Места размещения

| Место | Описание |
|-------|----------|
| `search` | Реклама в поиске |
| `recommendations` | Реклама в рекомендациях |
| `combined` | И поиск, и рекомендации |

## Управление кампаниями

### Создание кампании

```typescript
// Создать кампанию с ручной ставкой для поиска
const campaign = await sdk.promotion.createCampaign({
  name: 'Зимняя коллекция 2024',
  nms: [168120815, 173574852], // Артикулы WB (макс. 50)
  bid_type: 'manual',
  payment_type: 'cpm',
  placement_types: ['search']  // 'search' | 'recommendation' | 'combined'
});

console.log(`Кампания создана: ID ${campaign}`);
```

### Получение информации о кампаниях

#### Список всех кампаний

```typescript
// Получить все кампании, сгруппированные по типу и статусу
const overview = await sdk.promotion.getCampaignCount();

overview.adverts?.forEach(group => {
  console.log(`Тип ${group.type}, Статус ${group.status}: ${group.count} кампаний`);

  // Список ID кампаний
  group.advert_list?.forEach(ad => {
    console.log(`  ID кампании: ${ad.advertId}`);
  });
});
```

#### Детали кампаний (V2)

Используйте `getAdvertsV2()`, чтобы получить список кампаний с фильтрацией по статусу, типу оплаты или ID. Метод заменяет удалённые методы получения списка для типа 9 и типов 4–8.

```typescript
// Все кампании
const allCampaigns = await sdk.promotion.getAdvertsV2({});
allCampaigns.adverts.forEach(campaign => {
  console.log(`Кампания ${campaign.id}: статус=${campaign.status}, тип_ставки=${campaign.bid_type}`);
});

// Фильтрация по статусу или типу оплаты
const activeCampaigns = await sdk.promotion.getAdvertsV2({
  statuses: '9',        // Только активные
  payment_type: 'cpm'   // Кампании CPM
});

// Конкретные кампании по ID
const specificCampaigns = await sdk.promotion.getAdvertsV2({
  ids: '12345,67890'    // Макс. 50 ID
});
```

::: tip getAdvertsV2() депрекирован — дедлайн 2027-01-10
Wildberries отключает `GET /api/advert/v2/adverts` **2027-01-10**. Для новых интеграций используйте `getAdvertsV3()`: `ids` становится `advertIds`, `payment_type` — `paymentType`, ответ постраничный (курсор `next`, `limit` 1–50), поля в camelCase (`advertId`, `settings.name`, `settings.placements`).
:::

#### Полный воркфлоу: получение ВСЕХ деталей кампаний

```typescript
async function getAllCampaignDetails(sdk: WildberriesSDK) {
  // Шаг 1: Получить список ВСЕХ кампаний
  const allCampaigns = await sdk.promotion.getCampaignCount();

  // Шаг 2: Собрать все ID кампаний
  const allIds: number[] = [];
  allCampaigns.adverts?.forEach(group => {
    group.advert_list.forEach(advert => {
      allIds.push(advert.advertId);
    });
  });

  console.log(`Найдено кампаний: ${allIds.length}`);

  // Шаг 3: Получить детали пакетами по 50 (максимум ID за запрос в V2)
  if (allIds.length > 0) {
    const details = await sdk.promotion.getAdvertsV2({
      ids: allIds.slice(0, 50).join(',')
    });
    console.log('Детали кампаний:', details);
  }
}
```

### Методы управления кампаниями

```typescript
// Запустить кампанию (требуется статус 4 или 11 + бюджет)
await sdk.promotion.startCampaign(campaignId);

// Поставить на паузу (только для статуса 9 - активна)
await sdk.promotion.pauseCampaign(campaignId);

// Остановить/завершить кампанию (для статусов 4, 9, 11)
await sdk.promotion.getAdvStop({ id: campaignId });

// Удалить кампанию (только для статуса 4 - готова)
await sdk.promotion.getAdvDelete({ id: campaignId });

// Переименовать кампанию
await sdk.promotion.createAdvRename({
  advertId: campaignId,
  name: 'Новое название кампании'
});
```

### Допустимые переходы статусов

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

## Бюджетные операции

### Проверка баланса

```typescript
const balance = await sdk.promotion.getAdvBalance();
console.log(`Баланс (счёт): ${balance.balance}₽`);
console.log(`Баланс (кабинет): ${balance.net}₽`);
console.log(`Бонусы: ${balance.bonus}₽`);

// Информация о кэшбэке
if (balance.cashbacks?.length) {
  balance.cashbacks.forEach(cb => {
    console.log(`Кэшбэк: ${cb.percent}% (макс ${cb.sum}₽)`);
  });
}
```

### Пополнение бюджета кампании

> **Важно**: Согласно документации API, для пополнения бюджета кампания должна быть в статусе `11` (на паузе). Однако тестирование показало, что это может работать и для статуса `4` (готова).

```typescript
// Сначала поставьте кампанию на паузу, если она активна
await sdk.promotion.pauseCampaign(campaignId);

// Пополнить на 1000₽ с баланса кабинета
await sdk.promotion.createBudgetDeposit(
  {
    sum: 1000,
    type: 1  // 0=счёт, 1=баланс (кабинет), 3=бонусы
  },
  { id: campaignId }
);

// Проверить бюджет
// Передаём массив ID кампаний (от 1 до 50)
const budgets = await sdk.promotion.postV2Budget({ advertIds: [campaignId] });
const budget = budgets.adverts[0];
console.log(`Бюджет кампании: ${budget?.total} ${budget?.currency}`);
```

### Получение бюджета кампании

```typescript
const budgets = await sdk.promotion.postV2Budget({ advertIds: [campaignId] });
const budget = budgets.adverts[0];

if (!budget) {
  // null — кампания не в статусе 4/9/11 или не принадлежит продавцу
  console.log('Нет данных о бюджете кампании');
} else {
  console.log(`Кампания: ${budget.advertId}`);
  console.log(`Бюджет: ${budget.total} ${budget.currency}`);  // Сумма в рублях, не в копейках
}
```

### История расходов

```typescript
const to = new Date();
const from = new Date();
from.setDate(from.getDate() - 30);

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
```

## Управление ставками

### Получение минимальных ставок

```typescript
// Минимальные ставки для товаров в кампании (значения в копейках)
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

`updateBids()` — единственный метод обновления ставок (значения в копейках). Он работает и с единой, и с ручной ставкой; методы `updateAdvBid()` и `updateAuctionBid()` (значения в рублях) удалены в v4.0.0.

```typescript
// Для кампаний с ручной ставкой (bid_type: 'manual') — по товару и месту размещения
await sdk.promotion.updateBids({
  bids: [{
    advert_id: campaignId,
    nm_bids: [{
      nm_id: 168120815,
      bid_kopecks: 28000,  // 280₽ в копейках
      placement: 'search'  // или 'recommendations', 'combined'
    }]
  }]
});
```

## Управление ключевыми фразами

### Минус-фразы (исключённые запросы)

> **Важно**: управление минус-фразами требует, чтобы кампания была активной (статус 9). Удалённые методы `createSearchSetExcluded()` / `createAutoSetExcluded()` заменены на `setMinusPhrases()` / `getMinusPhrases()` на базе normquery.

```typescript
// Установить минус-фразы для пары кампания+товар (через normquery)
await sdk.promotion.setMinusPhrases({
  advert_id: campaignId,
  nm_id: 168120815,
  norm_queries: ['дёшево', 'скидка', 'б/у']
});

// Очистить все минус-фразы (передайте пустой массив)
await sdk.promotion.setMinusPhrases({
  advert_id: campaignId,
  nm_id: 168120815,
  norm_queries: []
});

// Прочитать текущие минус-фразы
const mp = await sdk.promotion.getMinusPhrases({
  items: [{ advert_id: campaignId, nm_id: 168120815 }]
});
```

### Фиксированные фразы (удалены в v4.0.0)

Методы управления фиксированными фразами (`createSearchSetPlu()`, `getSearchSetPlus()`) **удалены в v4.0.0** — WB отключил соответствующие эндпоинты search-phrase v1. Прямой замены нет. Для статистики по ключевым словам используйте `getAdvFullstats()` (см. раздел [Статистика кампаний](#статистика-кампаний)).

## Статистика кампаний

### Статистика по ключевым словам (последние 7 дней)

> Отдельный метод `getStatsKeywords()` **удалён в v4.0.0**. Используйте `getAdvFullstats()` для статистики по ключевым словам и артикулам — он возвращает разбивку по дням, платформам и артикулам.

```typescript
const to = new Date();
const from = new Date();
from.setDate(from.getDate() - 7);

const stats = await sdk.promotion.getAdvFullstats({
  ids: String(campaignId),
  beginDate: from.toISOString().split('T')[0],
  endDate: to.toISOString().split('T')[0]  // макс 31 день
});

stats.forEach(campaign => {
  console.log(`Кампания ${campaign.advertId}: ${campaign.views} показов, ${campaign.clicks} кликов, CTR ${campaign.ctr}%`);
  campaign.days.forEach(day => {
    console.log(`  ${day.date}: показы=${day.views}, клики=${day.clicks}, расход=${day.sum}`);
    day.apps?.forEach(app => {
      app.nms?.forEach(nm => {
        console.log(`    Арт. ${nm.nmId}: ${nm.clicks} кликов, ${nm.orders} заказов`);
      });
    });
  });
});
```

> Методы статистики по типу ставки `getStatWords()` (ручная ставка) и `getAutoStatWords()` (единая ставка) тоже **удалены в v4.0.0**. `getAdvFullstats()` — универсальный метод статистики для всех типов кампаний.

### Полная статистика кампании (getAdvFullstats)

::: danger getAdvFullstats() депрекирован — дедлайн 2027-02-08
Wildberries отключает `GET /adv/v3/fullstats` **2027-02-08**. Примеры в этом разделе работают до этой даты и выводят одно предупреждение о депрекации на процесс. Переходите на `getAdvV4Fullstats()`: `ids` (строка через запятую) становится `advertIds: number[]`, `beginDate` / `endDate` без изменений, вложенный ответ `days[]` становится плоскими строками с измерениями `date`, `nmId`, `placement`, `conversionType`. Таблица соответствия: [Модуль Promotion — миграция v3 → v4](/modules/promotion#migrating-from-getadvfullstats-v3-to-getadvv4fullstats).
:::

::: warning Строгий лимит запросов
У этого эндпоинта очень строгие лимиты: **3 запроса в минуту** с интервалом **20 секунд**.
При более частых вызовах получите ошибку 429.
:::

```typescript
const end = new Date();
const begin = new Date();
begin.setDate(begin.getDate() - 7);

const fullStats = await sdk.promotion.getAdvFullstats({
  ids: String(campaignId),  // Можно передать несколько: "123,456,789" (макс 100)
  beginDate: begin.toISOString().split('T')[0],
  endDate: end.toISOString().split('T')[0]  // Макс 31 день от beginDate
});

fullStats.forEach(stat => {
  console.log(`Кампания ${stat.advertId}:`);
  console.log(`  Показы: ${stat.views}`);
  console.log(`  Клики: ${stat.clicks}`);
  console.log(`  CTR: ${stat.ctr}%`);
  console.log(`  CPC: ${stat.cpc}₽`);
  console.log(`  Заказы: ${stat.orders}`);
  console.log(`  Расход: ${stat.sum}₽`);

  // Детализация по дням и платформам
  stat.days.forEach(day => {
    console.log(`  ${day.date}:`);
    day.apps?.forEach(app => {
      console.log(`    Платформа ${app.appType}: ${app.clicks} кликов, ${app.orders} заказов`);
    });
  });
});
```

#### Пакетный запрос (несколько кампаний)

Можно запросить статистику до 100 кампаний за один вызов:

```typescript
// Получить статистику по нескольким кампаниям сразу
const stats = await sdk.promotion.getAdvFullstats({
  ids: '24483511,23332267,27052565',  // ID через запятую
  beginDate: '2025-12-16',
  endDate: '2025-12-22'
});

// Возвращает массив с данными по каждой кампании
stats.forEach(s => {
  console.log(`Кампания ${s.advertId}: ${s.clicks} кликов, ${s.sum}₽ потрачено`);
});
```

#### С обработкой rate limit

```typescript
import { RateLimitError } from 'daytona-wildberries-typescript-sdk';

const RATE_LIMIT_DELAY = 21000; // 21 секунда между запросами

async function getStatsForCampaigns(campaignIds: number[]) {
  const results = [];

  for (const id of campaignIds) {
    try {
      const stats = await sdk.promotion.getAdvFullstats({
        ids: String(id),
        beginDate: '2025-12-16',
        endDate: '2025-12-22'
      });
      results.push(...stats);

      // Ждём перед следующим запросом
      await new Promise(r => setTimeout(r, RATE_LIMIT_DELAY));

    } catch (error) {
      if (error instanceof RateLimitError) {
        console.log(`Превышен лимит, ждём ${error.retryAfter}мс`);
        await new Promise(r => setTimeout(r, error.retryAfter));
        // Повторяем для этой кампании
        campaignIds.push(id);
      } else {
        throw error;
      }
    }
  }

  return results;
}
```

#### Структура ответа

```typescript
interface FullStatsResponse {
  advertId: number;      // ID кампании
  clicks: number;        // Всего кликов
  views: number;         // Всего показов
  ctr: number;           // Click-through rate %
  cpc: number;           // Цена за клик ₽
  orders: number;        // Всего заказов
  sum: number;           // Всего потрачено ₽
  atbs: number;          // Добавлений в корзину
  cr: number;            // Конверсия
  days: Array<{
    date: string;        // "2025-12-17T00:00:00Z"
    clicks: number;
    views: number;
    orders: number;
    sum: number;
    apps: Array<{        // Разбивка по платформам
      appType: number;   // 1=сайт, 32=android, 64=ios
      clicks: number;
      views: number;
      orders: number;
      sum: number;
      nms: Array<{       // Разбивка по товарам
        nmId: number;
        name: string;
        clicks: number;
        views: number;
        orders: number;
        sum: number;
      }>;
    }>;
  }>;
}
```

#### Извлечение статистики по SKU (nmId)

Данные `nmId` находятся во вложенной структуре `days → apps → nms`. Вот как их извлечь:

```typescript
// Получаем полную статистику
const stats = await sdk.promotion.getAdvFullstats({
  ids: String(campaignId),
  beginDate: '2025-12-16',
  endDate: '2025-12-22'
});

// Извлекаем статистику по SKU за все дни и платформы
interface SkuStats {
  nmId: number;
  name: string;
  totalClicks: number;
  totalViews: number;
  totalOrders: number;
  totalSpent: number;
}

const skuMap = new Map<number, SkuStats>();

for (const campaign of stats) {
  for (const day of campaign.days) {
    for (const app of day.apps) {
      for (const nm of app.nms) {
        const existing = skuMap.get(nm.nmId) || {
          nmId: nm.nmId,
          name: nm.name,
          totalClicks: 0,
          totalViews: 0,
          totalOrders: 0,
          totalSpent: 0
        };

        existing.totalClicks += nm.clicks;
        existing.totalViews += nm.views;
        existing.totalOrders += nm.orders;
        existing.totalSpent += nm.sum;

        skuMap.set(nm.nmId, existing);
      }
    }
  }
}

// Выводим разбивку по SKU
for (const [nmId, stats] of skuMap) {
  console.log(`Артикул ${nmId} (${stats.name}):`);
  console.log(`  Клики: ${stats.totalClicks}`);
  console.log(`  Показы: ${stats.totalViews}`);
  console.log(`  Заказы: ${stats.totalOrders}`);
  console.log(`  Потрачено: ${stats.totalSpent}₽`);
}
```

#### Статистика по платформам и SKU

```typescript
// Названия платформ для отображения
const PLATFORMS: Record<number, string> = {
  1: 'Сайт',
  32: 'Android',
  64: 'iOS'
};

const stats = await sdk.promotion.getAdvFullstats({
  ids: String(campaignId),
  beginDate: '2025-12-16',
  endDate: '2025-12-22'
});

for (const campaign of stats) {
  console.log(`\n=== Кампания ${campaign.advertId} ===`);

  for (const day of campaign.days) {
    console.log(`\nДата: ${day.date}`);

    for (const app of day.apps) {
      console.log(`  ${PLATFORMS[app.appType] || app.appType}:`);

      for (const nm of app.nms) {
        console.log(`    Арт. ${nm.nmId}: ${nm.clicks} кликов, ${nm.orders} заказов, ${nm.sum}₽`);
      }
    }
  }
}
```

::: tip Типы TypeScript
Тип возвращаемого значения `getAdvFullstats()` полностью описан, поэтому `day.apps`, `app.nms`, `nm.nmId` и `nm.clicks` выше проверяются компилятором:
- элемент массива — кампания (`advertId`, `views`, `clicks`, `orders`, `sum`, `days`)
- `days[]` — статистика по дням с массивом `apps`
- `days[].apps[]` — статистика по платформам (`appType`) с массивом `nms`
- `days[].apps[].nms[]` — статистика по артикулам (`nmId`, `name`, `clicks`, `views`, `orders`, `sum`)

Эти интерфейсы внутренние: SDK **не** реэкспортирует их из корня пакета — импортировать их не нужно, типы выводятся из возвращаемого значения метода.
:::

## Полный пример рабочего процесса

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

async function runAdvertisingCampaign() {
  const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

  const delay = (ms: number) => new Promise(r => setTimeout(r, ms));
  const RATE_LIMIT_DELAY = 5000;

  let campaignId: number | null = null;

  try {
    // 1. Проверить баланс
    const balance = await sdk.promotion.getAdvBalance();
    console.log(`Доступный баланс: ${balance.net}₽`);
    await delay(RATE_LIMIT_DELAY);

    if ((balance.net ?? 0) < 1000) {
      throw new Error('Недостаточный баланс');
    }

    // 2. Создать кампанию
    campaignId = await sdk.promotion.createCampaign({
      name: 'Тестовая кампания SDK',
      nms: [168120815],
      bid_type: 'manual',
      payment_type: 'cpm',
      placement_types: ['search']
    });
    console.log(`Создана кампания: ${campaignId}`);
    await delay(RATE_LIMIT_DELAY);

    // 3. Пополнить бюджет
    await sdk.promotion.createBudgetDeposit(
      { sum: 1000, type: 1 },
      { id: campaignId }
    );
    console.log('Бюджет пополнен: 1000₽');
    await delay(RATE_LIMIT_DELAY);

    // 4. Получить минимальные ставки
    const minBids = await sdk.promotion.getBidsMinV2({
      advert_id: campaignId,
      nm_ids: [168120815],
      payment_type: 'cpm',
      placement_types: ['search']
    });
    console.log(`Минимальная ставка: ${minBids.bids[0]?.bids[0]?.value ?? 'Н/Д'} (минорные единицы, например копейки)`);
    await delay(RATE_LIMIT_DELAY);

    // 5. Запустить кампанию
    await sdk.promotion.startCampaign(campaignId);
    console.log('Кампания запущена!');

    // 6. Мониторинг (в реальном сценарии - периодический опрос)
    // ... кампания работает ...

  } finally {
    // Очистка: Удалить тестовую кампанию
    if (campaignId) {
      try {
        await sdk.promotion.pauseCampaign(campaignId);
        await delay(2000);
        await sdk.promotion.getAdvDelete({ id: campaignId });
        console.log('Кампания удалена');
      } catch (e) {
        // Попробовать остановить, если удаление не удалось (кампания может быть не в статусе 4)
        await sdk.promotion.getAdvStop({ id: campaignId });
        console.log('Кампания остановлена');
      }
    }
  }
}
```

## Лимиты запросов

| Операция | Лимит |
|----------|-------|
| Большинство операций | 5 запр/сек (интервал 200мс) |
| Создание кампании | 5 запр/мин (интервал 12сек) |
| Пополнение бюджета | 1 запр/сек |
| Бюджеты кампаний (`postV2Budget()`) | 20 запр/мин (интервал 3сек) |
| Статистика | 1 запр/мин |
| Минимальные ставки | 20 запр/мин (интервал 3сек) |

Всегда реализуйте правильные задержки между вызовами API:

```typescript
const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

// Между большинством операций
await delay(5000); // 5 секунд

// Между запросами статистики
await delay(60000); // 1 минута
```

## Обработка ошибок

```typescript
import {
  ValidationError,
  AuthenticationError,
  RateLimitError
} from 'daytona-wildberries-typescript-sdk';

try {
  await sdk.promotion.startCampaign(campaignId);
} catch (error) {
  if (error instanceof ValidationError) {
    // Неверный ID кампании или неправильный статус
    console.error('Ошибка валидации:', error.message);
  } else if (error instanceof AuthenticationError) {
    // У API ключа нет прав на запись
    console.error('Ошибка авторизации: Проверьте права API ключа');
  } else if (error instanceof RateLimitError) {
    // Слишком много запросов
    console.error('Превышен лимит запросов, повторить через:', error.retryAfter);
  }
}
```

## Справочник методов

### Список и детали кампаний

::: tip Получение списка кампаний
Используйте `getAdvertsV2()`, чтобы получить кампании любого типа (метод депрекирован — WB отключает его 2027-01-10, для новых интеграций `getAdvertsV3()`). устаревшие методы получения списка кампаний (тип 9 и типы 4–8) удалены в v4.0.0 — см. [руководство по миграции на v4.0.0](/guides/migration-v4).
:::

| Метод | Эндпоинт API | Типы кампаний | Описание |
|-------|--------------|---------------|----------|
| `getCampaignCount()` | `GET /adv/v1/promotion/count` | **Все** | Все кампании с ID, сгруппированные по типу и статусу |
| `getAdvertsV2()` | `GET /api/advert/v2/adverts` | **Все** | Отфильтрованные детали кампаний |
| `getAdvertsV3()` | `GET /api/advert/v3/adverts` | **Все** | Детали кампаний (V3, постранично) — замена `getAdvertsV2()` |

### Управление кампаниями

| Метод | Описание | Требуемый статус |
|-------|----------|------------------|
| `createCampaign()` | Создать кампанию (тип 9) | - |
| `startCampaign()` | Запустить кампанию | 4 или 11 |
| `pauseCampaign()` | Поставить на паузу | 9 |
| `getAdvStop()` | Остановить/завершить кампанию | 4, 9 или 11 |
| `getAdvDelete()` | Удалить кампанию | только 4 |
| `createAdvRename()` | Переименовать кампанию | любой |

### Бюджет и финансы

| Метод | Описание |
|-------|----------|
| `getAdvBalance()` | Баланс аккаунта |
| `createBudgetDeposit()` | Пополнить кампанию (статус 11) |
| `postV2Budget()` | Бюджеты кампаний (1–50 ID за запрос) |
| `getAdvUpd()` | История расходов |

### Ставки

| Метод | Описание |
|-------|----------|
| `getBidsMinV2()` | Минимальные ставки (в копейках) |
| `updateBids()` | Обновить ставки (в копейках) |

### Ключевые фразы

| Метод | Описание | Тип ставки |
|-------|----------|------------|
| `setMinusPhrases()` | Установить минус-фразы (через normquery) | все |
| `getMinusPhrases()` | Получить минус-фразы | все |

> Методы фиксированных фраз (`getSearchSetPlus`, `createSearchSetPlu`) и `createSearchSetExcluded` / `createAutoSetExcluded` удалены в v4.0.0.

### Статистика

| Метод | Описание |
|-------|----------|
| `getAdvFullstats()` | Полная статистика кампании (универсальный метод — замена `getStatsKeywords`, `getStatWords`, `getAutoStatWords`) |

## Устранение неполадок

### Частые проблемы

1. **"Validation failed" при пополнении бюджета**
   - Кампания должна быть в статусе 11 (на паузе)
   - Сначала поставьте на паузу: `pauseCampaign(id)`

2. **"Validation failed" для минус/фиксированных фраз**
   - Кампания должна быть активной (статус 9)
   - Сначала запустите кампанию

3. **"Authentication failed" при операциях записи**
   - Проверьте, есть ли у API ключа права на рекламу
   - Запросите расширенные права в личном кабинете WB

4. **Кампания создаётся со статусом 7 (завершена)**
   - Товар может не подходить для рекламы
   - Проверьте наличие и остатки товара

5. **Не удаётся удалить кампанию**
   - Удалить можно только кампании в статусе 4 (готова)
   - Для завершения остальных кампаний используйте `getAdvStop()`

6. **getAdvFullstats возвращает null/undefined или зависает**

   ::: danger Частая ошибка
   Использование optional chaining с nullish coalescing скрывает ошибки:
   ```typescript
   // ❌ НЕПРАВИЛЬНО - Это поглощает ошибки и возвращает null
   const response = await (sdk.promotion as any).getAdvFullstats?.({...})
     ?? Promise.resolve(null);
   ```
   :::

   **Почему это не работает:**
   - Optional chaining `?.` возвращает `undefined` если метод не существует (но он существует!)
   - Nullish coalescing `??` перехватывает ошибки и возвращает null
   - Ошибки rate limit (429) проглатываются
   - Нет видимости реальных ошибок

   **Решение:**
   ```typescript
   // ✅ ПРАВИЛЬНО - Прямой вызов с обработкой ошибок
   try {
     const stats = await sdk.promotion.getAdvFullstats({
       ids: String(campaignId),
       beginDate: '2025-12-16',
       endDate: '2025-12-22'
     });
     console.log('Статистика:', stats);
   } catch (error) {
     if (error instanceof RateLimitError) {
       console.log('Превышен лимит, ожидание...');
       await new Promise(r => setTimeout(r, error.retryAfter));
       // Повторить запрос
     } else {
       console.error('Ошибка:', error.message);
       throw error;
     }
   }
   ```

   **Помните:** У `getAdvFullstats` очень строгий лимит: 3 запроса в минуту с интервалом 20 секунд.

## Акции маркетплейса WB (Calendar API)

::: tip Акции ≠ Рекламные кампании
**Акции** маркетплейса WB — это распродажи, организованные Wildberries (например, "Чёрная пятница", "Экспресс-скидки").
Они отличаются от **рекламных кампаний**, которые вы создаёте и управляете сами.

| Аспект | Акции | Рекламные кампании |
|--------|-------|-------------------|
| Создатель | Wildberries | Продавец |
| API домен | `dp-calendar-api.wildberries.ru` | `advert-api.wildberries.ru` |
| Цель | Маркетплейс-распродажи | Платная реклама товаров |
| Стоимость | Обычно бесплатное участие | Оплата за клики/показы |
:::

### Получение доступных акций

```typescript
// Получить акции за период
// В версии 7.0.0 метод возвращает `unknown` — сузьте тип локальной формой (см. «Типы ответов Calendar API»).
// В релизе после 7.0.0 метод возвращает типизированный `PromotionsListResponse`, приведение типа там не нужно.
const promotions = (await sdk.promotion.getCalendarPromotions({
  startDateTime: '2024-01-01T00:00:00Z',  // Обязательно - формат ISO 8601
  endDateTime: '2024-12-31T23:59:59Z',    // Обязательно - формат ISO 8601
  allPromo: true,                          // Обязательно - включить все типы
  limit: 100,                              // Опционально - макс. результатов
  offset: 0                                // Опционально - смещение пагинации
})) as CalendarPromotionsResponse;

promotions.data?.promotions?.forEach(promo => {
  console.log(`Акция: ${promo.name}`);
  console.log(`  Тип: ${promo.type}`);
  console.log(`  Период: ${promo.startDateTime} - ${promo.endDateTime}`);
});
```

### Получение деталей акции

```typescript
// Получить подробную информацию об акциях
const details = (await sdk.promotion.getPromotionsDetails({
  promotionIDs: '1854,1852,1851'  // Обязательно - ID через запятую
})) as PromotionsDetailsResponse;

details.data?.promotions?.forEach(promo => {
  console.log(`${promo.name}:`);
  console.log(`  Описание: ${promo.description}`);
  console.log(`  В акции: ${promo.inPromoActionTotal} товаров`);
  console.log(`  Не в акции: ${promo.notInPromoActionTotal} товаров`);
});
```

### Получение товаров для акции

```typescript
// Получить товары, подходящие для акции
const products = (await sdk.promotion.getPromotionsNomenclatures({
  promotionID: 1854,     // Обязательно - ID акции
  inAction: false,       // Обязательно - true=уже добавлены, false=можно добавить
  limit: 100,            // Опционально
  offset: 0              // Опционально
})) as PromotionsNomenclaturesResponse;

products.data?.nomenclatures?.forEach(nm => {
  console.log(`Арт. ${nm.nmID}: ${nm.vendorCode}, в акции: ${nm.inAction}`);
});
```

### Добавление товаров в акцию

`createPromotionsUpload()` создаёт задание на загрузку товаров в акцию. Тело запроса — конверт WB `{ data: { promotionID, uploadNow, nomenclatures } }`, оно отправляется в WB без изменений; ответ типизирован: `{ data?: { alreadyExists?, uploadID? } }`.

::: warning Появится в релизе после 7.0.0
Тело запроса и типизированный ответ появятся в релизе после 7.0.0. В версии 7.0.0 `createPromotionsUpload()` **не принимает аргументов**, отправляет пустое тело и возвращает `Promise<unknown>` — добавить товары в акцию им нельзя. Обновите SDK, прежде чем использовать код ниже.
:::

```typescript
const upload = await sdk.promotion.createPromotionsUpload({
  data: {
    promotionID: 1854,                              // Обязательно - ID акции
    uploadNow: true,                                // true = установить скидку сейчас, false = в момент старта акции
    nomenclatures: [75632091, 31322455, 642080796]  // Обязательно - артикулы WB (nmID), от 1 до 1000 уникальных значений
  }
});

const uploadID = upload.data?.uploadID;
console.log(`ID загрузки: ${uploadID}, уже существует: ${upload.data?.alreadyExists}`);

// Состояние загрузки проверяется методами раздела «Цены и скидки»
if (uploadID !== undefined) {
  const status = await sdk.products.getHistoryTasks({ uploadID });
  console.log(status.data?.status, status.data?.successGoodsNumber, status.data?.overAllGoodsNumber);
}
```

- **Вызов меняет цены**: акционная скидка применяется к реальным товарам кабинета продавца.
- **Неприменим для автоакций** (`type: 'auto'` в ответе `getCalendarPromotions`).
- `uploadNow` в схеме WB необязателен, значение по умолчанию WB не документирует — передавайте его явно.
- SDK не проверяет тело на стороне клиента. Некорректное тело WB отклоняет с 400/422 — SDK выбрасывает `ValidationError`.
- **Состояние загрузки**: `sdk.products.getHistoryTasks({ uploadID })` возвращает обработанную загрузку; `sdk.products.getBufferTasks({ uploadID })` — загрузку в обработке (скидки календаря акций, которые применятся только в момент старта акции). Ошибки по отдельным товарам: `sdk.products.getGoodsTask()` и `sdk.products.getBufferGoodsTask()`.

### Типы ответов Calendar API

`getPromotionsDetails` и `getPromotionsNomenclatures` возвращают `Promise<unknown>`. `getCalendarPromotions` в версии 7.0.0 возвращает `Promise<unknown>`, а в релизе после 7.0.0 — типизированный `PromotionsListResponse` (`{ data?: { promotions: PromotionItem[] } }`). Интерфейсы ниже — **локальные формы для сужения типа**: это не типы SDK, и они не реэкспортируются из корня пакета.

`createPromotionsUpload()` типизирован в релизе после 7.0.0 (`PromotionSupplierTaskRequest` → `PromotionUploadResponse`), локальная форма ему не нужна.

В релизе после 7.0.0 типы Calendar API можно импортировать из корня пакета: `GetCalendarPromotionsParams`, `PromotionsListResponse`, `PromotionsListResponseData`, `PromotionItem`, `PromotionSupplierTaskRequest`, `PromotionSupplierTaskRequestData`, `PromotionUploadResponse`, `PromotionUploadResponseData`. В версии 7.0.0 ни один из них из корня пакета не экспортируется.

```typescript
// Релиз после 7.0.0 — типизированный результат, локальная форма и приведение типа не нужны
import type { PromotionItem } from 'daytona-wildberries-typescript-sdk';

const list = await sdk.promotion.getCalendarPromotions({
  startDateTime: '2024-01-01T00:00:00Z',
  endDateTime: '2024-12-31T23:59:59Z',
  allPromo: true
});

const promotions: PromotionItem[] = list.data?.promotions ?? [];
promotions.forEach(promo => {
  console.log(promo.id, promo.name, promo.type);  // type: 'regular' | 'auto'
});
```

```typescript
// Локальная форма ответа getCalendarPromotions (нужна только в версии 7.0.0)
interface CalendarPromotionsResponse {
  data?: {
    promotions?: Array<{
      id?: number;
      name?: string;
      type?: string;           // 'regular' | 'auto' | 'express'
      startDateTime?: string;  // ISO 8601
      endDateTime?: string;    // ISO 8601
    }>;
  };
}

// Локальная форма ответа getPromotionsDetails
interface PromotionsDetailsResponse {
  data?: {
    promotions?: Array<{
      id?: number;
      name?: string;
      description?: string;
      startDateTime?: string;
      endDateTime?: string;
      inPromoActionLeftovers?: number;     // Товары в акции с остатками
      inPromoActionTotal?: number;          // Всего товаров в акции
      notInPromoActionLeftovers?: number;   // Товары не в акции с остатками
      notInPromoActionTotal?: number;       // Всего товаров не в акции
    }>;
  };
}

// Локальная форма ответа getPromotionsNomenclatures
interface PromotionsNomenclaturesResponse {
  data?: {
    nomenclatures?: Array<{
      nmID?: number;
      vendorCode?: string;
      inAction?: boolean;
    }>;
  };
}
```

## Полный справочник API

### Методы жизненного цикла кампаний

| Метод | Сигнатура | Описание |
|-------|-----------|----------|
| `createCampaign` | `(data: CreateCampaignRequest) => Promise<number>` | Создать кампанию (возвращает ID кампании) |
| `startCampaign` | `(id: number) => Promise<void>` | Запустить кампанию |
| `pauseCampaign` | `(id: number) => Promise<void>` | Поставить кампанию на паузу |
| `getAdvStop` | `(options?: { id: number }) => Promise<void>` | Остановить кампанию |
| `getAdvDelete` | `(options?: { id: number }) => Promise<void>` | Удалить кампанию |
| `createAdvRename` | `(data?: { advertId: number; name: string }) => Promise<void>` | Переименовать кампанию |

### Методы работы с бюджетом

| Метод | Сигнатура | Описание |
|-------|-----------|----------|
| `getAdvBalance` | `() => Promise<{ balance?: number; net?: number; bonus?: number; currency?: string; cashbacks?: { sum?: number; percent?: number; expiration_date?: string }[] }>` | Баланс аккаунта |
| `postV2Budget` | `(data: { advertIds: number[] }) => Promise<V2BudgetResponse>` | Бюджеты кампаний (1–50 ID за запрос) |
| `createBudgetDeposit` | `(data: { sum?: number; cashback_sum?: number; cashback_percent?: number; type?: number; return?: boolean }, options?: { id: number }) => Promise<ResponseWithReturn>` | Пополнить кампанию |
| `getAdvUpd` | `(options?: { from: string; to: string }) => Promise<Array<{ updNum?: number; updTime?: string; updSum?: number; advertId?: number; campName?: string; advertType?: number; paymentType?: string; advertStatus?: number }>>` | История расходов |

### Методы работы с фразами

| Метод | Сигнатура | Описание |
|-------|-----------|----------|
| `setMinusPhrases` | `(request: SetMinusPhrasesRequest) => Promise<void>` | Установить минус-фразы (через normquery) |
| `getMinusPhrases` | `(request: GetMinusPhrasesRequest) => Promise<GetMinusPhrasesResponse>` | Получить минус-фразы |
| `getSupplierNms` | `(subjectIds: number[]) => Promise<SupplierNmItem[]>` | Доступные товары |
| `updateCampaignProducts` | `(data: UpdateCampaignProductsRequest) => Promise<UpdateCampaignProductsResponse>` | Обновить товары кампании |

> Методы фиксированных фраз (`getSearchSetPlus`, `createSearchSetPlu`) и устаревшие `createSearchSetExcluded` / `createAutoSetExcluded` / `getAutoGetnmtoadd` / `createAutoUpdatenm` удалены в v4.0.0.

### Методы Calendar API

| Метод | Сигнатура | Описание |
|-------|-----------|----------|
| `getCalendarPromotions` | `(options?: GetCalendarPromotionsParams) => Promise<PromotionsListResponse>` | Получить акции WB. Именованные типы и типизированный результат появятся в релизе после 7.0.0; в версии 7.0.0 сигнатура — `(options?: { startDateTime: string; endDateTime: string; allPromo: boolean; limit?: number; offset?: number }) => Promise<unknown>` |
| `getPromotionsDetails` | `(options?: { promotionIDs: string }) => Promise<unknown>` | Детали акций |
| `getPromotionsNomenclatures` | `(options?: { promotionID: number; inAction: boolean; limit?: number; offset?: number }) => Promise<unknown>` | Товары для акции |
| `createPromotionsUpload` | `(data: PromotionSupplierTaskRequest) => Promise<PromotionUploadResponse>` | Добавить товары в акцию (создаёт задание на загрузку). Тело и типизированный ответ появятся в релизе после 7.0.0; в 7.0.0 сигнатура — `() => Promise<unknown>`, тело пустое |

## Критические изменения (v2.2.3)

::: danger Обновление обязательных параметров
В v2.2.3 многие параметры методов изменились с **опциональных** на **обязательные** в соответствии с контрактом API WB. Это может вызвать ошибки компиляции TypeScript в существующем коде.
:::

### Методы с изменёнными сигнатурами

::: warning Некоторые из этих методов позже удалены в v4.0.0
Таблица фиксирует только изменения сигнатур в v2.2.3. Методы, помеченные ⛔, **впоследствии удалены в v4.0.0** и больше не существуют — замены приведены в `docs/guides/migration-v4.md`.

В **текущем** SDK часть этих параметров снова опциональна на уровне типа (`getAdvUpd`, `createAdvRename`, `getAdvStop`, `getAdvDelete`, `createBudgetDeposit` и методы Calendar API). API WB по-прежнему отклоняет запросы без них — всегда передавайте значения из колонки «После (v2.2.3)».
:::

| Метод | До (v2.2.2) | После (v2.2.3) |
|-------|-------------|----------------|
| `getAdvStart` ⛔ | `options?: { id }` | `options: { id }` |
| `getAdvPause` ⛔ | `options?: { id }` | `options: { id }` |
| `getAdvStop` | `options?: { id }` | `options: { id }` |
| `getAdvDelete` | `options?: { id }` | `options: { id }` |
| `getSearchSetPlus` ⛔ | `options?: { id; fixed? }` | `options: { id; fixed? }` |
| `getAutoGetnmtoadd` ⛔ | `options?: { id }` | `options: { id }` |
| `createBudgetDeposit` | `options?: { id }` | `options: { id }` |
| `createSearchSetPlu` ⛔ | `options?: { id }` | `options: { id }` |
| `createSearchSetExcluded` ⛔ | `options?: { id }` | `options: { id }` |
| `createAutoSetExcluded` ⛔ | `options?: { id }` | `options: { id }` |
| `createAutoUpdatenm` ⛔ | `options?: { id }` | `options: { id }` |
| `getAdvUpd` | `options?: { from; to }` | `options: { from; to }` |
| `createAdvRename` | `data?: { advertId; name }` | `data: { advertId; name }` |
| `getCalendarPromotions` | `options?: { ... }` | `options: { startDateTime; endDateTime; allPromo; limit?; offset? }` |
| `getPromotionsDetails` | `options?: { promotionIDs }` | `options: { promotionIDs }` |
| `getPromotionsNomenclatures` | `options?: { ... }` | `options: { promotionID; inAction; limit?; offset? }` |

### Руководство по миграции

```typescript
// ❌ Компилируется (параметр опционален в типе), но API WB вернёт 400
await sdk.promotion.createAdvRename();

// ✅ Правильно
await sdk.promotion.createAdvRename({ advertId: 12345, name: 'Новое название' });
```

### Calendar API - Типизированные ответы

В v2.2.3 появились типизированные ответы Calendar API. В версии 7.0.0 три метода чтения Calendar API снова возвращают `Promise<unknown>`, поэтому сузьте тип локальной формой, чтобы получить автодополнение. Начиная с релиза после 7.0.0 `getCalendarPromotions()` возвращает типизированный `PromotionsListResponse`, и приведение типа ему больше не нужно; `getPromotionsDetails()` и `getPromotionsNomenclatures()` по-прежнему возвращают `Promise<unknown>`:

```typescript
// Локальная форма — не тип SDK
interface CalendarPromotionsResponse {
  data?: { promotions?: Array<{ id?: number; name?: string; type?: string }> };
}

const promotions = (await sdk.promotion.getCalendarPromotions({
  startDateTime: '2024-01-01T00:00:00Z',
  endDateTime: '2024-12-31T23:59:59Z',
  allPromo: true
})) as CalendarPromotionsResponse;

promotions.data?.promotions?.forEach(p => p.name);
```

### История версий

- **v2.2.3** (Декабрь 2024):
  - 17 параметров методов стали обязательными (соответствие контракту API WB)
  - Добавлены типизированные ответы для методов Calendar API
  - Исправлены примеры JSDoc с `sdk.general.*` на `sdk.promotion.*`
  - Добавлена полная документация Calendar API
- **v2.2.2** (Декабрь 2024): Параметры `getStatsKeywords()` стали обязательными; исправлены типы массивов для `placement_types`
- **v2.2.1** (Декабрь 2024): Исправлен URL `getStatsKeywords()` и документация типов кампаний

## См. также

- [Модуль тарифов](./commissions-fees.md) - Для расчёта ROI
- [Лучшие практики](./best-practices.md) - Общие рекомендации по SDK
- [Устранение неполадок](./troubleshooting.md) - Типичные проблемы
- [PromotionModule API (English)](/api/classes/PromotionModule) - Актуальные методы и типы
- [Миграция v4.0.0](/guides/migration-v4) - Удалённые методы и поддерживаемые замены

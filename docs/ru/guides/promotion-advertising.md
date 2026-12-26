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
Отдельные методы получения списка кампаний типа 9 и типов 4–8 удалены в [v4.0.0](/guides/migration-v4). Используйте `getAdvertsV3()`. В SDK 9.0.0 метод `getAdvertsV2()` удалён (WB отключает `GET /api/advert/v2/adverts` 2027-01-10).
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

#### Детали кампаний (V3)

Фильтруйте по статусу и типу оплаты или передайте только `advertIds`. При сочетании ID с другими параметрами API вернёт HTTP 400.

```typescript
// Первая страница
const firstPage = await sdk.promotion.getAdvertsV3();
firstPage.adverts.forEach(campaign => {
  console.log(campaign.advertId, campaign.status, campaign.settings.name);
});

// Фильтрация по статусу или типу оплаты
const activeCampaigns = await sdk.promotion.getAdvertsV3({
  statuses: '9',        // Только активные
  paymentType: 'cpm'    // Кампании CPM
});

// Конкретные кампании по ID
const specificCampaigns = await sdk.promotion.getAdvertsV3({
  advertIds: '12345,67890'
});
```

::: tip Миграция с getAdvertsV2() (удалён в SDK 9.0.0)
Wildberries отключает `GET /api/advert/v2/adverts` **2027-01-10**, поэтому в SDK 9.0.0 метод `getAdvertsV2()` удалён. В `getAdvertsV3()` `ids` становится `advertIds` (в обоих случаях ID передаются строкой через запятую), `payment_type` — `paymentType`, ответ постраничный (курсор `next`, `limit` 1–50), поля в camelCase (`advertId`, `settings.name`, `settings.placements`).
:::

#### Полный воркфлоу: получение ВСЕХ деталей кампаний

```typescript
async function getAllCampaignDetails(sdk: WildberriesSDK) {
  let next = '';
  do {
    const page = await sdk.promotion.getAdvertsV3({ next, limit: 50 });
    for (const campaign of page.adverts) {
      console.log(campaign.advertId, campaign.settings.name);
    }
    next = page.next;
  } while (next);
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

Для единой и ручной ставки используйте `updateBids()` и передавайте значения в копейках. Из методов со ставками в рублях `updateAdvBid()` удалили в v3.0.0, а `updateAuctionBid()` — в v4.0.0.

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

### Фиксированные фразы (удалены в v3.0.0)

Методы управления фиксированными фразами (`createSearchSetPlu()`, `getSearchSetPlus()`) **удалены в v3.0.0** — WB отключил соответствующие эндпоинты search-phrase v1. Прямой замены нет. Для статистики по кластерам ключевых слов используйте `getNormqueryStats()`, по артикулам — `getAdvV4Fullstats()` (см. раздел [Статистика кампаний](#статистика-кампаний)).

## Статистика кампаний

### Статистика по ключевым словам (последние 7 дней)

> Отдельный метод `getStatsKeywords()` **удалён в v4.0.0**. Используйте `getAdvV4Fullstats()` для статистики по артикулам — он возвращает по строке на день, артикул, размещение и тип конверсии. Для кластеров ключевых слов используйте `getNormqueryStats()`.

```typescript
const to = new Date();
const from = new Date();
from.setDate(from.getDate() - 7);

const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [campaignId],
  beginDate: from.toISOString().split('T')[0],
  endDate: to.toISOString().split('T')[0]  // макс 31 день
});

for (const row of rows) {
  console.log(
    `${row.date} арт. ${row.nmId} ${row.placement}/${row.conversionType}: ` +
      `показы=${row.views}, клики=${row.clicks}, заказы=${row.orders}, расход=${row.sum} ${row.currency}`
  );
}
```

> В **v3.0.0** удалили `getStatWords()` (ручная ставка) и `getAutoStatWords()` (единая ставка). Для статистики кампаний используйте `getAdvV4Fullstats()`.

### Полная статистика кампании (getAdvV4Fullstats)

::: warning getAdvFullstats() удалён в SDK 9.0.0
Wildberries отключает `GET /adv/v3/fullstats` **2027-02-08**, поэтому в SDK 9.0.0 метод `getAdvFullstats()` удалён. Используйте `getAdvV4Fullstats()`: `ids` (строка через запятую) становится `advertIds: number[]`, `beginDate` / `endDate` без изменений, вложенный ответ `days[] → apps[] → nms[]` становится плоскими строками с измерениями `date`, `nmId`, `placement`, `conversionType` (разбивки по платформам `appType` нет). Таблица соответствия: [Модуль Promotion — миграция v3 → v4](/modules/promotion#migrating-from-getadvfullstats-v3-to-getadvv4fullstats).
:::

::: warning Строгий лимит запросов
У этого эндпоинта очень строгие лимиты: **3 запроса в минуту** с интервалом **20 секунд** (для класса токенов Base — 1 запрос в час).
При более частых вызовах получите ошибку 429.
:::

```typescript
const end = new Date();
const begin = new Date();
begin.setDate(begin.getDate() - 7);

const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [campaignId],  // 1–50 ID кампаний
  beginDate: begin.toISOString().split('T')[0],
  endDate: end.toISOString().split('T')[0]  // Макс 31 день от beginDate
});

// Итоги по кампании. clicks и sum заполняются только для conversionType 'direct'.
const totals = { views: 0, clicks: 0, orders: 0, sum: 0, sumPrice: 0 };
for (const row of rows) {
  totals.views += row.views;
  totals.clicks += row.clicks;
  totals.orders += row.orders;
  totals.sum += row.sum;
  totals.sumPrice += row.sumPrice;
}
console.log(`Кампания ${campaignId}:`, totals);
```

#### Пакетный запрос (несколько кампаний)

Можно запросить статистику до 50 кампаний за один вызов:

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [24483511, 23332267, 27052565],
  beginDate: '2025-12-16',
  endDate: '2025-12-22'
});

// Строки всех кампаний приходят одним плоским массивом — группируем по advertId
const spendByCampaign = new Map<number, number>();
for (const row of rows) {
  spendByCampaign.set(row.advertId, (spendByCampaign.get(row.advertId) ?? 0) + row.sum);
}
for (const [advertId, sum] of spendByCampaign) {
  console.log(`Кампания ${advertId}: потрачено ${sum}`);
}
```

#### С обработкой rate limit

```typescript
import { RateLimitError, WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

type V4Row = Awaited<ReturnType<WildberriesSDK['promotion']['getAdvV4Fullstats']>>['rows'][number];

const RATE_LIMIT_DELAY = 21000; // 21 секунда между запросами

async function getStatsForCampaigns(campaignIds: number[]) {
  const results: V4Row[] = [];

  // До 50 кампаний в одном запросе
  for (let i = 0; i < campaignIds.length; i += 50) {
    const advertIds = campaignIds.slice(i, i + 50);
    try {
      const { rows } = await sdk.promotion.getAdvV4Fullstats({
        advertIds,
        beginDate: '2025-12-16',
        endDate: '2025-12-22'
      });
      results.push(...rows);

      // Ждём перед следующим запросом
      await new Promise(r => setTimeout(r, RATE_LIMIT_DELAY));
    } catch (error) {
      if (error instanceof RateLimitError) {
        console.log(`Превышен лимит, ждём ${error.retryAfter}мс`);
        await new Promise(r => setTimeout(r, error.retryAfter));
        i -= 50; // Повторяем этот пакет
      } else {
        throw error;
      }
    }
  }

  return results;
}
```

#### Структура ответа

`getAdvV4Fullstats()` возвращает `{ rows }`. Каждая строка — кампания × артикул × дата × размещение × тип конверсии:

```typescript
interface V4FullStatsRow {
  advertId: number;        // ID кампании
  nmId: number;            // Артикул WB
  date: string;            // "2025-12-17" (YYYY-MM-DD)
  placement: 'search' | 'recommendation';
  conversionType: 'direct' | 'multicard' | 'associated';
  currency: string;        // ISO 4217, напр. "RUB"
  views: number;           // 0 для multicard/associated, если показ засчитан на другом товаре
  clicks: number;          // заполняется только для conversionType 'direct'
  ctr: number;             // Click-through rate
  cpc: number;             // Цена за клик в валюте currency
  sum: number;             // Расход в валюте currency (только для 'direct')
  atbs: number;            // Добавлений в корзину
  orders: number;          // Заказы
  cr: number;              // Конверсия
  shks: number;            // Заказано товаров, шт.
  sumPrice: number;        // Сумма заказов в валюте currency
  canceled: number;        // Отмены, шт.
  avgPos?: number;         // Только для placement 'search' + conversionType 'direct'
}
```

#### Извлечение статистики по SKU (nmId)

Строки уже разбиты по артикулам — агрегируйте их по `nmId`:

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [campaignId],
  beginDate: '2025-12-16',
  endDate: '2025-12-22'
});

interface SkuStats {
  nmId: number;
  totalClicks: number;
  totalViews: number;
  totalOrders: number;
  totalSpent: number;
}

const skuMap = new Map<number, SkuStats>();

for (const row of rows) {
  const existing = skuMap.get(row.nmId) ?? {
    nmId: row.nmId,
    totalClicks: 0,
    totalViews: 0,
    totalOrders: 0,
    totalSpent: 0
  };

  existing.totalClicks += row.clicks;
  existing.totalViews += row.views;
  existing.totalOrders += row.orders;
  existing.totalSpent += row.sum;

  skuMap.set(row.nmId, existing);
}

for (const [nmId, stats] of skuMap) {
  console.log(`Артикул ${nmId}: ${stats.totalClicks} кликов, ${stats.totalViews} показов, ${stats.totalOrders} заказов, потрачено ${stats.totalSpent}`);
}
```

#### Статистика по размещениям и SKU

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [campaignId],
  beginDate: '2025-12-16',
  endDate: '2025-12-22'
});

for (const row of rows) {
  if (row.conversionType !== 'direct') continue; // клики и расход — только для direct
  const position = row.avgPos !== undefined ? `, средняя позиция ${row.avgPos}` : '';
  console.log(
    `${row.date} ${row.placement} арт. ${row.nmId}: ${row.clicks} кликов, ${row.orders} заказов, ` +
      `${row.sum} ${row.currency}${position}`
  );
}
```

::: tip Типы TypeScript
Тип возвращаемого значения `getAdvV4Fullstats()` полностью описан, поэтому `row.nmId`, `row.placement` и `row.sum` выше проверяются компилятором. Интерфейсы строк SDK **не** реэкспортирует из корня пакета — типы выводятся из возвращаемого значения метода. `computeROAS()` принимает `rows` напрямую.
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
Используйте `getAdvertsV3()` для постраничного получения кампаний. В SDK 9.0.0 `getAdvertsV2()` удалён. Отдельные методы получения списка кампаний типа 9 и типов 4–8 удалены в [v4.0.0](/guides/migration-v4).
:::

| Метод | Эндпоинт API | Типы кампаний | Описание |
|-------|--------------|---------------|----------|
| `getCampaignCount()` | `GET /adv/v1/promotion/count` | **Все** | Все кампании с ID, сгруппированные по типу и статусу |
| `getAdvertsV3()` | `GET /api/advert/v3/adverts` | **Все** | Детали кампаний (V3, постранично) — замена `getAdvertsV2()` (удалён в 9.0.0) |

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

> В v3.0.0 удалены `getSearchSetPlus`, `createSearchSetPlu`, `createSearchSetExcluded`. В v4.0.0 удалён `createAutoSetExcluded`.

### Статистика

| Метод | Описание |
|-------|----------|
| `getAdvV4Fullstats()` | Полная статистика кампании, плоские строки (универсальный метод — замена `getStatsKeywords`, `getStatWords`, `getAutoStatWords`, `getAdvFullstats`) |
| `getMediaCampaignsStats()`, `getMediaGroupsStats()`, `getMediaCreativesStats()` | Статистика WB Медиа по кампаниям, группам или креативам (замена `createAdvStat`) |

> Удалены в 9.0.0 — `getAdvFullstats` (WB отключает `GET /adv/v3/fullstats` 2027-02-08) и `createAdvStat` (WB отключает `POST /adv/v1/stats` 2027-02-15).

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

6. **getAdvV4Fullstats возвращает null/undefined или зависает**

   ::: danger Частая ошибка
   Использование optional chaining с nullish coalescing скрывает ошибки:
   ```typescript
   // ❌ НЕПРАВИЛЬНО - Это поглощает ошибки и возвращает null
   const response = await (sdk.promotion as any).getAdvV4Fullstats?.({...})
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
     const { rows } = await sdk.promotion.getAdvV4Fullstats({
       advertIds: [campaignId],
       beginDate: '2025-12-16',
       endDate: '2025-12-22'
     });
     console.log('Статистика:', rows);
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

   **Помните:** У `getAdvV4Fullstats` очень строгий лимит: 3 запроса в минуту с интервалом 20 секунд.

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

Примеры ниже рассчитаны на релиз 7.1.0. В версии 7.0.0 все три метода чтения возвращают `Promise<unknown>`, тип результата нужно сузить вручную.

### Получение доступных акций

```typescript
// Получить акции за период
const promotions = await sdk.promotion.getCalendarPromotions({
  startDateTime: '2024-01-01T00:00:00Z',  // Обязательно - формат ISO 8601
  endDateTime: '2024-12-31T23:59:59Z',    // Обязательно - формат ISO 8601
  allPromo: true,                          // Обязательно - включить все типы
  limit: 100,                              // Опционально - макс. результатов
  offset: 0                                // Опционально - смещение пагинации
});

promotions.data?.promotions?.forEach(promo => {
  console.log(`Акция: ${promo.name}`);
  console.log(`  Тип: ${promo.type}`);
  console.log(`  Период: ${promo.startDateTime} - ${promo.endDateTime}`);
});
```

### Получение деталей акции

В версии 7.0.0 поле `promotionIDs` принимает только строку (например, `{ promotionIDs: '1854' }`), а метод возвращает `Promise<unknown>`. Поддержка массива и типизированный ответ из примера ниже появятся в релизе 7.1.0.

Передайте от 1 до 100 уникальных целых ID. SDK выдаёт `ValidationError` до отправки запроса, если массив пуст, содержит больше 100 элементов, повторы или значения, для которых `Number.isSafeInteger` возвращает `false`. Например, массив `[1854, 1852]` даёт запрос `?promotionIDs=1854&promotionIDs=1852`.

В спецификациях WB ([RU](https://dev.wildberries.ru/api/swagger/yaml/ru/08-promotion.yaml), [EN](https://dev.wildberries.ru/api/swagger/yaml/en/08-promotion.yaml), проверены 24.12.2026) метод `GET /api/v1/calendar/promotions/details` ссылается на `components.parameters.promotionIDs`. Это обязательный массив. По [правилам OpenAPI](https://spec.openapis.org/oas/v3.0.3#parameter-object) для параметра запроса по умолчанию действуют `style: form` и `explode: true`, поэтому ключ повторяется для каждого ID.

В старой копии спецификации в SDK тип `string` сочетается с ограничениями массива. Новый тип `GetPromotionsDetailsQuery` принимает оба варианта. Тип `GetPromotionsDetailsParams` описывает строковый вариант. SDK сохраняет возможность вызова без аргументов. Строку `'1854,1852'` SDK передаёт одним значением. Локальные тесты подтверждают только кодирование запроса. Обработку запроса сервером WB, включая разбор строки по запятым, не проверяли.

```typescript
// Получить подробную информацию об акциях
const details = await sdk.promotion.getPromotionsDetails({
  promotionIDs: [1854, 1852, 1851]
});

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
const products = await sdk.promotion.getPromotionsNomenclatures({
  promotionID: 1854,     // Обязательно - ID акции
  inAction: false,       // Обязательно - true=уже добавлены, false=можно добавить
  limit: 100,            // Опционально
  offset: 0              // Опционально
});

products.data?.nomenclatures?.forEach(nm => {
  console.log(`Арт. ${nm.id}: ${nm.planPrice} ${nm.currencyCode}, в акции: ${nm.inAction}`);
});
```

### Добавление товаров в акцию

`uploadPromotionProducts(data)` создаёт задание на загрузку товаров в акцию. Тело запроса — конверт WB `{ data: { promotionID, uploadNow, nomenclatures } }`, оно отправляется в WB без изменений; ответ типизирован: `{ data?: { alreadyExists?, uploadID? } }`.

::: warning Меняет цены
В 8.x `createPromotionsUpload(data)` требует тело запроса. `uploadPromotionProducts(data)` (добавлен в 7.1.0) принимает то же тело и возвращает тот же ответ. В 7.x устаревший `createPromotionsUpload(): Promise<unknown>` сохранял сигнатуру 7.0.0 без аргументов и отправлял пустой POST, который не добавляет товары.

Оба метода используют общий лимит календаря. По умолчанию после отправки SDK не повторяет запись при ответе 5xx или сетевом сбое. Включайте `retryConfig.retryWrites`, только если повторная запись безопасна. При HTTP 429 повтор возможен независимо от этой настройки.
:::

```typescript
const upload = await sdk.promotion.uploadPromotionProducts({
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
- Если отсутствует тело запроса или его поле `data`, SDK выбрасывает `TypeError` до отправки. Некорректное тело WB отклоняет с 400/422 — SDK выбрасывает `ValidationError`.
- **Состояние загрузки**: `sdk.products.getHistoryTasks({ uploadID })` возвращает обработанную загрузку; `sdk.products.getBufferTasks({ uploadID })` — загрузку в обработке (скидки календаря акций, которые применятся только в момент старта акции). Ошибки по отдельным товарам: `sdk.products.getGoodsTask()` и `sdk.products.getBufferGoodsTask()`.

### Типы ответов Calendar API

В релизе 7.1.0 эти типы экспортируются из корня пакета. В ответах с деталями акций и товарами могут отсутствовать `data`, сам массив или отдельные поля. Артикул WB указан в `id`, цена во время акции — в `planPrice`.

| Метод | Параметры или тело | Ответ | Вложенные типы |
|---|---|---|---|
| `getCalendarPromotions` | `GetCalendarPromotionsParams` | `PromotionsListResponse` | `PromotionsListResponseData`, `PromotionItem` |
| `getPromotionsDetails` | `GetPromotionsDetailsQuery` | `PromotionsDetailsResponse` | `PromotionsDetailsResponseData`, `PromotionDetailItem`, `PromotionRangingItem` |
| `getPromotionsNomenclatures` | `GetPromotionsNomenclaturesParams` | `PromotionsNomenclaturesResponse` | `PromotionsNomenclaturesResponseData`, `PromotionsGoodsList` |
| `uploadPromotionProducts` | `PromotionSupplierTaskRequest` | `PromotionUploadResponse` | `PromotionSupplierTaskRequestData`, `PromotionUploadResponseData` |

```typescript
import type { PromotionDetailItem, PromotionsGoodsList } from 'daytona-wildberries-typescript-sdk';

const events: PromotionDetailItem[] = details.data?.promotions ?? [];
const goods: PromotionsGoodsList[] = products.data?.nomenclatures ?? [];
```

## Полный справочник API

### Методы жизненного цикла кампаний

| Метод | Сигнатура | Описание |
|-------|-----------|----------|
| `createCampaign` | `(data: CreateCampaignRequest) => Promise<number>` | Создать кампанию (возвращает ID кампании) |
| `startCampaign` | `(id: number) => Promise<void>` | Запустить кампанию |
| `pauseCampaign` | `(id: number) => Promise<void>` | Поставить кампанию на паузу |
| `getAdvStop` | `(options?: AdvIdParams) => Promise<void>` | Остановить кампанию |
| `getAdvDelete` | `(options?: AdvIdParams) => Promise<void>` | Удалить кампанию |
| `createAdvRename` | `(data?: AdvRenameRequest) => Promise<void>` | Переименовать кампанию |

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

> В v3.0.0 удалены `getSearchSetPlus`, `createSearchSetPlu`, `createSearchSetExcluded`, `getAutoGetnmtoadd`. В v4.0.0 удалены `createAutoSetExcluded`, `createAutoUpdatenm`.

### Методы Calendar API

| Метод | Сигнатура | Описание |
|-------|-----------|----------|
| `getCalendarPromotions` | `(options?: GetCalendarPromotionsParams) => Promise<PromotionsListResponse>` | Получить акции WB. Именованные типы и типизированный результат появятся в релизе 7.1.0; в версии 7.0.0 сигнатура — `(options?: { startDateTime: string; endDateTime: string; allPromo: boolean; limit?: number; offset?: number }) => Promise<unknown>` |
| `getPromotionsDetails` | `(options?: GetPromotionsDetailsQuery) => Promise<PromotionsDetailsResponse>` | Массив ID и типизированный ответ появятся в релизе 7.1.0. Сигнатура в 7.0.0 `(options?: { promotionIDs: string }) => Promise<unknown>` |
| `getPromotionsNomenclatures` | `(options?: GetPromotionsNomenclaturesParams) => Promise<PromotionsNomenclaturesResponse>` | Товары для акции |
| `createPromotionsUpload` | `(data: PromotionSupplierTaskRequest) => Promise<PromotionUploadResponse>` | Добавляет товары в акцию и меняет цены. В 7.x устарел и не принимает аргументов. |
| `uploadPromotionProducts` | `(data: PromotionSupplierTaskRequest) => Promise<PromotionUploadResponse>` | Добавляет товары в акцию и меняет цены. Доступен с 7.1.0. |

## Критические изменения (v2.2.3)

::: danger Обновление обязательных параметров
В v2.2.3 многие параметры методов изменились с **опциональных** на **обязательные** в соответствии с контрактом API WB. Это может вызвать ошибки компиляции TypeScript в существующем коде.
:::

### Методы с изменёнными сигнатурами

::: warning Последующие удаления
Таблица отражает сигнатуры в v2.2.3. Из методов с пометкой ⛔ в v4.0.0 удалены `createAutoSetExcluded` и `createAutoUpdatenm`. Остальные отмеченные методы удалены в v3.0.0.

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

При обновлении с 7.0.0 удалите локальные интерфейсы ответов и приведения типов для всех трёх методов чтения календаря. Приведение к несовместимому типу может вызвать TS2352. Используйте тип, который выводит TypeScript, и проверяйте необязательные поля.

```typescript
const result = await sdk.promotion.getPromotionsDetails({ promotionIDs: '1854' });
const boost = result.data?.promotions?.[0]?.ranging?.[0]?.boost;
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

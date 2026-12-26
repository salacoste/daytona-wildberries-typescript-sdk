# Руководство по миграции: Устаревание API рекламы (v2.4)

**Историческое руководство.** Срок отключения методов API типа 8 истёк 2 февраля 2026 года.

---

## Обзор

Ниже приведён порядок миграции для v2.4. Для кода на SDK 7.0.0 и новее сначала сверьтесь с таблицей версий.

**Источник**: [Примечания к релизу Wildberries #429](https://dev.wildberries.ru/en/release-notes?id=429)

::: warning Статистика кампаний по версиям SDK
В SDK 7.0.0 доступен `getAdvFullstats()`. В **7.1.0** он помечен устаревшим и добавлен `getAdvV4Fullstats()`. WB запланировал отключение эндпоинта v3 на 8 февраля 2027 года. Метод v4 принимает `advertIds: number[]` и возвращает массив `rows`. **В SDK 9.0.0 `getAdvFullstats()` удалён**, поэтому его примеры ниже сохранены как история; используйте `getAdvV4Fullstats({ advertIds, beginDate, endDate })`. См. [руководство по рекламной статистике](./advertising-statistics-guide.md).
:::

::: warning Обновлено для текущего SDK
Это руководство описывает методы версии 2.4 и сохранено как история миграции. Четыре устаревших метода и два метода из его примеров удалены в более поздних релизах, поэтому эти примеры с текущим SDK не компилируются. Имена времён v2.4 сохранены для истории; в текущем SDK используйте:

| Метод из этого руководства | Удалён в | Метод текущего SDK |
|----------------------------|----------|--------------------|
| `getPromotionCount()` | v3.0.0 | `getCampaignCount()` |
| `getAuctionAdverts({ ids: String(campaignId) })` | v3.0.0, вернули в v3.1.0 и снова удалили в v4.0.0 | `getAdvertsV2({ ids: String(campaignId) })` (7.0.0) → `getAdvertsV3({ advertIds: String(campaignId) })` (7.1.0). WB планирует отключить V2 10 января 2027 года. В SDK 9.0.0 `getAdvertsV2()` удалён; используйте `getAdvertsV3()`. |
| `getAutoGetnmtoadd()` | v3.0.0 | Для просмотра товаров кампании используйте `getAdvertsV2()` (7.0.0, удалён в 9.0.0) или `getAdvertsV3()` (7.1.0). Для изменения состава используйте `updateCampaignProducts()`. |
| `createAutoUpdatenm()` | v4.0.0 | `updateCampaignProducts()` или `updateAuctionNm()` (как в этом руководстве) |
| `getAutoStatWords()` | v3.0.0 | `getAdvFullstats()` (7.0.0, удалён в 9.0.0) → `getAdvV4Fullstats()` (7.1.0) |
| `createAutoSetExcluded()` | v4.0.0 | `setMinusPhrases()` |

Следующие шаги: [руководство по миграции на v3.0](/ru/guides/migration-v3), [руководство по миграции на v4.0.0](/guides/migration-v4) (на английском).
:::

---

## Быстрый старт: миграция за 3 шага

### Шаг 1: Определите кампании типа 8 (2 минуты)

В SDK v2.4.0 метод `getPromotionCount()` группирует кампании в `adverts` по типу и статусу. Скрипт суммирует `count` по всем статусам каждого типа. Если `count` отсутствует, он учитывает длину `advert_list`. В списке могут отсутствовать ID кампаний. Названия кампаний метод не возвращает.

```typescript
// sdk-call-check: historical
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

async function findType8Campaigns() {
  const campaigns = await sdk.promotion.getPromotionCount();

  const type8Ids: number[] = [];
  let type8Count = 0;
  let type9Count = 0;

  for (const group of campaigns.adverts ?? []) {
    const list = group.advert_list ?? [];
    const count = group.count ?? list.length;
    if (group.type === 8) {
      type8Count += count;
      for (const { advertId } of list) {
        if (advertId !== undefined) type8Ids.push(advertId);
      }
    } else if (group.type === 9) {
      type9Count += count;
    }
  }

  console.log(`\n📊 Анализ кампаний:`);
  console.log(`✅ Кампании типа 9 (безопасные): ${type9Count}`);
  console.log(`⚠️  Кампании типа 8 (требуют миграции): ${type8Count}\n`);

  if (type8Count > 0) {
    console.log('Доступные ID кампаний типа 8:', type8Ids);
    console.log(`\n⏰ Срок истёк 2 февраля 2026 года.\n`);
  }

  return type8Ids;
}

// Запускаем проверку
findType8Campaigns();
```

### Шаг 2: Обновите свой код (10-30 минут)

Замените устаревшие методы в вашей кодовой базе:

```bash
# Поиск устаревших методов в проекте
grep -r "getAutoGetnmtoadd\|createAutoUpdatenm\|getAutoStatWords\|createAutoSetExcluded" ./src
```

**Краткая таблица замен**:

| Устаревший метод | Замена | Время |
|------------------|--------|-------|
| `getAutoGetnmtoadd()` | `getAuctionAdverts()` | 2 мин |
| `createAutoUpdatenm()` | `updateAuctionNm()` | 5 мин |
| `getAutoStatWords()` | `getAdvFullstats()` (7.0.0, удалён в 9.0.0) → `getAdvV4Fullstats()` (7.1.0) | 10 мин |
| `createAutoSetExcluded()` | Создание кампании типа 9 | 15 мин |

### Шаг 3: Тестирование и деплой (15 минут)

В примере для v2.4.0 после чтения данных кампании вызываются `testUpdates` и `testStats`. Функцию `testUpdates` можно использовать и в текущем SDK. `testStats` вызывает `getAdvFullstats()`, который удалён в SDK 9.0.0.

```typescript
// sdk-call-check: historical
// Тестируем мигрированный код
async function testMigration() {
  const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

  // ✅ Тест: Получение информации о кампании (замена getAutoGetnmtoadd)
  const campaigns = await sdk.promotion.getAuctionAdverts({
    ids: String(your_campaign_id)
  });
  console.log('✅ Получение кампании работает:', campaigns.adverts.settings.name);
  await testUpdates(sdk);
  await testStats(sdk);
}
```

```typescript
async function testUpdates(sdk: WildberriesSDK) {
  // ✅ Тест: Обновление товаров (замена createAutoUpdatenm)
  await sdk.promotion.updateAuctionNm({
    nms: [{
      advert_id: your_campaign_id,
      nms: { add: [product_id_to_add] }
    }]
  });
  console.log('✅ Обновление товаров работает');
}
```

```typescript
// sdk-call-check: historical
async function testStats(sdk: WildberriesSDK) {
  // ✅ Тест: Получение статистики (замена getAutoStatWords)
  const stats = await sdk.promotion.getAdvFullstats({
    ids: String(your_campaign_id),
    beginDate: '2026-01-01',
    endDate: '2026-01-31'
  });
  const result = Array.isArray(stats)
    ? stats.find((item) => item?.advertId === your_campaign_id)
    : undefined;
  if (result) {
    console.log('Статистика кампании', result);
  } else {
    console.warn('Нет статистики по этой кампании');
  }
}
```

**Общее время миграции: 30-60 минут** для большинства проектов.

---

## Устаревшие методы

### 1. `getAutoGetnmtoadd()` — Список карточек товаров

**Эндпоинт**: `GET /adv/v1/auto/getnmtoadd`
**Дата прекращения поддержки**: 2 февраля 2026 года
**Затрагивает**: Кампании со стандартными ставками (тип 8)

**Путь миграции**:
```typescript
// sdk-call-check: historical
// ❌ УСТАРЕВШИЙ (срок истёк 2 февраля 2026 года)
const cards = await sdk.promotion.getAutoGetnmtoadd({ id: campaignId });

// ✅ РЕКОМЕНДУЕМЫЙ: Используйте кампании типа 9
// 1. Получаем информацию о кампании
const campaigns = await sdk.promotion.getAuctionAdverts({ ids: String(campaignId) });

// 2. Просматриваем товары в кампании (включены в детали кампании)
const campaign = campaigns.adverts;
console.log('Товары:', campaign.nm_settings.map(item => item.nm_id));
```

---

### 2. `createAutoUpdatenm()` — Обновление карточек товаров

**Эндпоинт**: `POST /adv/v1/auto/updatenm`
**Дата прекращения поддержки**: 2 февраля 2026 года
**Затрагивает**: Кампании со стандартными ставками (тип 8)

**Путь миграции**:
```typescript
// sdk-call-check: historical
// ❌ УСТАРЕВШИЙ (срок истёк 2 февраля 2026 года)
await sdk.promotion.createAutoUpdatenm({
  add: [123456, 789012],
  delete: [345678]
}, { id: campaignId });
```

```typescript
// ✅ РЕКОМЕНДУЕМЫЙ: Используйте кампании типа 9 с updateAuctionNm()
await sdk.promotion.updateAuctionNm({
  nms: [{
    advert_id: campaignId,
    nms: {
      add: [123456, 789012],
      delete: [345678]
    }
  }]
});
```

---

### 3. `getAutoStatWords()` — Статистика по кластерам фраз

**Эндпоинт**: `GET /adv/v2/auto/stat-words`
**Дата прекращения поддержки**: 2 февраля 2026 года
**Затрагивает**: Кампании со стандартными ставками (тип 8)

**Путь миграции**:
```typescript
// sdk-call-check: historical
// ❌ УСТАРЕВШИЙ (срок истёк 2 февраля 2026 года)
const stats = await sdk.promotion.getAutoStatWords({ id: campaignId });
console.log('Кластеры:', stats.clusters);
console.log('Исключённые:', stats.excluded);
```

```typescript
// sdk-call-check: historical
// ✅ РЕКОМЕНДУЕМЫЙ: Используйте универсальный метод статистики
const fullStats = await sdk.promotion.getAdvFullstats({
  ids: String(campaignId),
  beginDate: '2025-01-01',
  endDate: '2025-01-31'
});
const result = Array.isArray(fullStats)
  ? fullStats.find((item) => item?.advertId === campaignId)
  : undefined;
if (result) {
  console.log('Статистика кампании', result);
} else {
  console.warn('Нет статистики по этой кампании');
}
```

В SDK 9.0.0 `getAdvFullstats()` удалён. Используйте `getAdvV4Fullstats({ advertIds, beginDate, endDate })`.

**Отчёты по фразам** — `getAdvFullstats()` возвращает показатели кампании по дням, платформам и товарам. Разбивки по ключевым словам и фразам нет. Следующие поля `getAutoStatWords()` не имеют аналогов в ответе.
- `excluded` — минус-фразы
- `clusters[].cluster` — кластер ключевых фраз
- `clusters[].count` — общее число показов по всем фразам кластера
- `clusters[].keywords` — фразы кластера, по которым был хотя бы один показ

---

### 4. `createAutoSetExcluded()` — Установка/удаление минус-фраз

**Эндпоинт**: `POST /adv/v1/auto/set-excluded`
**Дата прекращения поддержки**: 2 февраля 2026 года (перенесена с 15 января)
**Затрагивает**: Кампании со стандартными ставками (тип 8)

**Путь миграции**:
```typescript
// sdk-call-check: historical
// ❌ УСТАРЕВШИЙ (срок истёк 2 февраля 2026 года)
await sdk.promotion.createAutoSetExcluded({
  excluded: ['Samsung', 'Xiaomi']
}, { id: campaignId });

// ✅ РЕКОМЕНДУЕМЫЙ: Используйте кампании типа 9
// Минус-фразы настраиваются через эндпоинты создания/управления кампаниями
// Обратитесь к документации API Wildberries для управления минус-фразами в кампаниях типа 9
```

---

## Сравнение типов кампаний: тип 8 и тип 9

### Тип 8: Кампании со стандартными ставками (устаревший)

- **Единая ставка** для всех товаров в кампании
- **Ограниченный контроль** над ставками отдельных товаров
- **Срок поддержки** истёк 2 февраля 2026 года.

### Тип 9: Кампании с настраиваемыми/стандартными ставками (актуальный)

- **Гибкое управление ставками**: выбор между единой ставкой или ручной настройкой для каждого товара
- **Больше контроля**: установка индивидуальных ставок для каждого товара/площадки
- **На перспективу**: все новые функции будут поддерживать тип 9

**Проверка типа кампании**:
```typescript
// sdk-call-check: historical
const campaigns = await sdk.promotion.getPromotionCount();

for (const group of campaigns.adverts ?? []) {
  for (const { advertId } of group.advert_list ?? []) {
    if (advertId === undefined) continue;
    if (group.type === 8) {
      console.warn(`Кампания ${advertId} относится к типу 8. Перенесите её на тип 9.`);
    } else if (group.type === 9) {
      console.log(`Кампания ${advertId} уже относится к типу 9.`);
    }
  }
}
```

---

## Чек-лист миграции

### До 2 февраля 2026 года

- [ ] **Проверьте свой код** на использование устаревших методов:
  ```bash
  # Поиск устаревших методов в кодовой базе
  grep -r "getAutoGetnmtoadd\|createAutoUpdatenm\|getAutoStatWords\|createAutoSetExcluded" .
  ```

- [ ] **Определите кампании типа 8** с помощью `getPromotionCount()`:
  ```typescript
  // sdk-call-check: historical
  const campaigns = await sdk.promotion.getPromotionCount();
  const type8Count = (campaigns.adverts ?? [])
    .filter((group) => group.type === 8)
    .reduce((sum, group) => sum + (group.count ?? group.advert_list?.length ?? 0), 0);
  console.log(`Найдено ${type8Count} кампаний типа 8`);
  ```

- [ ] **Выполните миграцию на альтернативы типа 9**:
  - Замените `createAutoUpdatenm()` → `updateAuctionNm()`
  - Замените `getAutoStatWords()` → `getAdvFullstats()` (в SDK 9.0.0 удалён; используйте `getAdvV4Fullstats()`)
  - Обновите логику создания кампаний на тип 9

- [ ] **Протестируйте миграцию** в тестовом окружении

- [ ] **Отслеживайте предупреждения TypeScript/IDE**: Методы, помеченные `@deprecated`, будут отображаться зачёркнутыми в IDE

- [ ] **Обновите документацию** и базу знаний команды

---

## Поддержка IDE

В исходном руководстве v2.4.0 утверждалось, что все четыре метода помечены тегом `@deprecated` в JSDoc, и описывались подсказки IDE, перечисленные ниже. В SDK v2.4.0–v2.4.3 комментарии ко всем четырём методам содержали слово `DEPRECATED` без тега `@deprecated`.

- ~~Зачёркнутый текст~~ на именах устаревших методов
- Предупреждающие сообщения с подсказками по миграции
- Ссылки на альтернативные методы

**Исходный пример предупреждения VS Code из руководства v2.4.0**
```typescript
// sdk-call-check: historical
// IDE показывает зачёркивание и предупреждение
sdk.promotion.getAutoStatWords({ id: 123 });
          //  ~~~~~~~~~~~~~~~~
          //  @deprecated This method is deprecated and will be disabled on February 2, 2026.
          //  Migrate to universal statistics method getAdvFullstats()
```

---

## Хронология

| Дата из руководства v2.4.0 | Событие |
|------|---------|
| **24 декабря 2024** | Wildberries объявил о прекращении поддержки |
| **15 января 2025** | Первоначальная дата прекращения поддержки `createAutoSetExcluded()` |
| **2 февраля 2026** | **На эту дату запланировали отключение всех четырёх методов** |

В исходном руководстве рекомендовали завершить миграцию **до 31 января 2025 года**, чтобы оставить время на тестирование.

---

## Типичные паттерны миграции

### Паттерн 1: Получение товаров кампании

**Сценарий**: Вам нужно получить список товаров в кампании.

```typescript
// sdk-call-check: historical
// ❌ СТАРЫЙ КОД (Тип 8)
async function getCampaignProducts(campaignId: number) {
  const productIds = await sdk.promotion.getAutoGetnmtoadd({ id: campaignId });
  return productIds;
}
```

```typescript
// sdk-call-check: historical
// ✅ НОВЫЙ КОД (Тип 9)
async function getCampaignProducts(campaignId: number) {
  const campaigns = await sdk.promotion.getAuctionAdverts({ ids: String(campaignId) });
  const campaign = campaigns.adverts;
  return campaign.nm_settings.map(item => item.nm_id); // Возвращает массив ID товаров
}
```

**Ключевое отличие**: В SDK v2.4.0 метод `getAuctionAdverts()` возвращает одну кампанию в поле `adverts`. Каждый элемент `adverts.nm_settings` содержит артикул WB в поле `nm_id`.

---

### Паттерн 2: Добавление товаров в кампанию

**Сценарий**: Вам нужно добавить несколько товаров в существующую кампанию.

```typescript
// sdk-call-check: historical
// ❌ СТАРЫЙ КОД (Тип 8)
async function addProductsToCampaign(campaignId: number, productIds: number[]) {
  await sdk.promotion.createAutoUpdatenm(
    { add: productIds },
    { id: campaignId }
  );
}
```

```typescript
// ✅ НОВЫЙ КОД (Тип 9)
async function addProductsToCampaign(campaignId: number, productIds: number[]) {
  await sdk.promotion.updateAuctionNm({
    nms: [{
      advert_id: campaignId,
      nms: { add: productIds }
    }]
  });
}

// ✅ ПАКЕТНОЕ ОБНОВЛЕНИЕ (Тип 9) — обновление нескольких кампаний одновременно!
async function addProductsToMultipleCampaigns(
  updates: Array<{ campaignId: number; productIds: number[] }>
) {
  await sdk.promotion.updateAuctionNm({
    nms: updates.map(u => ({
      advert_id: u.campaignId,
      nms: { add: u.productIds }
    }))
  });
}
```

**Преимущество**: Тип 9 позволяет выполнять пакетные обновления нескольких кампаний одним вызовом API!

---

### Паттерн 3: Удаление товаров из кампании

**Сценарий**: Вам нужно удалить определённые товары из кампании.

```typescript
// sdk-call-check: historical
// ❌ СТАРЫЙ КОД (Тип 8)
async function removeProducts(campaignId: number, productIds: number[]) {
  await sdk.promotion.createAutoUpdatenm(
    { delete: productIds },
    { id: campaignId }
  );
}
```

```typescript
// ✅ НОВЫЙ КОД (Тип 9)
async function removeProducts(campaignId: number, productIds: number[]) {
  await sdk.promotion.updateAuctionNm({
    nms: [{
      advert_id: campaignId,
      nms: { delete: productIds }
    }]
  });
}
```

---

### Паттерн 4: Получение статистики кампании

Сопоставьте итоговые показатели кампании с заказами по дням, платформам и артикулам.

```typescript
// sdk-call-check: historical
// ❌ СТАРЫЙ КОД (Тип 8) — ограниченная статистика
async function getCampaignStats(campaignId: number) {
  const stats = await sdk.promotion.getAutoStatWords({ id: campaignId });

  console.log('Кластеры ключевых слов:', stats.clusters);
  console.log('Исключённые фразы:', stats.excluded);
  // ⚠️ Отсутствуют: показы, клики, заказы, выручка, CTR, коэффициент конверсии
}
```

В v2.4.0 метод `getAdvFullstats()` возвращает массив. Найдите запись по `advertId`, даже если запросили одну кампанию. Поле `days` имеет тип `unknown`, поэтому перед выводом данных по артикулам проверьте каждый уровень вложенности. В SDK 9.0.0 `getAdvFullstats()` удалён. Используйте `getAdvV4Fullstats({ advertIds, beginDate, endDate })`: он возвращает плоский массив `rows`, где у каждой строки есть `nmId`.

```typescript
// sdk-call-check: historical
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasRows(value: unknown): value is unknown[] {
  return Array.isArray(value) && value.length > 0;
}

function readOrders(days: unknown) {
  if (!hasRows(days)) return;
  const rows: { date: string; appType: number; nmId: number; orders: number }[] = [];

  for (const day of days) {
    if (!isRecord(day) || !hasRows(day.apps)) return;
    if (typeof day.date !== 'string' || !Number.isFinite(Date.parse(day.date))) return;
    for (const app of day.apps) {
      if (!isRecord(app) || !hasRows(app.nms)) return;
      const { appType } = app;
      if (appType !== 1 && appType !== 32 && appType !== 64) return;
      for (const sku of app.nms) {
        if (!isRecord(sku)) return;
        const { nmId, orders } = sku;
        if (typeof nmId !== 'number' || !Number.isSafeInteger(nmId) || nmId <= 0) return;
        if (typeof orders !== 'number' || !Number.isSafeInteger(orders) || orders < 0) return;
        rows.push({ date: day.date, appType, nmId, orders });
      }
    }
  }
  return rows;
}

async function getCampaignStats(campaignId: number) {
  const results = await sdk.promotion.getAdvFullstats({
    ids: String(campaignId),
    beginDate: '2026-01-01',
    endDate: '2026-01-31',
  });
  const stats = Array.isArray(results)
    ? results.find((item) => item?.advertId === campaignId)
    : undefined;
  if (!stats) {
    console.warn('Нет статистики по этой кампании');
    return;
  }

  console.log('Показы', stats.views);
  console.log('Клики', stats.clicks);
  console.log('Заказы', stats.orders);
  console.log('Расходы на рекламу', stats.sum);
  console.log('Сумма заказов', stats.sum_price);
  console.log('CTR', stats.ctr);
  console.log('CR', stats.cr);

  const rows = readOrders(stats.days);
  if (!rows) {
    console.warn('Данные по артикулам отсутствуют или некорректны');
    return;
  }
  console.table(rows);
  return rows;
}
```

---

### Паттерн 5: Определение типа кампании и автоматическая миграция

**Сценарий**: Вы хотите автоматически обрабатывать кампании обоих типов (8 и 9) в переходный период.

```typescript
// sdk-call-check: historical
// ✅ ОБЁРТКА ДЛЯ УМНОЙ МИГРАЦИИ
async function getProducts(campaignId: number): Promise<number[]> {
  // Шаг 1: Проверяем тип кампании
  const allCampaigns = await sdk.promotion.getPromotionCount();
  const group = allCampaigns.adverts?.find((candidate) =>
    candidate.advert_list?.some((item) => item.advertId === campaignId)
  );

  if (!group) {
    throw new Error(`Кампания ${campaignId} не найдена`);
  }

  // Шаг 2: Используем соответствующий метод в зависимости от типа
  if (group.type === 8) {
    console.warn(`⚠️  Кампания ${campaignId} имеет тип 8 (устаревший). Пожалуйста, мигрируйте на тип 9!`);
    // Этот вариант предназначался для переходного периода до 2 февраля 2026 года.
    return await sdk.promotion.getAutoGetnmtoadd({ id: campaignId });
  } else if (group.type === 9) {
    // Используем современный метод типа 9
    const campaigns = await sdk.promotion.getAuctionAdverts({ ids: String(campaignId) });
    return campaigns.adverts.nm_settings.map(item => item.nm_id);
  } else {
    throw new Error(`Неизвестный тип кампании: ${group.type}`);
  }
}
```

**Используйте этот паттерн в переходный период** для корректной обработки обоих типов кампаний с поощрением миграции.

---

### Паттерн 6: Проверка товаров кампании

Используйте `getCampaignStats` из паттерна 4, чтобы суммировать заказы по дням и платформам.
Если на одной платформе заказов не было, на другой они могли быть. Даже корректные строки
могут охватывать лишь часть периода, поэтому пример оставляет состав кампании без изменений.

```typescript
async function reviewCampaignProducts(campaignId: number) {
  const rows = await getCampaignStats(campaignId);
  if (!rows) return;

  const reportedOrders = new Map<number, number>();
  for (const { nmId, orders } of rows) {
    reportedOrders.set(nmId, (reportedOrders.get(nmId) ?? 0) + orders);
  }
  console.table(Array.from(reportedOrders, ([nmId, orders]) => ({ nmId, orders })));
}
```

---

## Полный пример миграции

### До (Тип 8 — устаревший)

```typescript
// sdk-call-check: historical
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// ❌ Срок поддержки всех четырёх методов истёк 2 февраля 2026 года.
const campaignId = 12345;

// Получаем товары, доступные для кампании
const availableProducts = await sdk.promotion.getAutoGetnmtoadd({ id: campaignId });

// Обновляем товары в кампании
await sdk.promotion.createAutoUpdatenm({
  add: [111111, 222222],
  delete: [333333]
}, { id: campaignId });

// Получаем статистику
const stats = await sdk.promotion.getAutoStatWords({ id: campaignId });
console.log('Кластеры ключевых слов:', stats.clusters);

// Устанавливаем минус-фразы
await sdk.promotion.createAutoSetExcluded({
  excluded: ['competitor brand']
}, { id: campaignId });
```

### После (Тип 9 — рекомендуемый)

```typescript
// sdk-call-check: historical
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// ✅ Используем методы кампаний типа 9
const campaignId = 12345;

// Получаем информацию о кампании (включает товары)
const campaigns = await sdk.promotion.getAuctionAdverts({ ids: String(campaignId) });
const campaign = campaigns.adverts;
console.log('Товары кампании:', campaign.nm_settings.map(item => item.nm_id));
```

Продолжение для того же `sdk` и `campaignId`. `updateAuctionNm()` доступен и в 7.0.0.

```typescript
// Обновляем товары в кампании
await sdk.promotion.updateAuctionNm({
  nms: [{
    advert_id: campaignId,
    nms: {
      add: [111111, 222222],
      delete: [333333]
    }
  }]
});
```

Ниже — вызов статистики времён v2.4 через `getAdvFullstats()`, который удалён в SDK 9.0.0. Используйте вместо него `getAdvV4Fullstats({ advertIds, beginDate, endDate })`.

```typescript
// sdk-call-check: historical
// Получаем комплексную статистику (поддерживает все типы кампаний)
const fullStats = await sdk.promotion.getAdvFullstats({
  ids: String(campaignId),
  beginDate: '2025-01-01',
  endDate: '2025-01-31'
});
const result = Array.isArray(fullStats)
  ? fullStats.find((item) => item?.advertId === campaignId)
  : undefined;
if (result) {
  console.log('Статистика кампании', result);
} else {
  console.warn('Нет статистики по этой кампании');
}

// Настройка минус-фраз для типа 9
// (Обратитесь к документации Wildberries для актуального API типа 9)
```

---

## Дополнительные ресурсы

- **[Примечания к релизу Wildberries](https://dev.wildberries.ru/en/release-notes?id=429)** — Официальное объявление
- **[Документация API рекламы](https://dev.wildberries.ru/openapi/promotion)** — Полный справочник API
- **[Модуль Promotion в SDK](https://salacoste.github.io/daytona-wildberries-typescript-sdk/api/classes/PromotionModule.html)** — Справочник TypeDoc
- **[Руководство по рекламе](./promotion-advertising.md)** — Руководство по использованию SDK

---

## Нужна помощь?

- **GitHub Issues**: [Сообщить о проблемах миграции](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)
- **GitHub Discussions**: [Задать вопросы](https://github.com/salacoste/daytona-wildberries-typescript-sdk/discussions)

---

**Дата обновления в исходном руководстве**: 24 декабря 2024
**Применимо к**: SDK v2.4+
**Срок истёк** 2 февраля 2026 года

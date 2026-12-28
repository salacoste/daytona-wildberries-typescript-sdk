---
title: Отслеживание рекламных каналов с помощью подменных артикулов
description: Сверка расходов на внешний маркетинг с начисленной выручкой с помощью полей подменных артикулов в финансовом отчёте Wildberries. Промышленный паттерн агрегации для финансовых команд, BI-инструментов и операторов платформ.
layout: doc
keywords:
  - wildberries SDK
  - marketing ROI
  - promotion tracking
  - substitute articles
  - подменные артикулы
  - finance reconciliation
  - podmenniye artikuly
  - sale_price_affiliated_discount_prc
  - article_substitution
---

# Отслеживание рекламных каналов с помощью подменных артикулов

> **Сценарий использования**: Финансовая сверка. Ретроспективная атрибуция начисленной выручки к конкретным внешним маркетинговым кампаниям с помощью идентификаторов подменных артикулов из финансового отчёта Wildberries.

::: warning Переход на финансовый API v1
Метод `getSupplierReportDetailByPeriod()` удалён в SDK v4.0.0. WB отключил v5 15.07.2026. Примеры используют `getSalesReportsDetailed()` с полями camelCase и денежными суммами в строках. Подробный маппинг полей и примеры кода см. в [руководстве по миграции v5→v1](/guides/migration-finance-reports-v5-to-v1).
:::
>
> **Не для**: Аналитики маркетинга в реальном времени. Если вам нужны метрики кампании в реальном времени, используйте данные поисковых запросов из модуля аналитики (параметр `includeSubstitutedSKUs` в `createSearchReportReport`) — это инструмент для маркетинговой команды. Данное руководство предназначено для финансовых команд, сопоставляющих маркетинговые расходы с фактически оплаченной выручкой *после* закрытия отчётного периода.

**Целевая аудитория**: Финансовые инженеры, разработчики BI-инструментов, операторы платформ, обслуживающие нескольких продавцов Wildberries.

**Требования**: SDK 7.x, персональный или сервисный токен с доступом к финансовым отчётам, Node.js >= 20.

**Примерное время прочтения**: 10 минут.

**Начиная с**: SDK v3.7.0 (финансовый API v1)

---

## Что такое подменный артикул?

**Подменный артикул** (англ. *substitute article*) — это альтернативный идентификатор товара, который вы создаёте в личном кабинете продавца Wildberries в разделе *Рост продаж → Подменные артикулы*. Каждый подменный артикул указывает на один из ваших реальных товаров, но отображается покупателям под другим ID — при этом вы можете задать дополнительную скидку (3%–50%) сверх вашей текущей скидки продавца.

Подменные артикулы используются для **направления внешних маркетинговых кампаний через уникальные идентификаторы**. Вместо того чтобы из каждого поста в Instagram, статьи в блоге и коллаборации с инфлюенсером вести на один и тот же URL товара, вы создаёте отдельный подменный артикул для каждой кампании и привязываете каждую кампанию к своему ID. Когда покупатель в итоге совершает покупку, ID подменного артикула записывается в финансовый отчёт — и вы можете атрибутировать продажу (и скидку) конкретному маркетинговому каналу, который её привёл.

Эта функция была добавлена Wildberries **06.04.2026** ([новость id=11270](https://seller.wildberries.ru/news-v2/news-details?id=11270)).

## Как данные проходят через систему

```mermaid
flowchart LR
    A[Маркетинговый канал<br/>напр. кампания в Instagram] -->|направляется через| B[Подменный артикул<br/>ID: SUB-IG-001]
    B -->|покупатель покупает| C[Заказ на Wildberries]
    C -->|записывается в| D[Строка фин. отчёта<br/>articleSubstitution: 'SUB-IG-001'<br/>salePriceAffiliatedDiscountPrc: 10]
    D -->|получается через SDK| E[sdk.finances.<br/>getSalesReportsDetailed]
    E -->|агрегация по ID| F[ROI по каналам<br/>выручка, кол-во, скидка, выплата]
```

SDK предоставляет поля `articleSubstitution` и `salePriceAffiliatedDiscountPrc` в типе `SalesReportDetailedItem`. Вы получаете отчёт, фильтруете строки, где использовался подменный артикул, группируете по ID и агрегируете.

---

## Поля SDK

После установки SDK 7.x следующие необязательные поля доступны в каждом объекте `SalesReportDetailedItem`, возвращаемом `sdk.finances.getSalesReportsDetailed()`:

| Поле | Тип | Описание |
|-------|------|-------------|
| `articleSubstitution` | `string` | ID подменного артикула. Пустая строка `""` означает, что подменный артикул не использовался для данной транзакции. |
| `salePriceAffiliatedDiscountPrc` | `number` | Применённая скидка подменного артикула в процентах (например, `10` для 10%). |
| `salePriceWholesaleDiscountPrc` | `number` | Скидка для оптовых покупателей в процентах. В настоящее время всегда `0`, пока WB не запустит инструмент прогрессивной оптовой скидки — см. [новость id=11226](https://seller.wildberries.ru/news-v2/news-details?id=11226). |
| `agencyVat` | `number` | **Устарело.** Удержание агентского НДС, %. Только для продавцов из Кыргызстана. WB отключает поле 02.02.2027. Используйте `agencyVatAmount` (сумма, а не процент; денежная строка, `parseMoneyAmount()`). |
| `agencyVatAmount` | `string` | Удержание агентского НДС — сумма (денежная строка, читайте через `parseMoneyAmount()`). В отчётах с 01.01.2027 для продавцов из Китая, Кыргызстана, ОАЭ, Таджикистана, Турции и Узбекистана; в остальных случаях `undefined`. |

## Промышленный паттерн агрегации

Пример ниже намеренно написан для работы в реальном масштабе — несколько подменных артикулов, тысячи строк отчёта и пустое состояние. В нём используется **inline `reduce`** для агрегации вместо `Object.groupBy()`, поскольку SDK поддерживает Node 20 (где `Object.groupBy()` недоступен).

Добавьте функции `getFullRealizationReport` и `amount` из [руководства по реализации](./realization-report). Они читают все страницы и проверяют суммы. Пример группирует строки продаж в рублях. Возвраты и корректировки сверяйте отдельно.

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

interface ChannelAggregate {
  substituteArticleId: string;
  totalRevenueRub: number;
  totalQuantity: number;
  totalPayoutRub: number;
  averageDiscountPercent: number;
  saleRowCount: number;
}

async function reconcileSubstituteArticles(
  sdk: WildberriesSDK,
  dateFrom: string,
  dateTo: string
): Promise<ChannelAggregate[]> {
  // 1. Получаем все строки детализации за период
  const rows = await getFullRealizationReport(sdk, dateFrom, dateTo);

  // 2. Фильтруем строки, пришедшие через подменный артикул
  const substituteRows = rows.filter(
    (row) => {
      if (!row.articleSubstitution) return false;
      if (!row.sellerOperName) throw new Error('Missing operation');
      return row.sellerOperName === 'Продажа';
    }
  );

  // 3. Явно обрабатываем пустое состояние, чтобы потребители не подумали, что SDK сломан
  if (substituteRows.length === 0) {
    console.log(
      `Строк продаж с подменными артикулами не найдено за период ${dateFrom} — ${dateTo}. ` +
        'Это ожидаемо, если в данном периоде не проводились маркетинговые кампании через подменные артикулы.'
    );
    return [];
  }

  // 4. Группируем по ID подменного артикула с помощью inline reduce (совместимо с Node 20)
  type Bucket = {
    revenueSum: number;
    quantitySum: number;
    payoutSum: number;
    discountSum: number;
    count: number;
  };

  const buckets = substituteRows.reduce<Record<string, Bucket>>((acc, row) => {
    const key = row.articleSubstitution!;
    if (!acc[key]) {
      acc[key] = { revenueSum: 0, quantitySum: 0, payoutSum: 0, discountSum: 0, count: 0 };
    }
    if (row.currency !== 'RUB' || row.quantity == null || row.salePriceAffiliatedDiscountPrc == null) {
      throw new Error('Check currency, quantity and discount');
    }
    acc[key].revenueSum += amount(row.retailAmount);
    acc[key].quantitySum += row.quantity;
    acc[key].payoutSum += amount(row.forPay);
    acc[key].discountSum += row.salePriceAffiliatedDiscountPrc;
    acc[key].count += 1;
    return acc;
  }, Object.create(null) as Record<string, Bucket>);

  // 5. Преобразуем бакеты в отсортированный список агрегатов
  return Object.entries(buckets)
    .map(([id, bucket]) => ({
      substituteArticleId: id,
      totalRevenueRub: bucket.revenueSum,
      totalQuantity: bucket.quantitySum,
      totalPayoutRub: bucket.payoutSum,
      averageDiscountPercent: bucket.discountSum / bucket.count,
      saleRowCount: bucket.count,
    }))
    .sort((a, b) => b.totalRevenueRub - a.totalRevenueRub);
}

// Использование
const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });
const channels = await reconcileSubstituteArticles(sdk, '2026-04-01', '2026-04-30');

console.table(channels);
// ┌─────────┬──────────────────────┬────────────────┬──────────────┬──────────────┬─────────────────────────┬──────────────┐
// │ (index) │ substituteArticleId  │ totalRevenueRub│ totalQuantity│ totalPayoutRub│ averageDiscountPercent  │  saleRowCount  │
// ├─────────┼──────────────────────┼────────────────┼──────────────┼──────────────┼─────────────────────────┼──────────────┤
// │    0    │   'SUB-IG-001'       │     54_300     │      36      │    46_155    │           10            │      36      │
// │    1    │   'SUB-BLOG-002'     │     21_800     │      14      │    18_530    │            5            │      14      │
// │    2    │   'SUB-INFLUENCER-3' │      8_900     │       6      │     7_565    │           15            │       6      │
// └─────────┴──────────────────────┴────────────────┴──────────────┴──────────────┴─────────────────────────┴──────────────┘
```

## Сопоставление ID подменных артикулов с маркетинговыми каналами

SDK возвращает необработанный ID подменного артикула. Сопоставление этого ID с человекочитаемым названием маркетингового канала выполняется **за пределами SDK** — обычно это небольшая таблица соответствий, которую вы ведёте вместе с записями о кампаниях:

```typescript
const channelLabels: Record<string, string> = {
  'SUB-IG-001': 'Instagram — кампания весенней коллекции, апрель',
  'SUB-BLOG-002': 'Обзор в техноблоге — 28 марта',
  'SUB-INFLUENCER-3': 'Коллаборация с инфлюенсером — Анна К.',
};

const labeled = channels.map((c) => ({
  ...c,
  channel: channelLabels[c.substituteArticleId] ?? '(не сопоставлено)',
}));
```

При создании подменного артикула в личном кабинете продавца одновременно записывайте как ID, так и метаданные кампании в вашу собственную систему. SDK не имеет доступа к вашей системе управления кампаниями, поэтому это сопоставление — ваша ответственность.

## Дополнительные источники данных

Для анализа поисковых переходов включите `includeSubstitutedSKUs`. API сразу возвращает отчёт. Для атрибуции продаж используйте строки финансового отчёта.

```typescript
const search = await sdk.analytics.createSearchReportReport({
  currentPeriod: { start: '2026-12-01', end: '2026-12-07' },
  positionCluster: 'all',
  orderBy: { field: 'openCard', mode: 'desc' },
  includeSubstitutedSKUs: true,
  includeSearchTexts: true,
  limit: 10,
  offset: 0,
});
console.log(search.data.groups ?? []);
```

Доступные методы аналитики, поддерживающие фильтрацию по подменным артикулам: `createSearchReportReport`, `createTableGroup`, `createTableDetail`. Полный рабочий процесс см. в [руководстве по аналитике поисковых запросов](/guides/search-queries-analytics).

Эти два представления предназначены для разных аудиторий:

| Представление | Модуль | Сценарий | Аудитория |
|------|--------|----------|----------|
| Телеметрия поисковых запросов | `analytics` (начиная с v3.4.0) | Нашли ли покупатели товар через подменный артикул? | Маркетинговая команда, реальное время |
| Атрибуция продаж | `finances` (данное руководство, начиная с v3.7.0) | Какие продажи пришли через какой подменный артикул? | Финансовая команда, после закрытия периода |

## Ограничения

- **Отключение подменного артикула**: Wildberries позволяет продавцам отключать подменные артикулы, и после отключения их нельзя включить заново. Сохраняется ли поле `articleSubstitution` в **исторических** финансовых отчётах после отключения — пока не подтверждено. Предполагайте, что данные сохраняются (типичное поведение архивации Wildberries), но проверьте, прежде чем полагаться на это для долгосрочного анализа.
- **Нет API для управления**: По состоянию на 08.04.2026 публичного API Wildberries для создания, просмотра или отключения подменных артикулов не существует. Это необходимо делать в личном кабинете продавца в разделе *Рост продаж → Подменные артикулы*. SDK предоставляет данные, поступающие в финансовый отчёт; он не управляет подменными артикулами как таковыми.
- **`agencyVat` устарело**: это удержание агентского НДС в **процентах**, только для продавцов из Кыргызстана; WB отключает поле 02.02.2027 (оно станет `undefined`). Перейдите на `agencyVatAmount` — удержанную **сумму** (`parseMoneyAmount(row.agencyVatAmount)`) — и уберите `'agencyVat'` из массивов `fields` до этой даты. Это не переименование: читайте сумму напрямую, а не умножайте процент на базу.
- **Поле оптовой скидки возвращает 0**: `salePriceWholesaleDiscountPrc` в настоящее время всегда равно `0`. Оно начнёт заполняться после запуска Wildberries инструмента прогрессивной оптовой скидки — см. [новость id=11226](https://seller.wildberries.ru/news-v2/news-details?id=11226).

## Лимиты запросов

`getSalesReportsDetailed` имеет лимит **1 запрос в минуту на аккаунт продавца**. Для пакетных задач сверки добавляйте соответствующие задержки или полагайтесь на встроенный ограничитель запросов SDK (он автоматически ставит запросы в очередь).

## Связанные ресурсы

- [Миграция финансовых отчётов v5 → v1](/ru/guides/migration-finance-reports-v5-to-v1) — полное сопоставление полей (snake_case v5 → camelCase v1), использование `parseMoneyAmount` и примеры замены.
- Новость WB (подменные артикулы, 06.04.2026): https://seller.wildberries.ru/news-v2/news-details?id=11270
- Новость WB (оптовая скидка, 02.04.2026): https://seller.wildberries.ru/news-v2/news-details?id=11226
- Документация WB API: https://dev.wildberries.ru/docs/openapi/financial-reports-and-accounting#tag/Finansovye-otchyoty/operation/postV1SalesReportsDetailed
- Справочник модуля финансов SDK: [/api/classes/FinancesModule](/api/classes/FinancesModule)
- Аналитика поисковых запросов SDK (дополнительно): [Аналитика поисковых запросов](/ru/guides/search-queries-analytics)

---

> **🌐 Данная страница является русской версией руководства.** Оригинал на английском языке: [Tracking Promotion Channels with Substitute Articles](/guides/tracking-promotion-channels-with-substitute-articles).

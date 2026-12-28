---
layout: home

hero:
  name: Wildberries SDK
  text: TypeScript SDK для Wildberries API
  tagline: Полнофункциональный SDK с полной типизацией для всех методов Wildberries API. Сокращение времени интеграции с недель до часов.
  actions:
    - theme: brand
      text: Начать работу
      link: /ru/getting-started/quickstart
    - theme: alt
      text: Справочник API
      link: /api/
    - theme: alt
      text: Что нового в 8.3.0
      link: /ru/#whats-new

features:
  - icon: 🔒
    title: Типобезопасность
    details: Автоматически генерируемые TypeScript типы из OpenAPI спецификаций со 100% строгим режимом, исключающие ошибки выполнения и обеспечивающие полную поддержку автодополнения IDE во всех 14 API модулях.

  - icon: ⚡
    title: Интеллектуальное ограничение скорости
    details: Автоматическое применение лимитов скорости для каждого эндпоинта с алгоритмом Token Bucket предотвращает блокировку API. Встроенная интеллектуальная система очередей из официальной документации API.

  - icon: 🛡️
    title: Надежная обработка ошибок
    details: Типизированная иерархия ошибок (AuthenticationError, RateLimitError, ValidationError, NetworkError) обеспечивает изящную обработку сбоев с подробным контекстом и рекомендациями по восстановлению.

  - icon: 📦
    title: Полное покрытие API
    details: 14 полностью типизированных модулей, охватывающих 100% эндпоинтов Wildberries API - Товары, Заказы (FBS/FBW/DBS), Финансы, Аналитика, Отчеты, Коммуникации, Продвижение, Тарифы и другие.

  - icon: 🔄
    title: Автоматические повторные попытки
    details: Механизм экспоненциальной задержки для временных сбоев (ошибки 5xx, проблемы с сетью) с настраиваемыми политиками повтора. Умные повторы, различающие повторяемые и постоянные ошибки.

  - icon: 🚀
    title: Удобство для разработчиков
    details: Полное автодополнение IDE, исчерпывающая TypeDoc документация, 35+ рабочих примеров, 4 подробных руководства и <5 минут до первого вызова API. Tree-shakeable сборки (<100KB gzipped).
---

## Быстрый старт

Установите SDK и сделайте первый вызов API менее чем за 5 минут:

```bash
npm install daytona-wildberries-typescript-sdk
```

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: 'your-api-key' });
const categories = await sdk.products.getParentAll();
console.log(categories.data);
```

**👉 [Полное руководство за 5 минут](/ru/getting-started/quickstart)**

---

<a id="whats-new"></a>

## Что нового в 8.3.0, 8.2.0, 8.1.x, 8.0.0, 7.1.0 и 7.0.0

Текущая версия пакета — **8.3.0** (2026-12-28). Полный список изменений приведён в [CHANGELOG](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/main/CHANGELOG.md).

### 8.3.0 (2026-12-28)

Выпуски 8.1.x, 8.2.0 и 8.3.0 обратно совместимы с 8.0.0.

- **`sumAgencyVat()`:** суммирует агентский НДС, удержанный WB, по строкам отчёта о реализации и возвращает `{ applicable, total, rowsWithField }`: «не применяется» (поля нет ни в одной строке) отличается от «удержано ноль». Выплату не считает — [финансы (EN)](/modules/finances).
- **Документация:** ссылки на документацию WB в JSDoc, руководствах и примерах используют текущие названия разделов WB, ссылки на отключённый `openapi.wildberries.ru` заменены; `npm run validate:wb-anchors` сверяет их с актуальным swagger.

### 8.2.0 (2026-12-28)

Выпуски 8.1.x и 8.2.0 обратно совместимы с 8.0.0.

- **Агентский НДС:** `SalesReportListItem.agencyVatSum` и `SalesReportDetailedItem.agencyVatAmount` (денежные строки, читайте через `parseMoneyAmount()`) приходят в отчётах с 01.01.2027 продавцам из Китая, Киргизии, ОАЭ, Таджикистана, Турции и Узбекистана. `agencyVat` (процент) объявлен устаревшим в 8.2.0: WB перестаёт его возвращать 02.02.2027, 9.0.0 его удаляет — [финансы (EN)](/modules/finances).
- **Лимиты Basic-токена:** методы баланса, детального отчёта о продажах и документов применяют суточные лимиты WB для Basic-токена без секрета.
- **Документация:** описано поле `SellerInfoResponse.country`, добавлено [руководство по кабинетам из разных стран](/ru/guides/multi-country-seller-cabinets), ссылки финансов ведут на раздел WB `documents-and-accounting`.

### 8.1.2 (2026-12-26)

- **Типы продвижения:** из корня пакета экспортируются типы `getAdvV4Fullstats()` — `GetV4FullStatsParams`, `V4FullStatsResponse`, `V4FullStatsRow`, `V4FullStatsPlacement` и `V4FullStatsConversionType`. Выводить их через `ReturnType<…>` больше не нужно — [статистика кампаний v4 (EN)](/modules/promotion#campaign-statistics-v4-getadvv4fullstats).
- **Документация:** JSDoc методов DBW указывает лимиты, которые применяет SDK; примеры кода в руководствах по объединению карточек, воронке продаж и статистике рекламы компилируются.

### 8.1.1 (2026-12-26)

- **Устарело:** `reports.getBannedProductsShadowed()` и `analytics.getItemRating()` (v1) один раз за процесс выводят предупреждение: WB отключил оба эндпоинта. Используйте `analytics.getItemRatingV2()` (`onlyShadowedNms: true` для скрытых из каталога товаров). Оба метода удаляются в следующей мажорной версии — [переход на item rating v2 (EN)](/guides/migration-item-rating-v2).

### 8.1.0 (2026-12-25)

- **Аналитика:** `TableSearchTextItem`, тип строк `createProductSearchText()`, объявляет 20 полей схемы WB (раньше интерфейс был пустым).
- **Заказы DBW:** `ordersFBW.deleteMetaBulk()` отправляет тело `{ key, ordersIds }`, которого требует WB. Методы DBW используют опубликованный WB лимит (300 запросов/мин, интервал 200 мс, burst 20), а любой ответ 4XX считается за 10 запросов. Новый тип `DBWBulkMetaWireResponse`; `DBWDeleteMetaBulkResponse` и `DBWSetMetaBulkResponse` устарели и заменяются в 9.0.0 — [результаты массовой маркировки DBW (EN)](/guides/sdk-type-migration-next-major#dbw-bulk-marking-results).

### 8.0.0 (2026-12-25) — ломающие изменения типов

Методы объявляют те ответы, которые WB возвращает на самом деле. Тела запросов, лимиты и транспорт не меняются, поэтому обновление обычно сводится к исправлению ошибок компиляции — [руководство по переходу с 7.x на 8.x (EN)](/guides/sdk-type-migration-next-major).

- **Удалено:** `reports.getAnalyticsRegionSale()` и типы `RegionSaleItem` / `RegionSaleResponse` (WB отключил эндпоинт 2026-11-03) — [замена через Order Feed (EN)](/guides/region-sale-to-order-feed).
- **Продвижение:** `createPromotionsUpload(data)` требует тело запроса и больше не помечен устаревшим. `getBidsRecommendations()`, `getNormqueryList()`, `getNormqueryStatsV1()` и `getAdvPayments()` возвращают типы ответов WB.
- **Заказы:** DBS `checkMetaValidation()` возвращает `orders[].metaDetails` и больше не помечен устаревшим. Шесть массовых методов записи маркировки DBS возвращают `DBSBulkMetaWireResponse` с построчными `results[]`. Pickup `getMetaBulk()` / `checkMetaValidation()` возвращают `PickupMetaDetailsResponse`.
- **Аналитика:** `getSalesFunnelGroupedHistory()` возвращает `{ data }` вместо массива.

### 7.1.0 (2026-12-25)

**Новые методы**

- **Продвижение:**
  - `getAdvertsV3()` — список кампаний с полями в camelCase и курсорной пагинацией (`limit` / `next`) — [справочник](/ru/api/promotion-api-reference#getadvertsv3)
  - `getAdvV4Fullstats()` — статистика кампаний в плоском формате `rows[]` — [справочник](/ru/api/promotion-api-reference#getadvv4fullstats)
  - `getMediaCampaignsStats()`, `getMediaGroupsStats()`, `getMediaCreativesStats()` — статистика WB Медиа с курсорной пагинацией — [руководство](/ru/guides/advertising-campaigns#статистика-медиакампаний)
  - `getAutobidSettings()` и `manageAutobidder()` — автобиддер для CPC-кампаний. `manageAutobidder()` меняет ставки и расходует бюджет — [модуль Promotion (EN)](/modules/promotion#cpc-campaign-autobidder)
  - `getV0Positions()` — позиции товаров в поиске с бустом и без буста — [модуль Promotion (EN)](/modules/promotion#search-positions-getv0positions)
  - `uploadPromotionProducts(data)` — добавление товаров в акцию из календаря акций. Метод **меняет цены** — [справочник](/ru/api/promotion-api-reference#uploadpromotionproducts)
- **Заказы:**
  - `ordersFBW.confirmBulk()` и `ordersFBW.cancelBulk()` — массовая смена статуса DBW-заказов (до 1000 ID за запрос). Проверяйте `results[].isError` для каждого заказа — [модуль Orders FBW (EN)](/modules/orders-fbw#dbw-orders-7-methods)
  - `ordersFBS.getSuppliesWaybillStatus()` — статус обработки электронной транспортной накладной (ЭТрН) по поставкам — [модуль Orders FBS (EN)](/modules/orders-fbs#waybill-processing-status)
  - `ordersDBS.getMarkingDetails({ orders: ids })` — значения маркировки и решения WB по заказам — [руководство DBS](/ru/guides/orders-dbs-getting-started)
- **Товары:** `products.getMediaUploadStatus()` — статус размещения медиафайлов задачи загрузки — [модуль Products (EN)](/modules/products#media-upload-status-getmediauploadstatus)

**Типы**

- Именованные типы ответов и тел запросов заменяют анонимные inline-литералы и экспортируются из корня пакета: например, `CardsUploadRequest`, `CardListResponse`, `FeedbackItem`, `QuestionItem`, `PromotionsDetailsResponse`.
- Типы `DBSBulkMetaWireResponse`, `SalesFunnelGroupedHistoryWireResponse` и другие `*WireResponse` описывают фактические ответы WB. Сигнатуры методов 7.x не меняются — [план перехода на следующую мажорную версию (EN)](/guides/sdk-type-migration-next-major).
- `getPromotionsDetails()` принимает массив из 1–100 ID акций (`GetPromotionsDetailsQuery`); строковый вариант сохраняется.

**Устаревшие методы**

WB отключает эндпоинты ниже. В 9.0.0 эти методы удалены из SDK — [руководство по миграции v9.0.0 (EN)](/guides/migration-v9#disabled-promotion-campaign-list-and-statistics).

| Метод | WB отключает | Замена |
|-------|--------------|--------|
| `promotion.getAdvertsV2()` | 2027-01-10 | `promotion.getAdvertsV3()` |
| `promotion.getAdvFullstats()` | 2027-02-08 | `promotion.getAdvV4Fullstats()` |
| `promotion.createAdvStat()` | 2027-02-15 | `getMediaCampaignsStats()`, `getMediaGroupsStats()`, `getMediaCreativesStats()` |

В 8.x `promotion.createPromotionsUpload(data)` требует тело запроса (вызов без аргументов бросает `TypeError`); `uploadPromotionProducts(data)` — его алиас.

Переход с `getAdvertsV2()` на `getAdvertsV3()` с курсорной пагинацией:

```typescript
let next = '';
do {
  const page = await sdk.promotion.getAdvertsV3({ limit: 50, next });
  for (const advert of page.adverts) {
    console.log(advert.advertId, advert.status, advert.settings.paymentType);
  }
  next = page.next; // '' — все кампании получены
} while (next);
```

### 7.0.0 (2026-12-21)

**Удалённые методы** (WB отключил эндпоинты):

| Метод | WB отключил | Замена |
|-------|-------------|--------|
| `promotion.getAdvBudget()` | 2026-11-16 | `promotion.postV2Budget()` — бюджеты 1–50 кампаний за запрос |
| `ordersFBS.getShippingPoints()` | 2026-11-20 | `ordersFBS.getSupplyShippingPoints(supplyId, { city, officeType })` |

**Клиент**

- При ответе 429 без заголовка `Retry-After` SDK учитывает заголовок WB `X-Ratelimit-Retry`.
- Если ближайший слот лимита запросов наступает после `requestDeadlineMs`, запрос сразу отклоняется с `RequestDeadlineError` (подкласс `NetworkError`).
- Запрос, ожидающий слот лимита дольше 60 секунд, один раз выводит предупреждение уровня `warn`.
- Тела ошибок не в формате JSON (ArrayBuffer, Blob) декодируются, поэтому поля `WBAPIError.response` заполнены.
- Лимит SDK для `products.getCardsList()` снижен до 80 запросов/мин, для `products.createErrorList()` — до 8 запросов/мин.

### Обновление с 6.x и 5.x

npm-версия 6.0.0 (2026-12-01) содержит breaking changes относительно 5.x:

- Записи (POST/PUT/PATCH/DELETE) после 5xx или таймаута по умолчанию не повторяются. Включите `retryConfig.retryWrites: true`, только если повтор безопасен — [защита повторов записи](/ru/guides/configuration#защита-повторов-записи).
- `parseMoneyAmount()` возвращает `NaN` для некорректных строк.
- Целые int64 за пределами `Number.MAX_SAFE_INTEGER` приходят строками.
- `NetworkError.cause` — простой `Error` с безопасной диагностикой вместо `AxiosError`.
- Void-мутации продвижения выбрасывают `PromotionMutationError`, если тело ответа 2xx сообщает об отклонённых элементах.

---

## Статистика проекта

<div class="stats-grid">
  <div class="stat-card">
    <div class="stat-number">100%</div>
    <div class="stat-label">Покрытие API</div>
  </div>
  <div class="stat-card">
    <div class="stat-number">98%</div>
    <div class="stat-label">Покрытие тестами</div>
  </div>
  <div class="stat-card">
    <div class="stat-number">2,800+</div>
    <div class="stat-label">Тестов</div>
  </div>
  <div class="stat-card">
    <div class="stat-number">14</div>
    <div class="stat-label">API модулей</div>
  </div>
</div>

<style>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin: 2rem 0;
}

.stat-card {
  padding: 1.5rem;
  background: var(--vp-c-bg-soft);
  border-radius: 8px;
  text-align: center;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-number {
  font-size: 2.5rem;
  font-weight: bold;
  color: var(--vp-c-brand-1);
  line-height: 1.2;
}

.stat-label {
  margin-top: 0.5rem;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
  font-weight: 500;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .stat-number {
    font-size: 2rem;
  }
}
</style>

---

## Почему выбирают Wildberries SDK?

### 🎯 Готовность к продакшену

Проверено в боевых условиях: 2,800+ тестов. Все 14 API модулей полностью реализованы и валидированы против официальных OpenAPI спецификаций Wildberries.

### ⚡ Экономия времени

Сокращение времени интеграции с недель до часов. Полная типобезопасность исключает отладку ошибок выполнения. Автоматическое ограничение скорости предотвращает блокировку API.

### 📚 Исчерпывающая документация

- **[5-минутный быстрый старт](/ru/getting-started/quickstart)** - Начните немедленно
- **[4 подробных руководства](/ru/getting-started/)** - Освойте ключевые процессы
- **[Полный справочник API](/api/)** - Полная TypeDoc документация
- **[Руководство по лучшим практикам](/ru/guides/best-practices)** - Готовые к продакшену паттерны

### 🔧 Нулевая конфигурация

Работает из коробки с разумными настройками по умолчанию. Расширенная конфигурация доступна для пользовательского ограничения скорости, политик повтора, таймаутов и уровней логирования.

---

## Поддерживаемые API модули

Все 14 публичных модулей Wildberries API полностью поддерживаются:

| Модуль | Покрытие | Ключевые возможности |
|--------|----------|----------------------|
| **General** | 100% | Ping, проверка подключения, информация о продавце |
| **Products** | 100% | CRUD каталога, ценообразование, медиа, инвентаризация |
| **Orders FBS** | 100% | Выполнение продавцом, статус заказа, поставки |
| **Orders FBW** | 100% | Выполнение WB склад, планирование поставок |
| **Finances** | 100% | Баланс, транзакции, отчеты, выплаты |
| **Analytics** | 100% | Воронка продаж, поисковые запросы, CSV экспорт |
| **Reports** | 100% | Отчеты о доходах, отчеты о продажах, экспорт данных |
| **Communications** | 100% | Чат с клиентами, вопросы и ответы, управление отзывами |
| **Promotion** | 100% | Кампании, ставки и автобиддер, статистика v4, WB Медиа, календарь акций ⚠️ **[Устаревшие методы](#whats-new)** |
| **Tariffs** | 100% | Комиссионные ставки, расписание сборов |
| **In-Store Pickup** | 100% | Заказы и управление пунктами выдачи |
| **Orders DBS** | 100% | Заказы с доставкой продавцом, массовые операции, B2B, маркировка |
| **User Management** | 100% | Пользователи профиля продавца: приглашения, права доступа |
| **Returns** | 100% | Унифицированная аналитика возвратов (FBO + FBS + Финансы) |

**[Просмотреть полную документацию модулей →](/api/)**

---

## Типичные сценарии использования

<div class="use-cases">
  <div class="use-case-card">
    <h3>📦 Управление товарами</h3>
    <p>Синхронизация каталогов товаров, обновление цен, управление запасами на складах.</p>
    <a href="/ru/getting-started/tutorials/product-catalog-sync">Смотреть руководство →</a>
  </div>

  <div class="use-case-card">
    <h3>📋 Обработка заказов</h3>
    <p>Обработка клиентских заказов, управление доставкой, отслеживание для FBS и FBW.</p>
    <a href="/ru/getting-started/tutorials/order-fulfillment">Смотреть руководство →</a>
  </div>

  <div class="use-case-card">
    <h3>📊 Аналитика и отчетность</h3>
    <p>Генерация отчетов о продажах, анализ эффективности, экспорт данных для BI инструментов.</p>
    <a href="/ru/getting-started/tutorials/analytics-dashboard">Смотреть руководство →</a>
  </div>

  <div class="use-case-card">
    <h3>💰 Финансовое управление</h3>
    <p>Отслеживание баланса, сверка транзакций, управление выплатами и отчетностью.</p>
    <a href="/api/classes/FinancesModule">Смотреть справочник API →</a>
  </div>

  <div class="use-case-card">
    <h3>💬 Поддержка клиентов</h3>
    <p>Управление чатом с клиентами, ответы на вопросы, ответы на отзывы в масштабе.</p>
    <a href="/api/classes/CommunicationsModule">Смотреть справочник API →</a>
  </div>

  <div class="use-case-card">
    <h3>🔄 Мультиканальная интеграция</h3>
    <p>Связывание товаров → заказов → финансов → аналитики для полной автоматизации.</p>
    <a href="/ru/getting-started/tutorials/multi-module-integration">Смотреть руководство →</a>
  </div>
</div>

<style>
.use-cases {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin: 2rem 0;
}

.use-case-card {
  padding: 1.5rem;
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  transition: all 0.2s ease;
}

.use-case-card:hover {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.use-case-card h3 {
  margin: 0 0 0.75rem 0;
  font-size: 1.1rem;
  color: var(--vp-c-text-1);
}

.use-case-card p {
  margin: 0 0 1rem 0;
  font-size: 0.9rem;
  color: var(--vp-c-text-2);
  line-height: 1.6;
}

.use-case-card a {
  display: inline-block;
  font-size: 0.9rem;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  font-weight: 500;
}

.use-case-card a:hover {
  color: var(--vp-c-brand-2);
  text-decoration: underline;
}

@media (max-width: 768px) {
  .use-cases {
    grid-template-columns: 1fr;
  }
}
</style>

---

## Готовы начать?

<div class="cta-section">
  <div class="cta-card">
    <h3>🚀 Быстрый старт</h3>
    <p>Запуститесь менее чем за 5 минут с нашим исчерпывающим руководством по быстрому старту.</p>
    <a href="/ru/getting-started/quickstart" class="cta-button">Начать разработку →</a>
  </div>

  <div class="cta-card">
    <h3>📚 Просмотреть документацию</h3>
    <p>Изучите руководства, гайды и полную справочную документацию API.</p>
    <a href="/ru/getting-started/" class="cta-button secondary">Просмотреть документы →</a>
  </div>
</div>

<style>
.cta-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin: 3rem 0;
  padding: 2rem;
  background: linear-gradient(135deg, var(--vp-c-bg-soft) 0%, var(--vp-c-bg) 100%);
  border-radius: 12px;
}

.cta-card {
  text-align: center;
  padding: 2rem;
}

.cta-card h3 {
  margin: 0 0 1rem 0;
  font-size: 1.5rem;
  color: var(--vp-c-text-1);
}

.cta-card p {
  margin: 0 0 1.5rem 0;
  color: var(--vp-c-text-2);
  line-height: 1.6;
}

.cta-button {
  display: inline-block;
  padding: 0.75rem 2rem;
  background: var(--vp-c-brand-1);
  color: white !important;
  text-decoration: none;
  border-radius: 6px;
  font-weight: 600;
  transition: all 0.2s ease;
}

.cta-button:hover {
  background: var(--vp-c-brand-2);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.cta-button.secondary {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-brand-1) !important;
  border: 2px solid var(--vp-c-brand-1);
}

.cta-button.secondary:hover {
  background: var(--vp-c-brand-soft);
}

@media (max-width: 768px) {
  .cta-section {
    grid-template-columns: 1fr;
    padding: 1.5rem;
  }
}
</style>

---

**Сделано с ❤️ для сообщества разработчиков Wildberries**

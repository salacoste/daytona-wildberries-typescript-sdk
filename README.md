# Wildberries API TypeScript SDK

[![CI](https://github.com/salacoste/daytona-wildberries-typescript-sdk/actions/workflows/main.yml/badge.svg)](https://github.com/salacoste/daytona-wildberries-typescript-sdk/actions)
[![Documentation Deploy](https://github.com/salacoste/daytona-wildberries-typescript-sdk/workflows/Documentation%20Deploy/badge.svg)](https://github.com/salacoste/daytona-wildberries-typescript-sdk/actions/workflows/docs.yml)
[![npm version](https://badge.fury.io/js/daytona-wildberries-typescript-sdk.svg)](https://www.npmjs.com/package/daytona-wildberries-typescript-sdk)
[![Coverage](https://img.shields.io/codecov/c/github/salacoste/daytona-wildberries-typescript-sdk)](https://codecov.io/gh/salacoste/daytona-wildberries-typescript-sdk)
[![License: Personal Use](https://img.shields.io/badge/License-Personal%20Use-blue.svg)](LICENSE)

**Full-featured TypeScript SDK providing type-safe access to all Wildberries marketplace API methods.**

**Полнофункциональный TypeScript SDK с полной типизацией для всех методов API маркетплейса Wildberries.**

---

> **📚 [Complete Documentation](https://salacoste.github.io/daytona-wildberries-typescript-sdk/)** | **Languages:** English | [Русский (Russian)](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/)

---

## 🌍 Language / Язык

- **[English Version](#english-version)** - Full documentation in English
- **[Русская Версия](#русская-версия)** - Полная документация на русском языке

---

# English Version

Transform 11 OpenAPI specifications into a production-ready SDK with 14 modules, complete type safety, automatic rate limiting, retry mechanisms, and comprehensive error handling. Reduce integration time from weeks to hours.

## ✨ Features

- **🔐 Complete Type Safety** - Auto-generated TypeScript types from OpenAPI specifications for all 14 API modules
- **⚡ Automatic Rate Limiting** - Built-in enforcement of per-endpoint rate limits with intelligent queuing and Basic/Test token multipliers
- **🔄 Smart Retry Logic** - Exponential backoff retry mechanism for transient failures with a configurable timeout per SDK instance
- **🛡️ Rich Error Handling** - Typed error hierarchy with detailed recovery guidance
- **📦 Tree-Shakeable** - Dual ESM/CommonJS builds, import only what you need (<100KB gzipped)
- **✅ Battle-Tested** - 4,351 tests passing across all modules
- **🎯 100% API Coverage** - All YAML endpoints implemented including v1 Finance Reports and Acquiring Reports
- **📚 Comprehensive Documentation** - Complete API reference, 44 guides, tutorials, and working examples in English and Russian
- **🔧 Zero Configuration** - Works out of the box with sensible defaults, configurable for advanced use
- **💰 Finance v1 Reports** - Sales Reports and Acquiring Reports with `parseMoneyAmount()` helper and field union types for autocomplete
- **🔔 Deprecation Utilities** - `warnOnce()` and `resetDeprecationWarnings()` for clean migration workflows

## What's New (8.3.0) — 2026-12-28

8.1.x, 8.2.0 and 8.3.0 releases are backward compatible with 8.0.0. Full list in the [CHANGELOG](./CHANGELOG.md).

- **8.3.0** — `sumAgencyVat(rows)` totals the tax agent VAT WB withheld over sales report rows and returns `{ applicable, total, rowsWithField }`, so "not applicable" (no field on any row) is told apart from "zero withheld". WB doc deep links in JSDoc, guides and examples now use WB's current tag names, and links to the retired `openapi.wildberries.ru` host are replaced; `npm run validate:wb-anchors` re-checks them against the live swagger.
- **8.2.0** — finance v1 reports declare WB's tax agent VAT fields: `agencyVatSum` on `SalesReportListItem` and `agencyVatAmount` on `SalesReportDetailedItem` (string money, reports for 2027-01-01 onward, sellers from China, Kyrgyzstan, the UAE, Tajikistan, Turkey and Uzbekistan). `agencyVat` (percent) is deprecated: WB stops returning it on 2027-02-02. Basic-token 24-hour quotas for the finance methods, a `SellerInfoResponse.country` JSDoc and a new [multi-country seller cabinets guide](./docs/guides/multi-country-seller-cabinets.md).
- **8.1.2** — the package root exports the `getAdvV4Fullstats()` types (`GetV4FullStatsParams`, `V4FullStatsResponse`, `V4FullStatsRow`, `V4FullStatsPlacement`, `V4FullStatsConversionType`). The DBW method JSDoc states the enforced limits, and the guide code examples compile.
- **8.1.1** — `reports.getBannedProductsShadowed()` and `analytics.getItemRating()` (v1) log a once-per-process warning: WB has disabled both endpoints. Use `analytics.getItemRatingV2()`. [Item rating v2 migration](./docs/guides/migration-item-rating-v2.md)
- **8.1.0** — `TableSearchTextItem` declares the 20 WB schema fields. DBW `deleteMetaBulk()` sends the `{ key, ordersIds }` body WB requires; DBW methods use the WB-published limit (300 req/min, burst 20, any 4XX counts as 10). New `DBWBulkMetaWireResponse`; `DBWDeleteMetaBulkResponse` / `DBWSetMetaBulkResponse` are deprecated. [DBW bulk marking results](./docs/guides/sdk-type-migration-next-major.md#dbw-bulk-marking-results)

## 8.0.0 — 2026-12-25 (breaking type changes)

8.0.0 declares the response shapes WB actually returns. Request bodies, quotas and transport are unchanged, so most upgrades are compile-time fixes. [7.x → 8.x migration guide](./docs/guides/sdk-type-migration-next-major.md)

- **Removed** — `reports.getAnalyticsRegionSale()` and its `RegionSaleItem` / `RegionSaleResponse` types (WB disabled the endpoint on 2026-11-03). [Order Feed replacement](./docs/guides/region-sale-to-order-feed.md)
- **Promotion** — `createPromotionsUpload(data)` requires a request body and is no longer deprecated (a call without one throws `TypeError`). `getBidsRecommendations()`, `getNormqueryList()`, `getNormqueryStatsV1()` and `getAdvPayments()` return the WB `*WireResponse` / `AdvPaymentsResponse` shapes.
- **Orders** — DBS `checkMetaValidation()` is no longer deprecated and returns `orders[].metaDetails`. The six DBS bulk marking writes (`deleteMetaBulk()`, `set*Bulk()`) return `DBSBulkMetaWireResponse` with per-order `results[]`. Pickup `getMetaBulk()` / `checkMetaValidation()` return `PickupMetaDetailsResponse`.
- **Analytics** — `getSalesFunnelGroupedHistory()` returns `{ data }` instead of an array.

## 7.1.0 — 2026-12-25

- **Promotion v3/v4 endpoints** — `getAdvertsV3()` replaces `getAdvertsV2()` (WB disables v2 on **2027-01-10**), `getAdvV4Fullstats()` replaces `getAdvFullstats()` (**2027-02-08**), and `getMediaCampaignsStats()` / `getMediaGroupsStats()` / `getMediaCreativesStats()` replace `createAdvStat()` (**2027-02-15**). 9.0.0 removes the replaced methods. [Migration notes](./docs/guides/migration-v9.md#disabled-promotion-campaign-list-and-statistics)
- **Autobidder and search positions** — `getAutobidSettings()` / `manageAutobidder()` for CPC campaigns (a bidding write that moves real money) and `getV0Positions()` for median search positions with and without boost. [Autobidder](./docs/modules/promotion.md#cpc-campaign-autobidder)
- **Calendar promotions** — `uploadPromotionProducts(data)` adds products to a promotion and **changes prices**; it replaces the zero-argument `createPromotionsUpload()`.
- **Orders** — DBW `sdk.ordersFBW.confirmBulk()` / `cancelBulk()`, FBS `getSuppliesWaybillStatus()` (electronic waybills) and DBS `getMarkingDetails()`. Bulk methods resolve with HTTP 200 even when some orders fail — check `isError` per order.
- **Products** — `getMediaUploadStatus()` reports when WB has placed every media file of an upload task.
- **Named wire types** — type-only root exports for WB responses whose shape differs from the 7.x declarations; 7.x signatures are unchanged. [SDK type migration guide](./docs/guides/sdk-type-migration-next-major.md)

## 7.0.0 — 2026-12-21 (breaking removals)

- `promotion.getAdvBudget()` removed (WB disabled it on 2026-11-16) — use `postV2Budget()`.
- `ordersFBS.getShippingPoints()` removed (WB disabled it on 2026-11-20) — use `getSupplyShippingPoints(supplyId, { city, officeType })`.
- `getCardsList()` SDK limit lowered to 80 req/min; 429 handling also reads WB's `X-Ratelimit-Retry` header.

**Upgrading from 5.x?** 6.0.0 changed runtime behaviour: dispatched writes are not retried after 5xx or network failures unless `retryConfig.retryWrites` is set, `parseMoneyAmount()` returns `NaN` for malformed strings, unsafe int64 IDs arrive as decimal strings, and promotion writes can throw `PromotionMutationError`. See the [6.0.0 migration notes](CHANGELOG.md) and [Write Retry Protection](./docs/guides/configuration.md#write-retry-protection).

### Earlier releases

- **5.0.0** — removed `reports.getAnalyticsGoodsReturn()`; use `getAnalyticsV1GoodsReturn()`.
- **4.2.0–4.8.0** — WB API syncs (`getOrderFeed()`, `getOrdersFinalPrice()`, CPC daily limits, FBW supply discrepancies, shipping methods, `getNotifications()`). [October 2026](./docs/guides/wb-api-changes-2026-10.md) · [September 2026](./docs/guides/wb-api-changes-2026-09.md)
- **4.1.0** — `analytics.getItemRatingV2()`. [Item Rating v2 guide](./docs/guides/migration-item-rating-v2.md)
- **4.0.0** — removed the WB-disabled Promotion v0/v1 advert methods and other sunset surface. [v4.0.0 migration guide](./docs/guides/migration-v4.md)
- **3.10.0–3.17.0** — `sdk.returns` aggregator, stocks `chrtId`, chat `replySign` fix, `WITH_PHOTO_FILTER`, `MetaValidationFailError`, in-store pickup batch API. [Guides](./docs/guides/index.md)

See [CHANGELOG.md](CHANGELOG.md) for the complete release history.

---

## ⚠️ Critical API Update

**Wildberries API Deprecation Notice** - The Promotion v0/v1 advert API was **disabled by Wildberries on February 2, 2026** and the corresponding SDK methods were **removed in v4.0.0**:

- `getAuctionAdverts()` / `getPromotionAdverts()` - advert listing (v0/v1)
- `createAutoUpdatenm()` - Update Product Cards (type 8 campaigns)
- `createAutoSetExcluded()` - Set/Remove Minus-Phrases (type 8 campaigns)
- `getStatsKeywords()` / `updateAuctionBid()` - keyword stats & manual bidding (v0/v1)

**Action Required:** Migrate to the current advert methods (e.g. `getAdvertsV3()`, `updateBids()`). 9.0.0 also removes `getAdvertsV2()`, `getAdvFullstats()` and `createAdvStat()` — see the [v9.0.0 migration guide](./docs/guides/migration-v9.md#disabled-promotion-campaign-list-and-statistics).

📖 **[v4.0.0 Migration Guide](./docs/guides/migration-v4.md)**

---

## 📦 Installation

```bash
npm install daytona-wildberries-typescript-sdk
```

### Requirements

- **Node.js:** ≥ 20.0.0
- **TypeScript:** ≥ 5.0.0 (for TypeScript projects)
- **Wildberries API Key:** [Get one here](https://seller.wildberries.ru/)

## 🚀 Quick Start

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

// Initialize SDK with your API key
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!, // Store securely in environment variables
});

// Test connectivity
const pingResponse = await sdk.general.ping();
console.log('Connected:', pingResponse.Status); // 'OK'

// Fetch product categories
const categories = await sdk.products.getParentAll();
console.log('Categories:', categories.data?.length);

// Get new orders
const orders = await sdk.ordersFBS.getOrdersNew();
console.log('New orders:', orders.orders?.length);

// Check account balance
const balance = await sdk.finances.getAccountBalance();
console.log('Balance:', balance.for_withdraw, balance.currency);

// Get advertising campaigns overview
const campaigns = await sdk.promotion.getCampaignCount();
console.log('Total campaigns:', campaigns.all);

// Get advertising balance
const advBalance = await sdk.promotion.getAdvBalance();
console.log('Ad cabinet balance:', advBalance.net);

// Get customer chat list with last messages
const chats = await sdk.communications.getSellerChats();
console.log('Active chats:', chats.result?.length);
chats.result?.forEach((chat) => {
  if (chat.lastMessage) {
    console.log(`${chat.clientName}: "${chat.lastMessage.text}"`);
  }
});
```

**Time to First API Call:** <5 minutes 🚀

**👉 [Complete Quickstart Guide](https://salacoste.github.io/daytona-wildberries-typescript-sdk/getting-started/quickstart)**

### Advanced Configuration

The SDK accepts much more than just `apiKey`. Customize timeout, retry logic, rate limiting, and logging:

```typescript
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  timeout: 60000, // Global timeout (default: 30000ms)
  logLevel: 'info', // 'debug' | 'info' | 'warn' | 'error'
  retryConfig: {
    maxRetries: 5,
    retryDelay: 2000,
    exponentialBackoff: true,
  },
});

// For slow operations, create an SDK instance with a longer timeout
const longTimeoutSdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  timeout: 120000, // 2 min for report downloads
});
const reportFile = await longTimeoutSdk.analytics.getDownloadsFile(downloadId);
```

**👉 [Configuration Guide](https://salacoste.github.io/daytona-wildberries-typescript-sdk/guides/configuration)**

---

## 📊 Project Status & Development

**Current Status:** 🟢 Production Ready | **SDK Version:** 8.3.0

**📖 [Project Status Summary](docs/PROJECT_STATUS_SUMMARY.md)** — Comprehensive overview of all epics, stories, and implementation status.

### Quick Stats

| Metric            | Value                     |
| ----------------- | ------------------------- |
| **API Modules**   | 14 (100%)                 |
| **API Methods**   | 323 implemented           |
| **Test Suite**    | 4,351 tests passing       |
| **Documentation** | 45+ guides, 22 examples   |
| **Bundle Size**   | ~110KB gzipped (ESM full) |

> **⚠️ For Contributors:** When creating or completing epics/stories, **update [PROJECT_STATUS_SUMMARY.md](docs/PROJECT_STATUS_SUMMARY.md)** to keep the project status current. This file is automatically generated and should reflect the latest implementation state.

---

## 📚 Documentation

### Getting Started

- **[5-Minute Quickstart](https://salacoste.github.io/daytona-wildberries-typescript-sdk/getting-started/quickstart)** - Get up and running
- **[Tutorials](https://salacoste.github.io/daytona-wildberries-typescript-sdk/getting-started/tutorials/)** - Step-by-step guides
- **[API Reference](https://salacoste.github.io/daytona-wildberries-typescript-sdk/api/)** - Complete TypeDoc documentation

### Guides

- **[Best Practices](https://salacoste.github.io/daytona-wildberries-typescript-sdk/guides/best-practices)** - Production patterns
- **[Performance Tuning](https://salacoste.github.io/daytona-wildberries-typescript-sdk/guides/performance)** - Optimization guide
- **[Security](https://salacoste.github.io/daytona-wildberries-typescript-sdk/guides/security)** - Secure integration
- **[Communications](https://salacoste.github.io/daytona-wildberries-typescript-sdk/guides/communications)** - Customer chat, Q&A, and reviews
- **[Promotion & Advertising](https://salacoste.github.io/daytona-wildberries-typescript-sdk/guides/promotion-advertising)** - Campaign management
- **[Troubleshooting](https://salacoste.github.io/daytona-wildberries-typescript-sdk/guides/troubleshooting)** - Common issues

## 🎯 Supported API Modules

All 14 Wildberries API modules are fully supported with 100% API coverage:

| Module              | Description                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **General**         | Ping, news, seller info, Jam subscription, seller rating                                                              |
| **Products**        | Categories, CRUD, media, pricing, warehouse, stock, kizMarked support                                                 |
| **Orders FBS**      | Seller fulfillment, order status, shipping, supplies, metadata validation                                             |
| **Orders FBW**      | WB warehouse fulfillment, supply planning, DBW buyer info and bulk confirm/cancel                                     |
| **Orders DBS**      | Delivery by Seller - bulk operations, B2B support, product marking (SGTIN, IMEI)                                      |
| **Finances**        | Balance, transactions, v1 Sales Reports, Acquiring Reports, `parseMoneyAmount()`, field union types                   |
| **Analytics**       | Sales funnel, search queries, stock history, WB warehouse stock, CSV reports                                          |
| **Reports**         | Income reports, sales reports, data exports                                                                           |
| **Communications**  | Customer chat, product Q&A, reviews, pinned reviews for product cards                                                 |
| **Promotion**       | Campaigns, bids, autobidder, minus phrases, v4 and WB Media statistics, search positions, calendar promotions         |
| **Tariffs**         | Commission rates, fee schedules                                                                                       |
| **In-Store Pickup** | Pickup point orders and management                                                                                    |
| **User Management** | Seller profile user management                                                                                        |
| **Returns**         | Unified return analytics aggregator (FBO + FBS + Finance), `getReturns()`, `getReturnByOrderId()`, `getReturnStats()` |

## 📄 License

**Personal Use License** - Free for personal, educational, and non-commercial use.

✅ **Permitted:**

- Personal non-commercial use
- Educational purposes
- Open source projects (non-commercial)
- Learning and skill development

❌ **Not Permitted Without Commercial License:**

- Commercial use in business environments
- Selling or monetizing the SDK
- Providing paid services based on the SDK
- Use in commercial products/services

**For commercial use, please contact for licensing.**

See [LICENSE](LICENSE) file for complete terms.

## 🤝 Contributing

We welcome contributions! Whether it's bug reports, feature requests, documentation improvements, or code contributions.

**→ [Contributing Guide](CONTRIBUTING.md)**

## 📞 Support

- **📖 Documentation:** [https://salacoste.github.io/daytona-wildberries-typescript-sdk/](https://salacoste.github.io/daytona-wildberries-typescript-sdk/)
- **❓ FAQ:** [English](https://salacoste.github.io/daytona-wildberries-typescript-sdk/FAQ) | [Русский](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/FAQ)
- **🐛 Bug Reports:** [Open an issue](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)
- **💬 Discussions:** [GitHub Discussions](https://github.com/salacoste/daytona-wildberries-typescript-sdk/discussions)

## ⚠️ Disclaimer

This is an unofficial SDK. It is not affiliated with, officially maintained by, or endorsed by Wildberries. Use at your own risk. Always refer to the [official Wildberries API documentation](https://dev.wildberries.ru/) for authoritative information.

---

# Русская Версия

Преобразуйте 11 OpenAPI спецификаций в production-готовый SDK с 14 модулями, полной типобезопасностью, автоматическими лимитами запросов, механизмами повторных попыток и комплексной обработкой ошибок. Сократите время интеграции с недель до часов.

## ✨ Возможности

- **🔐 Полная Типобезопасность** - Автоматически генерируемые TypeScript типы из OpenAPI для всех 14 модулей
- **⚡ Автоматические Лимиты Запросов** - Встроенное соблюдение лимитов для каждой конечной точки с умной очередью и множителями для Basic/Test токенов
- **🔄 Умная Логика Повторов** - Экспоненциальная задержка для временных сбоев с поддержкой таймаута для каждого запроса
- **🛡️ Богатая Обработка Ошибок** - Типизированная иерархия ошибок с подробными рекомендациями
- **📦 Tree-Shakeable** - Двойная сборка ESM/CommonJS, импортируйте только то, что нужно (<100KB gzip)
- **✅ Проверено в Бою** - 4 351 тестов для всех модулей
- **🎯 100% Покрытие API** - Все эндпоинты YAML реализованы, включая Финансовые Отчеты v1 и Эквайринг
- **📚 Полная Документация** - Справочник API, 44 руководства, примеры на английском и русском
- **🔧 Без Настройки** - Работает из коробки с разумными значениями по умолчанию
- **💰 Финансовые Отчеты v1** - Отчеты о продажах и эквайринге с хелпером `parseMoneyAmount()` и union-типами полей для автодополнения
- **🔔 Утилиты Для Устаревших Методов** - `warnOnce()` и `resetDeprecationWarnings()` для удобной миграции

## Что нового (8.3.0) — 28.12.2026

Выпуски 8.1.x, 8.2.0 и 8.3.0 обратно совместимы с 8.0.0. Полный список изменений — в [CHANGELOG](./CHANGELOG.md).

- **8.3.0** — `sumAgencyVat(rows)` суммирует агентский НДС, удержанный WB, по строкам отчёта о реализации и возвращает `{ applicable, total, rowsWithField }`: «не применяется» (поля нет ни в одной строке) отличается от «удержано ноль». Ссылки на документацию WB в JSDoc, руководствах и примерах используют текущие названия разделов WB, ссылки на отключённый `openapi.wildberries.ru` заменены; `npm run validate:wb-anchors` сверяет их с актуальным swagger.
- **8.2.0** — финансовые отчёты v1 объявляют поля агентского НДС WB: `agencyVatSum` в `SalesReportListItem` и `agencyVatAmount` в `SalesReportDetailedItem` (денежные строки, отчёты с 01.01.2027, продавцы из Китая, Киргизии, ОАЭ, Таджикистана, Турции и Узбекистана). `agencyVat` (процент) устарел: WB перестаёт его возвращать 02.02.2027. Суточные лимиты Basic-токена для методов финансов, JSDoc `SellerInfoResponse.country` и новое [руководство по кабинетам из разных стран](./docs/ru/guides/multi-country-seller-cabinets.md).
- **8.1.2** — из корня пакета экспортируются типы `getAdvV4Fullstats()` (`GetV4FullStatsParams`, `V4FullStatsResponse`, `V4FullStatsRow`, `V4FullStatsPlacement`, `V4FullStatsConversionType`). JSDoc методов DBW указывает применяемые лимиты, примеры кода в руководствах компилируются.
- **8.1.1** — `reports.getBannedProductsShadowed()` и `analytics.getItemRating()` (v1) один раз за процесс выводят предупреждение: WB отключил оба эндпоинта. Используйте `analytics.getItemRatingV2()`. [Переход на item rating v2 (EN)](./docs/guides/migration-item-rating-v2.md)
- **8.1.0** — `TableSearchTextItem` объявляет 20 полей схемы WB. DBW `deleteMetaBulk()` отправляет тело `{ key, ordersIds }`, которого требует WB; методы DBW используют опубликованный WB лимит (300 запросов/мин, burst 20, любой 4XX считается за 10). Новый тип `DBWBulkMetaWireResponse`; `DBWDeleteMetaBulkResponse` / `DBWSetMetaBulkResponse` устарели. [Результаты массовой маркировки DBW (EN)](./docs/guides/sdk-type-migration-next-major.md#dbw-bulk-marking-results)

## 8.0.0 — 25.12.2026 (ломающие изменения типов)

В 8.0.0 методы объявляют те ответы, которые WB возвращает на самом деле. Тела запросов, лимиты и транспорт не меняются, поэтому обновление обычно сводится к исправлению ошибок компиляции. [Руководство по переходу с 7.x на 8.x (EN)](./docs/guides/sdk-type-migration-next-major.md)

- **Удалено** — `reports.getAnalyticsRegionSale()` и типы `RegionSaleItem` / `RegionSaleResponse` (WB отключил эндпоинт 03.11.2026). [Замена через Order Feed](./docs/guides/region-sale-to-order-feed.md)
- **Продвижение** — `createPromotionsUpload(data)` требует тело запроса и больше не помечен устаревшим (вызов без тела бросает `TypeError`). `getBidsRecommendations()`, `getNormqueryList()`, `getNormqueryStatsV1()` и `getAdvPayments()` возвращают типы ответов WB `*WireResponse` / `AdvPaymentsResponse`.
- **Заказы** — DBS `checkMetaValidation()` больше не помечен устаревшим и возвращает `orders[].metaDetails`. Шесть массовых методов записи маркировки DBS (`deleteMetaBulk()`, `set*Bulk()`) возвращают `DBSBulkMetaWireResponse` с построчными `results[]`. Pickup `getMetaBulk()` / `checkMetaValidation()` возвращают `PickupMetaDetailsResponse`.
- **Аналитика** — `getSalesFunnelGroupedHistory()` возвращает `{ data }` вместо массива.

## 7.1.0 — 25.12.2026

- **Promotion: эндпоинты v3/v4** — `getAdvertsV3()` заменяет `getAdvertsV2()` (WB отключает v2 **10.01.2027**), `getAdvV4Fullstats()` заменяет `getAdvFullstats()` (**08.02.2027**), а `getMediaCampaignsStats()` / `getMediaGroupsStats()` / `getMediaCreativesStats()` заменяют `createAdvStat()` (**15.02.2027**). В 9.0.0 заменённые методы удалены. [Заметки по миграции](./docs/guides/migration-v9.md#disabled-promotion-campaign-list-and-statistics) (English)
- **Автобиддер и позиции в поиске** — `getAutobidSettings()` / `manageAutobidder()` для CPC-кампаний (запись ставок, двигает реальные деньги) и `getV0Positions()` — медианные позиции в поиске с бустом и без. [Автобиддер](./docs/modules/promotion.md#cpc-campaign-autobidder)
- **Календарь акций** — `uploadPromotionProducts(data)` добавляет товары в акцию и **меняет цены**; заменяет `createPromotionsUpload()` без аргументов.
- **Заказы** — DBW `sdk.ordersFBW.confirmBulk()` / `cancelBulk()`, FBS `getSuppliesWaybillStatus()` (электронные транспортные накладные) и DBS `getMarkingDetails()`. Массовые методы возвращают HTTP 200, даже если часть заказов не обработана, — проверяйте `isError` по каждому заказу.
- **Товары** — `getMediaUploadStatus()` сообщает, когда WB разместил все медиафайлы задачи загрузки.
- **Именованные wire-типы** — type-only экспорты из корня пакета для ответов WB, форма которых отличается от деклараций 7.x; сигнатуры 7.x не меняются. [План миграции типов SDK](./docs/guides/sdk-type-migration-next-major.md) (English)

## 7.0.0 — 21.12.2026 (удаления, ломающие совместимость)

- Удалён `promotion.getAdvBudget()` (WB отключил его 16.11.2026) — используйте `postV2Budget()`.
- Удалён `ordersFBS.getShippingPoints()` (WB отключил его 20.11.2026) — используйте `getSupplyShippingPoints(supplyId, { city, officeType })`.
- Лимит SDK для `getCardsList()` снижен до 80 запросов/мин; обработка 429 также читает заголовок WB `X-Ratelimit-Retry`.

**Обновляетесь с 5.x?** В 6.0.0 изменилось поведение во время выполнения: отправленные записи не повторяются после 5xx или сетевых сбоев без `retryConfig.retryWrites`, `parseMoneyAmount()` возвращает `NaN` для некорректных строк, небезопасные int64 ID приходят десятичными строками, а записи Promotion могут выбрасывать `PromotionMutationError`. См. [заметки по миграции 6.0.0](CHANGELOG.md) и [защиту от повторов записей](./docs/ru/guides/configuration.md).

### Предыдущие релизы

- **5.0.0** — удалён `reports.getAnalyticsGoodsReturn()`; используйте `getAnalyticsV1GoodsReturn()`.
- **4.2.0–4.8.0** — синхронизации WB API (`getOrderFeed()`, `getOrdersFinalPrice()`, дневные лимиты CPC, расхождения поставок FBW, параметры отгрузки, `getNotifications()`). [Октябрь 2026](./docs/ru/guides/wb-api-changes-2026-10.md) · [Сентябрь 2026](./docs/ru/guides/wb-api-changes-2026-09.md)
- **4.1.0** — `analytics.getItemRatingV2()`. [Руководство по Item Rating v2](./docs/guides/migration-item-rating-v2.md) (English)
- **4.0.0** — удалены отключённые WB методы Promotion v0/v1 и другой устаревший API. [Руководство по миграции v4.0.0](./docs/guides/migration-v4.md) (English)
- **3.10.0–3.17.0** — агрегатор `sdk.returns`, `chrtId` для остатков, исправление `replySign` в чатах, `WITH_PHOTO_FILTER`, `MetaValidationFailError`, пакетный API самовывоза. [Руководства](./docs/ru/guides/index.md)

Полная история изменений: [CHANGELOG.md](CHANGELOG.md)

---

## ⚠️ Критическое Обновление API

**Уведомление об устаревании API Wildberries** - Рекламный API v0/v1 был **отключён Wildberries 2 февраля 2026**, а соответствующие методы SDK **удалены в v4.0.0**:

- `getAuctionAdverts()` / `getPromotionAdverts()` - списки рекламных кампаний (v0/v1)
- `createAutoUpdatenm()` - Обновление карточек товаров (кампании type 8)
- `createAutoSetExcluded()` - Установка/удаление минус-фраз (кампании type 8)
- `getStatsKeywords()` / `updateAuctionBid()` - статистика по ключевым словам и ручные ставки (v0/v1)

**Требуется действие:** Перейдите на актуальные методы (например, `getAdvertsV3()`, `updateBids()`). В 9.0.0 также удалены `getAdvertsV2()`, `getAdvFullstats()` и `createAdvStat()` — см. [руководство по миграции v9.0.0](./docs/guides/migration-v9.md#disabled-promotion-campaign-list-and-statistics) (English).

📖 **[Руководство по миграции v4.0.0](./docs/guides/migration-v4.md)**

---

## 📦 Установка

```bash
npm install daytona-wildberries-typescript-sdk
```

### Требования

- **Node.js:** ≥ 20.0.0
- **TypeScript:** ≥ 5.0.0 (для TypeScript проектов)
- **API ключ Wildberries:** [Получить здесь](https://seller.wildberries.ru/)

## 🚀 Быстрый Старт

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

// Инициализация SDK с вашим API ключом
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!, // Храните безопасно в переменных окружения
});

// Проверка подключения
const pingResponse = await sdk.general.ping();
console.log('Подключено:', pingResponse.Status); // 'OK'

// Получение категорий товаров
const categories = await sdk.products.getParentAll();
console.log('Категории:', categories.data?.length);

// Получение новых заказов
const orders = await sdk.ordersFBS.getOrdersNew();
console.log('Новые заказы:', orders.orders?.length);

// Проверка баланса счета
const balance = await sdk.finances.getAccountBalance();
console.log('Баланс:', balance.for_withdraw, balance.currency);

// Обзор рекламных кампаний
const campaigns = await sdk.promotion.getCampaignCount();
console.log('Всего кампаний:', campaigns.all);

// Баланс рекламного кабинета
const advBalance = await sdk.promotion.getAdvBalance();
console.log('Баланс рекл. кабинета:', advBalance.net);

// Список чатов с клиентами и последними сообщениями
const chats = await sdk.communications.getSellerChats();
console.log('Активные чаты:', chats.result?.length);
chats.result?.forEach((chat) => {
  if (chat.lastMessage) {
    console.log(`${chat.clientName}: "${chat.lastMessage.text}"`);
  }
});
```

**Время до первого API вызова:** <5 минут 🚀

**👉 [Полное Руководство по Быстрому Старту](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/getting-started/quickstart)**

### Расширенная конфигурация

SDK принимает не только `apiKey`. Настройте таймаут, логику повторов, лимиты запросов и логирование:

```typescript
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  timeout: 60000, // Глобальный таймаут (по умолчанию: 30000мс)
  logLevel: 'info', // 'debug' | 'info' | 'warn' | 'error'
  retryConfig: {
    maxRetries: 5,
    retryDelay: 2000,
    exponentialBackoff: true,
  },
});

// Для медленных операций создайте экземпляр SDK с увеличенным таймаутом
const longTimeoutSdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  timeout: 120000, // 2 мин для скачивания отчетов
});
const reportFile = await longTimeoutSdk.analytics.getDownloadsFile(downloadId);
```

**👉 [Руководство по конфигурации](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/guides/configuration)**

---

## 📊 Статус Проекта и Разработка

**Текущий Статус:** 🟢 Production Ready | **Версия SDK:** 8.0.0

**📖 [Project Status Summary](docs/PROJECT_STATUS_SUMMARY.md)** — Комплексный обзор всех эпиков, историй и статуса реализации.

### Краткая Статистика

| Метрика           | Значение                       |
| ----------------- | ------------------------------ |
| **API модули**    | 14 (100%)                      |
| **API методы**    | 323 реализовано                |
| **Тесты**         | 4 351 тестов проходят          |
| **Документация**  | 45+ руководств, 22 примера     |
| **Размер бандла** | ~110KB gzipped (ESM полностью) |

> **⚠️ Для контрибьюторов:** При создании или завершении эпиков/историй **обновляйте [PROJECT_STATUS_SUMMARY.md](docs/PROJECT_STATUS_SUMMARY.md)**, чтобы статус проекта оставался актуальным. Этот файл автоматически генерируется и должен отражать последнее состояние реализации.

---

## 📚 Документация

### Начало Работы

- **[Быстрый Старт](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/getting-started/quickstart)** - Начните работу за 5 минут
- **[Учебные Руководства](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/getting-started/tutorials/)** - Пошаговые инструкции
- **[Справочник API](https://salacoste.github.io/daytona-wildberries-typescript-sdk/api/)** - Полная TypeDoc документация

### Руководства

- **[Лучшие Практики](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/guides/best-practices)** - Production паттерны
- **[Настройка Производительности](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/guides/performance)** - Оптимизация
- **[Безопасность](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/guides/security)** - Безопасная интеграция
- **[Коммуникации](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/guides/communications)** - Чат с клиентами, вопросы-ответы и отзывы
- **[Реклама (Promotion)](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/guides/promotion-advertising)** - Управление кампаниями
- **[Устранение Неполадок](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/guides/troubleshooting)** - Распространенные проблемы

## 🎯 Поддерживаемые Модули API

Все 14 модулей Wildberries API полностью поддерживаются со 100% покрытием API:

| Модуль              | Описание                                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| **General**         | Ping, новости, информация о продавце, Jam-подписка, рейтинг продавца                                  |
| **Products**        | Категории, CRUD, медиа, ценообразование, склад, запасы, поддержка kizMarked                           |
| **Orders FBS**      | Выполнение продавцом, статус заказа, доставка, поставки, валидация метаданных                         |
| **Orders FBW**      | Выполнение складом WB, планирование поставок, покупатели DBW и массовое подтверждение/отмена          |
| **Orders DBS**      | Доставка Продавцом - массовые операции, поддержка B2B, маркировка (SGTIN, IMEI)                       |
| **Finances**        | Баланс, транзакции, Отчеты о Продажах v1, Эквайринг, `parseMoneyAmount()`, union-типы полей           |
| **Analytics**       | Воронка продаж, поисковые запросы, история запасов, запасы на складах WB, CSV отчеты                  |
| **Reports**         | Отчеты о доходах, отчеты о продажах, экспорт данных                                                   |
| **Communications**  | Чат с клиентами, вопросы-ответы по товарам, управление отзывами, закреплённые отзывы                  |
| **Promotion**       | Кампании, ставки, автобиддер, минус-фразы, статистика v4 и WB Media, позиции поиска, календарь акций  |
| **Tariffs**         | Ставки комиссий, тарифные планы                                                                       |
| **In-Store Pickup** | Заказы с самовывозом и управление                                                                     |
| **User Management** | Управление пользователями профиля продавца                                                            |
| **Returns**         | Агрегатор возвратов (FBO + FBS + Finance), `getReturns()`, `getReturnByOrderId()`, `getReturnStats()` |

## 📄 Лицензия

**Лицензия для Личного Использования** - Бесплатно для личного, образовательного и некоммерческого использования.

✅ **Разрешено:**

- Личное некоммерческое использование
- Образовательные цели
- Open source проекты (некоммерческие)
- Обучение и развитие навыков

❌ **Запрещено Без Коммерческой Лицензии:**

- Коммерческое использование в бизнес-среде
- Продажа или монетизация SDK
- Предоставление платных услуг на основе SDK
- Использование в коммерческих продуктах/сервисах

**Для коммерческого использования, пожалуйста, свяжитесь для получения лицензии.**

См. файл [LICENSE](LICENSE) для полных условий.

## 🤝 Участие в Проекте

Мы приветствуем вклад! Будь то сообщения об ошибках, запросы функций, улучшения документации или код.

**→ [Руководство по Участию](CONTRIBUTING.md)**

## 📞 Поддержка

- **📖 Документация:** [https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/)
- **❓ FAQ:** [English](https://salacoste.github.io/daytona-wildberries-typescript-sdk/FAQ) | [Русский](https://salacoste.github.io/daytona-wildberries-typescript-sdk/ru/FAQ)
- **🐛 Сообщения об Ошибках:** [Открыть issue](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)
- **💬 Обсуждения:** [GitHub Discussions](https://github.com/salacoste/daytona-wildberries-typescript-sdk/discussions)

## ⚠️ Отказ от Ответственности

Это неофициальный SDK. Не аффилирован, не поддерживается официально и не одобрен Wildberries. Используйте на свой риск. Всегда обращайтесь к [официальной документации Wildberries API](https://dev.wildberries.ru/) за авторитетной информацией.

---

**Made with ❤️ for the Wildberries developer community**

**Сделано с ❤️ для сообщества разработчиков Wildberries**

[⬆ Back to top / Наверх](#wildberries-api-typescript-sdk)

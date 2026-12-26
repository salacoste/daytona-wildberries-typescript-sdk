---
title: Миграция Type 8 → Type 9 кампаний
description: Руководство по переходу с Type 8 (unified bid) на Type 9 (manual bid) кампании
---

# Миграция Type 8 → Type 9 кампаний

::: warning Версии SDK
Срок отключения старых эндпоинтов WB истёк 2 февраля 2026 года. В SDK v3.0.0 удалены `getAutoGetnmtoadd()`, `getAutoStatWords()` и `updateAdvBid()`. Метод `getAuctionAdverts()` удалили в v3.0.0, вернули в v3.1.0 и снова удалили в v4.0.0 вместе с `getPromotionAdverts()`, `createAutoUpdatenm()` и `createAutoSetExcluded()`.

В **7.0.0** для просмотра кампаний доступен `getAdvertsV2()`, для статистики — `getAdvFullstats()`. В **7.1.0** они помечены устаревшими. Для перехода используйте `getAdvertsV3()` и `getAdvV4Fullstats()` (`advertIds` массивом чисел, результат в `rows`). WB запланировал отключение старых версий на 10 января и 8 февраля 2027 года соответственно. В **SDK 9.0.0** `getAdvertsV2()` и `getAdvFullstats()` удалены; используйте `getAdvertsV3()` и `getAdvV4Fullstats()`.

При поиске кампаний по ID в `getAdvertsV3()` передавайте строку `advertIds` как единственный параметр запроса. Сочетание с `next`, `limit`, `statuses` или `paymentType` приведёт к ошибке HTTP 400 (`ConflictingModes`).

Для постраничной выборки пропускайте `advertIds` во всех запросах. Передавайте курсор `next` из предыдущего ответа в следующий запрос, пока курсор не станет пустой строкой.
:::

::: tip Английская версия
Полная версия этого руководства доступна на английском языке:
[Type 8 → Type 9 Migration Guide](/guides/migration-type8-to-type9)
:::

## Основные изменения

### 1. Изменение bid_type

| Тип кампании | SDK v3.1.0 | SDK 7.0.0, `getAdvertsV2()` |
|--------------|------|-------|
| Type 8 (unified) | `'auto'` | `'unified'` |
| Type 9 (manual) | `'manual'` | `'manual'` |

### 2. Ставки в копейках

Для ставки на артикул в `updateBids()` (v1) укажите сумму в **копейках**. Для 25 ₽ передайте `bid_kopecks: 2500`.

```typescript
// Было (рубли)
bid: 15.50

// Стало (копейки)
bid_kopecks: 1550  // = 15.50 RUB
```

Для поискового кластера в `setNormqueryBids()` (v0) укажите цену за 1 000 показов в **целых рублях**. Для 25 ₽ передайте `bid: 25`.

### 3. Новые методы

- `updateBids()` - обновление ставок
- `updateCampaignProducts()` - управление товарами в кампании
- `getMinusPhrases()` / `setMinusPhrases()` - минус-фразы
- `getSearchClusterStats()` - статистика кластеров

Из корня пакета в 7.0.0 экспортируются три типа Promotion для NormQuery. В 7.1.0 добавлено ещё 20 типов. `UpdateBidsRequest`, `SetMinusPhrasesRequest` и `GetSearchClusterStatsRequest` в эти экспорты не входят. Тип запроса можно получить из сигнатуры метода.

```typescript
import type { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

type UpdateBidsRequest = Parameters<WildberriesSDK['promotion']['updateBids']>[0];
```

## См. также

- [Promotion Module](/modules/promotion)
- [Full Migration Guide (English)](/guides/migration-type8-to-type9)

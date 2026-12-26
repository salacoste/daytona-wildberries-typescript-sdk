---
title: Руководство по миграции v2.x → v3.0.0
description: Полное руководство по миграции с SDK v2.x на v3.0.0
---

# Руководство по миграции: v2.x → v3.0.0

## Обзор

v3.0.0 — мажорный релиз, в котором удалены все устаревшие методы. Это руководство поможет вам перенести код с SDK v2.x на v3.0.0.

**Хронология релизов**:
| Версия | Дата | Описание |
|--------|------|----------|
| v2.8.0 | Февраль 2026 | Добавлены предупреждения об устаревании |
| v2.9.0 | 7 февраля 2026 | Финальные предупреждения об устаревании |
| v3.0.0 | 7 февраля 2026 | Устаревшие методы удалены |

Для некоторых удалённых методов прямой замены нет. Если замена появилась позже, в примерах указана версия SDK.

---

## Критические изменения по модулям

### Модуль Promotion (19 методов удалено)

Модуль promotion имеет наибольшее количество изменений из-за перехода Wildberries с кампаний "единой ставки" (тип 8) на кампании "ручной/единой ставки" (тип 9).

::: warning Версии SDK
В таблице приведены методы, удалённые в v3.0.0, и их замены в **7.0.0**. Методы управления кампаниями, включая `createCampaign()` и `getCampaignCount()`, появились в v3.1.0. Метод `getAuctionAdverts()` вернули в v3.1.0 и снова удалили в v4.0.0.

В **7.1.0** добавлены `getAdvertsV3()` (данные кампаний) и `getAdvV4Fullstats()` (статистика кампаний). Методы `getAdvertsV2()` и `getAdvFullstats()` помечены устаревшими. WB запланировал их отключение на 10 января и 8 февраля 2027 года соответственно. См. [руководство по миграции на v4](/guides/migration-v4).

В **9.0.0** методы `getAdvertsV2()` и `getAdvFullstats()` удалены. Там, где они указаны в таблице ниже, используйте `getAdvertsV3()` и `getAdvV4Fullstats()`.
:::

#### Управление кампаниями

| Удалённый метод | Альтернатива | Примечание |
|-----------------|--------------|------------|
| `getPromotionCount()` | `getCampaignCount()` | Количество по типу и статусу |
| `createPromotionAdvert()` | `getAdvertsV2()` | Данные кампании |
| `getAuctionAdverts()` | `getAdvertsV2()` | Данные кампании |
| `getAdvConfig()` | `getV1Config()` | Конфигурация |
| `getAdvStart()` | `startCampaign(id)` | Запуск |
| `getAdvPause()` | `pauseCampaign(id)` | Пауза |
| `createAdvSaveAd()`, `createSeacatSaveAd()` | `createCampaign(data)` | Создание кампании |
| `getAutoGetnmtoadd()` | `getAdvertsV2()` + `updateCampaignProducts()` | Просмотр и изменение состава товаров |
| `createAdvFullstat()` | `getAdvFullstats()` | В 7.1.0 добавлен `getAdvV4Fullstats()` |
| `getAutoStatWords()`, `getStatWords()` | `getSearchClusterStats(data)` | Статистика кластеров по кампании и артикулу с другой структурой ответа |

#### Примеры миграции

```typescript
// sdk-call-check: historical
// v2.7.0
const oldCounts = await sdk.promotion.getPromotionCount();
```

```typescript
// Начиная с v3.1.0
const counts = await sdk.promotion.getCampaignCount();
```

```typescript
// sdk-call-check: historical
// v2.7.0
const oldStats = await sdk.promotion.createAdvFullstat({
  id: 12345,
  interval: { begin: '2026-01-01', end: '2026-01-31' },
});
```

```typescript
// sdk-call-check: historical
// С v3.0.0 по 7.0.0 (удалён в 9.0.0)
const stats = await sdk.promotion.getAdvFullstats({
  ids: '12345',
  beginDate: '2026-01-01',
  endDate: '2026-01-31',
});
```

```typescript
// 7.1.0
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [12345],
  beginDate: '2026-01-01',
  endDate: '2026-01-31',
});
```

```typescript
// sdk-call-check: historical
// v2.7.0
await sdk.promotion.getAdvStart({ id: 12345 });
```

```typescript
// Начиная с v3.1.0
await sdk.promotion.startCampaign(12345);
```

---

### Модуль Orders DBS (13 методов удалено)

Для `getStatusesBulk()`, `confirmBulk()`, `deliverBulk()` и `cancelBulk()` используйте релиз 7.1.0. Методы по-прежнему принимают массив ID. В запросе к WB версия 7.0.0 отправляет `orders`, а следующий релиз исправляет имя поля на `ordersIds`.

Модуль DBS (Доставка Продавцом) перешёл с эндпоинтов для одного заказа на массовые операции.

::: warning Чтение маркировки в 7.1.0
`getMetaBulk()` — альтернатива `getMeta()` из v3.0.0 — в v4.0.0 сам был удалён. Имя времён v3.0.0 сохранено ниже для истории; в текущем SDK используйте:

| Альтернатива из v3.0.0 | Метод текущего SDK |
|------------------------|--------------------|
| `getMetaBulk({ orders: [orderId] })` | `getMarkingDetails({ orders: [orderId] })` |

В 8.x `checkMetaValidation({ orders: ids })` и `getMarkingDetails({ orders: ids })` (добавлен в 7.1.0) объявляют вложенный ответ WB с `requestId` и `orders`. В 7.x устаревший `checkMetaValidation` сохранял тип из 7.0.0 с полем `metaDetails` на верхнем уровне, которого WB не возвращает. Оба метода возвращают ответ WB без преобразований.

В 7.0.0 SDK отправлял `orders`. Теперь оба метода отправляют `ordersIds` для 1–1000 ID. В 8.x используйте `checkMetaValidation({ orders: ids })` со строгим типом ответа. Путь к данным тот же. Ответ содержит `requestId` и `orders`. Для каждого `orderId` проверьте `isError` и при наличии `errors`. Каждый элемент `orders[].metaDetails[]` содержит `key`, `value` (строка или `null`) и строку `decision`. Проверяйте решение для каждого ключа. Не записывайте значения маркировки в логи. Подробнее: [DBS: миграция с устаревших на массовые методы](/ru/guides/migration-dbs-legacy-to-bulk).
:::

#### Операции с метаданными (срок отключения WB — 13 апреля 2026)

| Удалённый метод | Альтернатива | Примечание |
|-----------------|--------------|------------|
| `getMeta(orderId)` | `getMetaBulk({ orders: [orderId] })` | Массовое получение |
| `deleteMeta(orderId, key)` | `deleteMetaBulk({ orders: [orderId], key })` | Массовое удаление |
| `setSgtin(orderId, sgtins)` | `setSgtinBulk({ orders: [{ orderId, sgtins }] })` | Массовая установка SGTIN |
| `setUin(orderId, uin)` | `setUinBulk({ orders: [{ orderId, uin }] })` | Массовая установка UIN |
| `setImei(orderId, imei)` | `setImeiBulk({ orders: [{ orderId, imei }] })` | Массовая установка IMEI |
| `setGtin(orderId, gtin)` | `setGtinBulk({ orders: [{ orderId, gtin }] })` | Массовая установка GTIN |

#### Операции со статусами (срок отключения WB — 13 апреля 2026)

| Удалённый метод | Альтернатива | Примечание |
|-----------------|--------------|------------|
| `confirm(orderId)` | `confirmBulk([orderId])` | Массовое подтверждение |
| `deliver(orderId)` | `deliverBulk([orderId])` | Массовая доставка |
| `receive(orderId, code)` | `receiveBulk([{ orderId, code }])` | Массовое получение |
| `reject(orderId, code)` | `rejectBulk([{ orderId, code }])` | Массовый отказ |
| `cancel(orderId)` | `cancelBulk([orderId])` | Массовая отмена |

#### Примеры миграции

```typescript
// sdk-call-check: historical
// До (v2.x) - Установить SGTIN для одного заказа
await sdk.ordersDBS.setSgtin(123456, ['1234567890123456']);
```

```typescript
// После (v3.0.0) - Использовать массовый метод
await sdk.ordersDBS.setSgtinBulk({
  orders: [{ orderId: 123456, sgtins: ['1234567890123456'] }]
});
```

```typescript
// sdk-call-check: historical
// До (v2.x) - Подтвердить один заказ
await sdk.ordersDBS.confirm(123456);
```

```typescript
// После (v3.0.0) - Использовать массовый метод
await sdk.ordersDBS.confirmBulk([123456]);
```

---

### Модуль Reports (10 методов удалено)

#### Методы статуса/загрузки задач (переименованы)

| Удалённый метод | Альтернатива | Примечание |
|-----------------|--------------|------------|
| `getTasksStatu(task_id)` | `getWarehouseRemainsTaskStatus(task_id)` | Отчёт об остатках |
| `getTasksDownload(task_id)` | `downloadWarehouseRemainsReport(task_id)` | Отчёт об остатках |
| `getTasksStatu2(task_id)` | `getAcceptanceReportTaskStatus(task_id)` | Отчёт о приёмке |
| `getTasksDownload2(task_id)` | `downloadAcceptanceReport(task_id)` | Отчёт о приёмке |
| `getTasksStatu3(task_id)` | `getPaidStorageTaskStatus(task_id)` | Отчёт о платном хранении |
| `getTasksDownload3(task_id)` | `downloadPaidStorageReport(task_id)` | Отчёт о платном хранении |

#### Примеры миграции

```typescript
// sdk-call-check: historical
// До (v2.x) - Проверить статус задачи
const status = await sdk.reports.getTasksStatu('task-uuid');
```

```typescript
// После (v3.0.0) - Использовать понятное имя метода
const status = await sdk.reports.getWarehouseRemainsTaskStatus('task-uuid');
```

---

### Модуль Communications (6 методов удалено)

Все эндпоинты, связанные с шаблонами ответов, удалены из API Wildberries.

| Удалённый метод | Альтернатива | Примечание |
|-----------------|--------------|------------|
| `templates({ templateType: 1 })` | Нет | Функция шаблонов прекращена |
| `createTemplate()` | Нет | Функция шаблонов прекращена |
| `updateTemplate()` | Нет | Функция шаблонов прекращена |
| `deleteTemplate()` | Нет | Функция шаблонов прекращена |

> ⚠️ Функция шаблонов ответов прекращена Wildberries. Прямой замены в API нет. Рекомендуем хранить шаблоны в собственной базе данных.

---

### Модуль Orders FBS (5 методов удалено)

| Удалённый метод | Замена в v3.0.0 |
|---|---|
| `createOrdersStatu({ orders: orderIds })` | `getOrderStatuses({ orders: orderIds })` |
| `getOrdersMeta(orderId)` | `getOrdersMetaBulk({ orders: [orderId] })` |
| `createOrdersExternalSticker({ orders: orderIds })` | `createStickersCrossBorder({ orders: orderIds })` |
| `updateSuppliesOrder(supplyId, orderId)` | `addOrdersToSupply(supplyId, { orders: orderIds })` |
| `getSuppliesOrder(supplyId)` | `getSupplyOrderIds(supplyId)` |

---

### Модуль Products (7 методов удалено)

| Удалённый метод | Альтернатива | Примечание |
|-----------------|--------------|------------|
| `createCardsList()` | `getCardsList()` | Исправлено имя метода |
| `createCardsTrash()` | `getTrashedCards()` | Исправлено имя метода |
| `createWarehous()` | `createWarehouse()` | Исправлена опечатка |
| `updateWarehous()` | `updateWarehouse()` | Исправлена опечатка |
| `deleteWarehous()` | `deleteWarehouse()` | Исправлена опечатка |

---

### Модуль Analytics (3 метода удалено)

Все эндпоинты v2 воронки продаж недоступны (возвращают 404). Используйте эндпоинты v3.

| Удалённый метод | Альтернатива | Примечание |
|-----------------|--------------|------------|
| `createNmReportDetail()` | `getSalesFunnelProducts()` | v2 → v3 |
| `createDetailHistory()` | `getSalesFunnelProductsHistory()` | v2 → v3 |
| `createGroupedHistory()` | `getSalesFunnelGroupedHistory()` | v2 → v3 |

В `getSalesFunnelProducts()` передавайте `selectedPeriod` с полями `start` и `end`. Для постраничной выборки используйте `limit` и `offset`. См. [миграцию на Analytics v3](/ru/guides/migration-v2.7-analytics-v3).

---

## Удалённые типы

### Типы Orders DBS

| Удалённый тип | Альтернатива |
|---------------|--------------|
| `DBSOrderStatusLegacy` | `DBSOrderStatusBulk` |
| `GetStatusResponseLegacy` | `GetStatusInfoResponse` |

### Типы Analytics

| Удалённый тип | Альтернатива |
|---------------|--------------|
| `NmReportDetailRequest` | `SalesFunnelProductsRequest` |
| `NmReportDetailResponse` | `SalesFunnelProductsResponse` |

### Типы Communications

| Удалённый тип | Альтернатива |
|---------------|--------------|
| `ResponseTemplate` | Нет (функция прекращена) |
| `PostTemplate` | Нет (функция прекращена) |

---

## Поиск устаревших методов

Выполните эту команду для поиска устаревших методов в вашем коде:

```bash
# Поиск вызовов устаревших методов
grep -rn "getPromotionCount\|getAdvStart\|getAdvPause\|getMeta\|setSgtin\|getTasksStatu" src/
```

---

## Предупреждения об устаревании

В v2.x устаревшие методы выводят предупреждения в консоль:

```
[WB SDK] getPromotionCount() устарел. Используйте GET /api/advert/v2/adverts.
[WB SDK] setSgtin() устарел. Используйте setSgtinBulk().
[WB SDK] getTasksStatu() устарел. Используйте getWarehouseRemainsTaskStatus().
```

Эти предупреждения помогают найти код, требующий миграции перед обновлением до v3.0.0.

---

## FAQ

### В: Что делать, если нет замены для удалённого метода?

О: Некоторые методы удалены, потому что Wildberries прекратил поддержку соответствующего API эндпоинта:
- Проверьте [журнал изменений API Wildberries](https://dev.wildberries.ru/release-notes)
- Обратитесь в поддержку Wildberries за альтернативами
- Реализуйте обходные решения с использованием доступных эндпоинтов

### В: Как обрабатывать изменения в типах ответов?

О: Массовые методы часто возвращают немного другую структуру ответа. Проверьте TypeScript типы для нового формата:

```typescript
// Пример: Массовый ответ статуса включает дополнительную информацию об ошибках
const result = await sdk.ordersDBS.getStatusesBulk([123456]);
for (const order of result.orders ?? []) {
  for (const error of order.errors ?? []) {
    console.error(`Заказ ${order.orderId}: ${error.code ?? '?'} ${error.detail ?? ''}`);
  }
}
```

---

## Нужна помощь?

- **Проблемы SDK**: [GitHub Issues](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)
- **Документация API**: [Портал разработчика Wildberries](https://dev.wildberries.ru/openapi)
- **Сообщество**: [Telegram-канал](https://t.me/wb_api_community)

---

**Дата выхода v3.0.0:** 2026-02-07
**Версия SDK:** 3.0.0

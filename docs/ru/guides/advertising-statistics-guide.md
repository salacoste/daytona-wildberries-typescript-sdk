---
title: Руководство по статистике рекламы
description: Получение и анализ статистики рекламных кампаний
---

# Руководство по статистике рекламы

::: tip Полная версия руководства
Полная версия этого руководства (также на русском языке) находится в английском разделе документации:
[Рекламная статистика: полное руководство](/guides/advertising-statistics-guide)
:::

## Обзор

Модуль Promotion предоставляет методы для получения детальной статистики по рекламным кампаниям.

### Основные методы

| Метод | Описание |
|-------|----------|
| `getAdvV4Fullstats()` | Статистика кампаний в плоском формате (`GET /api/advert/v4/fullstats`): кампания × товар × дата × размещение × тип конверсии |
| `getSearchClusterStats()` | Статистика поисковых кластеров |
| `getMediaCampaignsStats()` | Статистика медиакампаний WB Медиа по кампаниям |
| `getMediaGroupsStats()` | Статистика медиакампаний WB Медиа по группам |
| `getMediaCreativesStats()` | Статистика медиакампаний WB Медиа по креативам |

::: info Удалено в SDK 9.0.0
- `getAdvFullstats()` (WB отключает `GET /adv/v3/fullstats` 2027-02-08) → используйте `getAdvV4Fullstats()`.
- `createAdvStat()` (WB отключает `POST /adv/v1/stats` 2027-02-15) → используйте `getMediaCampaignsStats()`, `getMediaGroupsStats()` или `getMediaCreativesStats()`.
:::

### Статистика кампаний (v4)

`advertIds` — массив (1–50 ID), период `beginDate` / `endDate` — не больше 31 дня, ответ — плоские строки:

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({ advertIds: [1234567], beginDate: '2026-12-01', endDate: '2026-12-21' });
for (const row of rows) {
  console.log(row.advertId, row.nmId, row.date, row.placement, row.conversionType, row.sum);
}
```

Полная таблица соответствия v3 → v4 — в [руководстве по статистике](/guides/advertising-statistics-guide#отличия-от-getadvfullstats-v3) и в [Promotion Module](/modules/promotion#migrating-from-getadvfullstats-v3-to-getadvv4fullstats).

### Статистика WB Медиа

```typescript
const request = { dateFrom: '2026-12-01', dateTo: '2026-12-21', campaignIds: [1234567] };
let next = '';
do {
  const page = await sdk.promotion.getMediaCampaignsStats(request, { next, limit: 50 });
  for (const row of page.data) {
    const spend = Number(row.sum); // денежные поля — строки, напр. '5000.00'
  }
  next = page.next; // '' — все данные получены
} while (next !== '');
```

### Пример

```typescript
const stats = await sdk.promotion.getSearchClusterStats({
  from: '2026-02-01',
  to: '2026-02-09',
  items: [{ advert_id: 123456, nm_id: 789012 }]
});
```

## См. также

- [Promotion Module](/modules/promotion)
- [Full Guide (English)](/guides/advertising-statistics-guide)

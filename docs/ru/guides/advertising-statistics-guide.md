---
title: Руководство по статистике рекламы
description: Получение и анализ статистики рекламных кампаний
---

# Руководство по статистике рекламы

::: tip Английская версия
Полная версия этого руководства доступна на английском языке:
[Advertising Statistics Guide](/guides/advertising-statistics-guide)
:::

## Обзор

Модуль Promotion предоставляет методы для получения детальной статистики по рекламным кампаниям.

### Основные методы

| Метод | Описание |
|-------|----------|
| `getAdvFullstats()` | Полная статистика кампаний (v3; цель миграции — `getAdvV4Fullstats()`, дата отключения v3 пока не объявлена) |
| `getAdvV4Fullstats()` | Статистика кампаний в плоском формате (`GET /api/advert/v4/fullstats`): кампания × товар × дата × размещение × тип конверсии |
| `getStatsKeywords()` | Статистика по ключевым словам |
| `getSearchClusterStats()` | Статистика поисковых кластеров |
| `getMediaCampaignsStats()` | Статистика медиакампаний WB Медиа по кампаниям |
| `getMediaGroupsStats()` | Статистика медиакампаний WB Медиа по группам |
| `getMediaCreativesStats()` | Статистика медиакампаний WB Медиа по креативам |

::: danger createAdvStat() отключается 2027-02-15
Wildberries отключает `POST /adv/v1/stats` **2027-02-15**. Метод `createAdvStat()` работает до этой даты и выводит предупреждение о депрекации. Переходите на `getMediaCampaignsStats()`, `getMediaGroupsStats()` или `getMediaCreativesStats()`:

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
:::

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

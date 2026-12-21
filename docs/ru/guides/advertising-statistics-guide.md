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
| `getAdvFullstats()` | Полная статистика кампаний (v3). **Deprecated** — WB отключает метод 2027-02-08; используйте `getAdvV4Fullstats()` |
| `getAdvV4Fullstats()` | Статистика кампаний в плоском формате (`GET /api/advert/v4/fullstats`): кампания × товар × дата × размещение × тип конверсии. Замена для `getAdvFullstats()` |
| `getStatsKeywords()` | Статистика по ключевым словам |
| `getSearchClusterStats()` | Статистика поисковых кластеров |
| `getMediaCampaignsStats()` | Статистика медиакампаний WB Медиа по кампаниям |
| `getMediaGroupsStats()` | Статистика медиакампаний WB Медиа по группам |
| `getMediaCreativesStats()` | Статистика медиакампаний WB Медиа по креативам |

::: danger getAdvFullstats() отключается 2027-02-08
Wildberries отключает `GET /adv/v3/fullstats` **2027-02-08**. Метод `getAdvFullstats()` работает до этой даты и выводит предупреждение о депрекации. Переходите на `getAdvV4Fullstats()`:

```typescript
// До (v3): ids — строка через запятую, вложенные days[]
const stats = await sdk.promotion.getAdvFullstats({ ids: '1234567', beginDate: '2026-12-01', endDate: '2026-12-21' });

// После (v4): advertIds — массив, beginDate / endDate без изменений, плоские строки
const { rows } = await sdk.promotion.getAdvV4Fullstats({ advertIds: [1234567], beginDate: '2026-12-01', endDate: '2026-12-21' });
for (const row of rows) {
  // row.advertId, row.nmId, row.date, row.placement, row.conversionType — новая гранулярность
}
```

Полная таблица соответствия — в [руководстве по статистике](/guides/advertising-statistics-guide#отличия-от-getadvfullstats-v3) и в [Promotion Module](/modules/promotion#migrating-from-getadvfullstats-v3-to-getadvv4fullstats).
:::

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

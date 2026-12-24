---
title: Определение подписки Джем
description: Определение тарифа подписки Джем (Jam) через прямой API подписок в SDK
layout: doc
---

# Определение подписки Джем

## Что такое Джем

Джем — это тарифная подписка Wildberries для продавцов. Разные тарифы открывают повышенные лимиты на аналитических конечных точках:

| Тариф | Лимит поисковых запросов |
|-------|--------------------------|
| **Нет подписки** | Аналитические конечные точки поисковых запросов недоступны |
| **Стандартный** | До 30 поисковых запросов |
| **Продвинутый** | До 50 поисковых запросов |

---

## Проблема

Для запроса поисковых фраз нужен действующий Джем. Лимит зависит от тарифа. Проверяйте подписку сервисным токеном через `GET /api/common/v1/subscriptions`. Для поиска фраз также нужен доступ к категории «Аналитика».

## Проверка подписки

`sdk.general.getJamSubscription()` вызывается без параметров. Если продавец никогда не оформлял Джем, WB возвращает пустой объект. Проверяйте `state === 'active'` до чтения тарифа. У истёкшей подписки может сохраниться прежний уровень.

```typescript
type JamDetails = Awaited<ReturnType<WildberriesSDK['general']['getJamSubscription']>>;
```

| Поле | Что означает |
|------|--------------|
| `state` | `active` или `inactive` |
| `level` | `standard`, `advanced` или `premium` |
| `activationSource` | `constructor` или `jam` |
| `since`, `till` | Первая активация и окончание оплаченного периода |

Все поля необязательны. Для `advanced` используем 50 фраз, для остальных активных уровней, включая `premium`, выбираем консервативный лимит 30.

## Как работали пробные запросы до v4.0.0

В v4.0.0 удалили `getJamSubscriptionStatus({ nmIds })`, типы пробного метода и поля `tier`, `checkedAt` и `probeCallsMade`. Старый метод запрашивал 31 фразу. После ошибки 400 он пробовал одну фразу, чтобы отличить стандартный тариф от отсутствия подписки. Ошибки авторизации, сети и ограничения частоты передавались вызывающему коду. Эти пробы расходовали квоту аналитики.

## Лимиты запросов

Прямой метод использует отдельную квоту в один запрос в минуту со всплеском до 10. Храните кеш отдельно для каждого продавца и фиксируйте время проверки в приложении.

---

## Примеры

### Базовое использование

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_SERVICE_TOKEN!, tokenType: 'service' });

// Определяем тариф подписки Джем
const jam = await sdk.general.getJamSubscription();
if (jam.state === 'active') {
  console.log(`Тариф: ${jam.level ?? 'не указан'}, до ${jam.till ?? 'не указано'}`);
} else {
  console.log(jam.state === 'inactive' ? 'Подписка неактивна' : 'Подписка не оформлялась');
}
```

### Выбор лимита для createProductSearchText

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_SERVICE_TOKEN!, tokenType: 'service' });

// Определяем доступный лимит по тарифу
const jam = await sdk.general.getJamSubscription();
if (jam.state !== 'active') {
  console.log('Аналитика поисковых запросов недоступна без подписки Джем');
} else {
  const searchTexts = await sdk.analytics.createProductSearchText({
    currentPeriod: { start: '2026-12-01', end: '2026-12-07' },
    nmIds: [12345678],
    includeSearchTexts: true,
    topOrderBy: 'openCard',
    orderBy: { field: 'openCard', mode: 'desc' },
    limit: jam.level === 'advanced' ? 50 : 30,
  });
  console.log(`Получено поисковых запросов: ${searchTexts.data.items.length}`);
}
```

### Кеширование результата

```typescript
// Используем sdk и тип JamDetails из примеров выше
let cached: { value: JamDetails; expires: number } | undefined;

async function getJamTier(): Promise<JamDetails> {
  if (cached && Date.now() < cached.expires) return cached.value;
  const value = await sdk.general.getJamSubscription();
  cached = { value, expires: Date.now() + 3_600_000 };
  return value;
}

const tier = await getJamTier();
if (tier.state === 'active') console.log(`Текущий тариф: ${tier.level ?? 'не указан'}`);
```

### Обработка ошибок

```typescript
import {
  WildberriesSDK,
  AuthenticationError,
  RateLimitError,
  NetworkError
} from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_SERVICE_TOKEN!, tokenType: 'service' });

try {
  const jam = await sdk.general.getJamSubscription();
  console.log(`Статус: ${jam.state ?? 'нет подписки'}`);
} catch (error) {
  if (error instanceof AuthenticationError) {
    // Неверный API ключ или недостаточно прав
    console.error('Ошибка аутентификации:', error.message);

  } else if (error instanceof RateLimitError) {
    // Превышен лимит запросов — подождите и повторите
    console.error('Превышен лимит запросов. Повтор через:', error.retryAfter, 'мс');

  } else if (error instanceof NetworkError) {
    // Сетевая ошибка — проверьте соединение
    console.error('Ошибка сети:', error.message);

  } else {
    console.error('Неизвестная ошибка:', error);
  }
}
```

---

## Связанные разделы

- [Модуль General](/ru/api/classes/GeneralModule) — Все методы модуля General
- [Модуль Analytics](/ru/api/classes/AnalyticsModule) — Аналитические методы, использующие лимиты Джем
- [Настройка SDK](/ru/guides/configuration) — Конфигурация SDK
- [Лучшие практики](/ru/guides/best-practices) — Рекомендации для production-окружений

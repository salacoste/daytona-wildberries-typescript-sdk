# Справочник API модуля Promotion (Реклама)

Справочник API модуля Wildberries Promotion (Реклама): сигнатуры методов, параметры и типы ответов. Основные методы описаны подробно, остальные перечислены в разделе [Остальные методы модуля](#остальные-методы-модуля).

## Обзор модуля

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: 'ваш-api-ключ' });

// Доступ к модулю promotion
const balance = await sdk.promotion.getAdvBalance();
```

**Всего методов**: 56 в следующем релизе 7.x
**Базовый URL**: `https://advert-api.wildberries.ru`

::: tip Именованные типы
Часть сигнатур ниже использует именованные типы SDK (`GetCampaignCountResponse`, `UpdateBidsRequest` и другие). Их состав приведён рядом с сигнатурой. Из корня пакета реэкспортируется только ограниченный список типов, поэтому в своём коде тип ответа удобно выводить из метода: `Awaited<ReturnType<typeof sdk.promotion.getCampaignCount>>`.

В релизе после 7.0.0 формы запросов и ответов `getAdvBalance()`, `createBudgetDeposit()`, `getAdvUpd()`, `getAdvPayments()`, `getBidsMinV2()` и `getCalendarPromotions()` получили имена и импортируются из корня пакета: `AdvBalanceResponse`, `AdvBalanceCashback`, `BudgetDepositRequest`, `BudgetDepositParams`, `GetAdvUpdParams`, `AdvUpdItem`, `GetAdvPaymentsParams`, `AdvPaymentItem`, `BidsMinRequest`, `BidsMinResponse`, `BidsMinItem`, `BidsMinPlacementBid`, `GetCalendarPromotionsParams`, `PromotionsListResponse`, `PromotionsListResponseData`, `PromotionItem`. В версии 7.0.0 эти имена из корня пакета не экспортируются.

В том же релизе из корня доступны типы управления кампаниями (`AdvIdParams`, `AdvRenameRequest`, `UpdateAuctionPlacementRequest`, `UpdateAuctionNmRequest`, `UpdateAuctionNmResponse`), медиакампаний (`AdvCountResponse`, `GetAdvAdvertsParams`, `AdvAdvertItem`, `AdvAdvertResponse`), статистики (`GetAdvFullstatsParams`, `ResponseFullStats`) и V2 (`GetAdvertsV2Params`, `GetAdvertsV2Response`).
:::

---

## ⚠️ Критично: Типы кампаний и методы

Актуальные кампании Wildberries — это кампании с единой или ручной ставкой. Старые типы кампаний (4–7) устарели, а методы SDK, которые работали с ними по отдельным эндпоинтам, удалены — см. [Удалённые методы](#удалённые-методы).

### Типы кампаний

| Тип | Описание | Статус |
|-----|----------|--------|
| `4` | В каталоге | **Устарел** |
| `5` | В карточке товара | **Устарел** |
| `6` | В поиске | **Устарел** |
| `7` | В рекомендациях | **Устарел** |
| `8` | Единая ставка | **Устарел** |
| `9` | Единая или ручная ставка | **Текущий** |

В типах SDK поле `type` группы кампаний (`getCampaignCount()`) объявлено как `8 | 9`.

### Методы по типам кампаний

| Метод | API Эндпоинт | Назначение |
|-------|--------------|------------|
| `getCampaignCount()` | `GET /adv/v1/promotion/count` | Список всех кампаний с ID, сгруппированный по типу и статусу |
| `getAdvertsV3()` | `GET /api/advert/v3/adverts` | Детали кампаний: настройки, товары, ставки (постранично) |
| `getAdvertsV2()` | `GET /api/advert/v2/adverts` | Детали кампаний (V2). **Устарел** — WB отключает эндпоинт 2027-01-10 |

::: warning Удалённые методы получения кампаний
Отдельных методов для типа 9 и для типов 4–8 больше нет: `createPromotionAdvert()` удалён в v3.0.0, `getAuctionAdverts()` — в v4.0.0. Вместо них используйте `getAdvertsV3()`. Полный список — в разделе [Удалённые методы](#удалённые-методы).
:::

### Пример: Получение деталей всех кампаний

```typescript
async function getAllCampaignDetails(sdk: WildberriesSDK) {
  // Шаг 1: Сводка по всем кампаниям (ID, тип, статус)
  const summary = await sdk.promotion.getCampaignCount();
  console.log(`Всего кампаний: ${summary.all}`);

  summary.adverts?.forEach(group => {
    console.log(`Тип ${group.type}, статус ${group.status}: ${group.count}`);
  });

  // Шаг 2: Детали кампаний — постранично, пока курсор next не станет пустым
  const campaigns = [];
  let next = '';

  do {
    const page = await sdk.promotion.getAdvertsV3({ next, limit: 50 });
    campaigns.push(...page.adverts);
    next = page.next;
  } while (next !== '');

  for (const campaign of campaigns) {
    console.log(`${campaign.advertId}: ${campaign.settings.name} (статус ${campaign.status})`);
  }

  return campaigns;
}
```

---

## Содержание

1. [Список кампаний](#список-кампаний)
2. [Создание кампаний](#создание-кампаний)
3. [Управление кампаниями](#управление-кампаниями)
4. [Управление ставками](#управление-ставками)
5. [Финансовые операции](#финансовые-операции)
6. [Управление фразами](#управление-фразами)
7. [Статистика](#статистика)
8. [Медиакампании](#медиакампании)
9. [Календарь акций](#календарь-акций)
10. [Конфигурация](#конфигурация)
11. [Остальные методы модуля](#остальные-методы-модуля)
12. [Удалённые методы](#удалённые-методы)

---

## Список кампаний

### getCampaignCount()

Возвращает списки всех рекламных кампаний продавца с их ID. Кампании сгруппированы по типу и статусу, у каждой указана дата последнего изменения.

```typescript
async getCampaignCount(): Promise<GetCampaignCountResponse>

interface GetCampaignCountResponse {
  adverts: CampaignGroup[] | null;   // Группы кампаний по типу и статусу
  all: number;                       // Общее количество кампаний
}

interface CampaignGroup {
  type: 8 | 9;
  status: -1 | 4 | 7 | 8 | 9 | 11;
  count: number;
  advert_list: {
    advertId: number;
    changeTime: string;
  }[];
}
```

**Эндпоинт**: `GET /adv/v1/promotion/count`
**Лимит запросов**: 5 запр/сек (интервал 200мс)

**Поля ответа**:
| Поле | Тип | Описание |
|------|-----|----------|
| `adverts` | array \| null | Группы кампаний по типу и статусу |
| `adverts[].type` | number | Тип кампании (`8` или `9`) |
| `adverts[].status` | number | Статус кампании (-1, 4, 7, 8, 9, 11) |
| `adverts[].count` | number | Количество кампаний в группе |
| `adverts[].advert_list` | array | Кампании группы: `advertId` и `changeTime` |
| `all` | number | Общее количество кампаний |

**Пример**:
```typescript
const campaigns = await sdk.promotion.getCampaignCount();
console.log(`Всего: ${campaigns.all}`);

campaigns.adverts?.forEach(group => {
  console.log(`Тип ${group.type}, Статус ${group.status}: ${group.count}`);
});
```

---

### getAdvertsV3()

Возвращает информацию о рекламных кампаниях по их ID, статусам и типу оплаты. Ответ постраничный: не более `limit` кампаний и курсор `next`.

```typescript
async getAdvertsV3(options?: {
  advertIds?: string;            // ID кампаний через запятую
  statuses?: string;             // Статусы через запятую: 4, 7, 9, 11
  paymentType?: 'cpm' | 'cpc';
  next?: string;                 // Курсор из предыдущего ответа
  limit?: number;                // 1–50, по умолчанию 50
}): Promise<{
  adverts: {
    advertId: number;
    status: 4 | 7 | 9 | 11;
    timestamps: {
      created: string;
      updated: string;
      started: string | null;
      deleted: string;
    };
    settings: {
      paymentType: 'cpm' | 'cpc';
      name: string;
      placements: ('search' | 'recommendations' | 'combined')[];
    };
    nms: {
      nmId: number;
      subject: { id: number; name: string };
      bids: { type: 'search' | 'recommendations' | 'combined'; value: number }[];
    }[];
    currency: string;
    restrictions: { canChangeNms?: boolean };
  }[];
  next: string;                  // Пустая строка — все кампании получены
}>
```

**Эндпоинт**: `GET /api/advert/v3/adverts`
**Лимит запросов**: 5 запр/сек (интервал 200мс)

**Параметры**:
| Параметр | Тип | Обязательный | Описание |
|----------|-----|--------------|----------|
| `advertIds` | string | Нет | ID кампаний через запятую. Нельзя совмещать с другими параметрами — API вернёт 400 (`ConflictingModes`) |
| `statuses` | string | Нет | Статусы через запятую: `4`, `7`, `9`, `11`. Значения `-1` и `8` не поддерживаются |
| `paymentType` | string | Нет | Тип оплаты: `cpm` (за показы) или `cpc` (за клик) |
| `next` | string | Нет | Курсор пагинации из поля `next` предыдущего ответа |
| `limit` | number | Нет | Количество кампаний в ответе, 1–50 (по умолчанию 50) |

**Пример**:
```typescript
// Активные кампании
const page = await sdk.promotion.getAdvertsV3({ statuses: '9' });

for (const campaign of page.adverts) {
  console.log(`${campaign.advertId}: ${campaign.settings.name}`);
}

// Конкретные кампании по ID (без других фильтров)
const byIds = await sdk.promotion.getAdvertsV3({ advertIds: '32129132,32129133' });
```

---

### getAdvertsV2()

::: warning Устарел
Wildberries отключает `GET /api/advert/v2/adverts` **2027-01-10**. Используйте [`getAdvertsV3()`](#getadvertsv3): `ids` → `advertIds`, `payment_type` → `paymentType`, `adverts[].id` → `advertId`, добавлена пагинация `limit` / `next`.
:::

Возвращает информацию о кампаниях с единой или ручной ставкой по их статусам, типам оплаты и ID.

```typescript
async getAdvertsV2(options?: GetAdvertsV2Params): Promise<GetAdvertsV2Response>

type GetAdvertsV2Params = {
  ids?: string;                  // ID кампаний через запятую (макс. 50)
  statuses?: string;             // -1, 4, 7, 8, 9, 11
  payment_type?: 'cpm' | 'cpc';
};

interface GetAdvertsV2Response {
  adverts: {
    id: number;
    bid_type: 'manual' | 'unified';
    status: -1 | 4 | 7 | 8 | 9 | 11;
    settings: {
      payment_type: 'cpm' | 'cpc';
      name: string;
      placements: { search: boolean; recommendations: boolean };
    };
    // ...а также nm_settings (ставки в копейках), timestamps, currency
  }[];
}
```

**Лимит запросов**: 5 запр/сек (интервал 200мс)

**Параметры**:
| Параметр | Тип | Обязательный | Описание |
|----------|-----|--------------|----------|
| `ids` | string | Нет | ID кампаний через запятую (макс. 50) |
| `statuses` | string | Нет | Фильтр по статусу |
| `payment_type` | string | Нет | Фильтр по типу оплаты (cpm/cpc) |

---

## Создание кампаний

### createCampaign()

Создаёт рекламную кампанию с единой или ручной ставкой. Возвращает ID созданной кампании.

```typescript
async createCampaign(data: {
  name: string;                             // Название кампании
  nms: number[];                            // Артикулы WB (макс. 50)
  bid_type?: 'manual' | 'unified';          // Тип ставки
  payment_type?: 'cpm' | 'cpc';             // Тип оплаты
  placement_types?: ('combined' | 'search' | 'recommendation')[];  // Только для ручной
}): Promise<number>  // Возвращает ID кампании
```

**Эндпоинт**: `POST /adv/v2/seacat/save-ad`
**Лимит запросов**: 5 запр/мин (интервал 12с)

**Параметры**:
| Параметр | Тип | Обязательный | Описание |
|----------|-----|--------------|----------|
| `name` | string | Да | Название кампании |
| `nms` | number[] | Да | Артикулы WB (макс. 50) |
| `bid_type` | string | Нет | `manual` или `unified` |
| `payment_type` | string | Нет | `cpm` (за показы) или `cpc` (за клик) |
| `placement_types` | string[] | Нет | Места размещения, только для кампаний с ручной ставкой: `combined`, `search`, `recommendation` |

**Пример**:
```typescript
const campaignId = await sdk.promotion.createCampaign({
  name: 'Зимняя коллекция',
  nms: [168120815, 173574852],
  bid_type: 'manual',
  placement_types: ['search']
});

console.log(`Создана кампания: ${campaignId}`);
```

---

### getBidsMinV2()

Возвращает минимальные ставки для карточек товаров в копейках по типу оплаты и местам размещения.

```typescript
async getBidsMinV2(data: {
  advert_id: number;                                    // ID кампании
  nm_ids: number[];                                     // Артикулы WB
  payment_type: 'cpm' | 'cpc';                          // Тип оплаты
  placement_types: ('combined' | 'search' | 'recommendation')[];
}): Promise<{
  bids: {
    nm_id: number;
    bids: {
      type: 'combined' | 'search' | 'recommendation';
      value: number;                                    // Ставка в копейках
      currency?: string;
    }[];
  }[];
}>
```

**Эндпоинт**: `POST /api/advert/v1/bids/min`
**Лимит запросов**: 20 запр/мин (интервал 3с)

**Параметры**:
| Параметр | Тип | Обязательный | Описание |
|----------|-----|--------------|----------|
| `advert_id` | number | Да | ID кампании |
| `nm_ids` | number[] | Да | Артикулы WB |
| `payment_type` | string | Да | `cpm` (за 1000 показов) или `cpc` (за клик) |
| `placement_types` | string[] | Да | `combined`, `search`, `recommendation` |

**Пример**:
```typescript
const minBids = await sdk.promotion.getBidsMinV2({
  advert_id: 32129132,
  nm_ids: [168120815],
  payment_type: 'cpm',
  placement_types: ['search']
});

for (const item of minBids.bids) {
  for (const bid of item.bids) {
    console.log(`Артикул ${item.nm_id}, ${bid.type}: от ${bid.value} коп.`);
  }
}
```

---

## Управление кампаниями

Методы этого раздела изменяют состояние кампании и возвращают `Promise<void>`. Если WB отвечает кодом 2xx, но в теле ответа сообщает об отклонённых элементах, SDK выбрасывает `PromotionMutationError`.

### startCampaign()

Запускает кампанию. Работает для кампаний в статусе 4 (готова) или 11 (пауза).

```typescript
async startCampaign(id: number): Promise<void>
```

**Эндпоинт**: `GET /adv/v0/start`
**Лимит запросов**: 5 запр/сек (интервал 200мс)

**Требования**:
- Кампания должна быть в статусе `4` или `11`

**Пример**:
```typescript
await sdk.promotion.startCampaign(32129132);
```

---

### pauseCampaign()

Ставит кампанию на паузу. Работает только для кампаний в статусе 9 (активна).

```typescript
async pauseCampaign(id: number): Promise<void>
```

**Эндпоинт**: `GET /adv/v0/pause`
**Лимит запросов**: 5 запр/сек (интервал 200мс)

**Требования**:
- Кампания должна быть в статусе `9` (активна)

**Пример**:
```typescript
await sdk.promotion.pauseCampaign(32129132);
```

---

### getAdvStop()

Останавливает/завершает кампанию. Работает для статусов 4, 9 или 11.

```typescript
async getAdvStop(options?: AdvIdParams): Promise<void>
```

**Эндпоинт**: `GET /adv/v0/stop`
**Лимит запросов**: 5 запр/сек (интервал 200мс)

**Требования**:
- Кампания должна быть в статусе `4`, `9` или `11`

**Пример**:
```typescript
await sdk.promotion.getAdvStop({ id: 32129132 });
```

---

### getAdvDelete()

Удаляет кампанию. Работает только для статуса 4 (готова).

```typescript
async getAdvDelete(options?: AdvIdParams): Promise<void>
```

**Эндпоинт**: `GET /adv/v0/delete`
**Лимит запросов**: 5 запр/сек (интервал 200мс)

**Требования**:
- Кампания должна быть в статусе `4` (готова)
- После удаления кампания будет в статусе `-1` 3-10 минут

**Пример**:
```typescript
await sdk.promotion.getAdvDelete({ id: 32129132 });
```

---

### createAdvRename()

Переименовывает кампанию. Можно выполнить в любой момент.

```typescript
async createAdvRename(data?: AdvRenameRequest): Promise<void>

type AdvRenameRequest = { advertId: number; name: string };
```

**Эндпоинт**: `POST /adv/v0/rename`
**Лимит запросов**: 5 запр/сек (интервал 200мс)

**Пример**:
```typescript
await sdk.promotion.createAdvRename({
  advertId: 32129132,
  name: 'Новое название кампании'
});
```

---

## Управление ставками

### updateBids()

Меняет ставки карточек товаров по артикулам WB в кампаниях с единой или ручной ставкой. Один метод заменяет прежние раздельные методы для единой и ручной ставки (см. [Удалённые методы](#удалённые-методы)).

::: warning Ставки в копейках
Ставка передаётся в поле `bid_kopecks` — в **копейках**, не в рублях: `250` = 2,50 ₽, `28000` = 280 ₽.
:::

```typescript
async updateBids(data: {
  bids: {                          // Макс. 50 кампаний
    advert_id: number;
    nm_bids: {                     // Макс. 50 артикулов
      nm_id: number;
      bid_kopecks: number;         // Ставка в копейках
      placement: 'search' | 'recommendations' | 'combined';
    }[];
  }[];
}): Promise<{
  bids: {
    advert_id: number;
    nm_bids: {
      nm_id: number;
      bid_kopecks: number;
      placement: 'search' | 'recommendations' | 'combined';
    }[];
  }[];
  currency?: string;
}>
```

**Эндпоинт**: `PATCH /api/advert/v1/bids`
**Лимит запросов**: 5 запр/сек (интервал 200мс)

**Параметры**:
| Параметр | Тип | Обязательный | Описание |
|----------|-----|--------------|----------|
| `bids[].advert_id` | number | Да | ID кампании |
| `bids[].nm_bids[].nm_id` | number | Да | Артикул WB |
| `bids[].nm_bids[].bid_kopecks` | number | Да | Ставка в копейках |
| `bids[].nm_bids[].placement` | string | Да | `combined` — для кампаний с единой ставкой; `search` или `recommendations` — для кампаний с ручной ставкой |

**Требования**:
- Кампания в статусе `4`, `9` или `11`
- Если ставка вне допустимого диапазона, WB отвечает 400, а SDK выбрасывает `BidOutOfRangeError` (поля `received`, `min`, `max?`)
- Каждый вызов расходует слот лимита запросов, даже если ставка не изменилась

**Пример**:
```typescript
const result = await sdk.promotion.updateBids({
  bids: [{
    advert_id: 32129132,
    nm_bids: [{
      nm_id: 168120815,
      bid_kopecks: 28000,   // 280 ₽
      placement: 'search'
    }]
  }]
});

console.log(result.bids[0]?.nm_bids);
```

---

## Финансовые операции

### getAdvBalance()

Возвращает баланс рекламного кабинета.

```typescript
async getAdvBalance(): Promise<{
  balance?: number;    // Баланс взаиморасчёта
  net?: number;        // Баланс кабинета (можно пополнить)
  bonus?: number;      // Бонусный баланс
  currency?: string;   // Валюта кабинета продавца
  cashbacks?: {
    sum?: number;
    percent?: number;
    expiration_date?: string;
  }[];
}>
```

**Лимит запросов**: 1 запр/сек

**Поля ответа**:
| Поле | Тип | Описание |
|------|-----|----------|
| `balance` | number | Баланс взаиморасчёта |
| `net` | number | Баланс кабинета |
| `bonus` | number | Бонусный баланс |
| `currency` | string | Валюта кабинета продавца |
| `cashbacks` | array | Активные предложения кэшбэка |

---

### postV2Budget()

Возвращает бюджеты сразу нескольких кампаний. Заменяет удалённый `getAdvBudget()` (см. [Удалённые методы](#удалённые-методы)).

```typescript
async postV2Budget(data: {
  advertIds: number[];   // ID кампаний, от 1 до 50
}): Promise<{
  adverts: ({
    advertId: number;
    currency: string;    // Валюта кабинета продавца
    total: number;       // Бюджет в базовых единицах валюты (не в копейках)
  } | null)[];
}>
```

**Эндпоинт**: `POST /api/advert/v2/budget`
**Лимит запросов**: 20 запр/мин (интервал 3с)

**Требования**:
- Бюджет возвращается только для кампаний в статусах `4`, `9` и `11`
- Если по кампании нет данных, соответствующий элемент `adverts` равен `null`

**Пример**:
```typescript
const budgets = await sdk.promotion.postV2Budget({
  advertIds: [32129132, 32129133]
});

for (const advert of budgets.adverts) {
  if (advert) {
    console.log(`${advert.advertId}: ${advert.total} ${advert.currency}`);
  }
}
```

---

### createBudgetDeposit()

Пополняет бюджет кампании.

```typescript
async createBudgetDeposit(
  data: {
    sum?: number;              // Сумма пополнения
    cashback_sum?: number;     // Сумма кэшбэка (опционально)
    cashback_percent?: number; // Процент кэшбэка (опционально)
    type?: number;             // 0=счёт, 1=баланс, 3=бонусы
    return?: boolean;          // Вернуть детали
  },
  options?: { id: number }     // ID кампании
): Promise<ResponseWithReturn>

interface ResponseWithReturn {
  total?: number;      // Размер обновлённого бюджета
  currency?: string;   // Валюта кабинета продавца
}
```

**Лимит запросов**: 1 запр/сек

**Параметры**:
| Параметр | Тип | Обязательный | Описание |
|----------|-----|--------------|----------|
| `sum` | number | Да | Сумма пополнения |
| `type` | number | Нет | Источник: 0=счёт, 1=баланс (кабинет), 3=бонусы |
| `id` | number | Да | ID кампании (query параметр) |

**Требования**:
- По документации: кампания должна быть в статусе `11` (пауза)
- Тестирование показало, что может работать и для статуса `4`

**Пример**:
```typescript
await sdk.promotion.createBudgetDeposit(
  { sum: 1000, type: 1 },
  { id: 32129132 }
);
```

---

### getAdvUpd()

Возвращает историю затрат за период.

```typescript
async getAdvUpd(options?: {
  from: string;   // Дата начала (YYYY-MM-DD)
  to: string;     // Дата окончания (YYYY-MM-DD)
}): Promise<{
  updNum?: number;
  updTime?: string;
  updSum?: number;
  advertId?: number;
  campName?: string;
  advertType?: number;
  paymentType?: string;
  advertStatus?: number;
}[]>
```

**Лимит запросов**: 1 запр/сек

---

### getAdvPayments()

Возвращает историю пополнений счёта за 1–31 день. В 7.x для совместимости
сохранён тип `Promise<AdvPaymentItem[]>`. При HTTP 200 приходит массив, при
HTTP 204 в Node.js — пустая строка `''`. Перед вызовом методов массива
используйте `Array.isArray(body) ? body : []`. Чтобы различать эти ответы,
см. [примеры с типом AdvPaymentsResponse и план миграции](../../guides/sdk-type-migration-next-major.md#promotion-payment-history).

```typescript
async getAdvPayments(options?: {
  from?: string;
  to?: string;
}): Promise<{
  id?: number;
  date?: string;
  sum?: number;
  type?: number;
  statusId?: number;
  cardStatus?: string;
  currency?: string;
}[]>
```

**Лимит запросов**: 1 запр/сек

---

## Управление фразами

::: warning Фиксированные фразы удалены
Методы фиксированных фраз и прежние методы минус-фраз удалены из SDK — см. [Удалённые методы](#удалённые-методы). Минус-фразами теперь управляют `getMinusPhrases()` и `setMinusPhrases()`; у фиксированных фраз замены нет.
:::

Значение `nm_id` зависит от типа кампании: для кампаний типа 8 передавайте `nm_id: 0` (настройки всей кампании), для кампаний типа 9 — реальный артикул WB.

### getMinusPhrases()

Возвращает списки минус-фраз по ID кампаний и артикулам WB.

```typescript
async getMinusPhrases(request: {
  items: {               // Макс. 100 элементов
    advert_id: number;
    nm_id: number;
  }[];
}): Promise<{
  items: {
    advert_id: number;
    nm_id: number;
    norm_queries?: string[];   // Минус-фразы (может отсутствовать)
  }[];
}>
```

**Эндпоинт**: `POST /adv/v0/normquery/get-minus`
**Лимит запросов**: 5 запр/сек (интервал 200мс)

**Пример**:
```typescript
const minus = await sdk.promotion.getMinusPhrases({
  items: [{ advert_id: 32129132, nm_id: 168120815 }]
});

for (const item of minus.items) {
  console.log(`Артикул ${item.nm_id}: ${item.norm_queries?.length ?? 0} минус-фраз`);
}
```

---

### setMinusPhrases()

Устанавливает минус-фразы для кампании.

```typescript
async setMinusPhrases(request: {
  advert_id: number;
  nm_id: number;
  norm_queries: string[];   // Макс. 1000 фраз
}): Promise<void>
```

**Эндпоинт**: `POST /adv/v0/normquery/set-minus`
**Лимит запросов**: 5 запр/сек (интервал 200мс)

**Требования**:
- Кампания с ручной ставкой и оплатой за показы (CPM)
- Максимум 1000 минус-фраз

::: danger Пустой массив удаляет все минус-фразы
Вызов с `norm_queries: []` удаляет **все** минус-фразы для указанной пары кампания/артикул.
:::

**Пример**:
```typescript
await sdk.promotion.setMinusPhrases({
  advert_id: 32129132,
  nm_id: 168120815,
  norm_queries: ['бесплатно', 'б/у']
});
```

---

## Статистика

### getAdvV4Fullstats()

Возвращает статистику кампаний независимо от типа в плоском формате: по одной строке на комбинацию кампания × артикул × дата × размещение × тип конверсии.

```typescript
async getAdvV4Fullstats(options: {
  advertIds: number[];   // ID кампаний, от 1 до 50
  beginDate: string;     // YYYY-MM-DD
  endDate: string;       // YYYY-MM-DD
}): Promise<{
  rows: {
    advertId: number;
    nmId: number;
    date: string;
    placement: 'search' | 'recommendation';
    conversionType: 'direct' | 'multicard' | 'associated';
    currency: string;
    views: number;
    clicks: number;
    ctr: number;
    cpc: number;
    sum: number;
    atbs: number;
    orders: number;
    cr: number;
    shks: number;
    sumPrice: number;
    canceled: number;
    avgPos?: number;
  }[];
}>
```

**Эндпоинт**: `GET /api/advert/v4/fullstats`
**Лимит запросов**: 3 запр/мин (интервал 20с)

**Требования**:
- Максимальный период: 31 день (SDK не проверяет это на клиенте)
- Кампания в статусе `7`, `9` или `11`

**Пример**:
```typescript
const stats = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [32129132],
  beginDate: '2026-12-01',
  endDate: '2026-12-07'
});

for (const row of stats.rows) {
  console.log(
    `${row.date} арт. ${row.nmId} (${row.placement}): ` +
    `${row.views} показов, ${row.clicks} кликов, ${row.sum} ${row.currency}`
  );
}
```

---

### getAdvFullstats()

::: warning Устарел
Wildberries отключает `GET /adv/v3/fullstats` **2027-02-08**. Используйте [`getAdvV4Fullstats()`](#getadvv4fullstats): `ids` (строка) → `advertIds` (массив), вместо вложенной статистики `days[]` — плоские строки. При первом вызове метод выводит предупреждение об устаревании.
:::

Возвращает полную статистику кампаний.

```typescript
async getAdvFullstats(options?: GetAdvFullstatsParams): Promise<ResponseFullStats>

type GetAdvFullstatsParams = {
  ids: string;           // ID кампаний через запятую
  beginDate: string;     // YYYY-MM-DD
  endDate: string;       // YYYY-MM-DD
};

// Сокращённая форма результата
type ResponseFullStats = {
  advertId: number;
  views: number;
  clicks: number;
  ctr: number;
  cpc: number;
  sum: number;
  atbs: number;
  orders: number;
  cr: number;
  shks: number;
  sum_price: number;
  canceled: number;
  currency?: string;
  // ...а также days (статистика по дням) и boosterStats
}[];
```

**Лимит запросов**: 3 запр/мин (интервал 20с)

**Требования**:
- Максимальный период: 31 день
- Кампания в статусе `7`, `9` или `11`

---

### getSearchClusterStats()

Возвращает статистику по поисковым кластерам кампании за период. Используйте этот метод вместо удалённых методов статистики по ключевым словам (см. [Удалённые методы](#удалённые-методы)).

```typescript
async getSearchClusterStats(request: {
  from: string;          // YYYY-MM-DD
  to: string;            // YYYY-MM-DD
  items: {               // Макс. 100 элементов
    advert_id: number;
    nm_id: number;
  }[];
}): Promise<{
  stats: {
    advert_id: number;
    nm_id: number;
    stats: {
      norm_query: string;   // Поисковый кластер
      views: number;
      clicks: number;
      atbs: number;
      orders: number;
      ctr: number;
      cpc: number;
      cpm: number;
      avg_pos: number;
      shks?: number;
      spend?: number;
      currency?: string;
    }[];
  }[];
}>
```

**Эндпоинт**: `POST /adv/v0/normquery/stats`
**Лимит запросов**: 10 запр/мин (интервал 6с)

**Требования**:
- Для кампаний типа 8 передавайте `nm_id: 0`, для типа 9 — реальный артикул WB
- Для кампаний с оплатой за клик (CPC) WB не возвращает `views`, `ctr` и `cpm`

**Пример**:
```typescript
const clusters = await sdk.promotion.getSearchClusterStats({
  from: '2026-12-01',
  to: '2026-12-07',
  items: [{ advert_id: 32129132, nm_id: 168120815 }]
});

for (const item of clusters.stats) {
  for (const entry of item.stats) {
    console.log(`  ${entry.norm_query}: ${entry.views} показов, ${entry.clicks} кликов`);
  }
}
```

---

## Медиакампании

### getAdvCount()

Возвращает количество медиакампаний.

```typescript
async getAdvCount(): Promise<AdvCountResponse>

type AdvCountResponse = {
  all?: number;
  adverts?: {
    type?: number;
    status?: number;
    count?: number;
  };
};
```

**Базовый URL**: `https://advert-media-api.wildberries.ru`
**Лимит запросов**: 10 запр/сек (интервал 100мс)

---

### getAdvAdverts()

Возвращает список медиакампаний.

```typescript
async getAdvAdverts(options?: GetAdvAdvertsParams): Promise<AdvAdvertItem[]>

type GetAdvAdvertsParams = {
  status?: number;
  type?: number;
  limit?: number;
  offset?: number;
  order?: string;
  direction?: string;
};

type AdvAdvertItem = {
  advertId?: number;
  name?: string;
  brand?: string;
  type?: number;
  status?: number;
  createTime?: string;
  endTime?: string;
};
```

---

### getAdvAdvert()

Возвращает детальную информацию о медиакампании.

```typescript
async getAdvAdvert(options?: AdvIdParams): Promise<AdvAdvertResponse>

type AdvIdParams = { id: number };
type AdvAdvertResponse = {
  advertId?: number;
  name?: string;
  brand?: string;
  type?: number;
  status?: number;
  createTime?: string;
  extended?: {
    expenses?: number;
    budget?: number;
    // ...и другие поля
  };
  items?: {
    id?: number;
    name?: string;
    status?: number;
    budget?: number;
    cpm?: number;
    // ...и другие поля
  }[];
};
```

Тип ответа приведён сокращённо; полный состав полей `extended` и `items` — в [сгенерированном справочнике](/api/classes/PromotionModule).

---

## Календарь акций

### getCalendarPromotions()

Возвращает список акций WB.

```typescript
async getCalendarPromotions(options?: {
  startDateTime: string;   // Начало периода, формат YYYY-MM-DDTHH:MM:SSZ
  endDateTime: string;     // Конец периода, формат YYYY-MM-DDTHH:MM:SSZ
  allPromo: boolean;       // false — только доступные для участия акции, true — все акции
  limit?: number;          // Количество акций в ответе, от 1 до 1000
  offset?: number;         // Сколько акций пропустить
}): Promise<{
  data?: {
    promotions: {
      id: number;                 // ID акции
      name: string;               // Название акции
      startDateTime: string;      // Начало акции
      endDateTime: string;        // Конец акции
      type: 'regular' | 'auto';   // Тип акции
    }[];
  };
}>
```

Типы SDK: `GetCalendarPromotionsParams` (параметры), `PromotionsListResponse` (ответ), `PromotionsListResponseData` (поле `data`) и `PromotionItem` (акция). В релизе после 7.0.0 они импортируются из корня пакета.

::: warning Появится в релизе после 7.0.0
Типизированный ответ появится в релизе после 7.0.0. В версии 7.0.0 `getCalendarPromotions()` возвращает `Promise<unknown>` — результат нужно сужать вручную.
:::

**Базовый URL**: `https://dp-calendar-api.wildberries.ru`
**Лимит запросов**: 10 запр/6с (интервал 600мс)

**Пример**:
```typescript
const list = await sdk.promotion.getCalendarPromotions({
  startDateTime: '2026-12-01T00:00:00Z',
  endDateTime: '2026-12-31T23:59:59Z',
  allPromo: false
});

for (const promo of list.data?.promotions ?? []) {
  console.log(`${promo.id}: ${promo.name} (${promo.type}), ${promo.startDateTime} — ${promo.endDateTime}`);
}
```

---

### getPromotionsDetails()

В версии 7.0.0 поле `promotionIDs` принимает только строку (например, `{ promotionIDs: '1854' }`), а метод возвращает `Promise<unknown>`. Поддержка массива и типизированный ответ из примера ниже появятся в релизе после 7.0.0.

Возвращает подробности акций. WB требует от 1 до 100 уникальных целых ID. Передавайте массив, чтобы SDK повторил ключ `promotionIDs` для каждого ID. Для совместимости сохранены вызовы без аргументов и со строкой. Строка уходит одним значением, разбор по запятым на стороне WB не подтверждён. См. [правила кодирования и ограничения](../guides/promotion-advertising.md#получение-деталей-акции).

```typescript
async getPromotionsDetails(options?: GetPromotionsDetailsQuery): Promise<PromotionsDetailsResponse>

type GetPromotionsDetailsQuery = { promotionIDs: string | readonly number[] };
type GetPromotionsDetailsParams = { promotionIDs: string };
interface PromotionsDetailsResponse { data?: PromotionsDetailsResponseData }
interface PromotionsDetailsResponseData { promotions?: PromotionDetailItem[] }

const details = await sdk.promotion.getPromotionsDetails({ promotionIDs: [1854, 1852] });
const ranking = details.data?.promotions?.[0]?.ranging?.[0];
```

В `PromotionDetailItem` все поля необязательны. Поле `type` принимает `regular` или `auto`. Элементы `ranging` имеют тип `PromotionRangingItem` с необязательными полями `condition` (строка), `participationRate` и `boost` (числа).

---

### getPromotionsNomenclatures()

Возвращает товары для обычной акции. Передайте `inAction: true` для участвующих товаров или `false` для доступных к добавлению.

```typescript
async getPromotionsNomenclatures(
  options?: GetPromotionsNomenclaturesParams
): Promise<PromotionsNomenclaturesResponse>

type GetPromotionsNomenclaturesParams = {
  promotionID: number;
  inAction: boolean;
  limit?: number;
  offset?: number;
};
interface PromotionsNomenclaturesResponse { data?: PromotionsNomenclaturesResponseData }
interface PromotionsNomenclaturesResponseData { nomenclatures?: PromotionsGoodsList[] }
interface PromotionsGoodsList {
  id?: number;             // Артикул WB
  inAction?: boolean;
  price?: number;
  currencyCode?: string;
  planPrice?: number;
  discount?: number;
  planDiscount?: number;
}
```

В версии 7.0.0 оба метода возвращают `Promise<unknown>`. В релизе после 7.0.0 все типы из этих двух разделов импортируются из корня пакета. При обновлении удалите приведения к локальным типам ответов. Несовместимое приведение может вызвать TS2352.

---

### createPromotionsUpload()

Устаревший вызов `createPromotionsUpload(): Promise<unknown>` сохранён для совместимости с 7.0.0. Без аргументов он отправляет пустой POST. WB требует тело запроса для добавления товаров. Если JavaScript-код передаёт тело устаревшему методу, SDK отправляет его без изменений. Это может изменить цены. Перейдите на [uploadPromotionProducts](#uploadpromotionproducts).

### uploadPromotionProducts()

Создаёт задание на загрузку товаров в акцию. Тело запроса отправляется в WB без изменений.

```typescript
async uploadPromotionProducts(data: {
  data: {
    promotionID: number;      // ID акции (не меньше 1)
    uploadNow?: boolean;      // true — установить скидку сейчас, false — в момент старта акции
    nomenclatures: number[];  // Артикулы WB: от 1 до 1000 уникальных значений
  };
}): Promise<{
  data?: {
    alreadyExists?: boolean;  // Загрузка с такими данными уже существует
    uploadID?: number;        // ID загрузки
  };
}>
```

Типы SDK: `PromotionSupplierTaskRequest` (тело), `PromotionSupplierTaskRequestData` (поле `data` тела), `PromotionUploadResponse` (ответ) и `PromotionUploadResponseData` (поле `data` ответа). В релизе после 7.0.0 они импортируются из корня пакета: `import type { PromotionSupplierTaskRequest } from 'daytona-wildberries-typescript-sdk'`.

::: warning Появится в релизе после 7.0.0
В 7.x передавайте тело в `uploadPromotionProducts(data)`. При переходе на отдельную ветку 8.x используйте `createPromotionsUpload(data)` с тем же обязательным телом.

В 7.x оба метода используют общий лимит календаря. По умолчанию после отправки SDK не повторяет запись при ответе 5xx или сетевом сбое. Включайте `retryConfig.retryWrites`, только если повторная запись безопасна. При HTTP 429 повтор возможен независимо от этой настройки.
:::

```typescript
const upload = await sdk.promotion.uploadPromotionProducts({
  data: {
    promotionID: 1854,
    uploadNow: true,
    nomenclatures: [75632091, 31322455, 642080796],
  },
});

const uploadID = upload.data?.uploadID;
if (uploadID !== undefined) {
  const status = await sdk.products.getHistoryTasks({ uploadID });
  console.log(upload.data?.alreadyExists, status.data?.status);
}
```

- **Метод меняет цены**: акционная скидка применяется к реальным товарам продавца.
- **Неприменим для автоакций** (`type: 'auto'` в ответе `getCalendarPromotions()`).
- `uploadNow` в схеме WB необязателен, значение по умолчанию WB не документирует — передавайте его явно.
- Если отсутствует тело или поле `data`, SDK выбрасывает `TypeError` до отправки. Некорректные значения WB отклоняет с 400/422 (`ValidationError`).
- **Состояние загрузки** проверяется методами раздела «Цены и скидки» модуля `products`: `getHistoryTasks({ uploadID })` — обработанная загрузка, `getBufferTasks({ uploadID })` — загрузка в обработке (скидки календаря акций, которые применятся только в момент старта акции); ошибки по отдельным товарам — `getGoodsTask()` и `getBufferGoodsTask()`.

**Базовый URL**: `https://dp-calendar-api.wildberries.ru`
**Лимит запросов**: 10 запр/6с (интервал 600мс), общий для методов календаря акций

---

## Конфигурация

### getV1Config()

Возвращает валюту кабинета продавца, допустимые шаги ставок и минимальные суммы. Прежний метод конфигурации удалён (см. [Удалённые методы](#удалённые-методы)); минимальные ставки по товарам теперь возвращает [`getBidsMinV2()`](#getbidsminv2).

```typescript
async getV1Config(): Promise<{
  currency: string;        // Валюта кабинета продавца (ISO 4217)
  currencyCode: number;    // Код валюты
  cpmStep: number;         // Шаг ставки для CPM-кампаний
  cpcStep: number;         // Шаг ставки для CPC-кампаний
  minTopUp: number;        // Минимальная сумма пополнения бюджета кампании
  minDailyLimit: number;   // Минимальная сумма дневного лимита
  cpcMaxBid?: number;      // Максимальная ставка за клик (CPC)
  cpmMaxBid?: number;      // Максимальная ставка за показ (CPM)
}>
```

Денежные значения указаны в минорных единицах валюты кабинета (0,01 базовой единицы).

**Эндпоинт**: `GET /api/advert/v1/config`
**Лимит запросов**: 1 запр/мин

**Пример**:
```typescript
const config = await sdk.promotion.getV1Config();
console.log(`Валюта: ${config.currency}, шаг CPM-ставки: ${config.cpmStep}`);
```

---

## Остальные методы модуля

Эти методы существуют в модуле, но в справочнике подробно не разобраны. Параметры, типы и примеры — в [сгенерированном справочнике `PromotionModule`](/api/classes/PromotionModule) (на английском) и в [руководстве по рекламе](/ru/guides/promotion-advertising).

**Товары и размещения в кампаниях**:
| Метод | Назначение |
|-------|------------|
| `updateAuctionPlacement(data)` | Изменение мест размещения в кампаниях с ручной ставкой |
| `updateCampaignProducts(data)` | Управление товарами в кампаниях |
| `updateAuctionNm(data)` | Изменение списка карточек товаров в кампаниях |
| `getSupplierSubjects(params?)` | Список предметов продавца |
| `getSupplierNms(subjectIds)` | Список карточек товаров продавца |
| `getBidsRecommendations(params)` | Рекомендуемые ставки для карточек товаров и поисковых кластеров |

**Поисковые кластеры**:
| Метод | Назначение |
|-------|------------|
| `getNormqueryStats(data)` | Статистика поисковых кластеров |
| `getNormqueryStatsV1(data)` | Статистика поисковых кластеров по дням (v1) |
| `getNormqueryList(data)` | Списки активных и неактивных поисковых кластеров |
| `getNormqueryBids(data)` | Список ставок поисковых кластеров |
| `setNormqueryBids(data)` | Установка ставок для поисковых кластеров |
| `postV1NormqueryBids(data)` | Установка ставок для поисковых кластеров в валюте кабинета |
| `deleteNormqueryBids(data)` | Удаление ставок поисковых кластеров |
| `getNormqueryMinus(data)` | Список минус-фраз кампаний (тот же эндпоинт, что у `getMinusPhrases()`) |
| `setNormqueryMinus(data)` | Установка и удаление минус-фраз (тот же эндпоинт, что у `setMinusPhrases()`) |

**CPC-кампании: дневные лимиты, автобиддер, позиции**:
| Метод | Назначение |
|-------|------------|
| `getV0DailyLimits(advertIds)` | Настройки дневных лимитов CPC-кампаний |
| `putV0DailyLimits(data)` | Установка дневных лимитов CPC-кампаний |
| `getAutobidSettings(advertIds)` | Настройки автобиддера CPC-кампаний |
| `manageAutobidder(data)` | Настройка автобиддера CPC-кампаний |
| `getV0Positions(options)` | Позиции в поисковой выдаче |

**Статистика медиакампаний**:
| Метод | Назначение |
|-------|------------|
| `getMediaCampaignsStats(data, options?)` | Статистика WB Медиа по кампаниям |
| `getMediaGroupsStats(data, options?)` | Статистика WB Медиа по группам |
| `getMediaCreativesStats(data, options?)` | Статистика WB Медиа по креативам |
| `createAdvStat(data)` | Статистика медиакампаний. **Устарел** — WB отключает `POST /adv/v1/stats` 2027-02-15, используйте методы `getMedia*Stats()` |

**Рекомендации товаров в карточке**:
| Метод | Назначение |
|-------|------------|
| `getRecommendationsList(data)` | Список рекомендаций продавца |
| `setRecommendations(data)` | Установка рекомендаций продавца |

---

## Удалённые методы

Методы из этой таблицы **удалены из SDK** и больше не вызываются: обращение к ним — ошибка компиляции TypeScript. Таблица оставлена как история для тех, кто переносит старый код.

| Удалённый метод | Удалён в | Что использовать |
|-----------------|----------|------------------|
| `getPromotionCount()` | v3.0.0 | `getCampaignCount()` |
| `createPromotionAdvert()` | v3.0.0 | `getAdvertsV3()` |
| `createSeacatSaveAd()` | v3.0.0 | `createCampaign()` |
| `createBidsMin()` | v3.0.0 | `getBidsMinV2()` |
| `getAdvStart()` | v3.0.0 | `startCampaign(id)` |
| `getAdvPause()` | v3.0.0 | `pauseCampaign(id)` |
| `updateAdvBid()` | v3.0.0 | `updateBids()` — ставки в копейках |
| `getSearchSetPlus()` | v3.0.0 | Замены нет |
| `createSearchSetPlu()` | v3.0.0 | Замены нет |
| `createSearchSetExcluded()` | v3.0.0 | `setMinusPhrases()` |
| `getStatWords()` | v3.0.0 | `getSearchClusterStats()` |
| `getAutoStatWords()` | v3.0.0 | `getSearchClusterStats()` |
| `getAdvConfig()` | v3.0.0 | `getV1Config()`; минимальные ставки — `getBidsMinV2()` |
| `getAuctionAdverts()` | v4.0.0 | `getAdvertsV3()` |
| `updateAuctionBid()` | v4.0.0 | `updateBids()` — ставки в копейках |
| `createAutoSetExcluded()` | v4.0.0 | `setMinusPhrases()` |
| `getStatsKeywords()` | v4.0.0 | `getSearchClusterStats()`; сводная статистика кампаний — `getAdvV4Fullstats()` |
| `getAdvBudget()` | v7.0.0 | `postV2Budget()` |

Подробности переноса: [руководство по миграции на v3.0](/ru/guides/migration-v3) и [руководство по миграции на v4.0.0](/guides/migration-v4) (на английском).

---

## Обработка ошибок

Все методы могут выбрасывать следующие ошибки:

```typescript
import {
  AuthenticationError,
  RateLimitError,
  ValidationError,
  NetworkError
} from 'daytona-wildberries-typescript-sdk';

try {
  await sdk.promotion.startCampaign(12345);
} catch (error) {
  if (error instanceof AuthenticationError) {
    // Неверный API ключ или недостаточно прав
  }
  if (error instanceof RateLimitError) {
    // Слишком много запросов, подождите error.retryAfter мс
  }
  if (error instanceof ValidationError) {
    // Неверные параметры или состояние кампании
  }
  if (error instanceof NetworkError) {
    // Проблема с сетевым подключением
  }
}
```

Методы, изменяющие кампанию (`startCampaign()`, `pauseCampaign()`, `getAdvStop()`, `getAdvDelete()`, `createAdvRename()`, `setMinusPhrases()`), дополнительно выбрасывают `PromotionMutationError`, если ответ 2xx сообщает об отклонённых элементах. `updateBids()` выбрасывает `BidOutOfRangeError`, если ставка вне допустимого диапазона. Оба класса экспортируются из корня пакета.

---

## Справочник статусов кампаний

| Код | Название | Описание |
|-----|----------|----------|
| `-1` | Удаляется | Кампания в процессе удаления (3-10 мин) |
| `4` | Готова | Готова к запуску |
| `7` | Завершена | Кампания завершена |
| `8` | Отменена | Кампания отменена |
| `9` | Активна | Кампания работает |
| `11` | На паузе | Кампания приостановлена |

---

## Сводка лимитов запросов

| Категория | Лимит |
|-----------|-------|
| Списки и детали кампаний, управление кампаниями, ставки, минус-фразы | 5 запр/сек |
| Статистика кампаний (`getAdvV4Fullstats()`, `getAdvFullstats()`) | 3 запр/мин |
| Статистика поисковых кластеров | 10 запр/мин |
| Создание кампаний | 5 запр/мин |
| Минимальные ставки (`getBidsMinV2()`) | 20 запр/мин |
| Баланс, пополнение бюджета, история затрат и пополнений | 1 запр/сек |
| Бюджеты кампаний (`postV2Budget()`) | 20 запр/мин |
| Конфигурация | 1 запр/мин |
| Медиакампании | 10 запр/сек |
| Календарь акций | 10 запр/6с |

---

## См. также

- [Руководство по рекламе](/ru/guides/promotion-advertising) - Примеры использования
- [Обработка ошибок](/api/classes/WBAPIError) - Справочник классов ошибок
- [Конфигурация SDK](/api/interfaces/SDKConfig) - Параметры настройки SDK

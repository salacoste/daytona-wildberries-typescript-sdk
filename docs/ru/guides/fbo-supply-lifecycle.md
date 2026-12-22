---
title: 'Жизненный цикл поставки FBO (руководство разработчика)'
description: 'Руководство по жизненному циклу поставки FBO, точное по коду: методы поставок в ordersFBS, модель статусов, проверки маркировки и рецепт сверки приёмки.'
layout: doc
---

# Жизненный цикл поставки FBO — руководство разработчика

Аудитория: команды, автоматизирующие поставки FBO (Fulfilled By Operator) через Wildberries SDK.
Проверено по `main` SDK (v4.1.0). Каждая сигнатура метода, тип и заметка о лимитах запросов ниже
прочитаны напрямую из исходников (`src/modules/orders-fbs/index.ts`, `src/modules/reports/index.ts`,
`src/modules/finances/index.ts` и соответствующих `*.types.ts`).

## Содержание

1. [Обзор](#_1-обзор)
2. [Модель статусов поставки (важное уточнение)](#_2-модель-статусов-поставки-важное-уточнение)
3. [Список поставок: `supplies()` (и алиас `getSupplies()`)](#_3-список-поставок-supplies-и-алиас-getsupplies)
4. [Справочная таблица методов](#_4-справочная-таблица-методов)
5. [Проверки маркировки (критично для `updateSuppliesDeliver`)](#_5-проверки-маркировки-критично-для-updatesuppliesdeliver)
6. [Приёмка и «акт приёмки» (рецепт сверки)](#_6-приемка-и-«акт-приемки»-рецепт-сверки)
7. [Сводка лимитов запросов](#_7-сводка-лимитов-запросов)
8. [Пример от начала до конца](#_8-пример-от-начала-до-конца)
9. [Связанные материалы](#_9-связанные-материалы)

---

## 1. Обзор

Жизненный цикл поставки FBO реализован целиком в **`sdk.ordersFBS`** и обращается к
`marketplace-api.wildberries.ru/api/v3/supplies/*` (плюс `…/api/marketplace/v3/supplies/*` для
массового прикрепления заказов и поиска по ID заказа). Все методы, упомянутые в этом руководстве,
находятся в [`OrdersFBSModule`](/api/classes/OrdersFbsModule) — полную поверхность смотрите на
странице [модуля Orders FBS](/modules/orders-fbs).

> **НЕ используйте `sdk.ordersFBW` для этого жизненного цикла.** `ordersFBW` — другая, legacy-поверхность
> «DBW»: она использует **числовые** ID поставок и предоставляет `deliverBulk(orderIds: number[])`,
> который работает с ID **заказов**, а не поставок. Описанный здесь жизненный цикл TRBX / Пропуск /
> Доставка в `ordersFBW` не существует. Если вы тянетесь к `ordersFBW` — вы не в том модуле.

Поставка — это именованный контейнер, который вы отгружаете на склад WB. Вы создаёте её,
прикрепляете к ней задания на сборку (заказы), опционально управляете коробами (TRBX) и пропуском на
склад (пропуск), передаёте её в доставку, а позже сверяете, что WB фактически принял. В разделах ниже
каждый шаг разобран с точными сигнатурами, которые SDK поставляет сегодня.

---

## 2. Модель статусов поставки (важное уточнение)

Распространённое (но неверное) допущение — что у поставки есть строковый enum статуса, например
`DRAFT → NEW → ACTIVE → SHIPPED → DELIVERED → CLOSED`. **API поставок WB v3 не предоставляет поля
`status` на уровне поставки.** Такого enum у сущности `Supply` нет.

Жизненный цикл **бинарный и отмечен временными метками**, он выражается через `done: boolean` и
метки времени:

```ts
// src/types/orders-fbs.types.ts:536
export interface Supply {
  /** Supply ID (e.g. "WB-GI-1234") */
  id?: string;
  /** Whether the supply is closed: false = open/active, true = closed/delivered */
  done?: boolean;
  /** Supply creation date (RFC3339) */
  createdAt?: string;
  /** Supply closing date (RFC3339) — set when delivered/closed */
  closedAt?: string;
  /** Supply scan date (RFC3339) — scanned at warehouse */
  scanDt?: string;
  /** Supply name */
  name?: string;
  /** Cargo type: 0 = unset, 1 = small, 2 = oversized, 3 = large */
  cargoType?: 0 | 1 | 2 | 3;
  /** Cross-border type: 0 = not cross-border, 1 = cross-border, null = unset */
  crossBorderType?: 0 | 1 | null;
  /** Destination warehouse ID; null if not specified */
  destinationOfficeId?: number;
  /** Whether this supply contains B2B orders. First order sets the flag; since
   *  2026-03-19, mixing B2B and non-B2B orders in one supply is rejected. */
  isB2b?: boolean;
  /** Whether you can dispatch the order to a pickup point (PVZ) */
  isPickupPointShipmentAllowed?: boolean;
  /** ID of the recommended warehouse for acceptance (Moscow & MO); 0 if not determined */
  recommendedWhId?: number;
}
```

### Фактический жизненный цикл поставки

1. `createSupply({ name })` → `done: false`, `createdAt` заполнен.
2. Прикрепите заказы через `addOrdersToSupply(supplyId, { orders })` → тип груза фиксируется по
   первому заказу; флаг B2B фиксируется (смешивать B2B и не-B2B заказы в одной поставке нельзя с
   2026-03-19).
3. `updateSuppliesDeliver(supplyId)` → `done: true`, `closedAt` заполнен, **все задания на сборку в
   поставке переходят в `complete`**. Это финальный переход «открыта → закрыта»; добавлять новые
   задания после него нельзя.

### Детальный статус живёт на уровне задания на сборку

Статус каждого задания получается из `getOrderStatuses({ orders })`, который возвращает
`OrderSupplierStatus` (и системный для WB `OrderWbStatus`):

```ts
// src/types/orders-fbs.types.ts:15-40
export type OrderSupplierStatus = 'new' | 'confirm' | 'complete' | 'cancel';
export type OrderWbStatus =
  | 'waiting' | 'sorted' | 'sold' | 'canceled' | 'canceled_by_client'
  | 'declined_by_client' | 'defect' | 'ready_for_pickup' | 'postponed_delivery'
  | 'accepted_by_carrier' | 'sent_to_carrier' | 'delivering_by_carrier';
```

Для сборочных заданий кросс-бордерных заказов значение `'delivering_by_carrier'` (заказ передан перевозчику,
в пути на склад WB) заменило `'accepted_by_carrier'` / `'sent_to_carrier'` — новость WB от
2026-12-21. Два старых значения по-прежнему возвращаются для заказов, созданных до 2026-11-12,
поэтому обрабатывайте все три; не ветвитесь только по старым значениям.

Стройте любые предусловия «машины состояний» из **статусов заказов + `Supply.done`**, а не из enum на
уровне поставки. Например, «эта поставка полностью собрана и готова к передаче в доставку» =
`Supply.done === false` И каждое задание, возвращённое `getSupplyOrderIds(supplyId)` →
`getOrderStatuses`, имеет `supplierStatus === 'confirm'`.

---

## 3. Список поставок: `supplies()` (и алиас `getSupplies()`)

Поставляемый метод списка выглядит так:

```ts
// src/modules/orders-fbs/index.ts:639
sdk.ordersFBS.supplies(options?: GetSuppliesParams): Promise<SuppliesResponse>
// GET https://marketplace-api.wildberries.ru/api/v3/supplies
```

Параметры запроса построены **на курсоре**, а не на статусе/дате:

```ts
// src/types/orders-fbs.types.ts:184
export interface GetSuppliesParams {
  /** Maximum number of items to return */
  limit: number;
  /** Pagination cursor; set to 0 for the first request */
  next: number;
  [key: string]: unknown;
}

export interface SuppliesResponse {
  /** Pagination cursor for the next page (absent/undefined when exhausted) */
  next?: number;
  /** List of supplies */
  supplies?: Supply[];
}
```

> **Исправление частого допущения:** у этого эндпоинта **нет фильтров `status`, `dateFrom` или
> `dateTo`**. Вызовы вроде `supplies({ status: 'ACTIVE' })` или `supplies({ dateFrom, dateTo })`
> **не** фильтруют на стороне сервера — эти ключи молча игнорируются (индексная сигнатура их
> допускает, но API WB на них не реагирует).
>
> - **Фильтрация по «статусу» выполняется на клиенте** через `Supply.done`: `ACTIVE` ≈ `done === false`,
>   `CLOSED` ≈ `done === true`.
> - **Фильтрация по дате выполняется на клиенте** по `createdAt` / `closedAt`.

### Цикл получения всех открытых поставок

```ts
// Fetch every *open* supply (the "ACTIVE" set)
let next = 0;
const open: Supply[] = [];
do {
  const page = await sdk.ordersFBS.supplies({ limit: 100, next });
  open.push(...(page.supplies ?? []).filter((s) => s.done === false));
  next = page.next ?? 0;
} while (next);
```

### Замечание об алиасе `getSupplies()`

Для единообразия именования с единственным [`getSupply(supplyId)`](#_4-справочная-таблица-методов)
поставляется тонкий алиас `getSupplies()` для `supplies()` (`src/modules/orders-fbs/index.ts`, рядом
с `supplies()`). Он напрямую делегирует к `supplies()` — тот же эндпоинт, тот же `rateLimitKey`
(`orders-fbs.supplies`), идентичные результаты:

```ts
// identical to sdk.ordersFBS.supplies({ limit, next })
const { supplies } = await sdk.ordersFBS.getSupplies({ limit: 100, next: 0 });
```

Используйте то имя, которое лучше читается в вашем коде; `getSupplies()` повторяет пару
`getSupply()` / `getSupplies()`.

---

## 4. Справочная таблица методов

Все методы ниже находятся в `sdk.ordersFBS`, если не указано иное. Сигнатуры воспроизведены дословно
из `src/modules/orders-fbs/index.ts`.

| Метод | Сигнатура | HTTP / путь | Ключевое предусловие |
|---|---|---|---|
| `supplies` | `(options?: GetSuppliesParams) => Promise<SuppliesResponse>` | `GET /api/v3/supplies` | Пагинация на курсоре (`limit`+`next`); без фильтра по статусу/дате |
| `createSupply` | `(data: SupplyCreateRequest) => Promise<SupplyCreateResponse>` | `POST /api/v3/supplies` | Тело — **только `{ name?: string }`**, без склада/даты/типа. Тип груза наследуется от первого добавленного заказа |
| `getSupply` | `(supplyId: string) => Promise<Supply>` | `GET /api/v3/supplies/{id}` | `supplyId` — строка (например `'WB-GI-1234'`) |
| `deleteSupply` | `(supplyId: string) => Promise<void>` | `DELETE /api/v3/supplies/{id}` | Только если поставка **активна (`done:false`) и не имеет заданий на сборку** |
| `updateSuppliesDeliver` | `(supplyId: string) => Promise<void>` | `PATCH /api/v3/supplies/{id}/deliver` | **Только `supplyId` — без тела запроса.** Закрывает поставку, переводит все задания → `complete`. Бросает `MetaValidationFailError` (409) при невалидной маркировке; **409 стоит 10× лимитного бюджета.** См. [§5](#_5-проверки-маркировки-критично-для-updatesuppliesdeliver) |
| `getSuppliesBarcode` | `(supplyId: string, options?: BarcodeParams) => Promise<BarcodeResponse>` | `GET /api/v3/supplies/{id}/barcode` | Только **после** передачи в доставку |
| `getSuppliesTrbx` | `(supplyId: string) => Promise<TrbxListResponse>` | `GET /api/v3/supplies/{id}/trbx` | Возвращает `{ trbxes: [{ id }] }` |
| `createSuppliesTrbx` | `(supplyId: string, data?: TrbxCreateRequest) => Promise<TrbxCreateResponse>` | `POST /api/v3/supplies/{id}/trbx` | **Только для поставок на ПВЗ** (`isPickupPointShipmentAllowed`), и поставка должна быть открыта |
| `deleteSuppliesTrbx` | `(supplyId: string, data?: TrbxDeleteRequest) => Promise<void>` | `DELETE /api/v3/supplies/{id}/trbx` | Только **во время сборки** (до передачи в доставку) |
| `createTrbxSticker` | `(supplyId: string, options?: BarcodeParams, data?: TrbxStickerRequest) => Promise<{ stickers?: TrbxStickers[] }>` | `POST /api/v3/supplies/{id}/trbx/stickers` | Возвращает QR-этикетки (580×400 px); формат через `options.type` |
| `addOrdersToSupply` | `(supplyId: string, data: AddOrdersToSupplyRequest) => Promise<void>` | `PATCH /api/marketplace/v3/supplies/{id}/orders` | Массовое прикрепление заданий на сборку; `data = { orders: number[] }` |
| `getSupplyOrderIds` | `(supplyId: string) => Promise<SupplyOrderIdsResponse>` | `GET /api/marketplace/v3/supplies/{id}/order-ids` | Возвращает `{ orderIds: number[] }` — заявленный набор для сверки (см. [§6](#_6-приемка-и-«акт-приемки»-рецепт-сверки)) |
| `getOrderStatuses` | `(data: { orders: number[] }) => Promise<OrderStatusResponse>` | `POST /api/v3/orders/status` | Детальный статус по каждому заданию (`OrderSupplierStatus` + `OrderWbStatus`) |
| `getOrdersMetaBulk` | `(data: GetMetaMultiRequest) => Promise<OrdersMetaResponse>` | `POST /api/marketplace/v3/orders/meta` | Не более 100 ID заказов; **предварительная проверка маркировки** перед `updateSuppliesDeliver` |
| `getOrdersReshipment` | `() => Promise<ReshipmentResponse>` | `GET /api/v3/supplies/orders/reshipment` | Задания, требующие доотправки (просканированы на приёмке, но с непросканированными товарами) |
| `createPass` | `(data: PassCreateRequest) => Promise<PassCreateResponse>` | `POST /api/v3/passes` | Пропуск на посещение склада; **не зависит ни от какой поставки**. Действует 48 ч |
| `updatePass` | `(passId: number, data: PassCreateRequest) => Promise<void>` | `PUT /api/v3/passes/{passId}` | Длина ФИО 6–100; номер авто — только буквы и цифры |
| `deletePass` | `(passId: number) => Promise<void>` | `DELETE /api/v3/passes/{passId}` | — |
| `passes` | `() => Promise<Pass[]>` | `GET /api/v3/passes` | Список всех пропусков продавца |
| `getPassesOffices` | `() => Promise<PassOffice[]>` | `GET /api/v3/passes/offices` | Склады, для которых нужен пропуск (периодически пересинхронизируйте) |

Все тела запросов и ответов, упомянутые выше, имеют в SDK опциональные поля:

```ts
export interface SupplyCreateRequest { name?: string; }      // :134
export interface SupplyCreateResponse { id?: string; }       // :392
export interface AddOrdersToSupplyRequest { orders: number[]; } // :140
export interface SupplyOrderIdsResponse { orderIds?: number[]; } // :412
export interface GetMetaMultiRequest { orders: number[]; }   // :202  (max 100)
```

---

## 5. Проверки маркировки (критично для `updateSuppliesDeliver`)

Именно в `updateSuppliesDeliver` (передача в доставку) WB проверяет обязательные метаданные
маркировки. Согласно поставляемому JSDoc (`src/modules/orders-fbs/index.ts:727-798`), на стороне
сервера применяются следующие проверки:

| Проверка | Применяется с |
|---|---|
| Валидация IMEI | 2026-03-31 |
| Валидация UIN | 2026-04-07 |
| Код маркировки для заказов **B2B** | 2026-04-09 |
| Коды маркировки **B2C «Честный Знак»** (разделитель GS `0x1D` + крипто-хвост) | 2026-06-03 |

При ошибке SDK бросает типизированный **`MetaValidationFailError`** (HTTP **409**) с массивом
`metaDetails[]`. У каждого `metaDetail` есть `{ key, value, decision }`, где `decision` — одно из
значений `filled | optional | required | invalid`.

> **⚠️ Штраф к лимитам запросов:** каждый ответ 409 засчитывается как **10 запросов** против вашего
> лимитного бюджета поставок/заказов FBS. Предварительная проверка — не просто гигиена, она
> защищает бюджет.

### Паттерн A — предварительная проверка через `getOrdersMetaBulk` (дёшево, без штрафа 10x)

Проверяйте до передачи в доставку; вызывайте `updateSuppliesDeliver`, только если ничего не имеет
статус `required`/`invalid`.

```ts
import { MetaValidationFailError } from 'daytona-wildberries-typescript-sdk';

const orderIds = (await sdk.ordersFBS.getSupplyOrderIds('WB-GI-1234')).orderIds ?? [];
const meta = await sdk.ordersFBS.getOrdersMetaBulk({ orders: orderIds });

const blocking = (meta.orders ?? []).flatMap((o) =>
  (o.metaDetails ?? []).filter((d) => d.decision === 'required' || d.decision === 'invalid'),
);

if (blocking.length) {
  console.log('Fix metadata before delivering:', blocking.map((d) => d.key));
} else {
  await sdk.ordersFBS.updateSuppliesDeliver('WB-GI-1234'); // safe to close
}
```

### Паттерн B — типизированный catch (если сначала передаёте в доставку и реагируете потом)

```ts
import { MetaValidationFailError } from 'daytona-wildberries-typescript-sdk';

try {
  await sdk.ordersFBS.updateSuppliesDeliver('WB-GI-1234');
} catch (err) {
  if (err instanceof MetaValidationFailError) {
    err.metaDetails.forEach((d) => console.log(d.key, d.value, d.decision));
  }
  throw err;
}
```

Полная история о кодах маркировки (разделители GS1, крипто-хвосты, прикрепление IMEI/UIN/GTIN) — в
[руководстве по проверке кодов маркировки FBS](/ru/guides/fbs-marking-code-validation).

---

## 6. Приёмка и «акт приёмки» (рецепт сверки)

Этот раздел отвечает на повторяющийся вопрос: *«Это `reports.acceptanceReport` — акт приёмки
FBO (акт приёмки / расхождения)?»* — **Нет.** Будьте точны в том, чем является каждый отчёт.

### 6.1 `reports.acceptanceReport` = «Платная приёмка», а НЕ акт приёмки

`sdk.reports.acceptanceReport` (`src/modules/reports/index.ts:268`) формирует WB **«Отчёт о платной
приёмке»**, согласно его JSDoc и тегу OpenAPI `Platnaya-priyomka`. Это **не** отчёт кабинета
«акт приёмки / расхождения» (собрано против принятого).

Это поток из **асинхронной задачи** из трёх методов:

```ts
// 1. Create the report task
const task = await sdk.reports.acceptanceReport({
  dateFrom: '2026-07-01',
  dateTo: '2026-07-31',
});  // → CreateTaskResponse  ({ data: { task_id } })

// 2. Poll status until done
const status = await sdk.reports.getAcceptanceReportTaskStatus(task.data!.task_id!);
// status.data?.status === 'done'

// 3. Download rows
const rows = await sdk.reports.downloadAcceptanceReport(task.data!.task_id!);
// → AcceptanceReportDownloadItem[]
```

**Параметры и лимиты:**

- `dateFrom` + `dateTo` — **оба обязательны**, окно не более 31 дня.
- **Нет фильтра `supplyId`** — фильтруйте на клиенте после загрузки (см. рецепт ниже).
- Лимит запросов: **1 запрос в минуту** (самый жёсткий в этой области — ставьте вызовы в очередь и
  разносите их по времени).

**Колонки** (`AcceptanceReportDownloadItem`, `src/types/reports.types.ts:664`):

```ts
export interface AcceptanceReportDownloadItem {
  count?: number;          // количество (accepted quantity)
  giCreateDate?: string;   // дата создания приёмки
  incomeId?: number;       // ID поставки  (← your supply correlation key)
  nmID?: number;           // артикул WB
  shkCreateDate?: string;  // дата создания ШК
  subjectName?: string;    // предмет
  total?: number;          // сумма
}
```

В этом отчёте **нет** дельт «заявлено против принято» и статусов заказов. Эти колонки относятся к
отчёту «акт приёмки / расхождения», для которого в SDK нет обёртки (см. §6.3).

### 6.2 `finances.getSalesReportsDetailed()` = отчёт реализации (финансовая сверка)

`sdk.finances.getSalesReportsDetailed()` (`src/modules/finances/index.ts:251`) — это **отчёт
реализации** (детализация к отчёту реализации, v1), замена удалённого v5 `reportDetailByPeriod`.
Это поверхность **финансовой** сверки, около 70 полей на строку, включающая ключ корреляции поставки
`giId` (ID поставки), `nmId` и `quantity`:

```ts
// POST https://finance-api.wildberries.ru/api/finance/v1/sales-reports/detailed
const rows = await sdk.finances.getSalesReportsDetailed({
  dateFrom: '2026-07-01',
  dateTo: '2026-07-31',
  limit: 100000,
  rrdId: 0,
  fields: ['giId', 'nmId', 'quantity', 'forPay', 'retailAmount'],
});
```

Используйте его для сверки **денег** по поставке (`giId`) + артикулу (`nmId`) + количеству. Требуется
токен **Personal или Service** (не Basic/Test). Лимит запросов: 1 запрос в минуту.

### 6.3 В SDK НЕТ публичного эндпоинта для отдельного отчёта «акт приёмки / расхождения»

Сейчас в SDK **нет метода** для отчёта кабинета «акт приёмки / расхождения» (дельта
«заявлено против принято» на нм, «Исправить заказ»). Этот эндпоинт — известный пробел, ожидающий
исследования на стороне WB. Пока его нет, стройте сверку **на клиенте** из примитивов, которые
существуют.

### 6.4 Рецепт клиентской сверки (заявлено против принято на поставку)

Стратегия:

- **Заявлено** = сумма количеств по заказам поставки, из `getSupplyOrderIds(supplyId)` →
  `orders()`/`getOrderStatuses()` (количества в заказах).
- **Принято** = сумма `count` из строк `downloadAcceptanceReport`, где `incomeId === supplyId`,
  сгруппированная по `nmID`.
- **Дельта** = заявлено − принято (положительная = недопринято / расхождение).

> **Вспомогательная функция SDK (v4.2.0):** дельта по каждому `nmId` поставляется как
> `reconcileAcceptanceDelta()` — передайте ей `{ declared: Map<nmId, qty>, accepted:
> AcceptanceReportDownloadItem[] }`, и она вернёт `{ items: [{ nmId, declared, accepted, delta,
> hasDiscrepancy }], totalDeclared, totalAccepted, totalDelta, discrepancyCount }`. Рецепт ниже
> показывает оркестрацию загрузки; его карты `declaredByNm` / `acceptedByNm` можно передать
> функции напрямую вместо ручного вычисления дельты.

```ts
import type { Supply } from 'daytona-wildberries-typescript-sdk';

interface ReconciliationRow {
  nmID: number;
  declaredQty: number;
  acceptedQty: number;
  delta: number; // declared - accepted
}

async function reconcileSupply(
  sdk: import('daytona-wildberries-typescript-sdk').WildberriesSDK,
  supplyId: string,
  dateFrom: string,   // window must cover when the supply was accepted
  dateTo: string,
): Promise<ReconciliationRow[]> {
  // 1. DECLARED: order IDs in the supply → their quantities (via orders() lookup).
  //    Map order -> article/qty from the assembly-task list within the supply's window.
  const { orderIds } = await sdk.ordersFBS.getSupplyOrderIds(supplyId);
  const declaredByNm = new Map<number, number>();
  for await (const qtyByNm of lookupOrderQuantities(sdk, orderIds ?? [])) {
    for (const [nm, qty] of qtyByNm) {
      declaredByNm.set(nm, (declaredByNm.get(nm) ?? 0) + qty);
    }
  }
  // (lookupOrderQuantities resolves each orderId -> { nmID, quantity } via sdk.ordersFBS.orders()
  //  and/or getOrderStatuses(); implemented by the caller against their catalog mapping.)

  // 2. ACCEPTED: paid-acceptance report rows for THIS supply (client-side filter on incomeId).
  const task = await sdk.reports.acceptanceReport({ dateFrom, dateTo });
  await sdk.reports.getAcceptanceReportTaskStatus(task.data!.task_id!); // poll to 'done'
  const rows = await sdk.reports.downloadAcceptanceReport(task.data!.task_id!);

  const acceptedByNm = new Map<number, number>();
  for (const r of rows) {
    if (String(r.incomeId) === String(supplyId) && r.nmID != null) {
      acceptedByNm.set(r.nmID, (acceptedByNm.get(r.nmID) ?? 0) + (r.count ?? 0));
    }
  }

  // 3. DELTA per nm
  const nmIds = new Set<number>([...declaredByNm.keys(), ...acceptedByNm.keys()]);
  return [...nmIds].map((nmID) => {
    const declaredQty = declaredByNm.get(nmID) ?? 0;
    const acceptedQty = acceptedByNm.get(nmID) ?? 0;
    return { nmID, declaredQty, acceptedQty, delta: declaredQty - acceptedQty };
  });
}
```

> **Оговорки:** (a) у `acceptanceReport` нет фильтра `supplyId`, а лимит — 1 запрос в минуту, поэтому
> при большом количестве поставок группируйте их по временному окну и кешируйте загрузки.
> (b) `incomeId` в типе — `number`, но сравнивайте его как строку со строковым `supplyId`, чтобы
> избежать сюрпризов с основанием системы счисления. (c) Отчёт о платной приёмке охватывает только
> товары, прошедшие приёмку; для **финансовой** сверки используйте `getSalesReportsDetailed`
> с ключом `giId`.

---

## 7. Сводка лимитов запросов

Лимиты запросов подключены к каждому методу через `rateLimitKey`. Значения ниже взяты из блока
`description_limit` в JSDoc каждого метода; там, где спецификация WB не содержит таблицы,
ориентируйтесь на JSDoc метода.

| Метод(ы) | Лимит | Примечания |
|---|---|---|
| `reports.acceptanceReport` | **1 запрос / 1 мин**, всплеск 1 | Самый жёсткий в жизненном цикле — разносите вызовы; рассмотрите очередь 1 запрос в минуту |
| `reports.getAcceptanceReportTaskStatus` | см. JSDoc метода | Эндпоинт опроса |
| `reports.downloadAcceptanceReport` | см. JSDoc метода | Одна загрузка на завершённую задачу |
| `finances.getSalesReportsDetailed` | 1 запрос / 1 мин, всплеск 1 | Только токен Personal/Service |
| `updateSuppliesDeliver` | см. JSDoc метода | **Ошибки маркировки 409 засчитываются как 10×** против бюджета |
| `getOrdersMetaBulk` | см. JSDoc метода | Не более 100 ID заказов на вызов |
| `supplies` / `getSupply` / `getSupplyOrderIds` / `getOrderStatuses` | см. JSDoc метода | Чтение |
| `createSupply` / `addOrdersToSupply` / `createSuppliesTrbx` / `deleteSuppliesTrbx` / `createTrbxSticker` / `deleteSupply` | см. JSDoc метода | Запись |
| `createPass` / `updatePass` / `deletePass` / `passes` / `getPassesOffices` | см. JSDoc метода | Управление пропусками |

> Если сомневаетесь — читайте блок `description_limit` в JSDoc каждого метода в
> [`OrdersFBSModule`](/api/classes/OrdersFbsModule): это источник истины.

---

## 8. Пример от начала до конца

Один сценарий с реалистичными ID и проверенными сигнатурами. Предполагается поставка на ПВЗ
с заказами, имеющими отношение к маркировке.

```ts
import {
  WildberriesSDK,
  MetaValidationFailError,
  RateLimitError,
} from 'daytona-wildberries-typescript-sdk';

async function fboSupplyE2E(sdk: WildberriesSDK) {
  // 1) Create the supply (name only — no warehouse/date/type).
  const { id: supplyId } = (await sdk.ordersFBS.createSupply({ name: 'FBO-2026-08-09-A' }))!;
  // e.g. supplyId === 'WB-GI-1234'

  // 2) Attach assembly tasks (orders) to the supply.
  const orderIds = [5012345, 5012346, 5012347];
  await sdk.ordersFBS.addOrdersToSupply(supplyId!, { orders: orderIds });

  // 3) PVZ supplies only: create boxes (TRBX).
  const { trbxIds } = (await sdk.ordersFBS.createSuppliesTrbx(supplyId!, { amount: 2 }))!;

  // 4) Print box stickers (QR, 580x400 png).
  const stickers = await sdk.ordersFBS.createTrbxSticker(
    supplyId!,
    { type: 'png' },
    { trbxIds: trbxIds ?? [] },
  );

  // 5) (Optional) warehouse pass — independent of the supply.
  const { id: passId } = (await sdk.ordersFBS.createPass({
    firstName: 'Ivan',
    lastName: 'Petrov',
    carModel: 'GAZelle',
    carNumber: 'A123BC77',
    officeId: 1,
  }))!;

  // 6) PRE-FLIGHT marking validation (cheap; avoids the 10x 409 penalty).
  const meta = await sdk.ordersFBS.getOrdersMetaBulk({ orders: orderIds });
  const blocking = (meta.orders ?? []).flatMap((o) =>
    (o.metaDetails ?? []).filter((d) => d.decision === 'required' || d.decision === 'invalid'),
  );
  if (blocking.length) {
    throw new Error(`Fix marking metadata before deliver: ${JSON.stringify(blocking)}`);
  }

  // 7) Transfer to delivery — supplyId only, NO body. Closes supply; tasks -> complete.
  try {
    await sdk.ordersFBS.updateSuppliesDeliver(supplyId!);
  } catch (err) {
    if (err instanceof MetaValidationFailError) {
      console.error('Marking validation failed:', err.metaDetails);
    }
    throw err;
  }

  // 8) Now that the supply is in delivery, fetch its supply QR/barcode.
  const { barcode } = await sdk.ordersFBS.getSuppliesBarcode(supplyId!, { type: 'png' });

  // 9) Later — reconcile accepted vs declared (see §6.4 for the full helper).
  //    acceptanceReport is 1/min, so pick a window that covers acceptance time.
  // const recon = await reconcileSupply(sdk, supplyId!, '2026-08-09', '2026-08-15');
}
```

Замечания по потоку:

- Шаги 1–2 задают тип груза и флаг B2B по первому заказу; смешивать их после этого нельзя.
- Шаг 3 — **только для ПВЗ** (`Supply.isPickupPointShipmentAllowed === true`); пропустите его для
  поставок на склад.
- `getSuppliesBarcode` (шаг 8) валиден только **после** `updateSuppliesDeliver`.
- Оберните всё это в собственный retry/backoff, который **не повторяет** `MetaValidationFailError`
  (409) — сначала исправьте метаданные. Retry-обработчик SDK уже пропускает ошибки аутентификации и
  валидации.

---

## 9. Связанные материалы

- [Справочник API Orders FBS — `OrdersFBSModule`](/api/classes/OrdersFbsModule) — каждый метод поставок, полный JSDoc и таблицы лимитов запросов.
- [Обзор модуля Orders FBS](/modules/orders-fbs) — страница модуля с кратким описанием поверхности FBS.
- [Руководство по проверке кодов маркировки FBS](/ru/guides/fbs-marking-code-validation) — разделители GS, крипто-хвосты, IMEI/UIN/GTIN и обработка `MetaValidationFailError`.
- [Миграция на v4](/guides/migration-v4) — что изменилось на границе v4 (методы поставок не менялись с v4.0.0 → v4.1.0).
- [Модуль отчётов](/modules/reports) — `acceptanceReport`, `paidStorage` и паттерн отчётов через асинхронные задачи.
- [Модуль финансов](/modules/finances) — `getSalesReportsDetailed` (отчёт реализации) для финансовой сверки.

# Модуль отчётов

Полное руководство по модулю отчётов (`sdk.reports`): остатки, заказы и продажи, а также асинхронные отчёты об остатках на складах, платной приёмке и платном хранении.

## Обзор

Модуль содержит 25 методов в двух API WB:

- **Statistics API** (`statistics-api.wildberries.ru`) — три синхронных потока данных: остатки, заказы, продажи и возвраты. Данные обновляются раз в 30 минут.
- **Seller Analytics API** (`seller-analytics-api.wildberries.ru`) — отчёты, которые WB формирует по запросу (`создать задание → опросить статус → скачать`), и набор синхронных аналитических отчётов.

| Группа | Методы |
|--------|--------|
| Потоки данных | `getSupplierStocks()`, `getSupplierOrders()`, `getSupplierSales()` |
| Асинхронные отчёты | `warehouseRemains()`, `paidStorage()`, `acceptanceReport()` — у каждого есть метод `…TaskStatus()` и `download…()` |
| Удержания и штрафы | `getAnalyticsAntifraudDetails()`, `getAnalyticsGoodsLabeling()`, `getMeasurementPenalties()`, `getWarehouseMeasurementsV2()`, `getDeductions()` |
| Аналитика продаж | `getBrandShareBrands()`, `getBrandShareParentSubjects()`, `getAnalyticsBrandShare()`, `getAnalyticsRegionSale()` (устарел) |
| Состояние каталога | `getBannedProductsBlocked()`, `getBannedProductsShadowed()` (устарел) |
| Маркировка и возвраты | `createAnalyticsExciseReport()`, `getAnalyticsV1GoodsReturn()` |

> **Поставки.** WB отключил endpoint статистики поставок (`GET /api/v1/supplier/incomes`) 11 марта 2026 года, поэтому в SDK для него нет метода. Для данных о принятых поставках используйте асинхронный отчёт о платной приёмке (`acceptanceReport()`) — см. раздел 5. Это не полная замена: отчёт содержит количества и суммы приёмки по поставкам, а не всю историю поставок старого потока.

---

## Предусловия

- API-ключ с доступом к категории отчётов. Без такого доступа вызов завершается ошибкой `AuthenticationError` (401/403) — той же, что и при неверном ключе.
- Заказы и продажи хранятся **90 дней** с даты заказа; более старые данные недоступны.
- SDK автоматически соблюдает лимиты запросов каждого отчёта: вызов, который превысил бы лимит, ждёт в очереди и затем выполняется. Закладывайте на вызов больше времени, чем занимает один сетевой запрос.

---

## Быстрый старт

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Остатки, изменявшиеся с указанного момента
const stocks = await sdk.reports.getSupplierStocks({ dateFrom: '2026-12-01T00:00:00+03:00' });

// Продажи и возвраты с указанного момента
const sales = await sdk.reports.getSupplierSales({ dateFrom: '2026-12-01T00:00:00+03:00' });

// Асинхронный отчёт: создать задание, затем опросить статус и скачать (см. раздел 3)
const task = await sdk.reports.warehouseRemains({ groupByNm: true });
console.log(`Task created: ${task.data?.taskId}`);
```

---

## 1. Остатки (`getSupplierStocks()`)

Возвращает по одной строке на штрихкод и склад с количеством, доступным для продажи.

| Факт | Значение |
|------|----------|
| Endpoint | `GET /api/v1/supplier/stocks` |
| Обновление | Раз в 30 минут |
| Строк в ответе | До 60 000 — для больших каталогов нужно несколько запросов |
| Лимит запросов | 1 запрос в минуту, всплеск 1 |

```typescript
import type { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
import type { StocksItem } from 'daytona-wildberries-typescript-sdk/reports';

async function getAllStocks(sdk: WildberriesSDK): Promise<StocksItem[]> {
  const all: StocksItem[] = [];
  let dateFrom: string | undefined = '2026-12-01T00:00:00+03:00';
  let pages = 0;

  // Пустой массив означает, что всё уже выгружено
  while (pages < 20) {
    const page = await sdk.reports.getSupplierStocks(dateFrom ? { dateFrom } : undefined);
    if (page.length === 0) break;

    all.push(...page);
    pages++;

    // Следующая страница: полностью передаём обратно lastChangeDate последней строки
    dateFrom = page[page.length - 1].lastChangeDate;
    if (!dateFrom) break;
  }

  return all;
}
```

```typescript
const stocks = await getAllStocks(sdk);

const totalQuantity = stocks.reduce((sum, s) => sum + (s.quantity ?? 0), 0);
console.log(`Строк: ${stocks.length}, доступно к продаже: ${totalQuantity}`);

// Зарезервированный и транзитный остаток учитывается отдельно
for (const s of stocks) {
  console.log(
    `${s.supplierArticle} / ${s.techSize} @ ${s.warehouseName}: ` +
      `свободно ${s.quantity ?? 0}, к клиенту ${s.inWayToClient ?? 0}, ` +
      `от клиента ${s.inWayFromClient ?? 0}, всего ${s.quantityFull ?? 0}`
  );
}
```

Ключевые поля `StocksItem` — все поля необязательные, поэтому при агрегации используйте `??`:

| Поле | Значение |
|------|----------|
| `lastChangeDate` | Когда строка последний раз обновлялась; также курсор `dateFrom` для следующей страницы |
| `quantity` | Единицы, доступные к продаже (можно добавить в корзину) |
| `quantityFull` | Всё, что числится за складом (`quantity` + в пути) |
| `inWayToClient` / `inWayFromClient` | Единицы в пути к клиенту / от клиента |
| `warehouseName`, `nmId`, `barcode`, `supplierArticle`, `techSize` | Идентификаторы |
| `Price`, `Discount` | Цена и скидка продавца строки |

---

## 2. Заказы и продажи (`getSupplierOrders()`, `getSupplierSales()`)

Оба потока имеют одинаковую структуру: 1 строка = 1 заказ = 1 сборочное задание = 1 единица товара.

| Факт | Заказы | Продажи |
|------|--------|---------|
| Endpoint | `GET /api/v1/supplier/orders` | `GET /api/v1/supplier/sales` |
| Обновление | Раз в 30 минут | Раз в 30 минут |
| Хранение | 90 дней | 90 дней |
| Строк в ответе | До 80 000 | До 80 000 |
| Лимит запросов | 1 запрос в минуту, всплеск 1 | 1 запрос в минуту, всплеск 1 |

### Параметр `flag`

| `flag` | С какой датой сравнивается `dateFrom` | Применение |
|--------|----------------------------------------|------------|
| `0` или не указан | `lastChangeDate` | Инкрементальная синхронизация: всё созданное, отменённое и изменённое с прошлого запуска |
| `1` | `date` | Отчётность по дате заказа или продажи |

Если в `dateFrom` не указан часовой пояс, берётся московское время (UTC+3) — передавайте смещение явно.

```typescript
import type { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
import type { OrdersItem } from 'daytona-wildberries-typescript-sdk/reports';

// Инкрементально: заказы, изменившиеся с прошлой синхронизации
const orders: OrdersItem[] = await sdk.reports.getSupplierOrders({
  dateFrom: '2026-12-01T00:00:00+03:00'
});

let cancelled = 0;
const byWarehouse = new Map<string, number>();

for (const order of orders) {
  if (order.isCancel) cancelled++;

  const warehouse = order.warehouseName ?? 'unknown';
  byWarehouse.set(warehouse, (byWarehouse.get(warehouse) ?? 0) + 1);
}

console.log(`Заказов: ${orders.length}, отменено: ${cancelled}`);
for (const [warehouse, count] of byWarehouse) {
  console.log(`  ${warehouse}: ${count}`);
}
```

### Продажи и возвраты

Поток продаж содержит продажи **и** возвраты. Они различаются префиксом `saleID`: `S…` — продажа, `R…` — возврат на склад WB.

```typescript
import type { SalesItem } from 'daytona-wildberries-typescript-sdk/reports';

const sales: SalesItem[] = await sdk.reports.getSupplierSales({
  dateFrom: '2026-12-01T00:00:00+03:00'
});

let salesCount = 0;
let returnsCount = 0;
let totalRevenue = 0;

for (const sale of sales) {
  const isReturn = sale.saleID?.startsWith('R') ?? false;

  if (isReturn) {
    returnsCount++;
  } else {
    salesCount++;
    totalRevenue += sale.forPay ?? 0;
  }
}

console.log(`Продаж: ${salesCount}`);
console.log(`Возвратов: ${returnsCount}`);
console.log(`К перечислению продавцу: ${totalRevenue.toFixed(2)} ₽`);
```

Денежные поля `SalesItem`: `totalPrice` (цена до скидок), `priceWithDisc` (после скидки продавца), `finishedPrice` (цена для покупателя), `forPay` (сумма к перечислению продавцу), `paymentSaleAmount`, `discountPercent`, `spp`.

> **Для новых задач используйте Order Feed.** WB рекомендует вместо обоих потоков реал-тайм `sdk.analytics.getOrderFeed()` — он возвращает заказы и выкупы со статусами, причинами отмены и флагом B2B. `GET /api/v1/supplier/orders` и `/sales` будут отключены в будущем (дата не объявлена).
>
> С 2026-11-09 оба потока показывают отгрузки ОДЦ по РФ под отдельным названием склада `Склад WB СГТ РФ`. `warehouseName` — свободная строка, не сравнивайте её с жёстко заданным списком.

---

## 3. Асинхронные отчёты: создать → опросить → скачать

Три отчёта формируются как фоновое задание. Схема всегда одна:

```text
метод создания({ dateFrom, dateTo })   →  CreateTaskResponse  { data: { taskId } }
get…TaskStatus(taskId)                 →  GetTasksResponse    { data: { id, status } }
download…(taskId)                      →  строки отчёта
```

| Шаг | Методы |
|-----|--------|
| Создание | `warehouseRemains()`, `paidStorage()`, `acceptanceReport()` |
| Статус | `getWarehouseRemainsTaskStatus()`, `getPaidStorageTaskStatus()`, `getAcceptanceReportTaskStatus()` |
| Скачивание | `downloadWarehouseRemainsReport()`, `downloadPaidStorageReport()`, `downloadAcceptanceReport()` |

`ReportTaskStatus` — объединение из пяти значений:

| Статус | Значение |
|--------|----------|
| `new` | Задание в очереди |
| `processing` | WB формирует отчёт |
| `done` | Отчёт готов — скачивайте |
| `canceled` | Задание отменено — создайте новое |
| `purged` | Готовый отчёт удалён до скачивания — создайте новое |

### Переиспользуемый помощник

```typescript
import type { GetTasksResponse, ReportTaskStatus } from 'daytona-wildberries-typescript-sdk';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const FAILED: ReadonlySet<ReportTaskStatus> = new Set<ReportTaskStatus>(['canceled', 'purged']);

async function waitForReport<T>(
  getStatus: () => Promise<GetTasksResponse>,
  download: () => Promise<T>,
  { pollMs = 10_000, maxWaitMs = 10 * 60_000 } = {}
): Promise<T> {
  const deadline = Date.now() + maxWaitMs;

  while (Date.now() < deadline) {
    await sleep(pollMs);
    const status = (await getStatus()).data?.status;

    if (status === 'done') {
      return download();
    }
    if (status !== undefined && FAILED.has(status)) {
      throw new Error(`Report task ended with status "${status}"`);
    }
  }

  throw new Error(`Report task is not ready after ${maxWaitMs} ms`);
}
```

Методы статуса ограничены одним запросом в 5 секунд — держите `pollMs` не ниже 5 000. SDK ставит более частые запросы в очередь, поэтому цикл лишь замедлится, но не сломается.

---

## 4. Остатки на складах (`warehouseRemains()`)

Остатки по товарам на всех складах WB с группировками и фильтрами, которые можно комбинировать в любых сочетаниях — так же, как в отчёте личного кабинета.

```typescript
// Группировка по артикулу NM; параметры groupBy* и filter* можно комбинировать в любых сочетаниях
const task = await sdk.reports.warehouseRemains({
  locale: 'ru',
  groupByBrand: false,
  groupBySubject: false,
  groupBySa: false,
  groupByNm: true,
  groupByBarcode: false,
  groupBySize: false
});

const taskId = task.data?.taskId;
if (!taskId) {
  throw new Error('WB did not return a taskId');
}
```

```typescript
async function getWarehouseRemains(sdk: WildberriesSDK) {
  const task = await sdk.reports.warehouseRemains({ groupByNm: true });
  const taskId = task.data?.taskId;
  if (!taskId) throw new Error('WB did not return a taskId');

  return waitForReport(
    () => sdk.reports.getWarehouseRemainsTaskStatus(taskId),
    () => sdk.reports.downloadWarehouseRemainsReport(taskId)
  );
}
```

| Метод | Лимит запросов |
|-------|----------------|
| `warehouseRemains()` | 1 запрос в минуту, всплеск 5 |
| `getWarehouseRemainsTaskStatus()` | 1 запрос в 5 секунд, всплеск 5 |
| `downloadWarehouseRemainsReport()` | 1 запрос в минуту, всплеск 1 |

### Структура ответа

`downloadWarehouseRemainsReport()` возвращает `WarehouseRemainsDownloadItem[]`. Все поля необязательные.

```typescript
interface WarehouseRemainsDownloadItem {
  brand?: string;                    // Бренд
  subjectName?: string;              // Предмет
  vendorCode?: string;               // Артикул продавца
  nmId?: number;                     // Артикул WB
  barcode?: string;                  // Штрихкод
  techSize?: string;                 // Размер
  volume?: number;                   // Объём, л
  warehouses?: WarehouseQuantity[];  // Остатки по складам
}

interface WarehouseQuantity {
  warehouseName?: string;            // Название склада
  quantity?: number;                 // Количество
}
```

### Пример: остатки по складам

```typescript
const report = await getWarehouseRemains(sdk);

const byWarehouse = new Map<string, number>();
const unitsByProduct = new Map<number, number>();

for (const item of report) {
  let units = 0;

  for (const wh of item.warehouses ?? []) {
    const name = wh.warehouseName ?? 'unknown';
    byWarehouse.set(name, (byWarehouse.get(name) ?? 0) + (wh.quantity ?? 0));
    units += wh.quantity ?? 0;
  }

  if (item.nmId !== undefined) {
    unitsByProduct.set(item.nmId, (unitsByProduct.get(item.nmId) ?? 0) + units);
  }
}

console.log('=== Остатки по складам ===');
for (const [warehouse, quantity] of byWarehouse) {
  console.log(`${warehouse}: ${quantity} шт`);
}

// Товары на исходе: меньше 10 единиц в сумме
const lowStock = [...unitsByProduct].filter(([, units]) => units < 10);
console.log(`\nТоваров с низким остатком (<10): ${lowStock.length}`);
```

Отчёт содержит только количества, без цен. Чтобы оценить остаток в деньгах, получите цены по артикулам через `sdk.products.createGoodsFilter({ nmList: [...] })` или возьмите `Price` из `getSupplierStocks()`.

---

## 5. Отчёт о приёмке (платная приёмка)

Количества и суммы, которые WB списал за приёмку ваших товаров, в разрезе поставок. **Не более 31 дня за запрос.** Это отчёт для данных о поставках после отключения endpoint статистики поставок (см. заметку в разделе «Обзор»).

```typescript
async function getAcceptanceReport(
  sdk: WildberriesSDK,
  dateFrom: string,
  dateTo: string
) {
  const task = await sdk.reports.acceptanceReport({ dateFrom, dateTo });
  const taskId = task.data?.taskId;
  if (!taskId) throw new Error('WB did not return a taskId');

  return waitForReport(
    () => sdk.reports.getAcceptanceReportTaskStatus(taskId),
    () => sdk.reports.downloadAcceptanceReport(taskId)
  );
}
```

| Метод | Лимит запросов |
|-------|----------------|
| `acceptanceReport()` | 1 запрос в минуту, всплеск 1 |
| `getAcceptanceReportTaskStatus()` | 1 запрос в 5 секунд, всплеск 1 |
| `downloadAcceptanceReport()` | 1 запрос в минуту, всплеск 1 |

### Структура ответа

`downloadAcceptanceReport()` возвращает `AcceptanceReportDownloadItem[]`:

```typescript
interface AcceptanceReportDownloadItem {
  incomeId?: number;      // ID поставки
  giCreateDate?: string;  // Дата создания приёмки
  shkCreateDate?: string; // Дата создания ШК
  nmID?: number;          // Артикул WB — обратите внимание на заглавные ID в этом отчёте
  subjectName?: string;   // Предмет
  count?: number;         // Количество принятых единиц
  total?: number;         // Сумма приёмки
}
```

### Пример: принятые единицы по поставкам

```typescript
const rows = await getAcceptanceReport(sdk, '2026-12-01', '2026-12-15');

const byShipment = new Map<number, { count: number; total: number }>();

for (const row of rows) {
  if (row.incomeId === undefined) continue;

  const agg = byShipment.get(row.incomeId) ?? { count: 0, total: 0 };
  agg.count += row.count ?? 0;
  agg.total += row.total ?? 0;
  byShipment.set(row.incomeId, agg);
}

for (const [incomeId, agg] of byShipment) {
  console.log(`Поставка ${incomeId}: ${agg.count} шт, приёмка ${agg.total.toFixed(2)} ₽`);
}
```

`incomeId` здесь — тот же номер, что и поле `incomeID` в потоках заказов и продаж: соедините по нему данные, чтобы увидеть, какие заказы приехали в какой поставке. За статусом самой поставки (запланирована, идёт приёмка, принята) обращайтесь к `sdk.ordersFBW.listSupplies()` и `sdk.ordersFBW.getSupply()`.

---

## 6. Платное хранение (`paidStorage()`)

Посрочные начисления за хранение по каждому товару, складу и дню. **Не более 8 дней за запрос.**

```typescript
async function getPaidStorageReport(
  sdk: WildberriesSDK,
  dateFrom: string,
  dateTo: string
) {
  const task = await sdk.reports.paidStorage({ dateFrom, dateTo });
  const taskId = task.data?.taskId;
  if (!taskId) throw new Error('WB did not return a taskId');

  return waitForReport(
    () => sdk.reports.getPaidStorageTaskStatus(taskId),
    () => sdk.reports.downloadPaidStorageReport(taskId)
  );
}
```

| Метод | Лимит запросов |
|-------|----------------|
| `paidStorage()` | 1 запрос в минуту, всплеск 5 |
| `getPaidStorageTaskStatus()` | 1 запрос в 5 секунд, всплеск 5 |
| `downloadPaidStorageReport()` | 1 запрос в минуту, всплеск 1 |

### Структура ответа

`downloadPaidStorageReport()` возвращает `ResponsePaidStorage` — обычный массив строк:

```typescript
interface PaidStorageItem {
  date?: string;               // Дата, за которую рассчитано (или пересчитано) начисление
  giId?: number;               // ID поставки
  officeId?: number;           // ID склада
  warehouse?: string;          // Название склада
  warehouseCoef?: number;      // Коэффициент склада
  nmId?: number;               // Артикул WB
  chrtId?: number;             // ID размера артикула
  size?: string;               // Размер
  barcode?: string;            // Штрихкод
  subject?: string;            // Предмет
  brand?: string;              // Бренд
  vendorCode?: string;         // Артикул продавца
  volume?: number;             // Объём товара
  calcType?: string;           // Способ расчёта
  warehousePrice?: number;     // Сумма хранения
  barcodesCount?: number;      // Единиц, тарифицируемых за эти сутки
  palletPlaceCode?: number;    // Код паллетоместа
  palletCount?: number;        // Количество паллет
  originalDate?: string;       // Дата первоначального расчёта, если было пересчитание
  loyaltyDiscount?: number;    // Скидка программы лояльности, ₽
}
```

### Пример: топ товаров по затратам на хранение

```typescript
const rows = await getPaidStorageReport(sdk, '2026-12-01', '2026-12-07');

const byProduct = new Map<number, { subject: string; amount: number }>();

for (const row of rows) {
  if (row.nmId === undefined) continue;

  const agg = byProduct.get(row.nmId) ?? { subject: row.subject ?? 'unknown', amount: 0 };
  agg.amount += row.warehousePrice ?? 0;
  byProduct.set(row.nmId, agg);
}

const top = [...byProduct].sort((a, b) => b[1].amount - a[1].amount).slice(0, 20);

console.log('=== Топ-20 товаров по затратам на хранение ===');
top.forEach(([nmId, data], index) => {
  console.log(`${index + 1}. nmId=${nmId} | ${data.subject} | ${data.amount.toFixed(2)} ₽`);
});

const total = rows.reduce((sum, row) => sum + (row.warehousePrice ?? 0), 0);
console.log(`\nИТОГО за период: ${total.toFixed(2)} ₽`);
```

---

## 7. Синхронные аналитические отчёты

Остальные методы возвращают данные сразу — без задания, которое нужно опрашивать.

| Метод | Что возвращает | Период | Лимит запросов |
|-------|----------------|--------|----------------|
| `getAnalyticsAntifraudDetails({ date? })` | Удержания за самовыкупы (отчёт формируется еженедельно) | Одна неделя | 10 запросов за 100 минут |
| `getAnalyticsGoodsLabeling({ dateFrom, dateTo })` | Штрафы за отсутствие обязательной маркировки, с фотографиями | Не более 31 дня | 1 запрос в минуту, всплеск 10 |
| `createAnalyticsExciseReport({ dateFrom, dateTo }, data?)` | Операции по товарам с обязательной маркировкой | — | 10 запросов за 30 минут |
| `getBrandShareBrands()` | Бренды, доступные для отчёта о доле бренда (продавались за последние 90 дней и есть на складе) | — | 1 запрос в минуту, всплеск 10 |
| `getBrandShareParentSubjects({ locale?, brand, dateFrom, dateTo })` | Родительские категории бренда | Не более 365 дней | 1 запрос в 5 секунд, всплеск 20 |
| `getAnalyticsBrandShare({ parentId, brand, dateFrom, dateTo })` | Доля бренда продавца в продажах | Не более 365 дней | 1 запрос в 5 секунд, всплеск 20 |
| `getBannedProductsBlocked({ sort, order })` | Заблокированные карточки товаров с причинами блокировки | — | 1 запрос в 10 секунд, всплеск 6 |
| `getAnalyticsV1GoodsReturn(params)` | Возвраты и перемещения товаров, с пагинацией | Не более 31 дня | 1 запрос в минуту, всплеск 1 |
| `getMeasurementPenalties({ dateTo, limit, dateFrom?, offset? })` | Удержания за занижение габаритов упаковки | — | 1 запрос в минуту, всплеск 1 |
| `getWarehouseMeasurementsV2({ dateTo, limit, dateFrom?, offset? })` | Замеры ваших товаров на складе | — | 1 запрос в минуту, всплеск 1 |
| `getDeductions({ dateTo, limit, dateFrom?, offset?, sort?, order? })` | Удержания за подмену товара и некорректные вложения | — | 1 запрос в минуту, всплеск 1 |

### Доля бренда: три вызова по порядку

```typescript
// 1. Какие бренды можно запросить
const brands = await sdk.reports.getBrandShareBrands();
const brand = brands.data?.[0];
if (!brand) throw new Error('No brands available for the brand-share report');

// 2. Родительские категории этого бренда
const subjects = await sdk.reports.getBrandShareParentSubjects({
  brand,
  dateFrom: '2026-11-01',
  dateTo: '2026-11-30'
});

// 3. Сам отчёт, по одной родительской категории за раз
const firstParentId = subjects.data?.[0]?.parentId;
if (firstParentId !== undefined) {
  const share = await sdk.reports.getAnalyticsBrandShare({
    parentId: firstParentId,
    brand,
    dateFrom: '2026-11-01',
    dateTo: '2026-11-30'
  });
  console.log(share.report);
}
```

### Пагинация (`limit` + `offset`)

`getAnalyticsV1GoodsReturn()` и три отчёта об удержаниях возвращаются постранично с `limit` (до 1000) и `offset`.

```typescript
// Активные возвраты, первая страница. Пустой результат — HTTP 204, SDK трактует его как пустую страницу
const page = await sdk.reports.getAnalyticsV1GoodsReturn({
  dateFrom: '2026-12-01',
  dateTo: '2026-12-15',
  status: 'active',   // 'active' или 'archive'
  limit: 1000,
  offset: 0
});

console.log(`Возвратов за период: ${page.count}`);
for (const item of page.report) {
  console.log(item.srid, item.sku, item.returnStatus);
}

// Удержания, сначала самые новые начисления
const deductions = await sdk.reports.getDeductions({
  dateTo: '2026-12-15',
  limit: 1000,
  sort: 'dtBonus',
  order: 'desc'
});
console.log(deductions.data?.reports);
```

Отчёт о возвратах заменяет отчёт о возвратах, который WB отключил 26 октября 2026 года. Подробности — в руководстве [Модуль возвратов](./returns-module).

---

## 8. Устаревшие методы

| Метод | Статус | Чем заменить |
|-------|--------|--------------|
| `getAnalyticsRegionSale()` | Отключён WB 2026-11-03 | `sdk.analytics.getOrderFeed()` с агрегацией по географии доставки — см. [Region Sale → Order Feed](./region-sale-to-order-feed) |
| `getBannedProductsShadowed()` | Выводился из эксплуатации 2026-07-30 — считайте недоступным | `sdk.analytics.getItemRatingV2({ onlyShadowedNms: true })`; видимость — в `data.items[].isShadowed` |

Вызов `getAnalyticsRegionSale()` выводит однократное предупреждение об устаревании.

---

## Сводная таблица методов

Лимиты — значения, которые соблюдает SDK (`src/config/reports-rate-limits.ts`).

| Метод | Тип | Ограничение периода | Лимит запросов |
|-------|------|---------------------|----------------|
| `getSupplierStocks()` | Синхр. | 60 000 строк в ответе | 1/мин, всплеск 1 |
| `getSupplierOrders()` | Синхр. | 90 дней; 80 000 строк в ответе | 1/мин, всплеск 1 |
| `getSupplierSales()` | Синхр. | 90 дней; 80 000 строк в ответе | 1/мин, всплеск 1 |
| `warehouseRemains()` | Асинхр. | — | 1/мин, всплеск 5 |
| `acceptanceReport()` | Асинхр. | 31 день | 1/мин, всплеск 1 |
| `paidStorage()` | Асинхр. | 8 дней | 1/мин, всплеск 5 |
| `getAnalyticsAntifraudDetails()` | Синхр. | 1 неделя | 10 за 100 мин |
| `getAnalyticsGoodsLabeling()` | Синхр. | 31 день | 1/мин, всплеск 10 |
| `createAnalyticsExciseReport()` | Синхр. | — | 10 за 30 мин |
| `getBrandShareBrands()` | Синхр. | — | 1/мин, всплеск 10 |
| `getBrandShareParentSubjects()` | Синхр. | 365 дней | 1 за 5 с, всплеск 20 |
| `getAnalyticsBrandShare()` | Синхр. | 365 дней | 1 за 5 с, всплеск 20 |
| `getBannedProductsBlocked()` | Синхр. | — | 1 за 10 с, всплеск 6 |
| `getAnalyticsV1GoodsReturn()` | Синхр. | 31 день | 1/мин, всплеск 1 |
| `getMeasurementPenalties()` | Синхр. | — | 1/мин, всплеск 1 |
| `getWarehouseMeasurementsV2()` | Синхр. | — | 1/мин, всплеск 1 |
| `getDeductions()` | Синхр. | — | 1/мин, всплеск 1 |
| `getAnalyticsRegionSale()` | Устарел | — | 1 за 10 с, всплеск 5 |
| `getBannedProductsShadowed()` | Устарел | — | 1 за 10 с, всплеск 6 |

Три метода `…TaskStatus()` позволяют 1 запрос в 5 секунд (всплеск 5, для отчёта о приёмке — всплеск 1); три метода `download…()` — 1 запрос в минуту (всплеск 1).

---

## Лучшие практики

### 1. Разбивайте длинные периоды до создания задания

Асинхронные отчёты отклоняют периоды длиннее своего лимита. Сначала разбейте диапазон, затем создавайте по одному заданию на часть — SDK сам разнесёт вызовы создания по времени.

```typescript
function* dateChunks(
  dateFrom: string,
  dateTo: string,
  chunkDays: number
): Generator<{ from: string; to: string }> {
  const end = new Date(`${dateTo}T00:00:00Z`);
  let current = new Date(`${dateFrom}T00:00:00Z`);

  while (current <= end) {
    const chunkEnd = new Date(current);
    chunkEnd.setUTCDate(chunkEnd.getUTCDate() + chunkDays - 1);

    const to = chunkEnd > end ? end : chunkEnd;

    yield {
      from: current.toISOString().split('T')[0],
      to: to.toISOString().split('T')[0]
    };

    current = new Date(to);
    current.setUTCDate(current.getUTCDate() + 1);
  }
}

// Платное хранение — не более 8 дней на задание, берём 7 с запасом
for (const chunk of dateChunks('2026-11-01', '2026-11-30', 7)) {
  const rows = await getPaidStorageReport(sdk, chunk.from, chunk.to);
  console.log(`${chunk.from} – ${chunk.to}: ${rows.length} строк`);
}
```

### 2. Скачивайте отчёт сразу после статуса `done`

Готовый отчёт хранится не вечно — задание, которое опрашивают слишком поздно, заканчивается статусом `purged`. Создавайте задания непосредственно перед использованием и сразу скачивайте результат.

### 3. Используйте `srid` как ключ заказа

В обоих потоках — заказов и продаж — есть `srid`, уникальный ID заказа. Он равен `rid` в ответах методов сборочных заданий FBS, что делает связывание между модулями надёжным. `gNumber` группирует строки одной корзины покупателя.

### 4. Кешируйте то, что меняется редко

`getBrandShareBrands()`, `getBannedProductsBlocked()` и еженедельный отчёт о самовыкупах не меняются в течение минут. Кешируйте их, а не вызывайте при каждом запросе.

---

## Решение проблем

| Симптом | Причина | Решение |
|---------|---------|---------|
| `AuthenticationError` (401/403) | Неверный ключ либо у него нет доступа к категории отчётов | Проверьте ключ и права категории в личном кабинете |
| `RateLimitError` (429) | Другой клиент на том же аккаунте продавца израсходовал квоту | Снизьте параллелизм; SDK также ставит запросы в очередь по документированному лимиту |
| `ValidationError` (400) при вызове отчёта | Период длиннее лимита (8 дней для платного хранения, 31 для отчёта о приёмке) | Разбейте период на части — см. «Лучшие практики» |
| `Error: WB did not return a taskId` | Ответ пришёл без `data.taskId` | Повторите вызов создания |
| `Report task ended with status "canceled"` или `"purged"` | Задание отменено либо готовый отчёт удалён до скачивания | Создайте новое задание и скачивайте сразу после `done` |
| `Report task is not ready after … ms` | Формирование занимает дольше `maxWaitMs` | Увеличьте `maxWaitMs` для больших каталогов |
| Первая страница `getSupplierStocks()` пуста | Ничего не менялось с `dateFrom` | Сдвиньте `dateFrom` назад или не передавайте его для полного снимка |
| Одни и те же строки на соседних страницах | `lastChangeDate` строки-курсора обрезан | Всегда передавайте обратно полное значение `lastChangeDate` |
| `nmId` равно `undefined` в отчёте о приёмке | В этом отчёте поле называется `nmID` | Используйте `nmID` для `AcceptanceReportDownloadItem`, во всех остальных отчётах — `nmId` |
| `TypeError` на `page.count` | Для пустого периода WB возвращает HTTP 204, SDK трактует его как пустую страницу | Проверяйте результат на пустоту перед чтением полей |

---

## Связанные материалы

- [Отчёт о реализации](./realization-report) - Детализированный отчёт
- [Платное хранение](./storage-fees-integration) - Интеграция сборов за хранение
- [Управление остатками](./stock-management) - Контроль запасов
- [Модуль возвратов](./returns-module) - Отчёт о возвратах и перемещении товаров
- [Region Sale → Order Feed](./region-sale-to-order-feed) - Уход с отключённого отчёта по регионам
- [Справочник по модулю Reports](/modules/reports) - Построчное описание методов (на английском)

---

[← Назад к руководствам](./index)

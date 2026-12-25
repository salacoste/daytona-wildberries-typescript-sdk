# Руководство по миграции: с устаревших методов DBS на массовые

**Срок отключения WB:** 13 апреля 2026
**Затрагиваемый модуль:** Orders DBS (`sdk.ordersDBS`)

## Обзор

В SDK v3.0.0 удалены все 13 методов DBS для работы со статусами и метаданными отдельных заказов. WB назначил отключение этих эндпоинтов на 13 апреля 2026 года. Даже для одного заказа используйте массовые методы.

## Зачем мигрировать?

1. **Лучшая производительность**: Обработка нескольких заказов за один API-вызов
2. **Меньше проблем с лимитами**: Меньше запросов — меньше проблем с лимитами
3. **Совместимость с SDK** — методы для отдельных заказов удалены в v3.0.0
4. **Единообразная обработка ошибок**: Массовые методы возвращают детальные результаты по каждому заказу

## Соответствие методов

### Методы статусов

Для `getStatusesBulk()`, `confirmBulk()`, `deliverBulk()` и `cancelBulk()` используйте релиз после 7.0.0. Методы по-прежнему принимают массив ID. В запросе к WB версия 7.0.0 отправляет `orders`, а следующий релиз исправляет имя поля на `ordersIds`.

| Устаревший метод | Массовая замена | Примечание |
|------------------|-----------------|------------|
| `getStatuses(orderIds)` | `getStatusesBulk(orderIds)` | Та же сигнатура |
| `confirm(orderId)` | `confirmBulk([orderId])` | Обернуть в массив |
| `deliver(orderId)` | `deliverBulk([orderId])` | Обернуть в массив |
| `receive(orderId, code)` | `receiveBulk([{orderId, code}])` | Формат объекта |
| `reject(orderId, code)` | `rejectBulk([{orderId, code}])` | Формат объекта |
| `cancel(orderId)` | `cancelBulk([orderId])` | Обернуть в массив |

### Методы метаданных

::: warning Чтение маркировки в 7.x после 7.0.0
В v4.0.0 метод DBS `getMetaBulk()` удалён. В релизе 7.x после 7.0.0 используйте `getMarkingDetails({ orders: ids })`. Устаревший `checkMetaValidation` сохраняет тип из 7.0.0 для совместимости с TypeScript. Поле `metaDetails` на верхнем уровне не гарантировано, обращаться к нему небезопасно. Оба метода возвращают ответ WB без преобразований.

В 7.0.0 SDK отправлял `orders`. Теперь оба метода отправляют `ordersIds` для 1–1000 ID. В 8.x используйте `checkMetaValidation({ orders: ids })` со строгим типом ответа. Путь к данным тот же. Ответ содержит `requestId` и `orders`. Для каждого `orderId` проверьте `isError` и при наличии `errors`. Каждый элемент `orders[].metaDetails[]` содержит `key`, `value` (строка или `null`) и строку `decision`. Проверяйте решение для каждого ключа. Не записывайте значения маркировки в логи.
:::

| Устаревший метод | Массовая замена | Примечание |
|------------------|-----------------|------------|
| `getMeta(orderId)` | `getMarkingDetails({ orders: [orderId] })` | Формат объекта запроса |
| `deleteMeta(orderId, key)` | `deleteMetaBulk({ orders: [orderId], key })` | Формат объекта запроса |
| `setSgtin(orderId, sgtins)` | `setSgtinBulk({ orders: [{ orderId, sgtins }] })` | Формат вложенного объекта |
| `setUin(orderId, uin)` | `setUinBulk({ orders: [{ orderId, uin }] })` | Формат вложенного объекта |
| `setImei(orderId, imei)` | `setImeiBulk({ orders: [{ orderId, imei }] })` | Формат вложенного объекта |
| `setGtin(orderId, gtin)` | `setGtinBulk({ orders: [{ orderId, gtin }] })` | Формат вложенного объекта |
| `setCustomsDeclaration(orderId, cd)` | `setCustomsDeclarationBulk({ orders: [{ orderId, customsDeclaration }] })` | Формат вложенного объекта |

### Различия в лимитах запросов

В релизе после 7.0.0 методы `getMarkingDetails()`, `checkMetaValidation()` и `deleteMetaBulk()` делят [общий лимит на маркировку DBS](/ru/guides/orders-dbs-getting-started#уровни-лимитов-запросов) в 150 запросов в минуту на клиент (интервал 400 мс, до 20 запросов сразу). Каждый ответ HTTP 4XX расходует 10 запросов. Координируйте нагрузку разных клиентов одного профиля продавца.

| Уровень | Устаревшие методы | Массовые методы | Запр/мин | Интервал |
|---------|-------------------|-----------------|----------|----------|
| **T1** | `getStatuses` | `getStatusesBulk` | 300 | 200мс |
| **T2** | `confirm`, `deliver`, `receive`, `reject`, `cancel` | `confirmBulk`, `deliverBulk`, `receiveBulk`, `rejectBulk`, `cancelBulk` | 60 | 1с |
| **T3** | `getMeta`, `deleteMeta` | `getMarkingDetails`, `checkMetaValidation`, `deleteMetaBulk` | 150 | 400 мс |
| **T4** | `setSgtin`, `setUin`, `setImei`, `setGtin`, `setCustomsDeclaration` | `setSgtinBulk`, `setUinBulk`, `setImeiBulk`, `setGtinBulk`, `setCustomsDeclarationBulk` | 500 | 120мс |

**Пример**: Обработка 100 заказов с метаданными IMEI требует 100 вызовов T4 с устаревшим `setImei()`, но только 1 вызов T4 с `setImeiBulk()`.

> При смене статуса ответ `409 Conflict` расходует 10 запросов.

## Примеры миграции

### Получение статусов

**До (устаревший):**
```typescript
// sdk-call-check: historical
const statuses = await sdk.ordersDBS.getStatuses([orderId1, orderId2]);
statuses.orders?.forEach(order => {
  console.log(`Заказ ${order.id}: ${order.supplierStatus}`);
});
```

**После (массовый):**
```typescript
const statuses = await sdk.ordersDBS.getStatusesBulk([orderId1, orderId2]);
statuses.orders?.forEach(order => {
  console.log(`Заказ ${order.orderId}: ${order.supplierStatus}`);
  if (order.errors?.length) {
    console.error('Ошибки:', order.errors);
  }
});
```

### Подтверждение заказа

**До (устаревший):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.confirm(orderId);
```

**После (массовый):**
```typescript
const result = await sdk.ordersDBS.confirmBulk([orderId]);
const orderResult = result.results?.[0];
if (orderResult?.isError) {
  console.error('Ошибка:', orderResult.errors);
} else {
  console.log('Успешно подтвержден');
}
```

### Доставка заказа

**До (устаревший):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.deliver(orderId);
```

**После (массовый):**
```typescript
const result = await sdk.ordersDBS.deliverBulk([orderId]);
// Обработка result.results для каждого заказа
```

### Получение заказа (с кодом подтверждения)

**До (устаревший):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.receive(orderId, '1234');
```

**После (массовый):**
```typescript
const result = await sdk.ordersDBS.receiveBulk([
  { orderId: orderId, code: '1234' }
]);
// Обработка result.results для каждого заказа
```

### Отклонение заказа (с кодом подтверждения)

**До (устаревший):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.reject(orderId, '1234');
```

**После (массовый):**
```typescript
const result = await sdk.ordersDBS.rejectBulk([
  { orderId: orderId, code: '1234' }
]);
// Обработка result.results для каждого заказа
```

### Отмена заказа

**До (устаревший):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.cancel(orderId);
```

**После (массовый):**
```typescript
const result = await sdk.ordersDBS.cancelBulk([orderId]);
// Обработка result.results для каждого заказа
```

### Получение метаданных

**До (устаревший):**
```typescript
// sdk-call-check: historical
const meta = await sdk.ordersDBS.getMeta(orderId);
const hasImei = Boolean(meta.meta?.imei?.value);
```

**После (массовый):**
```typescript
// Unreleased после 7.0.0
const { orders } = await sdk.ordersDBS.getMarkingDetails({ orders: [orderId] });
const order = orders.find(item => item.orderId === orderId);
if (order && !order.isError) {
  const imeiChecks = order.metaDetails.filter(detail => detail.key === 'imei');
  const pending = imeiChecks.some(detail => detail.decision === 'pending');
}
```

### Установка IMEI

**До (устаревший):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.setImei(orderId, '123456789012345');
```

**После (массовый):**
```typescript
const result = await sdk.ordersDBS.setImeiBulk({
  orders: [{ orderId, imei: '123456789012345' }]
});
```

### Установка SGTIN

**До (устаревший):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.setSgtin(orderId, ['01046012345678900421abc123']);
```

**После (массовый):**
```typescript
const result = await sdk.ordersDBS.setSgtinBulk({
  orders: [{ orderId, sgtins: ['01046012345678900421abc123'] }]
});
```

### Установка UIN / GTIN / таможенной декларации

**До (устаревший):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.setUin(orderId, '1234567890123456');
await sdk.ordersDBS.setGtin(orderId, '1234567890123');
await sdk.ordersDBS.setCustomsDeclaration(orderId, '10130030/010123/0000001');
```

**После (массовый):**
```typescript
await sdk.ordersDBS.setUinBulk({
  orders: [{ orderId, uin: '1234567890123456' }]
});

await sdk.ordersDBS.setGtinBulk({
  orders: [{ orderId, gtin: '1234567890123' }]
});

await sdk.ordersDBS.setCustomsDeclarationBulk({
  orders: [{ orderId, customsDeclaration: '10130030/010123/0000001' }]
});
```

### Удаление метаданных

**До (устаревший):**
```typescript
// sdk-call-check: historical
await sdk.ordersDBS.deleteMeta(orderId, 'imei');
```

**После (массовый):**
```typescript
const result = await sdk.ordersDBS.deleteMetaBulk({
  orders: [orderId],
  key: 'imei'
});
```

## Обработка нескольких заказов

Главное преимущество массовых методов — эффективная обработка нескольких заказов:

```typescript
// Обработка всех ожидающих заказов одновременно
const orderIds = pendingOrders.map(o => o.id);

// Подтверждение всех заказов одним API-вызовом
const confirmResult = await sdk.ordersDBS.confirmBulk(orderIds);

// Проверка результатов для каждого заказа
confirmResult.results?.forEach(result => {
  if (result.isError) {
    console.error(`Заказ ${result.orderId} ошибка:`, result.errors);
  } else {
    console.log(`Заказ ${result.orderId} подтвержден`);
  }
});
```

## Обработка нескольких заказов с метаданными

Массовые методы метаданных позволяют обрабатывать метаданные множества заказов за один вызов, заменяя циклы вызовов для отдельных заказов:

```typescript
// sdk-call-check: historical
// ДО: N API-вызовов для N заказов (устаревший, deprecated)
for (const order of orders) {
  const meta = await sdk.ordersDBS.getMeta(order.id);
  if (!meta.meta?.imei?.value && order.requiredMeta?.includes('imei')) {
    await sdk.ordersDBS.setImei(order.id, lookupImei(order.id));
  }
}
```

```typescript
// Unreleased после 7.0.0, один запрос на чтение для группы из 1–1000 ID
const orderIds = orders.map(o => o.id);
const { orders: checked } = await sdk.ordersDBS.getMarkingDetails({ orders: orderIds });
const needsImei = checked
  .filter(order => !order.isError && order.metaDetails.some(
    detail => detail.key === 'imei' && detail.decision === 'required'
  ))
  .map(order => order.orderId);
```

## Изменения в обработке ошибок

### Устаревшая обработка ошибок
```typescript
// sdk-call-check: historical
try {
  await sdk.ordersDBS.confirm(orderId);
} catch (error) {
  // Ошибка выбрасывается для всей операции
  console.error('Не удалось подтвердить:', error);
}
```

### Обработка ошибок в массовых методах
```typescript
const result = await sdk.ordersDBS.confirmBulk([orderId1, orderId2]);

// Проверка результата каждого заказа индивидуально
result.results?.forEach(orderResult => {
  if (orderResult.isError) {
    // Информация об ошибке для каждого заказа
    orderResult.errors?.forEach(err => {
      console.error(`Заказ ${orderResult.orderId}: ${err.code} - ${err.detail}`);
    });
  }
});
```

## Изменения в структуре ответов

### Устаревший ответ
```typescript
interface GetStatusResponseLegacy {
  orders?: {
    id?: number;
    supplierStatus?: string;
    wbStatus?: string;
  }[];
}
```

### Массовый ответ
```typescript
interface GetStatusInfoResponse {
  orders?: {
    orderId?: number;          // Изменено с 'id'
    supplierStatus?: string;
    wbStatus?: string;
    errors?: {                 // Новое: ошибки по каждому заказу
      code?: number;
      detail?: string;
    }[];
  }[];
}
```

## Чек-лист миграции

### Методы статусов
- [ ] Найти все использования `getStatuses()` -> Заменить на `getStatusesBulk()`
- [ ] Найти все использования `confirm()` -> Заменить на `confirmBulk()`
- [ ] Найти все использования `deliver()` -> Заменить на `deliverBulk()`
- [ ] Найти все использования `receive()` -> Заменить на `receiveBulk()`
- [ ] Найти все использования `reject()` -> Заменить на `rejectBulk()`
- [ ] Найти все использования `cancel()` -> Заменить на `cancelBulk()`

### Методы метаданных
- [ ] Заменить `getMeta()` и `getMetaBulk()` на `getMarkingDetails()` и проверять решение по каждому идентификатору.
- [ ] Найти все использования `deleteMeta()` -> Заменить на `deleteMetaBulk()`
- [ ] Найти все использования `setSgtin()` -> Заменить на `setSgtinBulk()`
- [ ] Найти все использования `setUin()` -> Заменить на `setUinBulk()`
- [ ] Найти все использования `setImei()` -> Заменить на `setImeiBulk()`
- [ ] Найти все использования `setGtin()` -> Заменить на `setGtinBulk()`
- [ ] Найти все использования `setCustomsDeclaration()` -> Заменить на `setCustomsDeclarationBulk()`

### Проверка
- [ ] Обновить обработку ошибок для проверки результатов по каждому заказу
- [ ] Обновить парсинг ответов с учетом новых имен полей (`orderId` вместо `id`)
- [ ] Протестировать на данных, приближенных к продуктивным
- [ ] Удалить вызовы устаревших методов

## Хронология

| Дата | Действие |
|------|----------|
| 14 января 2026 | Массовые методы доступны |
| 7 февраля 2026 | В SDK v3.0.0 удалены методы для отдельных заказов |
| 1 апреля 2026 | Рекомендуемая дата завершения |
| **13 апреля 2026** | **Срок отключения устаревших методов WB** |

## Поддержка

Если вы столкнулись с проблемами при миграции:

1. Ознакомьтесь с [документацией DBS API](https://dev.wildberries.ru/openapi/orders-dbs)
2. Изучите примеры SDK в `examples/orders-dbs-*.ts`
3. Создайте issue на [GitHub](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)

## См. также

- [Пример базового процесса DBS](../../../examples/orders-dbs-core-workflow.ts)
- [Пример B2B заказов DBS](../../../examples/orders-dbs-b2b.ts)
- [Официальная документация WB DBS API](https://dev.wildberries.ru/openapi/orders-dbs)

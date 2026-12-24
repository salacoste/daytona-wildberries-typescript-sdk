---
title: Руководство по устранению неполадок
description: Быстрые решения для распространенных проблем SDK - аутентификация, лимиты запросов, сетевые ошибки, валидация и справочник кодов ошибок
layout: doc
---

# Руководство по устранению неполадок

Быстрые решения для распространенных проблем Wildberries SDK. Это руководство поможет вам диагностировать и решать проблемы быстро, не дожидаясь поддержки.

---

## Содержание

- [Быстрая диагностика](#быстрая-диагностика)
- [Справочник методов](#справочник-методов) ⭐ **Быстрый поиск всех методов SDK**
- [Режим отладки](#режим-отладки)
- [Проблемы аутентификации](#проблемы-аутентификации)
- [Проблемы лимита запросов](#проблемы-лимита-запросов)
- [Проблемы сети](#проблемы-сети)
- [Проблемы валидации](#проблемы-валидации)
- [Общие проблемы](#общие-проблемы)
- [Справочник кодов ошибок](#справочник-кодов-ошибок)
- [Блок-схема устранения неполадок](#блок-схема-устранения-неполадок)
- [Получение помощи](#получение-помощи)

---

## Быстрая диагностика

**Возникли проблемы? Начните отсюда:**

1. **Не можете аутентифицироваться?** → Перейдите к [Проблемы аутентификации](#проблемы-аутентификации)
2. **Достигнут лимит запросов?** → Перейдите к [Проблемы лимита запросов](#проблемы-лимита-запросов)
3. **Сетевые ошибки?** → Перейдите к [Проблемы сети](#проблемы-сети)
4. **Ошибки валидации данных?** → Перейдите к [Проблемы валидации](#проблемы-валидации)
5. **Что-то еще?** → Перейдите к [Общие проблемы](#общие-проблемы)

**Наиболее распространенные проблемы:**
- [Неверный API ключ](#проблема-1-ошибка-аутентификации)
- [Превышен лимит запросов](#проблема-6-429-слишком-много-запросов)
- [Тайм-аут соединения](#проблема-11-etimedout)
- [Ошибка валидации](#проблема-13-ошибка-валидации)
- [Модуль не найден](#проблема-17-модуль-не-найден)

---

## Справочник методов

Таблица быстрого поиска для распространенных операций и их фактических методов SDK. Копируйте эти точные имена методов, чтобы избежать ошибок `TypeError: method is not a function`.

**✅ Проверено на**: SDK v4.1.0 | **Последнее обновление**: 2026-02-03 | **Валидация**: Все методы проверены на соответствие фактической реализации (применена миграция Analytics v3)

### Товары и каталог

| Операция | Фактический метод SDK | Примечания |
|----------|----------------------|------------|
| Список карточек товаров | `sdk.products.getCardsList({ settings })` | **Основной метод** - Возвращает карточки с курсорной пагинацией |
| Создать новый товар | `sdk.products.createCardsUpload(data[])` | Принимает массив карточек товаров |
| Обновить товар | `sdk.products.createCardsUpdate(data[])` | Принимает массив обновлений |
| Удалить в корзину | `sdk.products.createDeleteTrash({ nmIDs })` | Перемещает товары в корзину |
| Восстановить из корзины | `sdk.products.createCardsRecover({ nmIDs })` | Восстанавливает товары из корзины |
| Получить родительские категории | `sdk.products.getParentAll({ locale? })` | Категории верхнего уровня как "Электроника" |
| Получить подкатегории | `sdk.products.getObjectAll({ parentID })` | Категории внутри родительской |
| Получить атрибуты категории | `sdk.products.getObjectCharc(subjectId)` | Обязательные/опциональные поля |
| Загрузить медиафайл | `sdk.products.createMediaFile(nmID, photoNumber, formData)` | Инициировать загрузку медиа |
| Сохранить медиа | `sdk.products.createMediaSave({ nmId, data })` | Сохранить загруженные медиа (возвращает `data.taskId`) |
| Статус загрузки медиа | `sdk.products.getMediaUploadStatus(taskId)` | Опрашивать до `data.status === 'success'` |
| Получить остатки | `sdk.products.getStocks(warehouseId, { chrtIds })` | Получить остатки по идентификаторам размеров |
| Обновить остатки | `sdk.products.updateStock(warehouseId, { stocks })` | Обновить уровни остатков |
| Удалить остатки | `sdk.products.deleteStock(warehouseId, { chrtIds })` | Удалить записи остатков |
| Получить склады | `sdk.products.warehouses()` | Список складов продавца |
| Получить офисы | `sdk.products.offices()` | Список доступных офисов |
| Получить лимиты карточек | `sdk.products.getCardsLimits()` | Проверить лимиты создания карточек |
| Сгенерировать штрихкоды | `sdk.products.createContentBarcode({ count })` | Сгенерировать новые штрихкоды |

### Заказы (FBS - Выполнение продавцом)

| Операция | Фактический метод SDK | Примечания |
|----------|----------------------|------------|
| Получить новые заказы | `sdk.ordersFBS.getOrdersNew()` | Заказы, ожидающие обработки |
| Список всех заказов | `sdk.ordersFBS.orders({ limit, next, dateFrom?, dateTo? })` | Пагинация с фильтрами по дате |
| Получить статусы заказов | `sdk.ordersFBS.getOrderStatuses({ orders: number[] })` | Пакетная проверка статуса |
| Отменить заказ | `sdk.ordersFBS.updateOrdersCancel(orderId)` | Отмена до отгрузки |
| Получить заказы на переотправку | `sdk.ordersFBS.getOrdersReshipment()` | Заказы для переотправки |
| Создать поставку | `sdk.ordersFBS.createSupply({ name })` | Начать новую отгрузку |
| Получить поставки | `sdk.ordersFBS.supplies({ limit, next })` | Список всех поставок |
| Получить поставку | `sdk.ordersFBS.getSupply(supplyId)` | Получить детали поставки |
| Удалить поставку | `sdk.ordersFBS.deleteSupply(supplyId)` | Удалить поставку |
| Добавить заказы в поставку | `sdk.ordersFBS.addOrdersToSupply(supplyId, { orders })` | Массовое добавление заказов |
| Получить ID заказов в поставке | `sdk.ordersFBS.getSupplyOrderIds(supplyId)` | ID заказов в поставке |
| Доставить поставку | `sdk.ordersFBS.updateSuppliesDeliver(supplyId)` | Отметить как отгруженную |
| Получить этикетки заказов | `sdk.ordersFBS.createOrdersSticker({ type, width, height }, { orders })` | Печать этикеток |
| Получить штрихкод поставки | `sdk.ordersFBS.getSuppliesBarcode(supplyId, { type })` | Штрихкод поставки |
| Получить метаданные (массово) | `sdk.ordersFBS.getOrdersMetaBulk({ orders })` | Метаданные для нескольких заказов |
| Получить пропуска | `sdk.ordersFBS.passes()` | Список пропусков |
| Создать пропуск | `sdk.ordersFBS.createPass(data)` | Создать пропуск для доставки |
| Прежний getSuppliesOrder | Удалён | Используйте getSupplyOrderIds для списка ID |
| Прежний updateSuppliesOrder | Удалён | Передайте массив ID в addOrdersToSupply |

### Финансы

| Операция | Фактический метод SDK | Примечания |
|----------|----------------------|------------|
| Получить баланс счета | `sdk.finances.getAccountBalance()` | Текущий баланс |
| Получить отчет по периоду | `sdk.finances.getSalesReportsDetailed({ dateFrom, dateTo, limit?, rrdId?, period? })` | Детальный отчет |
| Получить категории документов | `sdk.finances.getDocumentsCategories({ locale? })` | Список категорий документов |
| Список документов | `sdk.finances.getDocumentsList({ locale?, beginTime?, endTime?, ... })` | Счета, отчеты |
| Скачать документ | `sdk.finances.getDocumentsDownload({ serviceName, extension })` | Получить PDF/Excel |
| Скачать все документы | `sdk.finances.createDownloadAll(data)` | Массовое скачивание |

### Аналитика

> **Переход на v4.0.0**: Методы воронки продаж ниже используют API v3. Старые методы v2 (`createNmReportDetail`, `createDetailHistory`, `createGroupedHistory`) удалены в v4.0.0. Подробности см. в [Руководстве по миграции Analytics v3](/guides/migration-v2.7-analytics-v3.md).

| Операция | Фактический метод SDK | Примечания |
|----------|----------------------|------------|
| Получить товары воронки продаж | `sdk.analytics.getSalesFunnelProducts(data)` | **v3** - Заменяет `createNmReportDetail()`. Метрики товаров с `selectedPeriod`, `nmIds`, пагинация `limit`/`offset` |
| Получить историю товаров | `sdk.analytics.getSalesFunnelProductsHistory(data)` | **v3** - Заменяет `createDetailHistory()`. Временные ряды с `aggregationLevel` |
| Получить сгруппированную историю | `sdk.analytics.getSalesFunnelGroupedHistory(data)` | **v3** - Заменяет `createGroupedHistory()`. Группированная статистика по предметам/брендам/ярлыкам |
| Получить загрузки отчетов | `sdk.analytics.getNmReportDownloads({ filter? })` | Список доступных отчетов |
| Создать загрузку отчета | `sdk.analytics.createNmReportDownload(data)` | Асинхронная генерация отчета |
| Повторить загрузку отчета | `sdk.analytics.createDownloadsRetry(data)` | Повторить неудачную загрузку |
| Получить файл загрузки | `sdk.analytics.getDownloadsFile(downloadId)` | Получить готовый отчет |
| Отчет по поиску | `sdk.analytics.createSearchReportReport(data)` | Аналитика поиска |
| Создать табличную группу | `sdk.analytics.createTableGroup(data)` | Сгруппированные табличные данные |
| Создать табличные детали | `sdk.analytics.createTableDetail(data)` | Детальные табличные данные |
| Поисковые тексты товара | `sdk.analytics.createProductSearchText(data)` | Поисковые запросы товара |
| Заказы товара | `sdk.analytics.createProductOrder(data)` | Аналитика заказов товара |

### Отчеты

| Операция | Фактический метод SDK | Примечания |
|----------|----------------------|------------|
| Входящие отгрузки | удалено 11.03.2026 — используйте `sdk.reports.acceptanceReport()` + `getAcceptanceReportTaskStatus()` + `downloadAcceptanceReport()` | В строках асинхронного отчёта о платной приёмке есть `incomeId` |
| Получить уровни остатков | `sdk.reports.getSupplierStocks({ dateFrom })` | Текущая инвентаризация |
| Получить отчет по заказам | `sdk.reports.getSupplierOrders({ dateFrom, flag? })` | Все заказы |
| Получить отчет по продажам | `sdk.reports.getSupplierSales({ dateFrom, flag? })` | Завершенные продажи |
| Создать отчет по остаткам | `sdk.reports.warehouseRemains({ locale?, groupByBrand?, ... })` | Асинхронная генерация |
| Проверить статус отчета | `sdk.reports.getWarehouseRemainsTaskStatus(taskId)` | Опрос завершения |
| Скачать отчет | `sdk.reports.downloadWarehouseRemainsReport(taskId)` | Получить готовый отчет |
| Отчет платного хранения | `sdk.reports.paidStorage({ dateFrom, dateTo })` | Создать отчет платного хранения |
| Проверить статус платного хранения | `sdk.reports.getPaidStorageTaskStatus(taskId)` | Проверить отчет платного хранения |
| Скачать платное хранение | `sdk.reports.downloadPaidStorageReport(taskId)` | Скачать отчет платного хранения |
| Отчет приемки | `sdk.reports.acceptanceReport({ dateFrom, dateTo })` | Отчет приемки |
| Региональные продажи | `sdk.reports.getAnalyticsRegionSale({ dateFrom, dateTo })` | Региональные продажи |

### Коммуникации

| Операция | Фактический метод SDK | Примечания |
|----------|----------------------|------------|
| Получить чаты продавца | `sdk.communications.getSellerChats()` | Беседы с клиентами |
| Получить события чата | `sdk.communications.getSellerEvents({ next? })` | Сообщения в чате |
| Отправить сообщение | `sdk.communications.createSellerMessage(data)` | Ответить клиенту |
| Получить вопросы | `sdk.communications.questions({ isAnswered, take, skip, ... })` | Список вопросов и ответов |
| Получить один вопрос | `sdk.communications.question({ id })` | Детали одного вопроса |
| Обновить вопрос | `sdk.communications.updateQuestion(data)` | Ответить/просмотреть вопрос |
| Получить отзывы | `sdk.communications.feedbacks({ isAnswered, take, skip, ... })` | Отзывы клиентов |
| Создать ответ на отзыв | `sdk.communications.createFeedbacksAnswer({ id, text })` | Ответить на отзыв |
| Обновить ответ на отзыв | `sdk.communications.updateFeedbacksAnswer({ id, text })` | Редактировать ответ |
| Получить отзыв | `sdk.communications.feedback({ id })` | Детали отзыва |
| Получить количество вопросов | `sdk.communications.getQuestionsCount({ dateFrom?, dateTo?, isAnswered? })` | Статистика вопросов |
| Получить неотвеченные | `sdk.communications.getQuestionsCountUnanswered()` | Неотвеченные вопросы |
| Проверить новые отзывы/вопросы | `sdk.communications.newFeedbacksQuestions()` | Проверить наличие новых |
| Шаблоны ответов | Хранилище приложения | Загрузите текст перед ответом |
| Сохранить шаблон | Хранилище приложения | SDK не предоставляет редактор шаблонов |

### Промо-акции

| Операция | Фактический метод SDK | Примечания |
|----------|----------------------|------------|
| Получить количество кампаний | `sdk.promotion.getCampaignCount()` | Сводка по кампаниям |
| Список кампаний | `sdk.promotion.getAdvertsV2({ statuses?, payment_type? })` | 7.0.0. WB отключит v2 10.01.2027. В релизе после 7.0.0 появится getAdvertsV3. |
| Создать рекламную кампанию | `sdk.promotion.createCampaign(data)` | Новая рекламная кампания |
| Получить баланс рекламы | `sdk.promotion.getAdvBalance()` | Рекламный баланс |
| Получить бюджет рекламы | `sdk.promotion.postV2Budget({ advertIds })` | Бюджеты кампаний (1–50 ID за запрос) |
| Пополнить бюджет | `sdk.promotion.createBudgetDeposit(data, { id })` | Добавить средства в кампанию |
| Запустить кампанию | `sdk.promotion.startCampaign(id)` | Запуск / возобновление кампании |
| Приостановить кампанию | `sdk.promotion.pauseCampaign(id)` | Пауза кампании |
| Получить полную статистику | `sdk.promotion.getAdvV4Fullstats({ advertIds, beginDate, endDate })` | Плоская статистика по кампаниям. `getAdvFullstats()` (v3) депрекирован — WB отключает его 2027-02-08 |

### Тарифы

| Операция | Фактический метод SDK | Примечания |
|----------|----------------------|------------|
| Получить ставки комиссии | `sdk.tariffs.getTariffsCommission({ locale? })` | Комиссии по категориям |
| Получить тарифы на коробки | `sdk.tariffs.getTariffsBox(date)` | Плата за хранение коробок |
| Получить тарифы на паллеты | `sdk.tariffs.getTariffsPallet(date)` | Плата за хранение паллет |
| Получить тарифы на возвраты | `sdk.tariffs.getTariffsReturn(date)` | Плата за обработку возвратов |

### Общее

| Операция | Фактический метод SDK | Примечания |
|----------|----------------------|------------|
| Тестировать соединение | `sdk.general.ping()` | Проверить подключение API |
| Получить новости | `sdk.general.news({ from?, fromID? })` | Обновления портала продавца |
| Получить информацию о продавце | `sdk.general.sellerInfo()` | Информация об аккаунте |

### Распространенные паттерны

❌ Вызов listProducts, getOrders, getBalance или createProduct у этих модулей приведёт к TypeError. В 7.x используйте методы ниже. Для создания карточки передайте массив групп в createCardsUpload.

```typescript
const cards = await sdk.products.getCardsList({ settings: { cursor: { limit: 100 } } });
const orders = await sdk.ordersFBS.orders({ limit: 100, next: 0 });
const balance = await sdk.finances.getAccountBalance();
const today = new Date().toISOString().slice(0, 10);
const report = await sdk.analytics.getSalesFunnelProducts({
  selectedPeriod: { start: today, end: today }, limit: 100, offset: 0
});
```

---

## Режим отладки

### Включить логирование отладки

Чтобы видеть детальные операции SDK, включите режим отладки:

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  logLevel: 'debug'  // 'debug' | 'info' | 'warn' | 'error'
});
```

### Уровни логирования

| Уровень | Когда использовать | Что вы увидите |
|---------|-------------------|----------------|
| `debug` | Разработка/устранение неполадок | Все операции SDK, запросы, ответы |
| `info` | Обычная работа | Важные события, успешные операции |
| `warn` | Продакшн | Предупреждения, повторы, восстановимые ошибки |
| `error` | Продакшн | Только ошибки |

### Пример вывода отладки

```
[2024-10-27T10:30:45.123Z] [DEBUG] Начат API вызов: GET /content/v2/object/parent/all
[2024-10-27T10:30:45.124Z] [DEBUG] Заголовки запроса: {
  "Authorization": "Bearer ey***",
  "Content-Type": "application/json",
  "User-Agent": "wildberries-sdk/4.1.0"
}
[2024-10-27T10:30:45.368Z] [DEBUG] Статус ответа: 200
[2024-10-27T10:30:45.368Z] [DEBUG] Время ответа: 245ms
[2024-10-27T10:30:45.369Z] [INFO] Родительские категории успешно получены
```

### Включить логирование запросов/ответов

Для еще больших деталей включите полное логирование запросов/ответов:

```typescript
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  logLevel: 'debug',
  logRequests: true,   // Логировать полные тела запросов
  logResponses: true   // Логировать полные тела ответов
});
```

⚠️ **Предупреждение:** Никогда не включайте логирование запросов/ответов в продакшн - логи могут содержать конфиденциальные данные.

### Рабочий процесс отладки

1. **Включить режим отладки** - Начните с `logLevel: 'debug'`
2. **Воспроизвести проблему** - Запустите проблемный код
3. **Проанализировать логи** - Ищите ошибки, тайм-ауты, неожиданные ответы
4. **Проверить код ошибки** - См. [Справочник кодов ошибок](#справочник-кодов-ошибок)
5. **Применить решение** - Следуйте шагам устранения неполадок ниже

---

## Проблемы аутентификации

Проблемы аутентификации - наиболее распространенные проблемы SDK. Они возникают, когда API ключ недействителен, отсутствует или неправильно настроен.

### Проблема 1: Ошибка аутентификации

**Сообщение об ошибке:**
```
AuthenticationError: Invalid API key
    at AuthManager.validate (auth-manager.ts:45)
    at WildberriesSDK.constructor (index.ts:28)
```

**Причина:** API ключ недействителен, истек или неправильно отформатирован.

**Что пошло не так:**
- API ключ не установлен в окружении
- API ключ содержит лишние пробелы или кавычки
- API ключ был отозван в панели Wildberries
- Неправильный API ключ для окружения

**Решение:**

1. **Проверить, что API ключ установлен:**
   ```bash
   echo $WB_API_KEY
   # Должен вывести строку из 64 символов
   ```

2. **Проверить формат ключа:**
   ```typescript
   // ❌ НЕПРАВИЛЬНО - Лишние кавычки или пробелы
   const sdk = new WildberriesSDK({ apiKey: ' eyJhbG... ' });

   // ✅ ПРАВИЛЬНО - Чистый API ключ
   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!
   });
   ```

3. **Проверить, что ключ активен:**
   - Войдите в [Портал продавца Wildberries](https://seller.wildberries.ru)
   - Перейдите в Настройки → API ключи
   - Проверьте, что статус ключа "Активен"
   - Проверьте, что разрешения ключа соответствуют вашим потребностям

4. **Протестировать валидность ключа:**
   ```typescript
   import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!,
     logLevel: 'debug'
   });

   // Тест с ping конечной точкой
   try {
     await sdk.general.ping();
     console.log('✅ API ключ валиден');
   } catch (error) {
     console.error('Ping failed:', error instanceof Error ? error.name : 'unknown');
   }
   ```

**Как предотвратить:**
- Хранить API ключи в переменных окружения
- Никогда не коммитить API ключи в систему контроля версий
- Добавить `.env` в `.gitignore`
- Ротировать ключи регулярно (каждые 90 дней)
- Использовать разные ключи для dev/staging/prod

---

### Проблема 2: 401 Неавторизован

**Сообщение об ошибке:**
```
AuthenticationError: 401 Unauthorized - Missing or invalid authorization header
```

**Причина:** Заголовок авторизации не отправлен с запросом.

**Что пошло не так:**
- API ключ не предоставлен при инициализации SDK
- API ключ был undefined или null
- Использование SDK до завершения инициализации

**Решение:**

```typescript
// ❌ НЕПРАВИЛЬНО - API ключ undefined
const sdk = new WildberriesSDK({
  apiKey: process.env.WRONG_VAR_NAME  // Возвращает undefined
});

// ✅ ПРАВИЛЬНО - Проверка существования ключа
const apiKey = process.env.WB_API_KEY;
if (!apiKey) {
  throw new Error('Требуется переменная окружения WB_API_KEY');
}

const sdk = new WildberriesSDK({ apiKey });
```

**Как предотвратить:**
- Всегда валидировать API ключ перед инициализацией SDK
- Использовать TypeScript non-null assertion (`!`) только когда уверены
- Добавлять проверки времени выполнения в production коде

---

### Проблема 3: API ключ не найден

**Сообщение об ошибке:**
```
Error: WB_API_KEY environment variable is not set
```

**Причина:** Переменная окружения не загружена или названа неправильно.

**Что пошло не так:**
- Файл `.env` не в корне проекта
- `dotenv` не настроен правильно
- Неправильное имя переменной в файле `.env`
- Переменные окружения не загружены в продакшн

**Решение:**

1. **Создать файл `.env` в корне проекта:**
   ```bash
   # .env
   WB_API_KEY=your_64_character_api_key_here
   ```

2. **Загрузить переменные окружения:**
   ```typescript
   import dotenv from 'dotenv';
   dotenv.config();

   import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!
   });
   ```

3. **Развертывание в продакшн:**
   ```bash
   # Установить переменную окружения в продакшн
   export WB_API_KEY=your_api_key

   # Или использовать платформо-специфичную конфигурацию
   # Vercel: vercel env add WB_API_KEY
   # Heroku: heroku config:set WB_API_KEY=...
   # AWS: Настроить в Systems Manager Parameter Store
   ```

**Как предотвратить:**
- Документировать переменные окружения в README
- Использовать файл `.env.example` как шаблон
- Валидировать обязательные переменные окружения при запуске
- Использовать управление секретами в продакшн

---

### Проблема 4: Доступ запрещен

**Сообщение об ошибке:**
```
AuthenticationError: 403 Forbidden - Insufficient permissions for this operation
```

**Причина:** API ключ не имеет необходимых разрешений для операции.

**Что пошло не так:**
- API ключ создан с ограниченными разрешениями
- Попытка доступа к ограниченным конечным точкам
- Разрешения ключа изменены в панели Wildberries

**Решение:**

1. **Проверить требуемые разрешения:**

   | Операция | Требуемое разрешение |
   |----------|---------------------|
   | Чтение товаров | `products:read` |
   | Создание/обновление товаров | `products:write` |
   | Чтение заказов | `orders:read` |
   | Обновление статуса заказа | `orders:write` |
   | Чтение финансов | `finances:read` |
   | Чтение аналитики | `analytics:read` |

2. **Обновить разрешения API ключа:**
   - Войдите в портал продавца Wildberries
   - Перейдите в Настройки → API ключи
   - Нажмите на ваш API ключ
   - Включите требуемые разрешения
   - Сохраните изменения

3. **Создать новый ключ с полными разрешениями:**
   ```typescript
   // Если обновление разрешений не работает, создайте новый ключ
   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY_FULL!  // Новый ключ со всеми разрешениями
   });
   ```

**Как предотвратить:**
- Создавать API ключи с соответствующими разрешениями с самого начала
- Документировать требуемые разрешения в коде
- Использовать разные ключи для разных операций
- Проверять разрешения перед развертыванием

---

### Проблема 5: Токен истек

**Сообщение об ошибке:**
```
AuthenticationError: 401 Unauthorized - Token has expired
```

**Причина:** API ключ истек и требует обновления.

**Что пошло не так:**
- API ключи имеют даты истечения
- Ключ не ротирован до истечения
- Автоматическое обновление не сработало

**Решение:**

1. **Проверить истечение ключа:**
   - Войдите в портал продавца Wildberries
   - Перейдите в Настройки → API ключи
   - Проверьте колонку "Истекает"

2. **Сгенерировать новый ключ:**
   ```bash
   # Обновить переменную окружения с новым ключом
   export WB_API_KEY=new_api_key

   # Или обновить файл .env
   echo "WB_API_KEY=new_api_key" > .env
   ```

3. **Реализовать ротацию ключей:**
   ```typescript
   // Мониторинг истечения ключа
   import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!,
     onAuthError: async (error) => {
       if (error.message.includes('expired')) {
         // Оповестить операционную команду
         console.error('⚠️ API ключ истек - требуется ротация');
         // Отправить уведомление
       }
     }
   });
   ```

**Как предотвратить:**
- Установить напоминания в календаре за 30 дней до истечения
- Реализовать автоматическую ротацию ключей
- Мониторить истечение ключей в CI/CD
- Использовать ключи с более длительными периодами валидности

---

## Проблемы лимита запросов

Ограничение запросов защищает API от злоупотреблений и обеспечивает справедливое распределение ресурсов. Правильное понимание и обработка лимитов запросов критически важны для production приложений.

### Проблема 6: 429 Слишком много запросов

**Сообщение об ошибке:**
```
RateLimitError: Rate limit exceeded (3 requests per minute)
Retry after: 20000ms
```

**Причина:** Превышен лимит запросов для конечной точки.

**Что пошло не так:**
- Запросы делаются слишком быстро
- Не соблюдаются интервалы лимита запросов
- Несколько экземпляров SDK делают параллельные запросы
- Недостаточная задержка между запросами

**Решение:**

1. **SDK автоматически обрабатывает повторы:**
   ```typescript
   try {
     // SDK автоматически ждет и повторяет
     const result = await sdk.products.createCardsUpload(data);
     if (result.error) throw new Error(result.errorText);
   } catch (error) {
     if (error instanceof RateLimitError) {
       // Это происходит только после исчерпания всех повторов
       console.log(`Лимит запросов. Повтор через ${error.retryAfter}ms`);
     } else {
       throw error;
     }
   }
   ```

   > **Примечание:** При повторе после 429 SDK берёт время ожидания из заголовка сервера `Retry-After`. Если заголовок отсутствует или некорректен, используется заголовок WB `X-Ratelimit-Retry` (в секундах), и только затем — настроенный backoff.

2. **Проверить лимиты запросов конечной точки:**

   | Конечная точка | Лимит запросов | Интервал |
   |----------------|---------------|----------|
   | `products.createCardsUpload()` | 10 | 1 минута |
   | `products.getCardsList()` | 80 | 1 минута |
   | `ordersFBS.orders()` | 300 | 1 минута |
   | `analytics.getSalesFunnelProducts()` | 3 | 1 минута |
   | `reports.paidStorage()` | 1 | 1 минута |

3. **Реализовать пакетную обработку запросов:**
   ```typescript
   // ❌ Отдельный вызов для каждой группы быстро исчерпает лимит.
   async function uploadIndividually(groups: typeof data) {
     for (const group of groups) await sdk.products.createCardsUpload([group]);
   }

   // ✅ Здесь берём до 10 групп за раз, ограничивая тело запроса 10 МБ.
   for (let i = 0; i < data.length; i += 10) {
     const result = await sdk.products.createCardsUpload(data.slice(i, i + 10));
     if (result.error) throw new Error(result.errorText);
     await sleep(6000);
   }
   ```

   **Примечание**: Передавайте в createCardsUpload до 100 групп за запрос. Соблюдайте ограничение в 10 МБ.

4. **Использовать очередь запросов:**
   ```typescript
   import { Queue } from 'bullmq';

   const queue = new Queue('wildberries-api');

   // Добавить запросы в очередь
   for (const product of products) {
     await queue.add('create-product', product, {
       rateLimiter: { max: 1, duration: 10000 }  // 1 на 10с
     });
   }
   ```

**Как предотвратить:**
- Проверить лимиты запросов в [Руководстве по производительности](/ru/guides/performance-tuning.md)
- Реализовать пакетную обработку для массовых операций
- Использовать очереди для фоновой обработки
- Мониторить использование лимита запросов
- Рассмотреть обновление до более высокого уровня при постоянном достижении лимитов

---

### Проблема 7: Квота исчерпана

**Сообщение об ошибке:**
```
RateLimitError: Daily quota exceeded (10,000 requests per day)
Reset at: 2024-10-28T00:00:00Z
```

**Причина:** Превышена дневная или месячная квота API.

**Что пошло не так:**
- Слишком много запросов в платежном периоде
- Неожиданный всплеск трафика
- Неэффективные паттерны использования API
- Разработка/тестирование потребляют production квоту

**Решение:**

1. **Мониторить использование API:**
   ```typescript
   // Примечание: У SDK нет метода getQuotaStatus()
   // Мониторьте использование, отслеживая запросы в вашем приложении

   let requestCount = 0;
   const dailyLimit = 10000;

   async function trackRequest<T>(operation: () => Promise<T>): Promise<T> {
     if (requestCount >= dailyLimit) {
       throw new Error(`Дневная квота исчерпана (${dailyLimit} запросов/день). Сброс в полночь UTC.`);
     }
     requestCount++;
     return await operation();
   }

   // Использовать обертку для всех API вызовов
   const products = await trackRequest(() => sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } }));
   ```

2. **Оптимизировать использование API:**
   ```typescript
   // ❌ НЕПРАВИЛЬНО - Опрос каждую секунду
   setInterval(async () => {
     const orders = await sdk.ordersFBS.orders({ limit: 100, next: 0 });  // 86,400 запросов/день!
   }, 1000);

   // ✅ ПРАВИЛЬНО - Опрашивать реже
   setInterval(async () => {
     const orders = await sdk.ordersFBS.orders({ limit: 100, next: 0 });
   }, 60000);  // Каждую минуту = 1,440 запросов/день
   ```

3. **Реализовать кэширование:**
   ```typescript
   import NodeCache from 'node-cache';

   const cache = new NodeCache({ stdTTL: 300 });  // Кэш на 5 минут

   async function getCategoriesWithCache() {
     const cached = cache.get('categories');
     if (cached) return cached;

     const categories = await sdk.products.getParentAll();
     cache.set('categories', categories);
     return categories;
   }
   ```

4. **Повысить квоту:**
   - Связаться с поддержкой Wildberries для увеличения квоты
   - Рассмотреть корпоративный тариф для неограниченных запросов
   - Использовать отдельные аккаунты для dev/staging/production

**Как предотвратить:**
- Ежедневно мониторить использование квоты
- Установить оповещения при 80% использования квоты
- Агрессивно использовать кэширование
- Оптимизировать запросы (пагинация, фильтры)
- Использовать вебхуки вместо опроса, где доступно

---

### Проблема 8: Запрос ограничен

**Сообщение об ошибке:**
```
RateLimitError: Too many concurrent requests (max: 10)
```

**Причина:** Превышено максимальное количество одновременных соединений.

**Что пошло не так:**
- Слишком много параллельных запросов
- Не ограничена параллельность в коде
- Несколько воркеров одновременно обращаются к API

**Решение:**

1. **Ограничить параллельность:**
   ```typescript
   import pLimit from 'p-limit';

   const limit = pLimit(10);  // Макс 10 одновременных запросов

   const promises = data.map(group =>
     limit(() => sdk.products.createCardsUpload([group]))
   );

   const results = await Promise.all(promises);
   ```

2. **Использовать пул воркеров:**
   ```typescript
   import { Worker } from 'worker_threads';

   const pool = new Pool({
     max: 5,  // Макс 5 воркеров
     create: () => new Worker('./api-worker.js')
   });

   for (const product of products) {
     await pool.run(product);  // Автоматически ставится в очередь
   }
   ```

3. **Настроить параллельность SDK:**
   ```typescript
   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!,
     maxConcurrentRequests: 10  // Ограничить одновременные запросы
   });
   ```

**Как предотвратить:**
- Всегда ограничивать параллельность в параллельных операциях
- Использовать пулы соединений
- Мониторить активные соединения
- Координировать между несколькими экземплярами сервиса

---

### Проблема 9: Неясный лимит запросов

**Сообщение об ошибке:** *(Нет ошибки - просто путаница с лимитами)*

**Причина:** Неопределенность относительно того, какие лимиты запросов для конкретных конечных точек.

**Что пошло не так:**
- Лимиты запросов не ясно документированы
- Разные лимиты для каждой конечной точки
- Лимиты меняются в зависимости от уровня аккаунта

**Решение:**

1. **Настроить лимиты запросов через SDKConfig:**
   ```typescript
   // Лимиты запросов настраиваются при инициализации SDK
   const sdk = new WildberriesSDK({
     apiKey: 'your-api-key',
     rateLimitConfig: {
       requestsPerSecond: 10,
       requestsPerMinute: 100,
     },
   });
   ```

2. **Просмотреть документацию:**
   - См. [Руководство по настройке производительности](/ru/guides/performance-tuning.md#оптимизация-лимитов-запросов)
   - Проверить [Справочник API (English)](/api/modules)
   - Просмотреть документацию Wildberries API

3. **Протестировать лимиты запросов:**
   ```typescript
   // Наблюдайте за ограниченной серией обычных запросов. Лимиты SDK и повторы влияют на результат.
   let requestCount = 0;
   const startTime = Date.now();

   try {
     while (requestCount < 5) {
       await sdk.products.getCardsList({ settings: { cursor: { limit: 1 } } });
       requestCount++;
       console.log(`Запрос ${requestCount} успешен`);
     }
   } catch (error) {
     if (error instanceof RateLimitError) {
       const elapsed = Date.now() - startTime;
       console.log(`Лимит запросов: ${requestCount} запросов за ${elapsed}ms`);
     }
   }
   ```

**Как предотвратить:**
- Просмотреть лимиты запросов перед реализацией
- Документировать лимиты в комментариях кода
- Настроить мониторинг для достижения лимитов запросов
- Тщательно тестировать в среде разработки

---

## Проблемы сети

Сетевые проблемы возникают между вашим приложением и серверами Wildberries API. Они могут быть вызваны проблемами подключения, проблемами DNS, правилами межсетевого экрана или ошибками SSL сертификатов.

### Проблема 10: ECONNREFUSED

**Сообщение об ошибке:**
```
NetworkError: connect ECONNREFUSED 185.12.34.56:443
```

**Причина:** Соединение с сервером API отклонено.

**Что пошло не так:**
- Сервер API не работает
- Неправильно настроен базовый URL
- Межсетевой экран блокирует исходящие соединения
- Проблемы с сетевым подключением

**Решение:**

1. **Проверить статус API:**
   ```bash
   # Тестировать подключение
   curl -I https://content-api.wildberries.ru/ping

   # Проверить разрешение DNS
   nslookup content-api.wildberries.ru
   ```

2. **Проверить конфигурацию SDK:**
   ```typescript
   // ❌ НЕПРАВИЛЬНО - Неправильный базовый URL
   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!,
     baseUrls: {
       products: 'https://wrong-api.wildberries.ru'  // Опечатка!
     }
   });

   // ✅ ПРАВИЛЬНО - Использовать URL по умолчанию или проверить пользовательские URL
   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!
     // Использует правильные URL по умолчанию
   });
   ```

3. **Проверить правила межсетевого экрана:**
   ```bash
   # Разрешить исходящий HTTPS
   sudo ufw allow out 443/tcp

   # Проверить iptables
   sudo iptables -L OUTPUT
   ```

4. **Протестировать из другой сети:**
   ```bash
   # Тест из командной строки
   curl https://content-api.wildberries.ru/ping

   # Если это работает, но SDK нет, проблема в приложении
   # Если это не работает, проблема в сети/межсетевом экране
   ```

**Как предотвратить:**
- Мониторить доступность API
- Реализовать проверки работоспособности
- Настроить оповещения для ошибок соединения
- Использовать логику повторов (SDK делает это автоматически)
- Документировать сетевые требования

---

### Проблема 11: ETIMEDOUT

**Сообщение об ошибке:**
```
NetworkError: Request timeout after 30000ms
```

**Причина:** Запрос занял больше времени, чем настроенный тайм-аут.

**Что пошло не так:**
- Медленное сетевое соединение
- Сервер API перегружен
- Большой ответный пакет
- Тайм-аут настроен слишком коротко

**Решение:**

1. **Увеличить тайм-аут:**
   ```typescript
   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!,
     timeout: 60000  // 60 секунд (по умолчанию: 30с)
   });
   ```

2. **Реализовать повтор с экспоненциальной задержкой:**
   ```typescript
   // SDK обрабатывает это автоматически
   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!,
     retryConfig: {
       maxRetries: 3,
       retryDelay: 1000,
       exponentialBackoff: true
     }
   });
   ```

3. **Оптимизировать размер запроса:**
   ```typescript
   // ❌ Максимальная первая страница расходует лишнюю память, если нужно всего несколько заказов.
   const large = await sdk.ordersFBS.orders({ limit: 1000, next: 0 });

   // ✅ Обрабатывайте небольшие страницы по курсору ответа.
   let next = 0;
   while (true) {
     const page = await sdk.ordersFBS.orders({ limit: 100, next });
     if (!page.orders?.length) break;
     processOrders(page.orders);
     if (!page.next || page.next === next) break;
     next = page.next;
   }
   ```

4. **Проверить задержку сети:**
   ```bash
   # Измерить задержку
   ping content-api.wildberries.ru

   # Трассировка маршрута
   traceroute content-api.wildberries.ru
   ```

**Как предотвратить:**
- Использовать соответствующие тайм-ауты для типа операции
- Реализовать пагинацию для больших наборов данных
- Мониторить время ответа
- Использовать CDN или региональные конечные точки, если доступно
- Тестировать в production сетевых условиях

---

### Проблема 12: Ошибка SSL сертификата

**Сообщение об ошибке:**
```
NetworkError: SSL certificate verification failed
Error: unable to verify the first certificate
```

**Причина:** Валидация SSL/TLS сертификата не прошла.

**Что пошло не так:**
- Самоподписанный сертификат в разработке
- Корпоративный прокси перехватывает HTTPS
- Устаревшее хранилище сертификатов
- Неправильная конфигурация сертификата

**Решение:**

1. **Обновить CA сертификаты:**
   ```bash
   # Ubuntu/Debian
   sudo apt update
   sudo apt install ca-certificates
   sudo update-ca-certificates

   # macOS
   brew install openssl
   ```

2. **Настроить прокси сертификаты:**
   ```typescript
   import https from 'https';
   import fs from 'fs';

   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!,
     httpsAgent: new https.Agent({
       ca: fs.readFileSync('./corporate-ca.crt')
     })
   });
   ```

3. **Отключить валидацию сертификата (только dev):**
   ```typescript
   // ⚠️ ПРЕДУПРЕЖДЕНИЕ: НИКОГДА не используйте в продакшн!
   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!,
     httpsAgent: new https.Agent({
       rejectUnauthorized: false  // ТОЛЬКО DEV!
     })
   });
   ```

4. **Проверить сертификат:**
   ```bash
   # Проверить сертификат
   openssl s_client -connect content-api.wildberries.ru:443 -showcerts
   ```

**Как предотвратить:**
- Держать CA сертификаты обновленными
- Документировать требования прокси
- Использовать правильные сертификаты во всех окружениях
- Никогда не отключать валидацию сертификатов в продакшн

---

## Проблемы валидации

Ошибки валидации возникают, когда данные запроса не соответствуют требованиям API. Их обычно быстро исправить, как только вы поймете, что не так.

### Проблема 13: Ошибка валидации

**Сообщение об ошибке:**
```
ValidationError: Invalid request data
Field: vendorCode - Value is required
Field: subjectID - Must be a valid subject ID
```

**Причина:** Данные запроса не соответствуют правилам валидации API.

**Что пошло не так:**
- Отсутствуют обязательные поля
- Неверные значения полей
- Неправильные типы данных
- Нарушены ограничения полей

**Решение:**

1. **Проверить требования к полям:**
   Именованный тип CardsUploadRequest появится в релизе после 7.0.0. Для совместимости с 7.0.0 выведите тип из публичного метода. Добавьте атрибуты и размеры, обязательные для вашего предмета.

   ```typescript
   type Upload = NonNullable<Parameters<typeof sdk.products.createCardsUpload>[0]>;

   // ❌ Одного названия недостаточно. Нужна группа с артикулом продавца.
   const incomplete = { title: 'Headphones' };

   // ✅ Минимальная структура
   const data: Upload = [{
     subjectID: 123,
     variants: [{ vendorCode: 'TEST-001', title: incomplete.title }]
   }];
   ```

2. **Использовать валидацию TypeScript:**
   ```typescript
   // TypeScript обнаружит отсутствие vendorCode в этом массиве.
   const variant = { title: 'Headphones', vendorCode: 'TEST-001' };
   await sdk.products.createCardsUpload([{ subjectID: 123, variants: [variant] }]);
   ```

3. **Добавить валидацию времени выполнения:**
   ```typescript
   async function uploadChecked(subjectID: number, vendorCode: string) {
     if (!Number.isSafeInteger(subjectID) || subjectID < 1 || !vendorCode.trim()) {
       throw new Error('Invalid subjectID or vendorCode');
     }
     return sdk.products.createCardsUpload([{
       subjectID, variants: [{ vendorCode: vendorCode.trim() }]
     }]);
   }
   ```

4. **Просмотреть документацию API:**
   - См. [ProductsModule API (English)](/api/classes/ProductsModule)
   - Проверить требования к полям в определениях типов
   - Просмотреть примеры в [Лучших практиках](/ru/guides/best-practices.md)

**Как предотвратить:**
- Использовать TypeScript для валидации во время компиляции
- Добавить валидацию времени выполнения для пользовательского ввода
- Просмотреть документацию API перед реализацией
- Тестировать с различными комбинациями ввода
- Использовать библиотеки валидации схем

---

### Проблема 14: Отсутствует обязательное поле

**Сообщение об ошибке:**
```
ValidationError: Missing required field 'vendorCode'
```

**Причина:** Обязательное поле не предоставлено в запросе.

**Что пошло не так:**
- Забыли включить обязательное поле
- Опечатка в имени поля
- Поле null или undefined
- Использовано неправильное имя поля

**Решение:**

```typescript
// ❌ Пустая строка имеет верный тип, но не подходит для артикула продавца.
const invalid = { vendorCode: '  ' };

// ✅ Проверьте артикул перед отправкой группы.
async function createVariant(subjectID: number, vendorCode: string) {
  if (!vendorCode.trim()) throw new Error('Missing vendorCode');
  return sdk.products.createCardsUpload([{
    subjectID, variants: [{ vendorCode: vendorCode.trim() }]
  }]);
}
```

**Как предотвратить:**
- Использовать интерфейсы TypeScript
- Валидировать данные перед API вызовами
- Использовать валидацию форм в UI
- Добавлять JSDoc комментарии с обязательными полями

---

### Проблема 15: Неверный формат

**Сообщение об ошибке:**
```
ValidationError: Invalid format for field 'price'
Expected: number, Received: string
```

**Причина:** Значение поля не соответствует ожидаемому формату или типу.

**Что пошло не так:**
- Строка вместо числа
- Число вместо строки
- Неверный формат даты
- Неправильное значение enum

**Решение:**

```typescript
// ❌ parseInt принимает лишние символы в конце: parseInt("5999abc", 10) вернёт 5999.
// ✅ Проверьте всю строку и передайте число в метод установки цен.
async function submitPrice(nmID: number, input: string) {
  const price = Number(input);
  if (!/^\d+$/.test(input) || !Number.isSafeInteger(price) || price <= 0) {
    throw new Error('Invalid price');
  }
  return sdk.products.createUploadTask([{ nmID, price }]);
}
```

**Распространенные требования к форматам:**

| Поле | Формат | Пример |
|------|--------|--------|
| Цена | Число (валюта товара) | `5999` (5999 RUB) |
| Дата | ISO 8601 | `"2024-10-27T10:30:00Z"` |
| Телефон | E.164 | `"+79991234567"` |
| Email | RFC 5322 | `"user@example.com"` |
| URL | Валидный URL | `"https://example.com"` |

**Как предотвратить:**
- Использовать типы TypeScript
- Парсить пользовательский ввод в правильные типы
- Валидировать форматы перед API вызовами
- Использовать библиотеки как `date-fns`, `validator.js`

---

### Проблема 16: Несоответствие схемы

**Сообщение об ошибке:**
```
ValidationError: Response doesn't match expected schema
Expected property 'items' to be array, got undefined
```

**Причина:** Структура ответа API изменилась или не соответствует типам SDK.

**Что пошло не так:**
- Несоответствие версии API
- Версия SDK устарела
- Неожиданные изменения API
- Формат ответа изменился

**Решение:**

1. **Проверить версию SDK:**
   ```bash
   # Проверить установленную версию
   npm list daytona-wildberries-typescript-sdk

   # Обновить до последней
   npm update daytona-wildberries-typescript-sdk
   ```

2. **Проверить версию API:**
   ```typescript
   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!,
     apiVersion: 'v2'  // Указать версию API
   });
   ```

3. **Обработать несоответствия схемы:**
   ```typescript
   async function fetchCards() {
     try {
       const result = await sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } });

       // Защитное программирование - проверить структуру
       if (!result.cards || !Array.isArray(result.cards)) {
         console.error('Неожиданная структура ответа:', result);
         throw new Error('Неверный формат ответа');
       }

       return result.cards;
     } catch (error) {
       console.error('Несоответствие схемы:', error);
       // Поведение fallback
     }
   }
   ```

4. **Сообщить разработчикам SDK:**
   - Открыть GitHub issue с примером ответа
   - Включить версию SDK и конечную точку API
   - Предоставить минимальный случай воспроизведения

**Как предотвратить:**
- Зафиксировать версию SDK в package.json
- Тестировать изменения схемы в staging
- Мониторить релизы SDK на предмет breaking changes
- Использовать паттерны защитного программирования

---

## Общие проблемы

Общие проблемы, которые не подходят к другим категориям, но все еще часто встречаются.

### Проблема 17: Модуль не найден

**Сообщение об ошибке:**
```
Error: Cannot find module 'daytona-wildberries-typescript-sdk'
```

**Причина:** SDK не установлен или неправильный путь импорта.

**Что пошло не так:**
- SDK не установлен через npm
- Опечатка в имени пакета
- Неправильный путь импорта
- Node modules не обновлены

**Решение:**

1. **Установить SDK:**
   ```bash
   npm install daytona-wildberries-typescript-sdk
   ```

2. **Проверить установку:**
   ```bash
   npm list daytona-wildberries-typescript-sdk
   ```

3. **Проверить путь импорта:**
   ```typescript
   // ❌ НЕПРАВИЛЬНО
   import { WildberriesSDK } from 'wildberries-sdk';  // Отсутствует @daytona
   import { WildberriesSDK } from '@daytona/wb-sdk';  // Неправильное имя

   // ✅ ПРАВИЛЬНО
   import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
   ```

4. **Очистить кэш и переустановить:**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

**Как предотвратить:**
- Добавить SDK в зависимости package.json
- Использовать точные пути импорта
- Запускать `npm install` после клонирования репозитория
- Документировать установку в README

---

### Проблема 18: TypeError

**Сообщение об ошибке:**
```
TypeError: sdk.products.creatCardsUpload is not a function
```

**Причина:** Неправильное использование SDK или метод не существует.

**Что пошло не так:**
- Опечатка в имени метода
- Использование SDK до инициализации
- Метод удален в версии SDK
- Ошибка деструктуризации

**Решение:**

1. **Проверить имя метода:**
   ```typescript
   // ❌ В creatCardsUpload пропущена буква e.
   await sdk.products.createCardsUpload(data);
   ```

2. **Проверить инициализацию SDK:**
   ```typescript
   // ❌ Обращение к локальному sdk до объявления вызывает ReferenceError.
   // ✅ Сначала создайте экземпляр SDK.
   const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });
   const result = await sdk.products.getCardsList({ settings: { cursor: { limit: 100 } } });
   ```

3. **Проверить существование метода:**
   ```typescript
   // ❌ Методов archiveProduct и deleteProduct нет.
   // ✅ Переместите карточку в корзину по числовому артикулу WB.
   async function moveToTrash(nmID: number) {
     return sdk.products.createDeleteTrash({ nmIDs: [nmID] });
   }
   ```

4. **Использовать TypeScript для автодополнения:**
   ```typescript
   import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!
   });

   // TypeScript предоставляет автодополнение
   // После sdk.products. выберите getCardsList в подсказках.
   sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } });
   ```

**Как предотвратить:**
- Использовать TypeScript для проверки типов
- Просмотреть справочную документацию API
- Использовать автодополнение IDE
- Писать тесты для использования SDK

---

### Проблема 19: Пустой ответ

**Сообщение об ошибке:** *(Нет ошибки - просто пустые данные)*

**Причина:** API не вернул данных для запроса.

**Что пошло не так:**
- Данные не существуют для запроса
- Применены неправильные фильтры
- Неправильные параметры пагинации
- Данные архивированы или удалены

**Решение:**

1. **Проверить фильтры:**
   ```typescript
   const now = Math.floor(Date.now() / 1000);
   const day = 86400;

   // ❌ За последний час заказов может не быть.
   const recent = await sdk.ordersFBS.orders({ limit: 100, next: 0, dateFrom: now - 3600, dateTo: now });

   // ✅ Расширьте диапазон, передав время в секундах Unix.
   const week = await sdk.ordersFBS.orders({ limit: 100, next: 0, dateFrom: now - 7 * day, dateTo: now });
   ```

2. **Проверить пагинацию:**
   ```typescript
   // ❌ Произвольное смещение может пропустить заказы. Начните с next = 0.
   const firstPage = await sdk.ordersFBS.orders({ limit: 100, next: 0 });
   if (firstPage.orders?.length && firstPage.next) {
     const nextPage = await sdk.ordersFBS.orders({ limit: 100, next: firstPage.next });
   }
   ```

3. **Проверить существование данных:**
   ```typescript
   // Проверить, существуют ли данные в панели
   const all = await sdk.products.getCardsList({ settings: { cursor: { limit: 1 } } });
   if (all.cards?.length === 0) {
     console.log('Товары не существуют - сначала создайте некоторые');
   }
   ```

**Как предотвратить:**
- Обрабатывать пустые результаты gracefully
- Предоставлять обратную связь пользователю
- Проверять общее количество перед пагинацией
- Валидировать, что фильтры имеют смысл

---

### Проблема 20: Неожиданное поведение

**Сообщение об ошибке:** *(Нет ошибки - просто неправильное поведение)*

**Причина:** SDK работает не так, как ожидается или документировано.

**Что пошло не так:**
- Непонимание поведения SDK
- Документация неправильная или устаревшая
- Крайний случай не обработан
- Баг в SDK

**Решение:**

1. **Включить режим отладки:**
   ```typescript
   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!,
     logLevel: 'debug'
   });

   // Увидеть, что именно делает SDK
   await sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } });
   ```

2. **Просмотреть документацию:**
   - Проверить [Справочник API (English)](/api/modules)
   - Просмотреть [Лучшие практики](/ru/guides/best-practices.md)
   - Прочитать [Примеры](../../examples/)

3. **Проверить версию SDK:**
   ```bash
   npm list daytona-wildberries-typescript-sdk
   # Обновить, если устарела
   npm update daytona-wildberries-typescript-sdk
   ```

4. **Создать минимальное воспроизведение:**
   ```typescript
   // Изолировать проблему
   import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

   const sdk = new WildberriesSDK({
     apiKey: process.env.WB_API_KEY!
   });

   // Минимальный код, показывающий неожиданное поведение
   const result = await sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } });
   console.log('Ожидалось: 10 товаров');
   console.log('Получено:', result.cards?.length);
   ```

5. **Сообщить о проблеме:**
   - Открыть [GitHub Issue](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)
   - Включить код воспроизведения
   - Предоставить версию SDK, версию Node
   - Включить логи отладки

**Как предотвратить:**
- Тщательно читать документацию
- Тестировать крайние случаи
- Использовать последнюю версию SDK
- Сообщать о багах, чтобы помочь другим

---

## Справочник кодов ошибок

Быстрый справочник для всех кодов ошибок, возвращаемых API.

### HTTP коды статуса

| Код | Ошибка | Категория | Повтор? | Решение |
|-----|--------|----------|--------|---------|
| 200 | OK | Успех | Н/Д | Запрос успешен |
| 201 | Created | Успех | Н/Д | Ресурс создан |
| 400 | Bad Request | Валидация | Нет | Исправить данные запроса |
| 401 | Unauthorized | Аутентификация | Нет | Проверить API ключ |
| 403 | Forbidden | Аутентификация | Нет | Проверить разрешения |
| 404 | Not Found | Общая (WBAPIError) | Нет | Проверить ID ресурса |
| 422 | Unprocessable Entity | Валидация | Нет | Исправить формат запроса |
| 429 | Too Many Requests | Лимит запросов | Да | SDK автоматически повторяет |
| 500 | Internal Server Error | Сервер | Да | SDK автоматически повторяет |
| 502 | Bad Gateway | Сервер | Да | SDK автоматически повторяет |
| 503 | Service Unavailable | Сервер | Да | SDK автоматически повторяет |
| 504 | Gateway Timeout | Сервер | Да | SDK автоматически повторяет |

### Классы ошибок SDK

| Класс ошибки | Когда выбрасывается | Свойства | Восстановление |
|--------------|-------------------|----------|---------------|
| `AuthenticationError` | 401, 403, недействительный ключ | `statusCode`, `message` | Проверить API ключ, проверить разрешения |
| `RateLimitError` | 429, квота исчерпана | `retryAfter`, `statusCode`, `response`, `requestId`, `origin`, `timestamp` | Ждать повтора, SDK обрабатывает автоматически |
| `ValidationError` | 400, 422, неверные данные | `fieldErrors`, `statusCode` | Исправить данные запроса по ошибкам полей |
| `NetworkError` | Тайм-ауты, 5xx, ошибки соединения | `cause`, `isTimeout` | Проверить сеть, SDK автоматически повторяет |
| `WBAPIError` | Все другие ошибки | `statusCode`, `response` | Проверить сообщение об ошибке и документацию |

### Распространенные паттерны ошибок

#### Паттерн 1: Ошибка аутентификации
```typescript
try {
  await sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } });
} catch (error) {
  if (error instanceof AuthenticationError) {
    console.error('Ошибка аутентификации:', error.message);
    // Проверить: API ключ валиден? Разрешения правильные? Ключ не истек?
  }
}
```

#### Паттерн 2: Превышен лимит запросов
```typescript
try {
  await sdk.products.createCardsUpload(data);
} catch (error) {
  if (error instanceof RateLimitError) {
    console.log(`Лимит запросов. Повтор через ${error.retryAfter}ms`);
    // SDK автоматически повторяет - это срабатывает только после исчерпания всех повторов
  }
}
```

#### Паттерн 3: Ошибка валидации
```typescript
try {
  await sdk.products.createCardsUpload(data);
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Валидация не прошла:');
    for (const [field, message] of Object.entries(error.fieldErrors ?? {})) {
      console.error(`  - ${field}: ${message}`);
    }
    // Исправить конкретные поля, упомянутые в error.fieldErrors
  }
}
```

#### Паттерн 4: Сетевая ошибка
```typescript
try {
  await sdk.ordersFBS.orders({ limit: 100, next: 0 });
} catch (error) {
  if (error instanceof NetworkError) {
    if (error.isTimeout) {
      console.error('Тайм-аут запроса');
      // Увеличить тайм-аут или оптимизировать запрос
    } else {
      console.error('Сетевая ошибка:', error.message);
      // Проверить подключение, межсетевой экран, DNS
    }
  }
}
```

---

## Блок-схема устранения неполадок

Быстрое дерево решений для диагностики распространенных проблем.

```
┌─────────────────────────────────────┐
│ Возникла проблема с SDK?            │
└─────────────────┬───────────────────┘
                  │
                  ▼
┌─────────────────────────────────────┐
│ Шаг 1: Включить режим отладки       │
│ logLevel: 'debug'                   │
└─────────────────┬───────────────────┘
                  │
                  ▼
┌─────────────────────────────────────┐
│ Шаг 2: Проверить код ошибки         │
└─────────────────┬───────────────────┘
                  │
          ┌───────┴───────┐
          │               │
    Это 401?         Это 429?
          │               │
          ДА              ДА
          │               │
          ▼               ▼
┌──────────────────┐ ┌──────────────────┐
│ Проблемы         │ │ Проблемы         │
│ аутентификации   │ │ лимита запросов  │
│ - Проверить      │ │ - Ждать повтора  │
│   API ключ       │ │ - Реализовать    │
│ - Проверить      │ │   пакетную       │
│   разрешения     │ │   обработку      │
│ - Тест с ping    │ │                  │
└──────────────────┘ └──────────────────┘
          │
          НЕТ
          │
          ▼
┌─────────────────────────────────────┐
│ Это 400 или 422?                    │
└─────────────────┬───────────────────┘
                  │
                  ДА
                  │
                  ▼
┌─────────────────────────────────────┐
│ Проблемы валидации                  │
│ - Проверить обязательные поля       │
│ - Проверить типы данных             │
│ - Просмотреть ограничения полей     │
└─────────────────┬───────────────────┘
                  │
                  НЕТ
                  │
                  ▼
┌─────────────────────────────────────┐
│ Это ETIMEDOUT или ECONNREFUSED?     │
└─────────────────┬───────────────────┘
                  │
                  ДА
                  │
                  ▼
┌─────────────────────────────────────┐
│ Проблемы сети                       │
│ - Проверить подключение             │
│ - Тестировать разрешение DNS        │
│ - Проверить правила межсетевого     │
│   экрана                            │
│ - Проверить SSL сертификаты         │
└─────────────────┬───────────────────┘
                  │
                  НЕТ
                  │
                  ▼
┌─────────────────────────────────────┐
│ Это TypeError или Module Error?     │
└─────────────────┬───────────────────┘
                  │
                  ДА
                  │
                  ▼
┌─────────────────────────────────────┐
│ Общие проблемы                      │
│ - Проверить установку SDK           │
│ - Проверить пути импорта            │
│ - Просмотреть имена методов         │
│ - Проверить типы TypeScript         │
└─────────────────┬───────────────────┘
                  │
                  НЕТ
                  │
                  ▼
┌─────────────────────────────────────┐
│ Шаг 3: Поиск в документации         │
│ - Проверить справочник API          │
│ - Просмотреть лучшие практики       │
│ - Прочитать примеры                 │
└─────────────────┬───────────────────┘
                  │
                  ▼
┌─────────────────────────────────────┐
│ Шаг 4: Все еще застряли?            │
│ - Поиск в GitHub Issues             │
│ - Проверить FAQ                     │
│ - Создать тему в Discussions        │
│ - Связаться с поддержкой            │
└─────────────────────────────────────┘
```

### Контрольный список быстрой диагностики

Перед углубленным устранением неполадок:

- [ ] **Включить режим отладки** - Установить `logLevel: 'debug'`
- [ ] **Проверить API ключ** - Проверить, что он установлен и валиден
- [ ] **Просмотреть сообщение об ошибке** - Прочитать полный стек трейс ошибки
- [ ] **Проверить код статуса** - См. [Справочник кодов ошибок](#справочник-кодов-ошибок)
- [ ] **Тестировать подключение** - Можете ли вы достичь API?
- [ ] **Проверить версию SDK** - Актуальна ли она?
- [ ] **Проверить версию Node** - Требуется Node 18+
- [ ] **Просмотреть данные запроса** - Валидны ли они?
- [ ] **Проверить лимиты запросов** - Находитесь ли вы в пределах лимитов?
- [ ] **Поиск issues** - Кто-то еще сталкивался с этой проблемой?

---

## Получение помощи

Если вы не можете решить проблему, используя это руководство:

### 1. Поиск в существующих ресурсах

- **GitHub Issues**: [Поиск закрытых и открытых issues](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)
- **FAQ**: Проверить [Часто задаваемые вопросы](/ru/FAQ.md)
- **Справочник API**: Просмотреть [Документацию API (English)](/api/modules)
- **Примеры**: Посмотреть [рабочие примеры](../../examples/)

### 2. Спросить сообщество

- **GitHub Discussions**: [Задавать вопросы и делиться знаниями](https://github.com/salacoste/daytona-wildberries-typescript-sdk/discussions)
- **Stack Overflow**: Отмечать вопросы тегом `wildberries-sdk`

### 3. Сообщить о баге

Если вы нашли баг, [откройте GitHub issue](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues/new).

**Включить в отчет:**

```typescript
// 1. Версия SDK
import { version } from 'daytona-wildberries-typescript-sdk';
console.log('Версия SDK:', version);  // например, 4.1.0

// 2. Версия Node.js
console.log('Версия Node:', process.version);  // например, v20.11.1

// 3. Сообщение об ошибке
// Укажите только тип ошибки. Удалите чувствительные данные.

// 4. Минимальный код воспроизведения
const sdk = new WildberriesSDK({
  apiKey: 'test',  // Не делитесь реальным ключом!
  logLevel: 'debug'
});

try {
  await sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } });
} catch (error) {
  console.error('Произошла ошибка:', error instanceof Error ? error.name : 'unknown');
}

// 5. Логи отладки (с удаленными конфиденциальными данными)
```

### 4. Связаться с поддержкой

Для срочных вопросов или корпоративной поддержки:

- **Email**: support@daytona.com
- **Время ответа**:
  - Критичные проблемы: <24 часа
  - Высокий приоритет: <48 часов
  - Обычный приоритет: <5 рабочих дней

### Что делает отчет о баге хорошим

✅ **Хороший отчет:**
- Ясный, описательный заголовок
- Шаги для воспроизведения
- Ожидаемое vs фактическое поведение
- Версии SDK и Node
- Минимальный пример кода
- Логи отладки (очищенные)
- Детали окружения

❌ **Плохой отчет:**
- "Это не работает"
- Нет примера кода
- Нет сообщения об ошибке
- Нет информации о версии
- Дамп полного кода приложения
- Включены секреты/API ключи

---

## Следующие шаги

- Просмотреть [Руководство по лучшим практикам](/ru/guides/best-practices.md), чтобы избежать распространенных проблем
- Проверить [Руководство по настройке производительности](/ru/guides/performance-tuning.md) для оптимизации
- Прочитать [Справочник API (English)](/api/modules) для детальной документации
- Исследовать [Примеры](../../examples/) для рабочих образцов кода

---

**Последнее обновление**: 2024-10-27
**Версия документа**: 1.0
**Версия SDK**: 4.1.0

Для последней версии этого руководства посетите [GitHub репозиторий](https://github.com/salacoste/daytona-wildberries-typescript-sdk).

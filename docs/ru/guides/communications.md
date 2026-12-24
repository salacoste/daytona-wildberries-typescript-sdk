# Руководство по Коммуникациям

**Полное руководство по функциям взаимодействия с клиентами: чат, вопросы-ответы и управление отзывами**

---

## Обзор

Модуль Communications предоставляет комплексные инструменты для взаимодействия с покупателями через:

- **Чат с Клиентами**: Обмен сообщениями с покупателями в реальном времени, вложения файлов и предпросмотр чатов с последними сообщениями
- **Вопросы-Ответы по Товарам**: Ответы на вопросы клиентов о товарах перед покупкой
- **Отзывы и Рейтинги**: Управление обратной связью от клиентов, ответы на отзывы и улучшение рейтингов товаров

**Модуль**: `sdk.communications`
**Документация API**: [Wildberries Communications API](https://dev.wildberries.ru/openapi/user-communication)

---

## Содержание

- [Управление Чатом с Клиентами](#управление-чатом-с-клиентами)
- [Система Вопросов-Ответов](#система-вопросов-ответов)
- [Отзывы и Рейтинги](#отзывы-и-рейтинги)
- [Лучшие Практики](#лучшие-практики)
- [Лимиты Запросов](#лимиты-запросов)
- [Обработка Ошибок](#обработка-ошибок)
- [Полные Примеры](#полные-примеры)

---

## Управление Чатом с Клиентами

### Получение Списка Чатов

Получите все активные разговоры с покупателями с предпросмотром чатов:

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Получить все чаты
const chats = await sdk.communications.getSellerChats();

// Показать список чатов с последними сообщениями (НОВОЕ в v2.3.2)
chats.result?.forEach(chat => {
  if (chat.lastMessage?.addTimestamp !== undefined) {
    const date = new Date(chat.lastMessage.addTimestamp);
    console.log(`Отправлено: ${date.toLocaleString('ru-RU')}`);
  }

  // Информация о товаре (если связано с конкретным товаром)
  if (chat.goodCard) {
    console.log('Артикул:', chat.goodCard.nmID);
  }

  console.log('---');
});
```

**Интерфейс Ответа**:
```typescript
import type { Chat, ChatsResponse } from 'daytona-wildberries-typescript-sdk/communications';

// В result лежит список чатов. Не пишите replySign и текст переписки в лог.
function findChat(response: ChatsResponse, id: string): Chat | undefined {
  return response.result?.find(chat => chat.chatID === id);
}
```

### Опрос Новых Сообщений

Получение новых событий (сообщений) из чатов:

```typescript
// Первый опрос - получить начальные события
const events1 = await sdk.communications.getSellerEvents();
const batch = events1.result;
console.log('Получено событий:', batch?.events?.length ?? 0);

for (const event of batch?.events ?? []) {
  if (event.isNewChat) console.log('Новый чат');
  const files = event.message?.attachments?.files ?? [];
  console.log('Вложений:', files.length);
  // Для скачивания используйте downloadID выбранного файла.
}

if (batch?.next !== undefined) {
  const events2 = await sdk.communications.getSellerEvents({ next: batch.next });
  console.log('Следующая партия:', events2.result?.events?.length ?? 0);
}
```

**Паттерн Опроса Событий**:
```typescript
import type { Event as ChatEvent } from 'daytona-wildberries-typescript-sdk/communications';

async function pollChatEvents() {
  let cursor: number | undefined;

  while (true) {
    try {
      const response = await sdk.communications.getSellerEvents({ next: cursor });
      if (response.errors?.length || !response.result) throw new Error('Ошибка опроса');

      // Обработка новых событий
      response.result.events?.forEach(event => {
        handleEvent(event);
      });

      // Обновление курсора для следующего опроса
      cursor = response.result.next ?? cursor;

      // Ожидание перед следующим опросом (соблюдение лимитов: 10 запросов/10 сек)
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      console.error('Ошибка опроса');
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

function handleEvent(event: ChatEvent) {
  if (event.eventType === 'message' && event.sender === 'client') {
    console.log('Новое сообщение покупателя');
    // Обработка сообщения клиента...
  }
}
```

### Отправка Сообщений

Ответ на сообщения покупателей:

```typescript
// Получите свежий replySign именно для выбранного чата.
async function sendReply(chatId: string, instruction?: Uint8Array) {
  const chats = await sdk.communications.getSellerChats();
  const chat = chats.result?.find(item => item.chatID === chatId);
  if (!chat?.replySign) throw new Error('Нет replySign');

  const response = await sdk.communications.createSellerMessage({
    replySign: chat.replySign,
    message: instruction ? 'Высылаем инструкцию по применению' : 'Спасибо за ваш вопрос!',
    file: instruction ? [{ filename: 'instruction.pdf', content: instruction }] : undefined
  });
  if (response.errors?.length || !response.result) throw new Error('Проверьте статус отправки');
}
```

**Лимиты Загрузки Файлов**:
- Макс. размер файла: 5MB на файл
- Макс. общий размер: 30MB на сообщение
- Поддерживаемые форматы: JPEG, PNG, PDF

---

## Система Вопросов-Ответов

### Получение Вопросов о Товарах

Получение неотвеченных вопросов о ваших товарах:

```typescript
// Получить все вопросы о товарах
const questions = await sdk.communications.questions({
  isAnswered: false,  // Только неотвеченные вопросы
  take: 100,          // Макс 5000
  skip: 0
});

// Показать вопросы
questions.data?.questions?.forEach(q => {
  console.log(`ID вопроса: ${q.id}`);
  console.log('Артикул товара:', q.productDetails?.nmId);
  console.log('Товар:', q.productDetails?.productName);
  if (q.createdDate) console.log('Задан:', new Date(q.createdDate).toLocaleDateString());

  if (q.answer) {
    console.log(`Редактируемый: ${q.answer.editable}`);
  }

  console.log('---');
});
```

### Ответы на Вопросы

Отправка ответов на вопросы покупателей:

```typescript
// Ответить на вопрос
const updated = await sdk.communications.updateQuestion({
  id: 'question-id',
  state: 'wbRu',
  answer: {
    text: 'Да, этот товар подходит для использования на улице при температуре до -30°C.'
  }
});
if (updated.error) throw new Error('Ответ отклонён');
// Получить статистику вопросов
const stats = await sdk.communications.getQuestionsCountUnanswered();
console.log(`Неотвеченных: ${stats.data?.countUnanswered}`);
console.log('Неотвеченных за сегодня:', stats.data?.countUnansweredToday);
```

---

## Отзывы и Рейтинги

### Получение Отзывов о Товарах

Получение отзывов покупателей с фильтрацией:

```typescript
// Получить все отзывы
const reviews = await sdk.communications.feedbacks({
  isAnswered: false,  // Только неотвеченные отзывы
  take: 100,
  skip: 0
});

// Показать отзывы
reviews.data?.feedbacks?.forEach(review => {
  console.log(`ID отзыва: ${review.id}`);
  console.log('Артикул товара:', review.productDetails?.nmId);
  console.log('Оценка:', review.productValuation);
  if (review.createdDate) console.log('Дата:', new Date(review.createdDate).toLocaleDateString());
  console.log('Можно запросить возврат товара:', review.isAbleReturnProductOrders);

  console.log('---');
});
```

### Ответы на Отзывы

Ответ на отзывы покупателей:

```typescript
// Ответить на положительный отзыв
await sdk.communications.createFeedbacksAnswer({
  id: 'positive-feedback-id',
  text: 'Спасибо за ваш отзыв! Рады, что вам понравился товар. 😊'
});

// Ответить на отрицательный отзыв
await sdk.communications.createFeedbacksAnswer({
  id: 'negative-feedback-id',
  text: 'Приносим извинения за неудобства. Мы исправили эту проблему в новой партии товаров. Свяжитесь с нами для решения вашего вопроса.'
});
```

### Управление Отзывами

SDK позволяет читать архив через `getFeedbacksArchive`. Ручное архивирование и восстановление отзывов в модуле не предусмотрены.

```typescript
const archived = await sdk.communications.getFeedbacksArchive({
  take: 50,
  skip: 0,
  order: 'dateDesc'
});
if (archived.error) throw new Error('Не удалось получить архив');
console.log('Отзывов на странице:', archived.data?.feedbacks?.length ?? 0);
```

### Родительско-Дочерние Отношения Отзывов

Обработка отзывов с родительско-дочерними отношениями:

```typescript
// Ищем связанные отзывы среди обработанных на текущей странице.
const page = await sdk.communications.feedbacks({ isAnswered: true, take: 100, skip: 0 });
for (const parent of page.data?.feedbacks ?? []) {
  if (parent.parentFeedbackId || !parent.childFeedbackId) continue;
  const child = await sdk.communications.feedback({ id: parent.childFeedbackId });
  if (!child.error && child.data) {
    console.log('Первая оценка:', parent.productValuation, 'Повторная:', child.data.productValuation);
  }
}
```

---

## Лучшие Практики

### 1. Время Ответа в Чате

Поле `event.replySign` доступно только для нового чата. Перед каждым ответом получите свежую подпись через `getSellerChats()` по `chatID` покупателя. Если чат не найден или подпись непригодна, пропустите отправку. Не записывайте подпись в журнал.

```typescript
import type { Event as ChatEvent } from 'daytona-wildberries-typescript-sdk/communications';

// Автоматические ответы на частые вопросы
async function handleCustomerMessage(event: ChatEvent) {
  if (event.sender !== 'client' || !event.chatID?.trim()) return;
  const message = event.message?.text?.toLowerCase();

  // Паттерны автоответов
  if (message?.includes('статус заказа')) {
    const chats = await sdk.communications.getSellerChats();
    const replySign = chats.result?.find(chat => chat.chatID === event.chatID)?.replySign;
    if (chats.errors?.length || !replySign?.trim() || replySign.length > 255) return;

    const sent = await sdk.communications.createSellerMessage({
      replySign,
      message: 'Проверяю статус вашего заказа. Один момент...'
    });

    if (sent.errors?.length || !sent.result) throw new Error('Проверьте статус отправки');

    // Получить статус заказа и ответить
    // ... логика поиска заказа
  }
}
```

**Целевое Время Ответа:**
- Первый ответ: <1 часа
- Последующие ответы: <3 часов
- Решение проблемы: <24 часов

### 2. Управление Вопросами-Ответами

**Давайте исчерпывающие ответы:**

```typescript
async function answerProductQuestions() {
  const questions = await sdk.communications.questions({
    isAnswered: false,
    take: 100,
    skip: 0
  });

  for (const q of questions.data?.questions || []) {
    if (!q.id || !q.text || !q.productDetails) continue;
    const answer = generateAnswer(q.text, q.productDetails);

    const updated = await sdk.communications.updateQuestion({
      id: q.id,
      state: 'wbRu',
      answer: { text: answer }
    });
    if (updated.error) throw new Error('Ответ отклонён');

    console.log(`Ответили на вопрос ${q.id}`);
  }
}

function generateAnswer(question: string, product: { productName?: string }): string {
  // Используйте спецификации товара для генерации точных ответов
  // Включайте релевантные детали: размеры, материалы, инструкции по применению
  return `Подробный ответ на основе спецификаций товара...`;
}
```

### 3. Стратегия Ответов на Отзывы

**Отвечайте на все отзывы:**

```typescript
async function respondToReviews() {
  const reviews = await sdk.communications.feedbacks({
    isAnswered: false,
    take: 100,
    skip: 0
  });

  for (const review of reviews.data?.feedbacks || []) {
    if (!review.id || review.productValuation === undefined) continue;
    let response: string;

    // Положительные отзывы (4-5 звезд)
    if (review.productValuation >= 4) {
      response = 'Спасибо за ваш отзыв! Рады, что товар вам понравился. ❤️';
    }
    // Отрицательные отзывы (1-3 звезды)
    else {
      response = `Приносим извинения за неудобства. ${getIssueResolution(review.text ?? '')}`;
    }

    await sdk.communications.createFeedbacksAnswer({
      id: review.id,
      text: response
    });
  }
}

function getIssueResolution(reviewText: string): string {
  // Проанализировать текст отзыва и предоставить соответствующее решение
  if (reviewText.includes('размер')) {
    return 'Мы обновили таблицу размеров для более точного подбора.';
  }
  // ... другие паттерны
  return 'Мы работаем над улучшением качества товара.';
}
```

### 4. Панель Управления Чатами

**Создайте комплексную панель управления чатами:**

```typescript
interface ChatDashboard {
  totalChats: number;
  unreadChats: number;
  recentMessages: Array<{
    chatId: string;
    customer: string;
    lastMessage: string;
    timestamp: Date;
  }>;
}

async function getChatDashboard(): Promise<ChatDashboard> {
  const chats = await sdk.communications.getSellerChats();

  // Сортировать по самым последним сообщениям
  const sortedChats = chats.result
    ?.filter(chat => chat.lastMessage)
    .sort((a, b) => {
      const timeA = a.lastMessage?.addTimestamp ?? 0;
      const timeB = b.lastMessage?.addTimestamp ?? 0;
      return timeB - timeA;  // Новые первыми
    });

  return {
    totalChats: chats.result?.length ?? 0,
    unreadChats: 0,  // TODO: Реализовать отслеживание непрочитанных
    recentMessages: sortedChats?.slice(0, 10).map(chat => ({
      chatId: chat.chatID!,
      customer: chat.clientName!,
      lastMessage: chat.lastMessage!.text!,
      timestamp: new Date(chat.lastMessage!.addTimestamp!)
    })) ?? []
  };
}
```

---

## Лимиты Запросов

**Соблюдайте лимиты API, чтобы избежать блокировок:**

| Эндпоинт | Лимит Запросов |
|----------|----------------|
| `getSellerChats()` | 10 запросов за 10 секунд |
| `getSellerEvents()` | 10 запросов за 10 секунд |
| `createSellerMessage()` | 10 запросов за 10 секунд |
| `questions()` | 180 запросов в минуту |
| `feedbacks()` | 180 запросов в минуту |

**SDK автоматически соблюдает лимиты запросов.** Дополнительное ограничение не требуется.

---

## Обработка Ошибок

### Частые Ошибки

```typescript
import { RateLimitError, ValidationError, WBAPIError } from 'daytona-wildberries-typescript-sdk';

const chats = await sdk.communications.getSellerChats();
const chat = chats.result?.find(item => item.chatID === chatId);
if (!chat?.replySign) throw new Error('Нет replySign');
try {
  const sent = await sdk.communications.createSellerMessage({
    replySign: chat.replySign,
    message: 'Привет!'
  });
  if (sent.errors?.length || !sent.result) throw new Error('Проверьте статус отправки');
} catch (error) {
  if (error instanceof RateLimitError) {
    console.error('Превышен лимит запросов. Повторить после:', error.retryAfter);
    await new Promise(resolve => setTimeout(resolve, error.retryAfter));
    // Повторить...
  } else if (error instanceof ValidationError) {
    console.error('Неверный запрос');
  } else if (error instanceof WBAPIError) {
    console.error('Ошибка API:', error.statusCode);
  } else {
    throw error;
  }
}
```

### Логика Повторных Попыток для Опроса

```typescript
async function pollWithRetry(maxRetries = 3) {
  let retries = 0;

  while (retries < maxRetries) {
    try {
      const events = await sdk.communications.getSellerEvents();
      return events;
    } catch (error) {
      retries++;
      console.error(`Опрос не удался (попытка ${retries}/${maxRetries})`);

      if (retries < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 2000 * retries));
      } else {
        throw error;
      }
    }
  }
}
```

---

## Полные Примеры

### Пример 1: Бот Поддержки Клиентов

```typescript
import type { Event as ChatEvent } from 'daytona-wildberries-typescript-sdk/communications';

import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Чат-бот, который автоматически отвечает на частые вопросы
async function customerSupportBot() {
  let cursor: number | undefined;

  while (true) {
    try {
      const events = await sdk.communications.getSellerEvents({ next: cursor });
      if (events.errors?.length || !events.result) throw new Error('Ошибка опроса');

      for (const event of events.result.events ?? []) {
        if (event.eventType === 'message' && event.sender === 'client') {
          await handleCustomerMessage(event);
        }
      }

      cursor = events.result.next ?? cursor;
      await new Promise(resolve => setTimeout(resolve, 3000));
    } catch (error) {
      console.error('Ошибка бота');
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

async function handleCustomerMessage(event: ChatEvent) {
  if (event.sender !== 'client' || !event.chatID?.trim()) return;
  const text = event.message?.text?.toLowerCase();

  let response: string | null = null;

  // Паттерны автоответов
  if (text?.includes('график работы') || text?.includes('время работы')) {
    response = 'Мы работаем ежедневно с 9:00 до 21:00 по московскому времени.';
  } else if (text?.includes('доставка') || text?.includes('когда придет')) {
    response = 'Доставка обычно занимает 3-7 рабочих дней. Вы можете отследить заказ в личном кабинете.';
  } else if (text?.includes('возврат') || text?.includes('вернуть')) {
    response = 'Вы можете вернуть товар в течение 14 дней. Инструкция: https://...';
  }

  if (response) {
    const chats = await sdk.communications.getSellerChats();
    const replySign = chats.result?.find(chat => chat.chatID === event.chatID)?.replySign;
    if (chats.errors?.length || !replySign?.trim() || replySign.length > 255) return;

    const sent = await sdk.communications.createSellerMessage({
      replySign,
      message: response
    });
    if (sent.errors?.length || !sent.result) throw new Error('Проверьте статус отправки');
    console.log('Автоответ отправлен');
  }
}

// Запустить бота
customerSupportBot();
```

### Пример 2: Панель Управления Вопросами-Ответами

```typescript
// Ежедневная обработка вопросов-ответов
async function processUnansweredQuestions() {
  const questions = await sdk.communications.questions({
    isAnswered: false,
    take: 1000,
    skip: 0
  });

  console.log(`Обработка ${questions.data?.questions?.length} неотвеченных вопросов`);

  for (const question of questions.data?.questions || []) {
    if (!question.id || !question.text || !question.productDetails) continue;
    const answer = await generateProductAnswer(question);

    // Отправить ответ
    const updated = await sdk.communications.updateQuestion({
      id: question.id,
      state: 'wbRu',
      answer: { text: answer }
    });
    if (updated.error) throw new Error('Ответ отклонён');
    console.log('Ответ отправлен');

    // Соблюдение лимита запросов
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Получить обновленную статистику
  const stats = await sdk.communications.getQuestionsCountUnanswered();
  console.log(`Осталось неотвеченных: ${stats.data?.countUnanswered}`);
}

async function generateProductAnswer(question: {
  text?: string;
  productDetails?: { productName?: string; nmId?: number };
}): Promise<string> {
  // Использовать спецификации товара для генерации точного ответа
  const product = question.productDetails ?? {};

  // Пример: Вопросы о размере
  if (question.text?.toLowerCase().includes('размер')) {
    return `Этот товар (${product.productName}) доступен в размерах: ...`;
  }

  // Подробный ответ по умолчанию
  return `Спасибо за ваш вопрос! По товару "${product.productName}" (артикул ${product.nmId}): ...`;
}
```

### Пример 3: Автоматизация Ответов на Отзывы

```typescript
// Автоматизированные ответы на отзывы
async function manageReviews() {
  const reviews = await sdk.communications.feedbacks({
    isAnswered: false,
    take: 500,
    skip: 0
  });

  for (const review of reviews.data?.feedbacks || []) {
    if (!review.id || review.productValuation === undefined) continue;
    const response = generateReviewResponse(review);

    await sdk.communications.createFeedbacksAnswer({
      id: review.id,
      text: response
    });

    console.log('Ответ отправлен. Оценка:', review.productValuation);

    // Соблюдение лимита: 1 запрос за 5 секунд
    await new Promise(resolve => setTimeout(resolve, 6000));
  }
}

function generateReviewResponse(review: { productValuation?: number; text?: string }): string {
  const rating = review.productValuation;

  // 5-звездные отзывы
  if (rating === 5) {
    return 'Спасибо огромное за ваш отзыв! ❤️ Рады, что товар вам понравился!';
  }

  // 4-звездные отзывы
  if (rating === 4) {
    return 'Спасибо за ваш отзыв! Рады, что в целом товар вам понравился. Будем работать над улучшением!';
  }

  // 1-3 звездные отзывы
  const issues = analyzeNegativeReview(review.text ?? '');
  return `Приносим извинения за неудобства! ${issues.resolution} Мы ценим ваш отзыв и работаем над улучшением качества.`;
}

function analyzeNegativeReview(text: string): { issue: string; resolution: string } {
  if (text.toLowerCase().includes('размер')) {
    return {
      issue: 'Размер не подошел',
      resolution: 'Мы обновили таблицу размеров для более точного подбора.'
    };
  }

  if (text.toLowerCase().includes('качество') || text.toLowerCase().includes('брак')) {
    return {
      issue: 'Проблема с качеством',
      resolution: 'Мы усилили контроль качества на производстве.'
    };
  }

  return {
    issue: 'Общая неудовлетворенность',
    resolution: 'Мы работаем над улучшением нашего товара.'
  };
}
```

---

## Связанные Ресурсы

- **[Справочник API](https://salacoste.github.io/daytona-wildberries-typescript-sdk/api/)** - Полная TypeDoc документация
- **[CommunicationsModule API (English)](/api/classes/CommunicationsModule)** - Общая страница модуля
- **[Пример Поддержки Клиентов](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/main/examples/customer-support.ts)** - Полный рабочий пример
- **[Официальная Документация Wildberries](https://dev.wildberries.ru/openapi/user-communication)** - Официальная документация API

---

**Нужна Помощь?** [Открыть issue](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues) или [присоединиться к обсуждениям](https://github.com/salacoste/daytona-wildberries-typescript-sdk/discussions)

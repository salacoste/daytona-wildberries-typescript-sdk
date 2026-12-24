---
title: Руководство по настройке производительности
description: Оптимизация производительности Wildberries SDK - лимиты запросов, кеширование, пакетные операции, пул соединений и управление памятью
layout: doc
---

# Руководство по настройке производительности

Комплексное руководство по оптимизации производительности при работе с Wildberries TypeScript SDK.

## Содержание

- [Обзор](#обзор)
- [Оптимизация лимитов запросов](#оптимизация-лимитов-запросов)
- [Пул соединений](#пул-соединений)
- [Стратегии кеширования](#стратегии-кеширования)
- [Пакетные операции](#пакетные-операции)
- [Управление памятью](#управление-памятью)
- [Мониторинг и профилирование](#мониторинг-и-профилирование)

## Обзор

Wildberries SDK разработан для высокопроизводительных операций со встроенными оптимизациями для лимитов запросов, обработки повторных попыток и эффективной передачи данных. Это руководство охватывает продвинутые техники для максимизации пропускной способности и минимизации задержек.

### Целевые показатели производительности

| Метрика | Цель | Примечания |
|---------|------|------------|
| Накладные расходы SDK | <200мс | На инициализацию операции |
| Размер бандла | <100KB | Сжатый gzip основной SDK |
| Использование памяти | <50MB | В среднем на экземпляр |
| Конкурентные запросы | 100+ | С правильными лимитами запросов |

## Оптимизация лимитов запросов

### Понимание лимитов запросов

Различные модули API имеют разные лимиты запросов:

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  rateLimitConfig: {
    // Глобальные лимиты (применяются ко всем эндпоинтам)
    requestsPerSecond: 10,
    requestsPerMinute: 100,
  }
});
```

### Лимиты для конкретных модулей

```typescript
// Лимиты действуют по методам. Примеры из конфигурации SDK:
// products.getCardsList: 80/min
// products.createCardsUpload: 10/min
// reports.paidStorage: 1/min
```

### Максимизация пропускной способности

**Стратегия 1: Пакетирование запросов**

```typescript
// ❌ Отдельный запрос на каждый артикул
for (const nmID of productIds) {
  await sdk.products.createGoodsFilter({ nmList: [nmID] });
}

// ✅ Запрашивайте цены пакетами, до трёх пакетов одновременно.
const batches = chunk(productIds, 50);
for (let i = 0; i < batches.length; i += 3) {
  await Promise.all(batches.slice(i, i + 3).map(nmList =>
    sdk.products.createGoodsFilter({ nmList })
  ));
}
```

**Стратегия 2: Умное планирование**

```typescript
// Используйте общую очередь для проверок баланса. Лимиты метода в SDK сохраняются.
let available = Promise.resolve();
function scheduledOperation<T>(operation: () => Promise<T>): Promise<T> {
  const result = available.then(operation);
  const pause = () => new Promise<void>(resolve => setTimeout(resolve, 60000));
  available = result.then(pause, pause);
  return result;
}

const balance = await scheduledOperation(() => sdk.finances.getAccountBalance());
```

## Пул соединений

### HTTP/2 мультиплексирование

SDK не предоставляет переключатель HTTP/2 и не принимает экземпляр Axios. Для отдельных HTTP/1.1 запросов приложения используйте пул соединений Node:

```typescript
import axios from 'axios';
import https from 'node:https';

const appClient = axios.create({
  httpsAgent: new https.Agent({ keepAlive: true, maxSockets: 50, maxFreeSockets: 10 })
});
```

### Конфигурация Keep-Alive

```typescript
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  timeout: 30000, // 30 секунд таймаут
  retryConfig: {
    maxRetries: 3,
    retryDelay: 1000,
    exponentialBackoff: true,
  }
});
```

## Стратегии кеширования

### Кеширование в памяти

```typescript
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 300 }); // 5 минут TTL

async function getCachedCategories() {
  const cacheKey = 'categories';

  // Сначала проверка кеша
  const cached = cache.get<Awaited<ReturnType<typeof sdk.products.getParentAll>>>(cacheKey);
  if (cached) {
    return cached;
  }

  // Получение из API
  const categories = await sdk.products.getParentAll();

  // Сохранение в кеш
  cache.set(cacheKey, categories);

  return categories;
}
```

### Кеширование через Redis

```typescript
import Redis from 'ioredis';

const redis = new Redis({
  host: 'localhost',
  port: 6379,
});

async function getCachedBalance(sellerId: string): Promise<Awaited<ReturnType<typeof sdk.finances.getAccountBalance>>> {
  const cacheKey = `wb:${sellerId}:balance`;

  // Попытка получить из кеша
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // Получение из API
  const balance = await sdk.finances.getAccountBalance();

  // Кеширование на 5 минут
  await redis.setex(cacheKey, 300, JSON.stringify(balance));

  return balance;
}
```

### Умная инвалидация кеша

```typescript
class CachedSDK {
  private cache = new Map<string, { data: any; expiry: number }>();

  async getWithCache<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = 300000 // 5 минут
  ): Promise<T> {
    const now = Date.now();
    const cached = this.cache.get(key);

    if (cached && cached.expiry > now) {
      return cached.data;
    }

    const data = await fetcher();
    this.cache.set(key, { data, expiry: now + ttl });

    return data;
  }

  invalidate(pattern: string) {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }
}
```

## Пакетные операции

### Массовые обновления товаров

```typescript
// Одно задание на пакет. Проверяйте результат обработки отдельно через getHistoryTasks.
async function bulkUpdatePricing(updates: Array<{ nmID: number; price: number }>) {
  const results = [];
  for (const batch of chunk(updates, 100)) {
    const response = await sdk.products.createUploadTask(batch);
    if (response.error || !response.data?.id) throw new Error(response.errorText || 'Upload failed');
    results.push(response.data.id);
  }
  return results;
}
```

### Параллельная генерация отчетов

Используйте небольшие наборы периодов платного хранения до восьми дней каждый. SDK ставит обращения к одному методу в очередь с учётом квоты.

```typescript
async function generateMultipleReports(periods: Array<{ dateFrom: string; dateTo: string }>) {
  return Promise.all(periods.map(async period => {
    const task = await sdk.reports.paidStorage(period);
    const id = task.data?.taskId;
    if (!id) throw new Error('Missing task ID');

    for (let attempt = 0; attempt < 30; attempt++) {
      await sleep(5000);
      const { data } = await sdk.reports.getPaidStorageTaskStatus(id);
      if (data?.status === 'done') return sdk.reports.downloadPaidStorageReport(id);
      if (data?.status !== 'new' && data?.status !== 'processing') {
        throw new Error(data?.status ?? 'Missing report status');
      }
    }
    throw new Error('Report timeout');
  }));
}
```

## Управление памятью

### Потоковая передача больших ответов

```typescript
// SDK загружает готовый отчёт целиком. Записывайте NDJSON потоком по одному отчёту.
import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

async function downloadLargeReport(completedIds: string[], outputPath: string) {
  async function* lines() {
    for (const id of completedIds) {
      const rows = await sdk.reports.downloadPaidStorageReport(id);
      for (const row of rows) yield JSON.stringify(row) + '\n';
    }
  }
  await pipeline(lines(), createWriteStream(outputPath));
}
```

### Лучшие практики пагинации

```typescript
async function* iterateAllOrders() {
  let next = 0;
  while (true) {
    const page = await sdk.ordersFBS.orders({ limit: 1000, next });
    if (!page.orders?.length) return;
    yield* page.orders;
    if (!page.next || page.next === next) return;
    next = page.next;
  }
}

for await (const order of iterateAllOrders()) {
  await processOrder(order);
}
```

### Предотвращение утечек памяти

```typescript
class SDKManager {
  private sdk: WildberriesSDK;

  constructor(apiKey: string) {
    this.sdk = new WildberriesSDK({ apiKey });
  }

  async cleanup() {
    // Очистка всех кешей
    this.sdk = null as any;

    // Принудительная сборка мусора (если флаг --expose-gc)
    if (global.gc) {
      global.gc();
    }
  }
}
```

## Мониторинг и профилирование

### Измерение времени запросов

```typescript
class TimedSDK {
  private metrics = new Map<string, number[]>();

  async trackOperation<T>(
    name: string,
    operation: () => Promise<T>
  ): Promise<T> {
    const start = performance.now();

    try {
      return await operation();
    } finally {
      const duration = performance.now() - start;

      if (!this.metrics.has(name)) {
        this.metrics.set(name, []);
      }

      this.metrics.get(name)!.push(duration);
    }
  }

  getMetrics(name: string) {
    const times = this.metrics.get(name) || [];

    return {
      count: times.length,
      avg: times.reduce((a, b) => a + b, 0) / times.length,
      min: Math.min(...times),
      max: Math.max(...times),
      p95: percentile(times, 0.95),
      p99: percentile(times, 0.99),
    };
  }
}
```

### Профилирование памяти

Снимки кучи могут содержать учётные и персональные данные. Запускайте пример
на синтетических данных в рабочем каталоге вне репозитория, доступном только вам.
Не добавляйте файлы в Git и не передавайте их другим людям. После анализа удалите снимки.

```typescript
import { writeHeapSnapshot } from 'node:v8';

writeHeapSnapshot('before.heapsnapshot');
await processLargeDataset();
writeHeapSnapshot('after.heapsnapshot');
```

### Бенчмаркинг производительности

```typescript
import Benchmark from 'benchmark';

const suite = new Benchmark.Suite();

suite
  .add('Последовательные запросы', {
    defer: true,
    fn: async (deferred: any) => {
      for (let i = 0; i < 10; i++) {
        await sdk.products.getCardsList({ settings: { filter: { textSearch: '12345' } } });
      }
      deferred.resolve();
    }
  })
  .add('Параллельные запросы', {
    defer: true,
    fn: async (deferred: any) => {
      await Promise.all(
        Array(10).fill(0).map(() =>
          sdk.products.getCardsList({ settings: { filter: { textSearch: '12345' } } })
        )
      );
      deferred.resolve();
    }
  })
  .on('cycle', (event: any) => {
    console.log(String(event.target));
  })
  .on('complete', function(this: any) {
    console.log('Самый быстрый: ' + this.filter('fastest').map('name'));
  })
  .run({ async: true });
```

## Сводка лучших практик

### ✅ Делайте

- Используйте лимиты запросов для максимизации пропускной способности без достижения лимитов
- Реализуйте кеширование для часто запрашиваемых данных
- Обрабатывайте большие наборы данных с пагинацией и потоковой передачей
- Мониторьте метрики производительности в production
- Используйте пул соединений для лучшего использования ресурсов
- Пакетируйте операции когда возможно
- Профилируйте использование памяти для долгоработающих процессов

### ❌ Не делайте

- Не делайте последовательные запросы когда возможны параллельные
- Не игнорируйте лимиты запросов (вызывает блокировки API)
- Не загружайте целые большие наборы данных в память
- Не пропускайте обработку ошибок в критичных по производительности путях
- Не используйте блокирующие операции в async коде
- Не создавайте новые экземпляры SDK для каждого запроса
- Не отключайте логику повторных попыток для "улучшения скорости"

## Чеклист оптимизации производительности

- [ ] Лимиты запросов настроены правильно
- [ ] Кеширование реализовано для операций с большим количеством чтения
- [ ] Пакетные операции для массовых обновлений
- [ ] Пагинация используется для больших наборов данных
- [ ] Пул соединений включен
- [ ] Время запросов отслеживается
- [ ] Использование памяти профилируется
- [ ] Обработка ошибок не влияет на производительность
- [ ] Лимиты конкурентных запросов соблюдаются
- [ ] Экземпляры SDK переиспользуются между запросами

## Связанная документация

- [Руководство по лучшим практикам](/ru/guides/best-practices.md)
- [Руководство по устранению неполадок](/ru/guides/troubleshooting.md)
- [Справочник API](/api/)
- [Примеры](/ru/examples/)

## Поддержка

По вопросам, связанным с производительностью:
- [GitHub Issues](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)
- [Документация Wildberries API](https://dev.wildberries.ru/)

---
title: Руководство по тестированию
description: Стратегии тестирования для приложений на SDK - юнит-тесты, интеграционные тесты, E2E тесты, моки и интеграция CI/CD
layout: doc
---

# Руководство по тестированию

Комплексное руководство по тестированию приложений, построенных с Wildberries TypeScript SDK.

## Содержание

- [Обзор](#обзор)
- [Стратегия тестирования](#стратегия-тестирования)
- [Юнит-тестирование](#юнит-тестирование)
- [Интеграционное тестирование](#интеграционное-тестирование)
- [End-to-End тестирование](#end-to-end-тестирование)
- [Стратегии мокирования](#стратегии-мокирования)
- [Управление тестовыми данными](#управление-тестовыми-данными)
- [Тестирование производительности](#тестирование-производительности)
- [Интеграция CI/CD](#интеграция-ci-cd)

## Обзор

Тестирование критично для создания надежных приложений с Wildberries SDK. Это руководство охватывает стратегии тестирования, инструменты и лучшие практики для различных сценариев тестирования.

### Пирамида тестирования

```
        /\
       /  \  E2E тесты (Мало)
      /    \
     /------\
    / Интег. \ Интеграционные тесты (Средне)
   /----------\
  /   Юнит    \ Юнит-тесты (Много)
 /--------------\
```

## Стратегия тестирования

### Целевые показатели покрытия

| Тип теста | Покрытие | Цель |
|-----------|----------|------|
| Юнит-тесты | 80%+ | Тестирование отдельных функций |
| Интеграционные тесты | 70%+ | Тестирование модулей SDK |
| E2E тесты | Критические пути | Валидация полного workflow |

### Инструменты и фреймворки

- **Test Runner**: Vitest
- **Мокирование**: MSW (Mock Service Worker)
- **Ассерты**: Vitest expect
- **Покрытие**: @vitest/coverage-v8

## Юнит-тестирование

### Базовый юнит-тест

```typescript
import { describe, it, expect, vi } from 'vitest';
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

describe('WildberriesSDK', () => {
  it('должен инициализироваться с API ключом', () => {
    const sdk = new WildberriesSDK({
      apiKey: 'test-api-key'
    });

    expect(sdk).toBeDefined();
    expect(sdk.products).toBeDefined();
    expect(sdk.ordersFBS).toBeDefined();
  });

  it('должен выбрасывать ошибку без API ключа', () => {
    expect(() => {
      new WildberriesSDK({
        apiKey: ''
      });
    }).toThrow('API key is required');
  });
});
```

### Тестирование методов SDK

```typescript
import { describe, it, expect, vi } from 'vitest';
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

describe('Products', () => {
  it('читает страницу карточек', async () => {
    const sdk = new WildberriesSDK({ apiKey: 'test-only' });
    const read = vi.spyOn(sdk.products, 'getCardsList').mockResolvedValue({
      cursor: { total: 1 },
      cards: [{ nmID: 12345, vendorCode: 'TEST-001' }]
    });

    const page = await sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } });
    expect(read).toHaveBeenCalledWith({ settings: { cursor: { limit: 10 } } });
    expect(page.cards?.[0].nmID).toBe(12345);
  });
});
```

### Тестирование обработки ошибок

```typescript
import { expect, it, vi } from 'vitest';
import {
  WildberriesSDK, AuthenticationError, RateLimitError, ValidationError
} from 'daytona-wildberries-typescript-sdk';

// Подмените вызываемый метод. Тест проверяет передачу исключений. HTTP-ответы проверяйте через MSW.
it.each([
  new AuthenticationError('Unauthorized'),
  new RateLimitError('Rate limit exceeded', 5000),
  new ValidationError('Invalid cursor')
])('передаёт $name', async error => {
  const sdk = new WildberriesSDK({ apiKey: 'test-only' });
  vi.spyOn(sdk.products, 'getCardsList').mockRejectedValueOnce(error);
  await expect(sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } }))
    .rejects.toBe(error);
});
```

## Интеграционное тестирование

### Настройка MSW

```typescript
import { beforeAll, afterEach, afterAll } from 'vitest';
// tests/setup/msw.ts
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';

export const server = setupServer(
  // Products API
  http.post('https://content-api.wildberries.ru/content/v2/get/cards/list', () => {
    return HttpResponse.json({
      cursor: { total: 1 },
      cards: [
        {
          nmID: 12345,
          vendorCode: 'TEST-001',
          title: 'Test Product'
        }
      ]
    });
  }),

  // Finances API
  http.get('https://finance-api.wildberries.ru/api/v1/account/balance', () => {
    return HttpResponse.json({
      current: 100000,
      currency: 'RUB'
    });
  })
);

// Запуск сервера перед всеми тестами
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

// Сброс обработчиков после каждого теста
afterEach(() => server.resetHandlers());

// Очистка после всех тестов
afterAll(() => server.close());
```

### Пример интеграционного теста

Повторы POST включены только для отдельного тестового экземпляра, который читает карточки. На клиентах для изменения данных оставьте повторы записи выключенными.

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { RateLimitError, WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
import { server } from './setup/msw';

describe('Интеграционные тесты Products', () => {
  let sdk: WildberriesSDK;

  beforeEach(() => {
    sdk = new WildberriesSDK({
      apiKey: 'test-only', retryConfig: { maxRetries: 0 }
    });
  });

  it('должен получать список товаров из API', async () => {
    const products = await sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } });

    expect(products.cards).toBeDefined();
    expect(products.cards).toHaveLength(1);
    expect(products.cards?.[0].nmID).toBe(12345);
  });

  it('должен обрабатывать ограничение скорости', async () => {
    // Переопределение обработчика для этого теста
    server.use(
      http.post(
        'https://content-api.wildberries.ru/content/v2/get/cards/list',
        () => {
          return new HttpResponse(null, {
            status: 429,
            headers: {
              'Retry-After': '60'
            }
          });
        }
      )
    );

    await expect(
      sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } })
    ).rejects.toThrow(RateLimitError);
  });

  it('должен повторять запросы при сетевых ошибках', async () => {
    let attemptCount = 0;
    sdk = new WildberriesSDK({
      apiKey: 'test-only',
      retryConfig: { maxRetries: 2, retryDelay: 10, retryWrites: true }
    });

    server.use(
      http.post(
        'https://content-api.wildberries.ru/content/v2/get/cards/list',
        () => {
          attemptCount++;

          if (attemptCount < 3) {
            return new HttpResponse(null, { status: 500 });
          }

          return HttpResponse.json({
            cursor: { total: 1 },
            cards: [{ nmID: 12345 }]
          });
        }
      )
    );

    const result = await sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } });

    expect(attemptCount).toBe(3);
    expect(result.cards).toHaveLength(1);
  });
});
```

### Тестирование асинхронных операций

```typescript
import { it, expect } from 'vitest';
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
import { http, HttpResponse } from 'msw';
import { server } from './setup/msw';

it('загружает отчёт о хранении после готовности', async () => {
  const sdk = new WildberriesSDK({ apiKey: 'test-only' });
  const base = 'https://seller-analytics-api.wildberries.ru/api/v1/paid_storage';
  const taskURL = base + '/tasks/task-123';
  server.use(
    http.get(base, () => HttpResponse.json({ data: { taskId: 'task-123' } })),
    http.get(taskURL + '/status', () => HttpResponse.json({ data: { id: 'task-123', status: 'done' } })),
    http.get(taskURL + '/download', () => HttpResponse.json([{ warehouse: 'Test' }]))
  );

  const task = await sdk.reports.paidStorage({ dateFrom: '2026-01-01', dateTo: '2026-01-07' });
  const id = task.data?.taskId;
  expect(id).toBe('task-123');
  if (!id) throw new Error('Missing task ID');
  const status = await sdk.reports.getPaidStorageTaskStatus(id);
  expect(status.data?.status).toBe('done');
  const rows = await sdk.reports.downloadPaidStorageReport(id);
  expect(rows[0]?.warehouse).toBe('Test');
});
```

## End-to-End тестирование

### Настройка E2E теста

Используйте только отдельного тестового продавца и проверенные данные одного нового варианта с атрибутами предмета и уникальным штрихкодом. Тестовые данные и авторизованный экземпляр SDK предоставляет тестовая среда. Создание асинхронно. При тайм-ауте индексации найдите карточку по уникальному артикулу продавца перед повтором или очисткой.

```typescript
// tests/e2e/setup.ts
import { randomUUID } from 'node:crypto';
import type { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

type Group = NonNullable<Parameters<WildberriesSDK['products']['createCardsUpload']>[0]>[number];

export async function setupE2ETest(sdk: WildberriesSDK, fixture: Group) {
  if (fixture.variants.length !== 1) throw new Error('Expected one test variant');
  const vendorCode = randomUUID();
  const variant = { ...fixture.variants[0], vendorCode };
  const upload = await sdk.products.createCardsUpload([{ ...fixture, variants: [variant] }]);
  if (upload.error) throw new Error(upload.errorText);

  for (let attempt = 0; attempt < 20; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const page = await sdk.products.getCardsList({ settings: { filter: { textSearch: vendorCode } } });
    const card = page.cards?.find(row => row.vendorCode === vendorCode);
    const nmID = card?.nmID;
    if (card && nmID) {
      return {
        nmID, card,
        async cleanup() {
          const trash = await sdk.products.createDeleteTrash({ nmIDs: [nmID] });
          if (trash.error) throw new Error(trash.errorText);
        }
      };
    }
  }
  throw new Error('Check indexing and upload errors for ' + vendorCode);
}
```

### Тест полного workflow

```typescript
import { it, expect } from 'vitest';
import { setupE2ETest } from './setup';
import { sdk, fixture, warehouseId } from './test-seller';

it('отправляет цену и проверяет тестовый остаток', async () => {
  const { nmID, card, cleanup } = await setupE2ETest(sdk, fixture);
  try {
    const chrtId = card.sizes?.[0]?.chrtID;
    if (!chrtId) throw new Error('Missing test size');
    const price = await sdk.products.createUploadTask([{ nmID, price: 1000 }]);
    expect(price.error).not.toBe(true);
    expect(price.data?.id).toBeDefined();

    try {
      await sdk.products.updateStock(warehouseId, { stocks: [{ chrtId, amount: 1 }] });
      const { stocks } = await sdk.products.getStocks(warehouseId, { chrtIds: [chrtId] });
      expect(stocks?.find(row => row.chrtId === chrtId)?.amount).toBe(1);
    } finally {
      await sdk.products.deleteStock(warehouseId, { chrtIds: [chrtId] });
    }
  } finally {
    await cleanup();
  }
}, 120000);
```

## Стратегии мокирования

### Ручное мокирование

```typescript
import { vi, expect } from 'vitest';
// tests/mocks/sdk.ts
export function createMockSDK() {
  return {
    products: {
      getCardsList: vi.fn().mockResolvedValue({
        cards: [{ nmID: 12345 }]
      }),
      createGoodsFilter: vi.fn(),
      createCardsUpload: vi.fn(),
    },
    ordersFBS: {
      orders: vi.fn().mockResolvedValue({
        orders: []
      }),
    },
    finances: {
      getAccountBalance: vi.fn().mockResolvedValue({
        current: 100000
      }),
    },
  };
}

// Использование
const mockSDK = createMockSDK();
async function syncProducts(client: { products: Pick<import('daytona-wildberries-typescript-sdk').ProductsModule, 'getCardsList'> }) {
  const page = await client.products.getCardsList({ settings: { cursor: { limit: 10 } } });
  return page.cards ?? [];
}
await syncProducts(mockSDK);

expect(mockSDK.products.getCardsList).toHaveBeenCalled();
```

### Частичное мокирование

```typescript
import { vi } from 'vitest';

vi.mock('daytona-wildberries-typescript-sdk', async () => {
  const actual = await vi.importActual<typeof import('daytona-wildberries-typescript-sdk')>('daytona-wildberries-typescript-sdk');

  return {
    ...actual,
    WildberriesSDK: vi.fn(class {
      products = {
        getCardsList: vi.fn().mockResolvedValue({
          cards: [{ nmID: 12345 }]
        })
      };
    })
  };
});
```

## Управление тестовыми данными

### Фабрика тестовых данных

```typescript
// tests/factories/product.factory.ts
export class ProductFactory {
  static createProduct(overrides = {}) {
    return {
      nmID: 12345,
      vendorCode: 'TEST-001',
      title: 'Test Product',
      description: 'Test Description',
      brand: 'Test Brand',
      ...overrides
    };
  }

  static createProducts(count: number) {
    return Array.from({ length: count }, (_, i) =>
      this.createProduct({ nmID: 12345 + i })
    );
  }
}

// Использование
const product = ProductFactory.createProduct({ title: 'Custom Title' });
const products = ProductFactory.createProducts(10);
```

### Очистка тестовых данных

```typescript
class TestDataManager {
  private createdResources: Array<{
    type: string;
    id: number;
  }> = [];

  async track(type: string, id: number) {
    this.createdResources.push({ type, id });
  }

  async cleanup(sdk: WildberriesSDK) {
    for (const resource of this.createdResources) {
      try {
        switch (resource.type) {
          case 'product':
            await sdk.products.createDeleteTrash({ nmIDs: [resource.id] });
            break;
          case 'order':
            // Отменить заказ если возможно
            break;
        }
      } catch (error) {
        console.warn(`Не удалось очистить ${resource.type}:${resource.id}`);
      }
    }

    this.createdResources = [];
  }
}
```

## Тестирование производительности

### Нагрузочное тестирование

Здесь измеряются только вызывающий код и мок. Для реального метода на время 100 запросов также влияют лимиты и задержки сети.

```typescript
import { it, describe, vi, expect } from 'vitest';
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
import { performance } from 'perf_hooks';

const sdk = new WildberriesSDK({ apiKey: 'test-only' });
vi.spyOn(sdk.products, 'getCardsList').mockResolvedValue({ cards: [] });

describe('Тесты производительности', () => {
  it('должен обрабатывать 100 конкурентных запросов', async () => {
    const start = performance.now();

    const requests = Array.from({ length: 100 }, () =>
      sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } })
    );

    await Promise.all(requests);

    const duration = performance.now() - start;

    expect(duration).toBeLessThan(5000); // 5 секунд
  });

  it('должен поддерживать накладные расходы мока < 200ms', async () => {
    const times: number[] = [];

    for (let i = 0; i < 10; i++) {
      const start = performance.now();
      await sdk.products.getCardsList({ settings: { cursor: { limit: 1 } } });
      times.push(performance.now() - start);
    }

    const avg = times.reduce((a, b) => a + b) / times.length;
    expect(avg).toBeLessThan(200);
  });
});
```

## Интеграция CI/CD

### Пример GitHub Actions

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [20.x, 22.x]

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}

      - name: Install dependencies
        run: npm ci

      - name: Run linting
        run: npm run lint

      - name: Run type checking
        run: npm run type-check

      - name: Run tests
        run: npm test

      - name: Generate coverage
        run: npm run test:coverage

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/coverage-final.json
```

### Скрипты тестирования

```json
// package.json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:unit": "vitest run tests/unit",
    "test:integration": "vitest run tests/integration",
    "test:e2e": "vitest run tests/e2e"
  }
}
```

## Лучшие практики

### ✅ Делайте

- Пишите тесты для всех публичных API методов
- Используйте MSW для мокирования HTTP запросов
- Тестируйте сценарии ошибок
- Очищайте тестовые данные после тестов
- Используйте фабрики для тестовых данных
- Запускайте тесты в CI/CD pipeline
- Поддерживайте покрытие 80%+
- Тестируйте логику повторов и ограничения скорости

### ❌ Не делайте

- Не тестируйте детали реализации
- Не используйте реальные API ключи в тестах
- Не пропускайте очистку после тестов
- Не коммитьте тестовые данные в репозиторий
- Не используйте sleep() в тестах (используйте правильное ожидание)
- Не тестируйте внутренности сторонних библиотек
- Не игнорируйте падающие тесты
- Не используйте продакшен API в тестах

## Связанная документация

- [Руководство по лучшим практикам](/ru/guides/best-practices.md)
- [Руководство по конфигурации](/ru/guides/configuration.md)
- [Руководство по устранению неполадок](/ru/guides/troubleshooting.md)
- [Примеры](/ru/examples/)

## Поддержка

По вопросам тестирования:
- [GitHub Issues](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)
- [Документация](https://github.com/salacoste/daytona-wildberries-typescript-sdk#readme)

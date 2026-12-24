---
title: Testing Guide
description: Testing strategies for SDK applications - unit tests, integration tests, E2E tests, mocking, and CI/CD integration
layout: doc
---

# Testing Guide

Comprehensive guide to testing applications built with the Wildberries TypeScript SDK.

## Table of Contents

- [Overview](#overview)
- [Testing Strategy](#testing-strategy)
- [Unit Testing](#unit-testing)
- [Integration Testing](#integration-testing)
- [End-to-End Testing](#end-to-end-testing)
- [Mocking Strategies](#mocking-strategies)
- [Test Data Management](#test-data-management)
- [Performance Testing](#performance-testing)
- [CI/CD Integration](#ci-cd-integration)

## Overview

Testing is crucial for building reliable applications with the Wildberries SDK. This guide covers testing strategies, tools, and best practices for different testing scenarios.

### Testing Pyramid

```
        /\
       /  \  E2E Tests (Few)
      /    \
     /------\
    / Integ. \ Integration Tests (Some)
   /----------\
  /    Unit    \ Unit Tests (Many)
 /--------------\
```

## Testing Strategy

### Test Coverage Targets

| Test Type | Coverage | Purpose |
|-----------|----------|---------|
| Unit Tests | 80%+ | Individual function testing |
| Integration Tests | 70%+ | SDK module testing |
| E2E Tests | Critical paths | Full workflow validation |

### Tools & Frameworks

- **Test Runner**: Vitest
- **Mocking**: MSW (Mock Service Worker)
- **Assertions**: Vitest expect
- **Coverage**: @vitest/coverage-v8

## Unit Testing

### Basic Unit Test

```typescript
import { describe, it, expect, vi } from 'vitest';
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

describe('WildberriesSDK', () => {
  it('should initialize with API key', () => {
    const sdk = new WildberriesSDK({
      apiKey: 'test-api-key'
    });

    expect(sdk).toBeDefined();
    expect(sdk.products).toBeDefined();
    expect(sdk.ordersFBS).toBeDefined();
  });

  it('should throw error without API key', () => {
    expect(() => {
      new WildberriesSDK({
        apiKey: ''
      });
    }).toThrow('API key is required');
  });
});
```

### Testing SDK Methods

```typescript
import { describe, it, expect, vi } from 'vitest';
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

describe('Products', () => {
  it('reads a page of cards', async () => {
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

### Testing Error Handling

```typescript
import { expect, it, vi } from 'vitest';
import {
  WildberriesSDK, AuthenticationError, RateLimitError, ValidationError
} from 'daytona-wildberries-typescript-sdk';

// Mock the method called by your code. This checks propagation, not HTTP mapping.
it.each([
  new AuthenticationError('Unauthorized'),
  new RateLimitError('Rate limit exceeded', 5000),
  new ValidationError('Invalid cursor')
])('propagates $name', async error => {
  const sdk = new WildberriesSDK({ apiKey: 'test-only' });
  vi.spyOn(sdk.products, 'getCardsList').mockRejectedValueOnce(error);
  await expect(sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } }))
    .rejects.toBe(error);
});
```

## Integration Testing

### MSW Setup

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

// Start server before all tests
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

// Reset handlers after each test
afterEach(() => server.resetHandlers());

// Clean up after all tests
afterAll(() => server.close());
```

### Integration Test Example

The retry example opts in only on a separate test instance for this read-only POST. Keep write retries disabled on clients that mutate data.

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { RateLimitError, WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
import { server } from './setup/msw';

describe('Products Integration Tests', () => {
  let sdk: WildberriesSDK;

  beforeEach(() => {
    sdk = new WildberriesSDK({
      apiKey: 'test-only', retryConfig: { maxRetries: 0 }
    });
  });

  it('should fetch product list from API', async () => {
    const products = await sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } });

    expect(products.cards).toBeDefined();
    expect(products.cards).toHaveLength(1);
    expect(products.cards?.[0].nmID).toBe(12345);
  });

  it('should handle rate limiting', async () => {
    // Override handler for this test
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

  it('should retry on network errors', async () => {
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

### Testing Async Operations

```typescript
import { it, expect } from 'vitest';
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
import { http, HttpResponse } from 'msw';
import { server } from './setup/msw';

it('downloads paid storage after completion', async () => {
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

## End-to-End Testing

### E2E Test Setup

Use only a dedicated test seller and a validated fixture for a single new variant, including subject-specific fields and a unique barcode. Import your test fixture and authorized SDK instance from your test harness. Creation is asynchronous. If indexing times out, reconcile the unique vendor code before retrying or cleaning up.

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

### Complete Workflow Test

```typescript
import { it, expect } from 'vitest';
import { setupE2ETest } from './setup';
import { sdk, fixture, warehouseId } from './test-seller';

it('submits a price and checks test stock', async () => {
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

## Mocking Strategies

### Manual Mocking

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

// Usage
const mockSDK = createMockSDK();
async function syncProducts(client: { products: Pick<import('daytona-wildberries-typescript-sdk').ProductsModule, 'getCardsList'> }) {
  const page = await client.products.getCardsList({ settings: { cursor: { limit: 10 } } });
  return page.cards ?? [];
}
await syncProducts(mockSDK);

expect(mockSDK.products.getCardsList).toHaveBeenCalled();
```

### Partial Mocking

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

## Test Data Management

### Test Data Factory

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

// Usage
const product = ProductFactory.createProduct({ title: 'Custom Title' });
const products = ProductFactory.createProducts(10);
```

### Test Data Cleanup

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
            // Cancel order if possible
            break;
        }
      } catch (error) {
        console.warn(`Failed to cleanup ${resource.type}:${resource.id}`);
      }
    }

    this.createdResources = [];
  }
}
```

## Performance Testing

### Load Testing

Measure the caller and mock only. A 100-request burst against a real endpoint also measures throttling and network latency.

```typescript
import { it, describe, vi, expect } from 'vitest';
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
import { performance } from 'perf_hooks';

const sdk = new WildberriesSDK({ apiKey: 'test-only' });
vi.spyOn(sdk.products, 'getCardsList').mockResolvedValue({ cards: [] });

describe('Performance Tests', () => {
  it('should handle 100 concurrent requests', async () => {
    const start = performance.now();

    const requests = Array.from({ length: 100 }, () =>
      sdk.products.getCardsList({ settings: { cursor: { limit: 10 } } })
    );

    await Promise.all(requests);

    const duration = performance.now() - start;

    expect(duration).toBeLessThan(5000); // 5 seconds
  });

  it('should maintain mock overhead < 200ms', async () => {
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

## CI/CD Integration

### GitHub Actions Example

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

### Test Scripts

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

## Best Practices

### ✅ Do

- Write tests for all public API methods
- Use MSW for mocking HTTP requests
- Test error scenarios
- Clean up test data after tests
- Use factories for test data
- Run tests in CI/CD pipeline
- Maintain 80%+ test coverage
- Test retry and rate limiting logic

### ❌ Don't

- Test implementation details
- Use real API keys in tests
- Skip cleanup after tests
- Commit test data to repository
- Use sleep() in tests (use proper waiting)
- Test third-party library internals
- Ignore failing tests
- Use production API in tests

## Related Documentation

- [Best Practices Guide](./best-practices.md)
- [Configuration Guide](./configuration.md)
- [Troubleshooting Guide](./troubleshooting.md)
- [Examples](../../examples/)

## Support

For testing questions:
- [GitHub Issues](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)
- [Documentation](https://github.com/salacoste/daytona-wildberries-typescript-sdk#readme)

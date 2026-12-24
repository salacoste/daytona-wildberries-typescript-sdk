---
title: Performance Tuning Guide
description: Optimize Wildberries SDK performance - rate limiting, caching, batch operations, connection pooling, and memory management
layout: doc
---

# Performance Tuning Guide

Comprehensive guide to optimizing performance when working with the Wildberries TypeScript SDK.

## Table of Contents

- [Overview](#overview)
- [Rate Limiting Optimization](#rate-limiting-optimization)
- [Connection Pooling](#connection-pooling)
- [Caching Strategies](#caching-strategies)
- [Batch Operations](#batch-operations)
- [Memory Management](#memory-management)
- [Monitoring & Profiling](#monitoring--profiling)

## Overview

The Wildberries SDK is designed for high-performance operations with built-in optimizations for rate limiting, retry handling, and efficient data transfer. This guide covers advanced techniques to maximize throughput and minimize latency.

### Performance Targets

| Metric | Target | Notes |
|--------|--------|-------|
| SDK Overhead | <200ms | Per operation initialization |
| Bundle Size | <100KB | Gzipped core SDK |
| Memory Footprint | <50MB | Average per instance |
| Concurrent Requests | 100+ | With proper rate limiting |

## Rate Limiting Optimization

### Understanding Rate Limits

Different API modules have different rate limits:

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  rateLimitConfig: {
    // Global limits (applied to all endpoints)
    requestsPerSecond: 10,
    requestsPerMinute: 100,
  }
});
```

### Module-Specific Limits

```typescript
// Limits apply per endpoint. Examples from the SDK configuration:
// products.getCardsList: 80/min
// products.createCardsUpload: 10/min
// reports.paidStorage: 1/min
```

### Maximizing Throughput

**Strategy 1: Request Batching**

```typescript
// ❌ One request per ID
for (const nmID of productIds) {
  await sdk.products.createGoodsFilter({ nmList: [nmID] });
}

// ✅ Batch price queries and limit parallelism to three batches.
const batches = chunk(productIds, 50);
for (let i = 0; i < batches.length; i += 3) {
  await Promise.all(batches.slice(i, i + 3).map(nmList =>
    sdk.products.createGoodsFilter({ nmList })
  ));
}
```

**Strategy 2: Smart Scheduling**

```typescript
// Share a queue across balance checks. SDK endpoint limits still apply.
let available = Promise.resolve();
function scheduledOperation<T>(operation: () => Promise<T>): Promise<T> {
  const result = available.then(operation);
  const pause = () => new Promise<void>(resolve => setTimeout(resolve, 60000));
  available = result.then(pause, pause);
  return result;
}

const balance = await scheduledOperation(() => sdk.finances.getAccountBalance());
```

## Connection Pooling

### HTTP/2 Multiplexing

The SDK does not expose an HTTP/2 switch or accept a custom Axios instance. For separate HTTP/1.1 traffic in your application, pool connections with a Node agent:

```typescript
import axios from 'axios';
import https from 'node:https';

const appClient = axios.create({
  httpsAgent: new https.Agent({ keepAlive: true, maxSockets: 50, maxFreeSockets: 10 })
});
```

### Keep-Alive Configuration

```typescript
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  timeout: 30000, // 30 second timeout
  retryConfig: {
    maxRetries: 3,
    retryDelay: 1000,
    exponentialBackoff: true,
  }
});
```

## Caching Strategies

### In-Memory Caching

```typescript
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 300 }); // 5 minute TTL

async function getCachedCategories() {
  const cacheKey = 'categories';

  // Check cache first
  const cached = cache.get<Awaited<ReturnType<typeof sdk.products.getParentAll>>>(cacheKey);
  if (cached) {
    return cached;
  }

  // Fetch from API
  const categories = await sdk.products.getParentAll();

  // Store in cache
  cache.set(cacheKey, categories);

  return categories;
}
```

### Redis Caching

```typescript
import Redis from 'ioredis';

const redis = new Redis({
  host: 'localhost',
  port: 6379,
});

async function getCachedBalance(sellerId: string): Promise<Awaited<ReturnType<typeof sdk.finances.getAccountBalance>>> {
  const cacheKey = `wb:${sellerId}:balance`;

  // Try cache
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // Fetch from API
  const balance = await sdk.finances.getAccountBalance();

  // Cache for 5 minutes
  await redis.setex(cacheKey, 300, JSON.stringify(balance));

  return balance;
}
```

### Smart Cache Invalidation

```typescript
class CachedSDK {
  private cache = new Map<string, { data: any; expiry: number }>();

  async getWithCache<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = 300000 // 5 minutes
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

## Batch Operations

### Bulk Product Updates

```typescript
// One upload task per batch. Check processing separately via getHistoryTasks.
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

### Parallel Report Generation

Use small sets of paid-storage periods of up to eight days each. The SDK queues calls to the same endpoint according to its quota.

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

## Memory Management

### Streaming Large Responses

```typescript
// The SDK buffers each completed report. Stream NDJSON output one report at a time.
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

### Pagination Best Practices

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

### Memory Leak Prevention

```typescript
class SDKManager {
  private sdk: WildberriesSDK;

  constructor(apiKey: string) {
    this.sdk = new WildberriesSDK({ apiKey });
  }

  async cleanup() {
    // Clear any caches
    this.sdk = null as any;

    // Force garbage collection (if --expose-gc flag)
    if (global.gc) {
      global.gc();
    }
  }
}
```

## Monitoring & Profiling

### Request Timing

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

### Memory Profiling

```typescript
import v8 from 'v8';
import { writeFileSync } from 'fs';

function takeHeapSnapshot(filename: string) {
  const snapshot = v8.writeHeapSnapshot();
  writeFileSync(filename, snapshot);
  console.log(`Heap snapshot saved to ${filename}`);
}

// Take snapshot before/after operations
takeHeapSnapshot('before.heapsnapshot');
await processLargeDataset();
takeHeapSnapshot('after.heapsnapshot');
```

### Performance Benchmarking

```typescript
import Benchmark from 'benchmark';

const suite = new Benchmark.Suite();

suite
  .add('Sequential requests', {
    defer: true,
    fn: async (deferred: any) => {
      for (let i = 0; i < 10; i++) {
        await sdk.products.getCardsList({ settings: { filter: { textSearch: '12345' } } });
      }
      deferred.resolve();
    }
  })
  .add('Parallel requests', {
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
    console.log('Fastest is ' + this.filter('fastest').map('name'));
  })
  .run({ async: true });
```

## Best Practices Summary

### ✅ Do

- Use rate limiting to maximize throughput without hitting limits
- Implement caching for frequently accessed data
- Process large datasets with pagination and streaming
- Monitor performance metrics in production
- Use connection pooling for better resource utilization
- Batch operations when possible
- Profile memory usage for long-running processes

### ❌ Don't

- Make sequential requests when parallel is possible
- Ignore rate limits (causes API blocks)
- Load entire large datasets into memory
- Skip error handling in performance-critical paths
- Use blocking operations in async code
- Create new SDK instances for each request
- Disable retry logic to "improve speed"

## Performance Optimization Checklist

- [ ] Rate limiting configured appropriately
- [ ] Caching implemented for read-heavy operations
- [ ] Batch operations for bulk updates
- [ ] Pagination used for large datasets
- [ ] Connection pooling enabled
- [ ] Request timing monitored
- [ ] Memory usage profiled
- [ ] Error handling doesn't impact performance
- [ ] Concurrent request limits respected
- [ ] SDK instances reused across requests

## Related Documentation

- [Best Practices Guide](./best-practices.md)
- [Troubleshooting Guide](./troubleshooting.md)
- [API Reference](../api/)
- [Examples](../../examples/)

## Support

For performance-related issues:
- [GitHub Issues](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)
- [Wildberries API Documentation](https://dev.wildberries.ru/)

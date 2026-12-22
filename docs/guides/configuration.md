---
title: Configuration Guide
description: Configure the Wildberries SDK for different environments - basic config, token types, rate limiting, retry logic, logging, and custom clients
layout: doc
---

# Configuration Guide

Comprehensive guide to configuring the Wildberries TypeScript SDK for different environments and use cases.

## Table of Contents

- [Overview](#overview)
- [Basic Configuration](#basic-configuration)
- [API Origin Overrides](#api-origin-overrides)
- [Token Types and Rate Limits](#token-types-and-rate-limits)
- [Environment-Specific Configuration](#environment-specific-configuration)
- [Advanced Configuration](#advanced-configuration)
- [Timeout Configuration](#timeout-configuration)
- [Rate Limiting Configuration](#rate-limiting-configuration)
- [Retry Configuration](#retry-configuration)
- [Logging Configuration](#logging-configuration)
- [Configuration Best Practices](#configuration-best-practices)

## Overview

The SDK provides flexible configuration options to adapt to different environments, performance requirements, and operational needs.

### Configuration Interface

```typescript
interface SDKConfig {
  // Required
  apiKey: string;

  // Optional overrides
  baseUrls?: Partial<Record<string, string>>;
  timeout?: number;
  tokenType?: 'personal' | 'service' | 'basic' | 'test';
  basicTokenHasSecret?: boolean;
  retryConfig?: RetryConfig;
  rateLimitConfig?: { requestsPerSecond?: number; requestsPerMinute?: number };
  logLevel?: 'debug' | 'info' | 'warn' | 'error';
}
```

**API Reference:** See [SDKConfig](/api/interfaces/SDKConfig) for complete configuration interface documentation with all available options.

## Basic Configuration

### Minimal Setup

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});
```

### Standard Setup

```typescript
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  timeout: 30000, // 30 seconds
  logLevel: 'warn'
});
```

### Full Configuration

```typescript
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,

  // Token type (affects rate limits)
  tokenType: 'service',

  // Timeout configuration
  timeout: 30000,

  // Retry configuration
  retryConfig: {
    maxRetries: 3,
    retryDelay: 1000,
    exponentialBackoff: true,
  },

  // Rate limiting
  rateLimitConfig: {
    requestsPerSecond: 10,
    requestsPerMinute: 100,
  },

  // Logging
  logLevel: process.env.NODE_ENV === 'production' ? 'warn' : 'debug',
});
```

## API Origin Overrides

Set `baseUrls` to replace the default origin for selected API categories. An
origin is an absolute HTTP or HTTPS URL with an optional port and trailing
slash. The SDK rejects entries with credentials, a path, a query, or a fragment
when creating the client. Requests keep their original paths, parameters, and
bodies. An entry set to `undefined` is ignored.

```typescript
const sdk = new WildberriesSDK({
  apiKey: 'synthetic-test-key',
  baseUrls: {
    promotion: 'https://advert.example.invalid',
    analytics: 'https://analytics.example.invalid:8443',
  },
});
```

An override applies to every SDK request to that category's default host. The
SDK sends the configured API key to the replacement origin. If both a category
key and its alias are set, the category key takes precedence.

| Category key        | Alias            | Default host                          |
| ------------------- | ---------------- | ------------------------------------- |
| `analytics`         |                  | `seller-analytics-api.wildberries.ru` |
| `buyerChat`         |                  | `buyer-chat-api.wildberries.ru`       |
| `common`            | `general`        | `common-api.wildberries.ru`           |
| `documents`         |                  | `documents-api.wildberries.ru`        |
| `feedbacks`         | `communications` | `feedbacks-api.wildberries.ru`        |
| `finances`          |                  | `finance-api.wildberries.ru`          |
| `marketplace`       | `orders`         | `marketplace-api.wildberries.ru`      |
| `prices`            |                  | `discounts-prices-api.wildberries.ru` |
| `products`          |                  | `content-api.wildberries.ru`          |
| `promotion`         |                  | `advert-api.wildberries.ru`           |
| `promotionCalendar` |                  | `dp-calendar-api.wildberries.ru`      |
| `promotionMedia`    |                  | `advert-media-api.wildberries.ru`     |
| `returns`           |                  | `returns-api.wildberries.ru`          |
| `statistics`        | `reports`        | `statistics-api.wildberries.ru`       |
| `supplies`          | `ordersFBW`      | `supplies-api.wildberries.ru`         |
| `userManagement`    |                  | `user-management-api.wildberries.ru`  |

The `ordersDBS.createTestOrders()` operation uses its dedicated sandbox host.

## Token Types and Rate Limits

*Since v3.5.0*

Wildberries publishes endpoint quotas for different API token classes. The SDK uses the quota for the configured class where a matching row is available.

### Token Types

| Token Type | Purpose | Rate Limits |
|------------|---------|-------------|
| `'personal'` | Proprietary software, on-premise solutions | **Full limits** |
| `'service'` | Third-party SaaS services from WB Catalog | **Full limits** |
| `'basic'` | Auxiliary token for limited integrations | **Basic quota**, with a separate class for secret-backed tokens |
| `'test'` | Testing and development | **Sandbox quota** or conservative Basic pacing |

### Configuring Token Type

Pass `tokenType` when creating the SDK instance. Set `basicTokenHasSecret: true` for a secret-backed Basic token. This setting defaults to `false`.

```typescript
// Personal token (default) -- full rate limits
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_PERSONAL_TOKEN!,
});

// Service token -- full rate limits
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_SERVICE_TOKEN!,
  tokenType: 'service',
});

// Basic token without a secret
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_BASIC_TOKEN!,
  tokenType: 'basic',
});

// Test token with sandbox quotas or conservative Basic pacing
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_TEST_TOKEN!,
  tokenType: 'test',
});
```

::: warning Startup Warning
When you initialize the SDK with `tokenType: 'basic'` or `tokenType: 'test'`, a `console.warn` message is emitted once:

```
[WildberriesSDK] Basic token detected. Reduced rate limits apply.
Consider upgrading to a Personal or Service token.
See https://dev.wildberries.ru/news/281
```

This is informational only and does not affect functionality.
:::

### Category-Level Rate Limit Multipliers

Test tokens use documented sandbox quotas where available and the Basic policy elsewhere. When the SDK has no published quota for the selected class, it estimates the reduced rate by category. It keeps a burst of one and never estimates below one request per minute; an endpoint whose own quota is already slower keeps that quota.

| Category | Multiplier |
|----------|------------|
| `general` | 0.001 |
| `products` | 0.01 |
| `orders-fbs` | 0.003 |
| `orders-dbw` | 0.003 |
| `orders-dbs` | 0.003 |
| `click-collect` | 0.003 |
| `in-store-pickup` | 0.003 |
| `orders-fbw` | 0.01 |
| `promotion` | 0.02 |
| `communications` | 0.05 |
| `tariffs` | 0.01 |
| `analytics` | 0.05 |
| `reports` | 0.01 |
| `documents` | 0.01 |
| `finances` | 0.01 |
| `user-management` | 0.01 |

Other categories use a default multiplier of **0.01**. Documented Test sandbox quotas use their own limits.

### Endpoint Refill and Burst

The quota window determines the sustained rate. The limiter takes the longer of the quota's refill time and `intervalSeconds` to replenish a spent slot. A full bucket allows immediate calls up to its burst limit. For example, Budget v2 starts with one slot for Basic without secret and refills one every 15 minutes. Personal, Service and Basic with secret start with four slots and refill one every three seconds.

### Traffic Identification for Third-Party Services

If you are building a third-party service (SaaS) that integrates with Wildberries, you must use a **Service token** from the WB Catalog. Service tokens identify your application's traffic to Wildberries.

For questions about Service tokens or third-party integration, contact Wildberries at **business-solutions@rwb.ru**.

## Environment-Specific Configuration

### Development Environment

```typescript
// config/development.ts
export const developmentConfig = {
  apiKey: process.env.WB_API_KEY!,
  tokenType: 'test' as const,
  timeout: 60000, // Longer timeout for debugging
  logLevel: 'debug' as const,
  retryConfig: {
    maxRetries: 1, // Fail fast in development
    retryDelay: 500,
    exponentialBackoff: false,
  }
};
```

### Production Environment

```typescript
// config/production.ts
export const productionConfig = {
  apiKey: process.env.WB_API_KEY!,
  tokenType: 'service' as const,
  timeout: 30000,
  logLevel: 'warn' as const,

  retryConfig: {
    maxRetries: 5,
    retryDelay: 2000,
    exponentialBackoff: true,
  },

  rateLimitConfig: {
    requestsPerSecond: 8, // Conservative limit
    requestsPerMinute: 80,
  }
};
```

### Testing Environment

```typescript
// config/test.ts
export const testConfig = {
  apiKey: 'test-api-key',
  tokenType: 'test' as const,
  timeout: 5000, // Short timeout for tests
  logLevel: 'error' as const,

  retryConfig: {
    maxRetries: 0, // No retries in tests
    retryDelay: 0,
    exponentialBackoff: false,
  }
};
```

### Configuration Factory

```typescript
// config/index.ts
import { developmentConfig } from './development';
import { productionConfig } from './production';
import { testConfig } from './test';

export function getConfig() {
  const env = process.env.NODE_ENV || 'development';

  switch (env) {
    case 'production':
      return productionConfig;
    case 'test':
      return testConfig;
    default:
      return developmentConfig;
  }
}

// Usage
import { getConfig } from './config';
const sdk = new WildberriesSDK(getConfig());
```

## Advanced Configuration

### Dynamic Configuration

```typescript
class ConfigurableSDK {
  private sdk: WildberriesSDK;
  private config: SDKConfig;

  constructor(initialConfig: SDKConfig) {
    this.config = initialConfig;
    this.sdk = new WildberriesSDK(this.config);
  }

  updateConfig(updates: Partial<SDKConfig>) {
    this.config = { ...this.config, ...updates };
    this.sdk = new WildberriesSDK(this.config);
  }

  getSDK(): WildberriesSDK {
    return this.sdk;
  }
}

// Usage
const configurableSDK = new ConfigurableSDK({
  apiKey: process.env.WB_API_KEY!,
  timeout: 30000
});

// Later, update configuration
configurableSDK.updateConfig({
  timeout: 60000,
  logLevel: 'debug'
});
```

### Feature Flags

```typescript
interface FeatureFlags {
  enableCaching: boolean;
  enableMetrics: boolean;
  enableRetry: boolean;
  enableRateLimiting: boolean;
}

class FeatureFlagSDK {
  private sdk: WildberriesSDK;
  private flags: FeatureFlags;

  constructor(config: SDKConfig, flags: FeatureFlags) {
    this.flags = flags;

    this.sdk = new WildberriesSDK({
      ...config,
      retryConfig: flags.enableRetry ? config.retryConfig : {
        maxRetries: 0,
        retryDelay: 0,
        exponentialBackoff: false,
      }
    });
  }

  async getWithFeatures<T>(
    operation: () => Promise<T>
  ): Promise<T> {
    if (this.flags.enableCaching) {
      // Check cache first
    }

    if (this.flags.enableMetrics) {
      // Track metrics
    }

    return operation();
  }
}
```

### Multi-Tenant Configuration

```typescript
class MultiTenantSDK {
  private sdkInstances = new Map<string, WildberriesSDK>();

  getSDK(tenantId: string): WildberriesSDK {
    if (!this.sdkInstances.has(tenantId)) {
      const config = this.getConfigForTenant(tenantId);
      this.sdkInstances.set(
        tenantId,
        new WildberriesSDK(config)
      );
    }

    return this.sdkInstances.get(tenantId)!;
  }

  private getConfigForTenant(tenantId: string): SDKConfig {
    return {
      apiKey: process.env[`WB_API_KEY_${tenantId}`]!,
      tokenType: (process.env[`WB_TOKEN_TYPE_${tenantId}`] as SDKConfig['tokenType']) ?? 'personal',
      timeout: 30000,
      logLevel: 'warn',
    };
  }
}
```

## Timeout Configuration

### Global Timeout

Set a default timeout for all requests:

```typescript
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  timeout: 60000, // 60 seconds for all requests
});
```

The default timeout is **30 seconds** (30000ms). Increase it for environments with slow network or when working with large datasets.

### Per-Operation Timeout

Module methods take no per-request options, so the timeout is always the one configured on the
SDK instance. To give individual operations more (or less) time, use a dedicated instance for them:

```typescript
// For long-running operations, increase the global timeout:
const sdkForReports = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  timeout: 120000, // 2 minutes for report generation
});

// Download a generated analytics report file
const reportFile = await sdkForReports.analytics.getDownloadsFile(downloadId);
```

The `timeout` in `SDKConfig` applies to all requests made by that SDK instance. Each retry attempt uses the timeout individually (not cumulative).

> **Note:** `RequestOptions.timeout` exists on the transport level (`BaseClient`) only. The `sdk.<module>.<method>()` calls do not accept or forward `RequestOptions`, so a per-request timeout is not available through them.

### Timeout and Retry Interaction

When a request times out, the SDK automatically retries it (up to `maxRetries` times). Each retry attempt gets the full timeout duration:

```typescript
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  timeout: 30000,        // 30s per attempt
  retryConfig: {
    maxRetries: 3,        // Up to 3 retries after initial attempt
    retryDelay: 1000,     // 1s base delay between retries
    exponentialBackoff: true,
  },
});

// Worst case: 30s + 1s + 30s + 2s + 30s + 4s + 30s = ~127 seconds total
```

> **Tip:** If you see `ETIMEDOUT` errors, increase the global timeout or route slow operations through a dedicated SDK instance with a higher timeout. Set `logLevel: 'info'` to see retry attempts in the console.

## Rate Limiting Configuration

The SDK provides flexible rate limiting configuration to prevent API quota exhaustion and ensure reliable operation.

**API Reference:** See [RateLimitConfig](/api/interfaces/RateLimitConfig) for complete rate limiting configuration options.

### Global Rate Limits

Use `rateLimitConfig` to cap HTTP attempts across all endpoints of one SDK instance. Each supplied cap must be a positive safe integer. The caps apply to rolling windows of one second and one minute, respectively.

```typescript
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,

  rateLimitConfig: {
    requestsPerSecond: 10,
    requestsPerMinute: 100,
  }
});
```

Each attempt, including a retry, consumes one global slot. The SDK waits until both the global and endpoint budgets can admit the attempt.

### Custom Rate Limiter

```typescript
import { RateLimiter } from 'daytona-wildberries-typescript-sdk/client';

const customLimiter = new RateLimiter({
  requestsPerMinute: 60,
  intervalSeconds: 10,
  burstLimit: 10,
});

// Use with SDK operations
await customLimiter.waitForSlot('custom');
const result = await sdk.products.getProductList({ limit: 100 });
```

## Retry Configuration

Configure automatic retry behavior for failed API requests with exponential backoff support.

**API Reference:** See [RetryConfig](/api/-internal-/interfaces/RetryConfig) and [RetryHandler](/api/-internal-/classes/RetryHandler) for complete retry mechanism documentation.

### Basic Retry Setup

```typescript
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,

  retryConfig: {
    maxRetries: 3,
    retryDelay: 1000, // 1 second base delay
    exponentialBackoff: true, // 1s, 2s, 4s, 8s...
  }
});
```

### Custom Retry Logic

The SDK's `retryConfig` supports four fields: `maxRetries`, `retryDelay`, `exponentialBackoff`, and `retryWrites`. The SDK automatically retries on transient failures (network errors, 5xx, 429) and never retries on authentication (401/403) or validation errors (400/422).

```typescript
interface RetryConfig {
  maxRetries: number;
  retryDelay: number;
  exponentialBackoff: boolean;
}

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,

  retryConfig: {
    maxRetries: 5,
    retryDelay: 2000,
    exponentialBackoff: true,
  }
});
```

> **Note:** Set `logLevel: 'info'` to see retry attempts in the console, or `logLevel: 'debug'` for full retry context including error type and status code.

#### Write Retry Protection

By default, a write request (POST/PUT/PATCH/DELETE) that already reached the server and then failed is **not** repeated — repeating it could apply the change twice. Set `retryConfig.retryWrites: true` to opt writes into retries on transient network failures, timeouts and 5xx; 429 responses stay retryable regardless of this setting. Only enable it when your writes are safe to repeat.

When calling `BaseClient` directly, a single request can override the global setting via the `RequestOptions.retryWrites` flag (`true` to retry this write even when the global setting is off, `false` to keep this write single-attempt even when the global setting is on). The `sdk.*` methods do not forward `RequestOptions`, so only the global setting applies to them.

### Conditional Retry

```typescript
class SmartRetrySDK {
  private sdk: WildberriesSDK;

  async executeWithSmartRetry<T>(
    operation: () => Promise<T>,
    options: {
      critical: boolean;
      maxRetries?: number;
    }
  ): Promise<T> {
    const maxRetries = options.critical ? 10 : 3;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        if (attempt === maxRetries) throw error;

        // Don't retry on auth errors
        if (error instanceof AuthenticationError) throw error;

        // Longer delay for critical operations
        const delay = options.critical
          ? 5000 * Math.pow(2, attempt)
          : 1000 * Math.pow(2, attempt);

        await sleep(delay);
      }
    }

    throw new Error('Max retries exceeded');
  }
}
```

## Logging Configuration

### Log Levels

```typescript
// debug: All SDK operations, full retry context
// info: Retry attempts, important operations
// warn: Timeouts, retries exhausted, warnings (recommended for production)
// error: Errors only

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  logLevel: process.env.LOG_LEVEL as 'debug' | 'info' | 'warn' | 'error' || 'warn'
});
```

### What Each Log Level Shows

| Event | `debug` | `info` | `warn` | `error` |
|-------|---------|--------|--------|---------|
| Retry attempt (URL, attempt #, delay) | Yes | Yes | -- | -- |
| Full retry context (error type, status code, isTimeout) | Yes | -- | -- | -- |
| Request timed out (URL, timeout duration) | Yes | Yes | Yes | -- |
| All retries exhausted | Yes | Yes | Yes | -- |
| Network errors | Yes | Yes | Yes | Yes |
| Basic/Test token warning (on init) | Yes | Yes | Yes | -- |

> **Tip:** Use `logLevel: 'info'` to see retry attempts and timeout warnings without the noise of debug-level output. Use `logLevel: 'debug'` when troubleshooting `ETIMEDOUT` errors to see the full error context for each retry.

### Logging Integration

The SDK uses its own internal Axios instance managed by `BaseClient`. Use the `logLevel` option to control SDK logging output:

```typescript
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
  logLevel: 'debug', // See all requests, responses, and retry context
});
```

> **Note:** The SDK does not support injecting a custom `httpClient`. `BaseClient` manages its own Axios instance internally. Use `logLevel` for observability into SDK operations.

## HTTP Client

The SDK manages its own internal Axios instance via `BaseClient`. There is no `httpClient` option on `SDKConfig` -- the HTTP client is not user-replaceable. The SDK handles connection management, authentication headers, timeout, retry, and rate limiting internally.

> **Note:** If you need proxy support or custom TLS configuration, configure it at the OS/environment level (e.g., `HTTP_PROXY` / `HTTPS_PROXY` environment variables) rather than via the SDK.

## Configuration Best Practices

### ✅ Do

- Store API keys in environment variables
- Set `tokenType` to match your actual token type
- Use different configurations for different environments
- Set appropriate timeouts for your use case
- Enable retry logic for production
- Use conservative rate limits
- Log at appropriate levels (warn/error in production)
- Validate configuration on startup
- Document custom configurations

### ❌ Don't

- Hardcode API keys in configuration
- Use development config in production
- Use `tokenType: 'personal'` with a Basic or Test token (causes rate limit violations)
- Disable retry logic to "improve speed"
- Set timeouts too low (causes false failures)
- Ignore rate limits
- Enable debug logging in production
- Share configuration files containing secrets
- Modify SDK defaults without understanding implications

## Configuration Validation

```typescript
import { z } from 'zod';

const ConfigSchema = z.object({
  apiKey: z.string().min(10),
  tokenType: z.enum(['personal', 'service', 'basic', 'test']).optional(),
  timeout: z.number().min(1000).max(120000),
  retryConfig: z.object({
    maxRetries: z.number().min(0).max(10),
    retryDelay: z.number().min(100).max(10000),
    exponentialBackoff: z.boolean(),
  }).optional(),
  logLevel: z.enum(['debug', 'info', 'warn', 'error']).optional(),
});

function createSDK(config: unknown): WildberriesSDK {
  const validatedConfig = ConfigSchema.parse(config);
  return new WildberriesSDK(validatedConfig);
}
```

## Environment Variables Reference

```bash
# Required
WB_API_KEY=your_api_key_here

# Optional
WB_TOKEN_TYPE=personal          # personal | service | basic | test
WB_API_TIMEOUT=30000
WB_API_MAX_RETRIES=3
WB_API_RETRY_DELAY=1000
WB_API_LOG_LEVEL=warn

# Rate Limiting
WB_RATE_LIMIT_PER_SECOND=10
WB_RATE_LIMIT_PER_MINUTE=100
```

## Related Documentation

- **[API Reference](/api/)** - Complete SDK documentation
  - [SDKConfig](/api/interfaces/SDKConfig) - Main configuration interface
  - [RetryConfig](/api/-internal-/interfaces/RetryConfig) - Retry configuration
  - [RateLimitConfig](/api/interfaces/RateLimitConfig) - Rate limiting configuration
  - [WildberriesSDK](/api/classes/WildberriesSDK) - Main SDK class
- **[Jam Subscription Guide](./jam-subscription.md)** - Jam subscription detection (uses Service token)
- **[Best Practices Guide](./best-practices.md)** - Production deployment patterns
- **[Security Guide](./security.md)** - Secure configuration practices
- **[Performance Guide](./performance.md)** - Performance optimization
- **[Getting Started](/getting-started/quickstart)** - Initial setup guide

## Support

For configuration questions:
- [GitHub Issues](https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues)
- [Documentation](https://github.com/salacoste/daytona-wildberries-typescript-sdk#readme)

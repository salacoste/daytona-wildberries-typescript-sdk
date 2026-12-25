---
title: API Reference
description: Complete TypeScript API reference for Wildberries SDK with all 14 modules
layout: doc
---

# API Reference

Complete TypeScript API reference for the Wildberries SDK. Browse all modules, classes, interfaces, and type definitions.

## SDK Core

- **[WildberriesSDK](/api/classes/WildberriesSDK)** - Main SDK class aggregating all 14 modules
- **[BaseClient](/api/classes/BaseClient)** - HTTP client with retry and timeout handling
- **[RateLimiter](/api/-internal-/classes/RateLimiter)** - Per-endpoint rate limit enforcement
- **[RetryHandler](/api/-internal-/classes/RetryHandler)** - Exponential backoff retry logic (dispatched writes are single-attempt unless `retryWrites` is enabled)

## SDK Modules

Complete reference for all 14 API modules covering product management, orders, finances, analytics, and more.

| Module | Description | API Domain |
|--------|-------------|------------|
| **[GeneralModule](/api/classes/GeneralModule)** | Ping, news, seller information | common-api |
| **[ProductsModule](/api/classes/ProductsModule)** | Product catalog, categories, pricing, stock | content-api |
| **[OrdersFbsModule](/api/classes/OrdersFbsModule)** | Seller warehouse fulfillment orders | marketplace-api |
| **[OrdersFbwModule](/api/classes/OrdersFbwModule)** | Wildberries warehouse fulfillment | marketplace-api |
| **[OrdersDbsModule](/api/classes/OrdersDbsModule)** | Delivery by Seller (DBS) orders | marketplace-api |
| **[FinancesModule](/api/classes/FinancesModule)** | Balance, transactions, financial reports | finance-api, statistics-api |
| **[AnalyticsModule](/api/classes/AnalyticsModule)** | Sales analytics, performance metrics, CSV reports | seller-analytics-api |
| **[ReportsModule](/api/classes/ReportsModule)** | Async report generation and retrieval | statistics-api |
| **[CommunicationsModule](/api/classes/CommunicationsModule)** | Customer chat, Q&A, reviews | common-api |
| **[PromotionModule](/api/classes/PromotionModule)** | Campaigns, bids, autobidder, statistics, calendar promotions | advert-api |
| **[TariffsModule](/api/classes/TariffsModule)** | Commission rates, tariff info, fees | - |
| **[InStorePickupModule](/api/classes/InStorePickupModule)** | Click & collect pickup orders | - |
| **[UserManagementModule](/api/classes/UserManagementModule)** | Seller profile user & access management | common-api |
| **[ReturnsModule](/api/classes/ReturnsModule)** | Unified FBO + FBS + finance returns aggregator | aggregator |

## Configuration Interfaces

Configure the SDK for different environments and use cases:

- **[SDKConfig](/api/interfaces/SDKConfig)** - Main SDK configuration interface
- **[RetryConfig](/api/-internal-/interfaces/RetryConfig)** - Retry logic configuration
- **[RateLimitConfig](/api/interfaces/RateLimitConfig)** - Rate limiting configuration

## Error Classes

Comprehensive error hierarchy for precise error handling:

- **[WBAPIError](/api/classes/WBAPIError)** - Base error class for all SDK errors
- **[AuthenticationError](/api/classes/AuthenticationError)** - 401/403 authentication errors
- **[RateLimitError](/api/classes/RateLimitError)** - 429 rate limit errors
- **[ValidationError](/api/classes/ValidationError)** - 400/422 validation errors
- **[NetworkError](/api/classes/NetworkError)** - Network failure errors
- **[PromotionMutationError](/api/classes/PromotionMutationError)** - Promotion write answered 2xx but reported rejected items
- **[MetaValidationFailError](/api/classes/MetaValidationFailError)** - FBS marking-code validation failures with `metaDetails`

## Common Interfaces

Frequently used public interfaces across modules:

- **[RequestOptions](/api/interfaces/RequestOptions)** - Per-request SDK options
- **[GetStocksResponse](/api/interfaces/GetStocksResponse)** - Product stock response
- **[ReturnsApiRequest](/api/interfaces/ReturnsApiRequest)** - Unified returns query
- **[ReturnsApiResponse](/api/interfaces/ReturnsApiResponse)** - Unified returns result and source telemetry
- **[GetUsersResponse](/api/interfaces/GetUsersResponse)** - Seller-profile users

## Type Definitions

Browse complete type definitions for API requests and responses:

- **[Interfaces](/api/modules#interfaces)** - All public interface definitions
- **[Type Aliases](/api/modules#type-aliases)** - Public type aliases
- **[Variables](/api/modules#variables)** - Exported variables and constants

## Quick Start Example

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

// Initialize SDK with your API key
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

// Access any of the 14 modules
const categories = await sdk.products.getParentAll();
const orders = await sdk.ordersFBS.orders({ limit: 10, next: 0 });
const balance = await sdk.finances.getAccountBalance();
```

## Error Handling Example

```typescript
import {
  WBAPIError,
  RateLimitError,
  AuthenticationError,
  ValidationError
} from 'daytona-wildberries-typescript-sdk';

try {
  const result = await sdk.products.getParentAll();
} catch (error) {
  if (error instanceof RateLimitError) {
    // SDK automatically retries, log for monitoring
    console.warn('Rate limit hit', { retryAfter: error.retryAfter });
  } else if (error instanceof AuthenticationError) {
    // Don't retry - fix API key
    console.error('Invalid API key');
  } else if (error instanceof ValidationError) {
    // Fix request data
    console.error('Validation error', { message: error.message });
  } else if (error instanceof WBAPIError) {
    // Other API errors
    console.error('API error', { statusCode: error.statusCode });
  }
}
```

## Getting Started

New to the SDK? Check out these resources:

- **[Quick Start Guide](/getting-started/quickstart)** - Get up and running in 5 minutes
- **[Configuration Guide](/guides/configuration)** - Configure SDK for your environment
- **[Best Practices](/guides/best-practices)** - Production-ready patterns and error handling
- **[Examples](https://github.com/salacoste/daytona-wildberries-typescript-sdk/tree/main/examples)** - Working code examples

## Support & Resources

- **[GitHub Repository](https://github.com/salacoste/daytona-wildberries-typescript-sdk)** - Source code and issue tracking
- **[Official Wildberries API Documentation](https://dev.wildberries.ru/)** - Wildberries API reference
- **[npm Package](https://www.npmjs.com/package/daytona-wildberries-typescript-sdk)** - Package on npm registry

---

**Tip:** Use your IDE's autocomplete with TypeScript to explore all available methods and properties. The SDK is fully typed for excellent developer experience.

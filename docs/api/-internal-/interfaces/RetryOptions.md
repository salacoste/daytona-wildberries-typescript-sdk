[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / RetryOptions

# Interface: RetryOptions

Defined in: [client/retry-handler.ts:129](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/retry-handler.ts#L129)

Options for controlling retry behavior per-operation

Allows callers to specify operation metadata for readonly-aware retry logic
and to force retries even for write operations when explicitly intended.

## Example

```typescript
// Retry with operation key lookup
await handler.executeWithRetry(
  () => api.getProducts(),
  'getProducts',
  { operationKey: 'products.getCardsList' }
);

// Force retry for write operation (use with caution)
await handler.executeWithRetry(
  () => api.createProduct(data),
  'createProduct',
  { operationKey: 'products.createCardsUpload', forceRetry: true }
);
```

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="operationkey"></a> `operationKey?` | `string` | Operation key for metadata lookup (format: '{module}.{methodName}') Used when no operation effect is supplied. Writes and unknown operation keys require explicit opt-in to retry after an ambiguous transport failure. **Example** `'products.getCardsList', 'products.createCardsUpload'` | [client/retry-handler.ts:138](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/retry-handler.ts#L138) |
| <a id="operationeffect"></a> `operationEffect?` | [`OperationEffect`](../type-aliases/OperationEffect.md) | Effect of the operation, determined by the transport before dispatch. | [client/retry-handler.ts:141](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/retry-handler.ts#L141) |
| <a id="beforeattempt"></a> `beforeAttempt?` | () => `Promise`\<`void`\> | Prepares an attempt (for example, by acquiring a rate limit slot) before dispatch. | [client/retry-handler.ts:144](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/retry-handler.ts#L144) |
| <a id="deadlineat"></a> `deadlineAt?` | `number` | Absolute deadline in Unix milliseconds for dispatch and retry scheduling. | [client/retry-handler.ts:147](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/retry-handler.ts#L147) |
| <a id="forceretry"></a> `forceRetry?` | `boolean` | Force retry even for write operations **Use with extreme caution!** Write operations may have side effects and retrying could cause duplicate data (e.g., duplicate product cards). Only set to true when you have idempotency guarantees or are certain the operation can be safely retried. **Default** `false` | [client/retry-handler.ts:160](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/retry-handler.ts#L160) |
| <a id="retrywrites"></a> `retryWrites?` | `boolean` | Retry dispatched writes after transient failures for this operation Overrides the handler-level `RetryConfig.retryWrites` for this call. Leave it undefined to use the handler configuration. **Default** `undefined` | [client/retry-handler.ts:170](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/client/retry-handler.ts#L170) |

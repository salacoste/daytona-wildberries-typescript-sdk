[Wildberries API TypeScript SDK](../modules.md) / BaseClient

# Class: BaseClient

Defined in: [client/base-client.ts:137](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/base-client.ts#L137)

Base HTTP client for all Wildberries API modules

This class provides a unified HTTP interface with:
- Automatic authentication header injection
- Configurable timeouts
- Typed error transformation
- Debug logging with PII sanitization

All API modules receive a BaseClient instance via dependency injection
to ensure consistent behavior across the SDK.

JSON response integers outside the safe JavaScript number range are returned as exact
decimal strings. Safe integers remain numbers. For an integer-valued request field,
an already serialized JSON body can be passed to `post`, `put`, or `patch`.

## Examples

```typescript
const config: SDKConfig = {
  apiKey: 'your-api-key',
  timeout: 30000,
  logLevel: 'debug'
};

const client = new BaseClient(config);

// Make GET request
const data = await client.get<ProductResponse>(
  'https://content-api.wildberries.ru/api/v1/products'
);
```

```typescript
const data = await client.post<CreateProductResponse>(
  'https://content-api.wildberries.ru/api/v1/products',
  { brandName: 'MyBrand', title: 'Product Title' },
  { headers: { 'X-Request-ID': '123' } }
);
```

## Constructors

### Constructor

```ts
new BaseClient(config: SDKConfig): BaseClient;
```

Defined in: [client/base-client.ts:163](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/base-client.ts#L163)

Creates a new BaseClient instance

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `config` | [`SDKConfig`](../interfaces/SDKConfig.md) | SDK configuration object |

#### Returns

`BaseClient`

#### Throws

If apiKey is not provided or invalid

#### Throws

If a baseUrls entry is not a valid HTTP or HTTPS origin

#### Example

```typescript
const client = new BaseClient({
  apiKey: process.env.WB_API_KEY || '',
  timeout: 60000,
  logLevel: 'info'
});
```

## Methods

### get()

```ts
get<T>(url: string, options?: RequestOptions): Promise<T>;
```

Defined in: [client/base-client.ts:255](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/base-client.ts#L255)

Make a GET request

Read-only operations retry transient failures. Known state-changing GET
operations only retry after 429 unless `retryConfig.retryWrites` or the
per-request `retryWrites` option is enabled.
Does NOT retry on authentication errors (401/403) or validation errors (400/422).

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| `T` | Expected response type |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `url` | `string` | Full URL for the request |
| `options?` | [`RequestOptions`](../interfaces/RequestOptions.md) | Optional request options |

#### Returns

`Promise`\<`T`\>

Promise resolving to typed response data

#### Throws

On 401/403 responses

#### Throws

On 429 responses (after retries exhausted)

#### Throws

On 400/422 responses

#### Throws

On network failures or 5xx responses (after retries exhausted)

#### Example

```typescript
interface Product {
  id: string;
  name: string;
}

const product = await client.get<Product>(
  'https://content-api.wildberries.ru/api/v1/products/123'
);
console.log(product.name);
```

***

### post()

```ts
post<T>(
   url: string, 
   data?: unknown, 
options?: RequestOptions): Promise<T>;
```

Defined in: [client/base-client.ts:294](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/base-client.ts#L294)

Make a POST request

Writes retry after 429. Repeating a dispatched write after network or server
failure requires `retryConfig.retryWrites` or the per-request `retryWrites` option.
Does NOT retry on authentication errors (401/403) or validation errors (400/422).

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| `T` | Expected response type |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `url` | `string` | Full URL for the request |
| `data?` | `unknown` | Request body data |
| `options?` | [`RequestOptions`](../interfaces/RequestOptions.md) | Optional request options |

#### Returns

`Promise`\<`T`\>

Promise resolving to typed response data

#### Throws

On 401/403 responses

#### Throws

On 429 responses (after retries exhausted)

#### Throws

On 400/422 responses

#### Throws

On network failures or 5xx responses (after retries exhausted)

#### Example

```typescript
interface CreateProductRequest {
  brandName: string;
  title: string;
}

interface CreateProductResponse {
  id: string;
}

const result = await client.post<CreateProductResponse>(
  'https://content-api.wildberries.ru/api/v1/products',
  { brandName: 'MyBrand', title: 'New Product' }
);
```

***

### put()

```ts
put<T>(
   url: string, 
   data?: unknown, 
options?: RequestOptions): Promise<T>;
```

Defined in: [client/base-client.ts:324](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/base-client.ts#L324)

Make a PUT request

Writes retry after 429. Repeating a dispatched write after network or server
failure requires `retryConfig.retryWrites` or the per-request `retryWrites` option.
Does NOT retry on authentication errors (401/403) or validation errors (400/422).

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| `T` | Expected response type |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `url` | `string` | Full URL for the request |
| `data?` | `unknown` | Request body data |
| `options?` | [`RequestOptions`](../interfaces/RequestOptions.md) | Optional request options |

#### Returns

`Promise`\<`T`\>

Promise resolving to typed response data

#### Throws

On 401/403 responses

#### Throws

On 429 responses (after retries exhausted)

#### Throws

On 400/422 responses

#### Throws

On network failures or 5xx responses (after retries exhausted)

#### Example

```typescript
const updated = await client.put<ProductResponse>(
  'https://content-api.wildberries.ru/api/v1/products/123',
  { title: 'Updated Title' }
);
```

***

### patch()

```ts
patch<T>(
   url: string, 
   data?: unknown, 
options?: RequestOptions): Promise<T>;
```

Defined in: [client/base-client.ts:354](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/base-client.ts#L354)

Make a PATCH request

Writes retry after 429. Repeating a dispatched write after network or server
failure requires `retryConfig.retryWrites` or the per-request `retryWrites` option.
Does NOT retry on authentication errors (401/403) or validation errors (400/422).

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| `T` | Expected response type |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `url` | `string` | Full URL for the request |
| `data?` | `unknown` | Request body data |
| `options?` | [`RequestOptions`](../interfaces/RequestOptions.md) | Optional request options |

#### Returns

`Promise`\<`T`\>

Promise resolving to typed response data

#### Throws

On 401/403 responses

#### Throws

On 429 responses (after retries exhausted)

#### Throws

On 400/422 responses

#### Throws

On network failures or 5xx responses (after retries exhausted)

#### Example

```typescript
const patched = await client.patch<ProductResponse>(
  'https://content-api.wildberries.ru/api/v1/products/123',
  { stock: 100 }
);
```

***

### delete()

```ts
delete<T>(
   url: string, 
   data?: unknown, 
options?: RequestOptions): Promise<T>;
```

Defined in: [client/base-client.ts:390](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/base-client.ts#L390)

Make a DELETE request

Writes retry after 429. Repeating a dispatched write after network or server
failure requires `retryConfig.retryWrites` or the per-request `retryWrites` option.
Does NOT retry on authentication errors (401/403) or validation errors (400/422).

#### Type Parameters

| Type Parameter | Description |
| ------ | ------ |
| `T` | Expected response type |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `url` | `string` | Full URL for the request |
| `data?` | `unknown` | Optional request body data (RFC 7231 allows DELETE with body) |
| `options?` | [`RequestOptions`](../interfaces/RequestOptions.md) | Optional request options |

#### Returns

`Promise`\<`T`\>

Promise resolving to typed response data

#### Throws

On 401/403 responses

#### Throws

On 429 responses (after retries exhausted)

#### Throws

On 400/422 responses

#### Throws

On network failures or 5xx responses (after retries exhausted)

#### Example

```typescript
// DELETE without body
await client.delete<void>(
  'https://content-api.wildberries.ru/api/v1/products/123'
);

// DELETE with body (RFC 7231 allows this)
await client.delete<void>(
  'https://marketplace-api.wildberries.ru/api/v3/stocks/123',
  { skus: ['SKU123', 'SKU456'] }
);
```

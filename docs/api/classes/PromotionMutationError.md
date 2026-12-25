[Wildberries API TypeScript SDK](../modules.md) / PromotionMutationError

# Class: PromotionMutationError

Defined in: [errors/promotion-mutation-error.ts:24](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/errors/promotion-mutation-error.ts#L24)

A successful (2xx) promotion mutation response that explicitly reports rejected items.

## Extends

- [`WBAPIError`](WBAPIError.md)

## Constructors

### Constructor

```ts
new PromotionMutationError(
   message: string, 
   response: unknown, 
   failed: readonly PromotionMutationFailure[], 
   unknown: readonly PromotionClusterKey[]): PromotionMutationError;
```

Defined in: [errors/promotion-mutation-error.ts:37](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/errors/promotion-mutation-error.ts#L37)

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `message` | `string` | Response validation failure |
| `response` | `unknown` | Body received from Wildberries |
| `failed` | readonly [`PromotionMutationFailure`](../interfaces/PromotionMutationFailure.md)[] | Rejections reported by Wildberries |
| `unknown` | readonly [`PromotionClusterKey`](../interfaces/PromotionClusterKey.md)[] | Requested clusters without a confirmed result |

#### Returns

`PromotionMutationError`

#### Overrides

[`WBAPIError`](WBAPIError.md).[`constructor`](WBAPIError.md#constructor)

## Properties

| Property | Modifier | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ | ------ |
| <a id="statuscode"></a> `statusCode?` | `readonly` | `number` | HTTP status code if applicable | [`WBAPIError`](WBAPIError.md).[`statusCode`](WBAPIError.md#statuscode) | [errors/base-error.ts:25](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/errors/base-error.ts#L25) |
| <a id="response"></a> `response?` | `readonly` | `unknown` | API response body if available | [`WBAPIError`](WBAPIError.md).[`response`](WBAPIError.md#response) | [errors/base-error.ts:30](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/errors/base-error.ts#L30) |
| <a id="requestid"></a> `requestId?` | `readonly` | `string` | Correlation ID for debugging and tracing requests | [`WBAPIError`](WBAPIError.md).[`requestId`](WBAPIError.md#requestid) | [errors/base-error.ts:35](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/errors/base-error.ts#L35) |
| <a id="origin"></a> `origin?` | `readonly` | `string` | Origin service identifier from RFC 7807 problem+json responses. Indicates which internal Wildberries service originated the error (e.g., "s2s-api-auth-catalog"). | [`WBAPIError`](WBAPIError.md).[`origin`](WBAPIError.md#origin) | [errors/base-error.ts:43](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/errors/base-error.ts#L43) |
| <a id="timestamp"></a> `timestamp?` | `readonly` | `string` | ISO 8601 timestamp from RFC 7807 problem+json responses. Indicates when the error occurred on the server side (e.g., "2024-09-30T06:52:38Z"). | [`WBAPIError`](WBAPIError.md).[`timestamp`](WBAPIError.md#timestamp) | [errors/base-error.ts:51](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/errors/base-error.ts#L51) |
| <a id="failed"></a> `failed` | `readonly` | readonly [`PromotionMutationFailure`](../interfaces/PromotionMutationFailure.md)[] | Rejections explicitly reported by Wildberries. | - | [errors/promotion-mutation-error.ts:26](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/errors/promotion-mutation-error.ts#L26) |
| <a id="unknown"></a> `unknown` | `readonly` | readonly [`PromotionClusterKey`](../interfaces/PromotionClusterKey.md)[] | Requested cluster keys absent from both `success` and `failed` (empty when WB sends no `success` list). | - | [errors/promotion-mutation-error.ts:29](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/errors/promotion-mutation-error.ts#L29) |

## Methods

### getUserMessage()

```ts
getUserMessage(): string;
```

Defined in: [errors/base-error.ts:122](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/errors/base-error.ts#L122)

Returns a human-readable error message with recovery guidance.

Override this method in subclasses to provide specific recovery steps.

#### Returns

`string`

User-friendly error message with actionable guidance

#### Example

```typescript
try {
  await sdk.products.createProduct(data);
} catch (error) {
  if (error instanceof WBAPIError) {
    // Show user-friendly message
    alert(error.getUserMessage());

    // Log technical details for debugging
    console.error('Technical details:', {
      statusCode: error.statusCode,
      requestId: error.requestId
    });
  }
}
```

#### Inherited from

[`WBAPIError`](WBAPIError.md).[`getUserMessage`](WBAPIError.md#getusermessage)

***

### toJSON()

```ts
toJSON(): {
  name: string;
  message: string;
  statusCode?: number;
  response?: unknown;
  requestId?: string;
  origin?: string;
  timestamp?: string;
} & Pick<PromotionMutationError, "unknown" | "failed">;
```

Defined in: [errors/promotion-mutation-error.ts:49](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/errors/promotion-mutation-error.ts#L49)

Serialize the reported failures and unconfirmed cluster keys with the SDK error.

#### Returns

\{
  `name`: `string`;
  `message`: `string`;
  `statusCode?`: `number`;
  `response?`: `unknown`;
  `requestId?`: `string`;
  `origin?`: `string`;
  `timestamp?`: `string`;
\} & `Pick`\<`PromotionMutationError`, `"unknown"` \| `"failed"`\>

#### Overrides

[`WBAPIError`](WBAPIError.md).[`toJSON`](WBAPIError.md#tojson)

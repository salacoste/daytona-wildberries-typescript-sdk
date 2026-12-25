[Wildberries API TypeScript SDK](../modules.md) / operationMetadata

# Variable: operationMetadata

```ts
const operationMetadata: Record<string, OperationMetadata>;
```

Defined in: [config/operation-metadata.ts:92](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/config/operation-metadata.ts#L92)

Registry of operation metadata for all SDK operations

Keys follow the pattern: '{module}.{methodName}'. The supplemental module uses
'1_0_0'. The getSupplies alias delegates to ordersFBS.supplies. Promotion autobid
methods retain their getV0Autobid and putV0Autobid keys for compatibility.
Historical entries remain available to callers of the public helpers.

## Example

```typescript
import { operationMetadata, isOperationReadonly, getOperationCategory } from 'daytona-wildberries-typescript-sdk';

// Direct access
const meta = operationMetadata['products.getParentAll'];
console.log(meta.readonly); // true
console.log(meta.category); // 'content'

// Helper functions
if (isOperationReadonly('products.getParentAll')) {
  // Safe to retry
}

const category = getOperationCategory('products.getParentAll');
// Returns 'content'
```

[Wildberries API TypeScript SDK](../modules.md) / calculateSupplyCost

# Function: calculateSupplyCost()

```ts
function calculateSupplyCost(input: SupplyCostInput, getCoefficients: () => Promise<ModelsAcceptanceCoefficient[]>): Promise<SupplyCostResult>;
```

Defined in: [utils/calculateSupplyCost.ts:212](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/utils/calculateSupplyCost.ts#L212)

Calculates the total supply cost including acceptance, storage, and logistics

## Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `input` | [`SupplyCostInput`](../interfaces/SupplyCostInput.md) | Supply cost input parameters |
| `getCoefficients` | () => `Promise`\<[`ModelsAcceptanceCoefficient`](../interfaces/ModelsAcceptanceCoefficient.md)[]\> | Function to retrieve acceptance coefficients from API — pass `() => sdk.tariffs.getAcceptanceCoefficients()` as is (nullable money fields are handled) |

## Returns

`Promise`\<[`SupplyCostResult`](../interfaces/SupplyCostResult.md)\>

Promise resolving to detailed cost breakdown

## Throws

Error when volume is <= 0

## Throws

Error when no coefficients are available

## Throws

Error when warehouse is not found

## Throws

Error when acceptance is unavailable (coefficient = -1)

## Example

```typescript
const result = await calculateSupplyCost(
  { volume: 5, warehouseID: 507, days: 30 },
  () => sdk.tariffs.getAcceptanceCoefficients()
);

console.log(result.totalCost); // Total cost in rubles
console.log(result.storageCost); // Storage cost breakdown
```

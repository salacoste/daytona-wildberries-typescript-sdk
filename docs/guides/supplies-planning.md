# Planning Supplies to Wildberries Warehouses

A guide to planning supplies to Wildberries warehouses: choosing the best dates, calculating costs and comparing the FBW vs FBS strategies.

## Introduction

### Why supply planning matters for sellers

Effective supply planning directly affects the profitability of your business:

1. **Acceptance coefficients** change daily — choosing the right date can save up to 100% of the acceptance cost
2. **Different warehouses** have different storage and logistics tariffs
3. **The packaging type** (boxes, monopallets, supersafe) affects availability and cost
4. **Seasonality** affects warehouse load and the coefficients

### The two types of Wildberries tariffs

| Type | Purpose | API domain | SDK methods |
|------|---------|------------|-------------|
| **Stock tariffs** | For goods that are already at a WB warehouse | `common-api.wildberries.ru` | `sdk.tariffs.getTariffsBox()` |
| **Supply tariffs** | For planning new supplies | `common-api.wildberries.ru` (coefficients), `supplies-api.wildberries.ru` (acceptance options) | `sdk.tariffs.getAcceptanceCoefficients()`, `sdk.ordersFBW.createAcceptanceOption()` |

**Stock tariffs** — use them to calculate the current storage and logistics costs of goods that are already placed.

**Supply tariffs** — use them to plan new supplies and to choose the best warehouse and delivery date.

### Overview of the available methods

```typescript
// Get acceptance coefficients for the next 14 days
const coefficients = await sdk.tariffs.getAcceptanceCoefficients();

// Check acceptance availability for specific goods
const options = await sdk.ordersFBW.createAcceptanceOption(goods, { warehouseID: '507' });

// Get the list of WB warehouses
const warehouses = await sdk.ordersFBW.warehouses();

// Get transit tariffs
const transitTariffs = await sdk.ordersFBW.transitTariffs();

// Get current box tariffs (for comparison)
const boxTariffs = await sdk.tariffs.getTariffsBox('2025-01-25');
```

---

## Understanding acceptance coefficients

### What the coefficient values mean

| Coefficient | Meaning | Recommendation |
|-------------|---------|----------------|
| `-1` | Acceptance unavailable | Choose another date or warehouse |
| `0` | Free acceptance | **Best choice** |
| `1` | Standard cost (base rate) | Acceptable |
| `>1` | Increased cost (multiplier) | Consider alternatives |

### Acceptance availability conditions

Acceptance is available **only** when both conditions hold:

```typescript
// Acceptance is available if:
const isAcceptanceAvailable =
  coefficient.coefficient !== -1 &&  // Coefficient is not -1
  coefficient.allowUnload === true;   // Unloading is allowed
```

**Important:** even with `coefficient = 0`, acceptance may be unavailable when `allowUnload = false`.

### Packaging types (boxType)

| ID | Name | Description |
|----|------|-------------|
| `2` | Boxes | Standard box supply |
| `5` | Monopallets | Pallet supply of a single SKU |
| `6` | Supersafe | Secure supply for valuable goods |
| — | QR supply with boxes | Supply with QR labeling (no ID) |

The coefficients endpoint returns only `boxTypeID`, without the packaging type name:

```typescript
// Filter by packaging type: the endpoint returns only the ID (`boxTypeID`), without a name
const boxCoefficients = coefficients.filter(c => c.boxTypeID === 2);       // Boxes
const palletCoefficients = coefficients.filter(c => c.boxTypeID === 5);    // Monopallets
const supersafeCoefficients = coefficients.filter(c => c.boxTypeID === 6); // Supersafe
// QR supply with boxes: no boxTypeID field (undefined)
const qrBoxCoefficients = coefficients.filter(c => c.boxTypeID == null);
```

---

## Finding the best delivery dates

### Getting acceptance coefficients

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
import type { ModelsAcceptanceCoefficient } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Get all coefficients for the next 14 days
const coefficients = await sdk.tariffs.getAcceptanceCoefficients();

console.log(`Received ${coefficients.length} coefficient records`);

// Structure of a coefficient record:
// {
//   date: '2025-01-26',
//   coefficient: 0,
//   warehouseID: 507,
//   warehouseName: 'Krasnodar (Tikhoretskaya)',
//   allowUnload: true,
//   boxTypeID: 2,
//   storageCoef: '145',
//   deliveryCoef: '160',
//   deliveryBaseLiter: '75.9',
//   deliveryAdditionalLiter: '23.1',
//   storageBaseLiter: '0.13',
//   storageAdditionalLiter: '0.13',
//   isSortingCenter: false
// }
```

### Filtering days with free acceptance

```typescript
interface FreeAcceptanceDay {
  date: string;
  warehouseID: number;
  warehouseName: string;
  boxTypeID: number | undefined;       // 2 = Boxes, 5 = Monopallets, 6 = Supersafe; undefined = QR supply
}

function findFreeAcceptanceDays(
  coefficients: ModelsAcceptanceCoefficient[],
  boxTypeID?: number                  // Without the argument — all packaging types
): FreeAcceptanceDay[] {
  return coefficients
    .filter(c =>
      c.coefficient === 0 &&           // Free acceptance
      c.allowUnload === true &&        // Unloading is allowed
      (boxTypeID === undefined || c.boxTypeID === boxTypeID)  // Filter by packaging type
    )
    .map(c => ({
      date: c.date!,
      warehouseID: c.warehouseID!,
      warehouseName: c.warehouseName!,
      boxTypeID: c.boxTypeID
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

// Usage
const boxTypeIDBoxes = 2; // Boxes
const freeBoxDays = findFreeAcceptanceDays(coefficients, boxTypeIDBoxes);

console.log('=== Days with free acceptance for boxes ===');
for (const day of freeBoxDays) {
  console.log(`${day.date}: ${day.warehouseName}`);
}
```

### Finding the cheapest dates

```typescript
interface CheapestDateResult {
  date: string;
  warehouseID: number;
  warehouseName: string;
  coefficient: number;
  estimatedAcceptanceCost: number;
}

function findCheapestDates(
  coefficients: ModelsAcceptanceCoefficient[],
  warehouseID?: number,
  boxTypeID: number = 2,              // Default — Boxes
  limit: number = 10
): CheapestDateResult[] {
  const BASE_ACCEPTANCE_RATE = 50; // Base rate per unit

  return coefficients
    .filter(c =>
      c.coefficient !== undefined &&
      c.coefficient !== -1 &&          // Acceptance is available
      c.allowUnload === true &&        // Unloading is allowed
      c.boxTypeID === boxTypeID &&
      (!warehouseID || c.warehouseID === warehouseID)
    )
    .map(c => ({
      date: c.date!,
      warehouseID: c.warehouseID!,
      warehouseName: c.warehouseName!,
      coefficient: c.coefficient!,
      estimatedAcceptanceCost: c.coefficient === 0 ? 0 : c.coefficient! * BASE_ACCEPTANCE_RATE
    }))
    .sort((a, b) => a.coefficient - b.coefficient)
    .slice(0, limit);
}

// Usage
const cheapestDates = findCheapestDates(coefficients, undefined, 2, 10); // 2 = Boxes

console.log('=== Top 10 cheapest dates for a supply ===');
for (const result of cheapestDates) {
  const costLabel = result.coefficient === 0 ? 'FREE' : `~${result.estimatedAcceptanceCost} RUB`;
  console.log(`${result.date}: ${result.warehouseName} - coef. ${result.coefficient} (${costLabel})`);
}
```

---

## Calculating supply costs

### Calculation formulas

The SDK provides the `calculateSupplyCost` utility for calculating the full cost of a supply. The warehouse coefficient row is selected by `boxTypeID`: `boxType: 'box'` → `2` (fallback — QR supply with boxes that has no `boxTypeID`), `'pallet'` → `5`, `'supersafe'` → `6`:

**Storage cost (for boxes):**
```
storageCost = (storageBaseLiter + (volume - 1) * storageAdditionalLiter) * (storageCoef / 100) * days
```

**Storage cost (for monopallets):**
```
storageCost = storageBaseLiter * (storageCoef / 100) * days
```

**Logistics cost:**
```
logisticsCost = (deliveryBaseLiter + (volume - 1) * deliveryAdditionalLiter) * (deliveryCoef / 100)
```

**Acceptance cost:**
```
acceptanceCost = coefficient * BASE_RATE  // where BASE_RATE = 50 RUB
                 0                         // if coefficient = 0
```

### Using calculateSupplyCost

```typescript
import { WildberriesSDK, calculateSupplyCost } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Calculate the costs for the Krasnodar warehouse (ID: 507)
const result = await calculateSupplyCost(
  {
    volume: 5,           // Product volume in litres
    warehouseID: 507,    // Warehouse ID
    days: 30,            // Storage period in days
    boxType: 'box'       // Packaging type: 'box' | 'pallet' | 'supersafe'
  },
  () => sdk.tariffs.getAcceptanceCoefficients()
);

console.log('=== Supply cost calculation ===');
console.log(`Warehouse: ${result.warehouseName}`);
console.log(`Acceptance: ${result.acceptanceCost} RUB`);
console.log(`Storage (${30} days): ${result.storageCost} RUB`);
console.log(`Logistics: ${result.logisticsCost} RUB`);
console.log(`TOTAL: ${result.totalCost} RUB`);

console.log('\nApplied coefficients:');
console.log(`  Acceptance: ${result.appliedCoefficients.acceptance}`);
console.log(`  Storage: ${result.appliedCoefficients.storage}%`);
console.log(`  Logistics: ${result.appliedCoefficients.delivery}%`);
```

### Sample output

```
=== Supply cost calculation ===
Warehouse: Krasnodar (Tikhoretskaya)
Acceptance: 0 RUB
Storage (30 days): 8.54 RUB
Logistics: 193.44 RUB
TOTAL: 201.98 RUB

Applied coefficients:
  Acceptance: 0
  Storage: 145%
  Logistics: 160%
```

### Comparing costs across several warehouses

```typescript
interface WarehouseCostComparison {
  warehouseID: number;
  warehouseName: string;
  totalCost: number;
  acceptanceCost: number;
  storageCost: number;
  logisticsCost: number;
}

async function compareWarehouseCosts(
  sdk: WildberriesSDK,
  warehouseIDs: number[],
  volume: number,
  days: number
): Promise<WarehouseCostComparison[]> {
  const results: WarehouseCostComparison[] = [];

  for (const warehouseID of warehouseIDs) {
    try {
      const cost = await calculateSupplyCost(
        { volume, warehouseID, days, boxType: 'box' },
        () => sdk.tariffs.getAcceptanceCoefficients()
      );

      results.push({
        warehouseID,
        warehouseName: cost.warehouseName,
        totalCost: cost.totalCost,
        acceptanceCost: cost.acceptanceCost,
        storageCost: cost.storageCost,
        logisticsCost: cost.logisticsCost
      });
    } catch (error) {
      console.warn(`Warehouse ${warehouseID}: ${error.message}`);
    }
  }

  return results.sort((a, b) => a.totalCost - b.totalCost);
}

// Usage
const warehouseIDs = [507, 117986, 120762, 206348]; // Example warehouse IDs
const comparison = await compareWarehouseCosts(sdk, warehouseIDs, 5, 30);

console.log('=== Cost comparison across warehouses (5 l, 30 days) ===');
for (const wh of comparison) {
  console.log(`${wh.warehouseName}: ${wh.totalCost} RUB`);
  console.log(`  Acceptance: ${wh.acceptanceCost} | Storage: ${wh.storageCost} | Logistics: ${wh.logisticsCost}`);
}
```

---

## Comparing the FBW vs FBS strategies

### When to use FBW (storage at a WB warehouse)

**Advantages:**
- Fast delivery to the customer (1-2 days)
- Lower logistics operating costs
- Access to WB promotion programmes
- Automatic returns handling

**Disadvantages:**
- Storage costs when turnover is low
- Dependence on acceptance coefficients
- Less control over inventory

**Recommended for:**
- Goods with high turnover (>10 sales per month)
- Seasonal goods at the peak of the season
- Goods with a short shelf life

### When to use FBS (storage at the seller's warehouse)

**Advantages:**
- Full control over inventory
- No WB storage costs
- Flexibility in price management

**Disadvantages:**
- Longer delivery to the customer
- Costs of your own warehouse and logistics
- The need to handle returns yourself

**Recommended for:**
- Goods with low turnover
- Bulky goods
- Goods with a high margin

### Using compareTariffs

```typescript
import { WildberriesSDK, compareTariffs } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Compare tariffs for the Koledino warehouse.
// `warehouseName` is matched against the name WB returns — keep its Cyrillic spelling.
const comparison = await compareTariffs(
  {
    warehouseName: 'Коледино',
    date: new Date().toISOString().split('T')[0]
  },
  async () => {
    const response = await sdk.tariffs.getTariffsBox(new Date().toISOString().split('T')[0]);
    return response.response?.data?.warehouseList || [];
  },
  () => sdk.tariffs.getAcceptanceCoefficients()
);

console.log('=== Tariff comparison: Stock vs Supply ===');
console.log(`Warehouse: ${comparison.warehouseName}`);
console.log(`Date: ${comparison.date}`);

console.log('\nStock tariffs (FBS / current goods):');
console.log(`  Logistics (base): ${comparison.inventory.deliveryBase} RUB/l`);
console.log(`  Storage (base): ${comparison.inventory.storageBase} RUB/l/day`);

console.log('\nSupply tariffs (FBW / new goods):');
console.log(`  Logistics (base): ${comparison.supply.deliveryBase} RUB/l`);
console.log(`  Storage (base): ${comparison.supply.storageBase} RUB/l/day`);

console.log('\nDifference (supply vs stock):');
console.log(`  Logistics: ${comparison.difference.deliveryBasePercent.toFixed(1)}%`);
console.log(`  Storage: ${comparison.difference.storageBasePercent.toFixed(1)}%`);

// Recommendation
const recommendations = {
  'SUPPLY_CHEAPER': 'FBW is recommended (supply to a WB warehouse)',
  'INVENTORY_CHEAPER': 'FBS is recommended (storage at the seller)',
  'EQUAL': 'Tariffs are equal, decide on operational criteria'
};

console.log(`\nRecommendation: ${recommendations[comparison.recommendation]}`);
```

### Sample output

```
=== Tariff comparison: Stock vs Supply ===
Warehouse: Koledino
Date: 2025-01-25

Stock tariffs (FBS / current goods):
  Logistics (base): 73.6 RUB/l
  Storage (base): 0.1 RUB/l/day

Supply tariffs (FBW / new goods):
  Logistics (base): 75.9 RUB/l
  Storage (base): 0.13 RUB/l/day

Difference (supply vs stock):
  Logistics: 3.1%
  Storage: 30.0%

Recommendation: FBS is recommended (storage at the seller)
```

---

## Complete workflow

### End-to-end example: from check to warehouse choice

```typescript
import {
  WildberriesSDK,
  calculateSupplyCost,
  compareTariffs
} from 'daytona-wildberries-typescript-sdk';

interface SupplyPlanResult {
  recommendedWarehouse: {
    id: number;
    name: string;
    date: string;
  };
  estimatedCosts: {
    acceptance: number;
    storage: number;
    logistics: number;
    total: number;
  };
  strategy: 'FBW' | 'FBS';
  reasoning: string[];
}

async function planSupply(
  sdk: WildberriesSDK,
  goods: Array<{ barcode: string; quantity: number }>,
  volume: number,
  storageDays: number
): Promise<SupplyPlanResult> {
  const reasoning: string[] = [];

  // Step 1: Get all acceptance coefficients
  console.log('Step 1: Getting acceptance coefficients...');
  const coefficients = await sdk.tariffs.getAcceptanceCoefficients();
  reasoning.push(`Received ${coefficients.length} coefficient records`);

  // Step 2: Find warehouses with free acceptance
  console.log('Step 2: Looking for free acceptance...');
  const freeAcceptance = coefficients.filter(c =>
    c.coefficient === 0 &&
    c.allowUnload === true &&
    c.boxTypeID === 2 // Boxes
  );

  if (freeAcceptance.length > 0) {
    reasoning.push(`Found ${freeAcceptance.length} slots with free acceptance`);
  } else {
    reasoning.push('Free acceptance is unavailable, looking for the minimum coefficient');
  }

  // Step 3: Choose the best warehouse by cost
  console.log('Step 3: Calculating costs across warehouses...');

  const candidateWarehouses = freeAcceptance.length > 0
    ? freeAcceptance
    : coefficients
        .filter(c => c.coefficient !== -1 && c.allowUnload && c.boxTypeID === 2) // Boxes
        .sort((a, b) => (a.coefficient || 0) - (b.coefficient || 0))
        .slice(0, 10);

  let bestOption: {
    coefficient: typeof coefficients[0];
    cost: Awaited<ReturnType<typeof calculateSupplyCost>>;
  } | null = null;

  for (const coef of candidateWarehouses) {
    try {
      const cost = await calculateSupplyCost(
        { volume, warehouseID: coef.warehouseID!, days: storageDays, boxType: 'box' },
        () => Promise.resolve(coefficients)
      );

      if (!bestOption || cost.totalCost < bestOption.cost.totalCost) {
        bestOption = { coefficient: coef, cost };
      }
    } catch (e) {
      // Skip warehouses with errors
    }
  }

  if (!bestOption) {
    throw new Error('No suitable warehouse found for the supply');
  }

  reasoning.push(`Selected warehouse: ${bestOption.cost.warehouseName} with costs of ${bestOption.cost.totalCost} RUB`);

  // Step 4: Compare FBW vs FBS
  console.log('Step 4: Comparing FBW vs FBS...');

  let strategy: 'FBW' | 'FBS' = 'FBW';

  try {
    const tariffComparison = await compareTariffs(
      {
        warehouseName: bestOption.cost.warehouseName,
        date: bestOption.coefficient.date!
      },
      async () => {
        const response = await sdk.tariffs.getTariffsBox(bestOption!.coefficient.date!);
        return response.response?.data?.warehouseList || [];
      },
      () => Promise.resolve(coefficients)
    );

    if (tariffComparison.recommendation === 'INVENTORY_CHEAPER') {
      strategy = 'FBS';
      reasoning.push('FBS is recommended: stock tariffs are lower');
    } else {
      reasoning.push('FBW is recommended: supply tariffs are more favourable');
    }
  } catch (e) {
    reasoning.push('Tariff comparison is unavailable, using FBW by default');
  }

  return {
    recommendedWarehouse: {
      id: bestOption.coefficient.warehouseID!,
      name: bestOption.cost.warehouseName,
      date: bestOption.coefficient.date!
    },
    estimatedCosts: {
      acceptance: bestOption.cost.acceptanceCost,
      storage: bestOption.cost.storageCost,
      logistics: bestOption.cost.logisticsCost,
      total: bestOption.cost.totalCost
    },
    strategy,
    reasoning
  };
}

// Usage
const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

const plan = await planSupply(
  sdk,
  [{ barcode: '1234567890123', quantity: 100 }],
  5,   // 5 litres
  30   // 30 days of storage
);

console.log('\n=== SUPPLY PLAN ===');
console.log(`Recommended warehouse: ${plan.recommendedWarehouse.name} (ID: ${plan.recommendedWarehouse.id})`);
console.log(`Supply date: ${plan.recommendedWarehouse.date}`);
console.log(`Strategy: ${plan.strategy}`);

console.log('\nCost estimate:');
console.log(`  Acceptance: ${plan.estimatedCosts.acceptance} RUB`);
console.log(`  Storage: ${plan.estimatedCosts.storage} RUB`);
console.log(`  Logistics: ${plan.estimatedCosts.logistics} RUB`);
console.log(`  TOTAL: ${plan.estimatedCosts.total} RUB`);

console.log('\nReasoning:');
plan.reasoning.forEach((r, i) => console.log(`  ${i + 1}. ${r}`));
```

---

## Error handling

### Typical errors and how to handle them

```typescript
import {
  WildberriesSDK,
  calculateSupplyCost,
  RateLimitError,
  AuthenticationError,
  ValidationError
} from 'daytona-wildberries-typescript-sdk';

async function safeCalculateCost(
  sdk: WildberriesSDK,
  warehouseID: number,
  volume: number,
  days: number
) {
  try {
    return await calculateSupplyCost(
      { volume, warehouseID, days, boxType: 'box' },
      () => sdk.tariffs.getAcceptanceCoefficients()
    );
  } catch (error) {
    if (error instanceof AuthenticationError) {
      console.error('Authentication error: check the API key');
      throw error;
    }

    if (error instanceof RateLimitError) {
      console.error('Rate limit exceeded, retry in 10 seconds');
      throw error;
    }

    if (error instanceof ValidationError) {
      console.error('Validation error:', error.message);
      throw error;
    }

    // Calculation-specific errors
    if (error.message.includes('not found')) {
      console.error(`Warehouse with ID ${warehouseID} not found`);
      return null;
    }

    if (error.message.includes('unavailable')) {
      console.error(`Acceptance at warehouse ${warehouseID} is temporarily unavailable`);
      return null;
    }

    throw error;
  }
}
```

---

## Rate limits

| Method | Limit | Interval |
|--------|-------|----------|
| `getAcceptanceCoefficients()` | 6 requests/min | 10 seconds |
| `createAcceptanceOption()` | 6 requests/min | 10 seconds |
| `warehouses()` | 6 requests/min | 10 seconds |
| `transitTariffs()` | 6 requests/min | 10 seconds |

**Recommendation:** Cache the results of `getAcceptanceCoefficients()` for 10-15 minutes to optimize requests.

---

## Related documents

- [Tariffs Overview](./tariffs-overview.md) - Differences between stock and supply tariffs
- [Commissions and fees](./commissions-fees.md) - Calculating Wildberries commissions
- [Paid storage](./storage-fees-integration.md) - Integration with paid storage
- [API Reference: OrdersFbwModule](/api/classes/OrdersFbwModule)
- [API Reference: TariffsModule](/api/classes/TariffsModule)

---

[Back to Guides](./index.md)

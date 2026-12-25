[Wildberries API TypeScript SDK](../modules.md) / parseMoneyAmount

# Function: parseMoneyAmount()

```ts
function parseMoneyAmount(value?: string | null): number;
```

Defined in: [utils/parseMoneyAmount.ts:33](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/utils/parseMoneyAmount.ts#L33)

Parse a money amount string from v1 finance reports to a JavaScript number.

WB v1 finance report endpoints return money amounts as **strings** (e.g., `"367.99"`) to avoid
JS float precision loss on very large amounts. Use this helper when you need JS number math
(e.g., for sums, averages, comparisons) and don't need exact precision beyond ~15 significant digits.

For exact decimal arithmetic, keep the original string and use a decimal library.

The whole string must be a decimal number: an optional sign, digits with an optional `.`
decimal part, and an optional decimal exponent. Spaces and grouping separators are invalid.

**Behavior**:
- Valid numeric string → parsed number (e.g., `"367.99"` → `367.99`)
- `null` / `undefined` / empty string → `0` (missing amount)
- Any other string → `NaN` (`parseFloat` used to accept prefixes, e.g. `"12.invalid"` → `12`)

## Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `value?` | `string` \| `null` | Money string from a v1 finance report field, or null/undefined |

## Returns

`number`

Finite parsed number, `0` for a missing amount, or `NaN` for an invalid string

## Example

```typescript
import { parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

const rows = await sdk.finances.getSalesReportsDetailed({ dateFrom, dateTo });
const total = rows.reduce((sum, r) => sum + parseMoneyAmount(r.forPay), 0);
```

## Since

v3.7.0

const DECIMAL_AMOUNT = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

/**
 * Parse a money amount string from v1 finance reports to a JavaScript number.
 *
 * WB v1 finance report endpoints return money amounts as **strings** (e.g., `"367.99"`) to avoid
 * JS float precision loss on very large amounts. Use this helper when you need JS number math
 * (e.g., for sums, averages, comparisons) and don't need exact precision beyond ~15 significant digits.
 *
 * For exact decimal arithmetic, keep the original string and use a decimal library.
 *
 * The whole string must be a decimal number: an optional sign, digits with an optional `.`
 * decimal part, and an optional decimal exponent. Spaces and grouping separators are invalid.
 *
 * **Behavior**:
 * - Valid numeric string → parsed number (e.g., `"367.99"` → `367.99`)
 * - `null` / `undefined` / empty string → `0` (missing amount)
 * - Any other string → `NaN` (`parseFloat` used to accept prefixes, e.g. `"12.invalid"` → `12`)
 *
 * @param value - Money string from a v1 finance report field, or null/undefined
 * @returns Finite parsed number, `0` for a missing amount, or `NaN` for an invalid string
 *
 * @example
 * ```typescript
 * import { parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';
 *
 * const rows = await sdk.finances.getSalesReportsDetailed({ dateFrom, dateTo });
 * const total = rows.reduce((sum, r) => sum + parseMoneyAmount(r.forPay), 0);
 * ```
 *
 * @since v3.7.0
 */
export function parseMoneyAmount(value?: string | null): number {
  if (value == null || value === '') return 0;
  if (!DECIMAL_AMOUNT.test(value)) return NaN;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : NaN;
}

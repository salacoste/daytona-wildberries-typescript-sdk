import { parseMoneyAmount } from './parseMoneyAmount';

/**
 * Result of {@link sumAgencyVat}.
 *
 * @since task-430.3
 */
export interface AgencyVatSummary {
  /**
   * `true` if at least one row carried the agency VAT field, including `'0'`.
   * `false` means "not applicable" (the field was absent from every row), which is not the
   * same as "WB withheld zero".
   */
  applicable: boolean;
  /** Sum of the withheld amounts rounded to 2 decimals; `0` when not applicable; `NaN` if any value is an invalid money string. */
  total: number;
  /** Number of rows that carried the field. */
  rowsWithField: number;
}

/**
 * Sums tax agent VAT withheld by WB over sales report rows, and tells "not applicable" from
 * "zero withheld".
 *
 * `parseMoneyAmount(undefined)` and `parseMoneyAmount('0')` both return `0`, so a plain sum
 * cannot distinguish a seller with no agency VAT from one where WB withheld nothing. This helper
 * counts the rows that carry the field and reports `applicable: false` when there are none.
 * Show a dash for `applicable: false` and `0` for `applicable: true` with `total: 0`.
 *
 * Data-driven: it branches on field presence, never on a country code. Per row it reads
 * `agencyVatAmount ?? agencyVatSum`:
 * - `SalesReportDetailedItem.agencyVatAmount` (`getSalesReportsDetailed()`,
 *   `getSalesReportsDetailedByReportId()`): returned to sellers from China, Kyrgyzstan, the UAE,
 *   Tajikistan, Turkey and Uzbekistan.
 * - `SalesReportListItem.agencyVatSum` (`getSalesReportsList()`): returned to sellers from China,
 *   the UAE, Tajikistan and Uzbekistan.
 *
 * Both are string money in reports for 2027-01-01 onward (WB news, 2026-12-28) and are absent
 * for every other seller and for earlier reports. With selective loading, add the field name to
 * `fields`, or it is never present.
 *
 * Does NOT compute payout. WB has not said whether `forPay` / `forPaySum` already net out agency
 * VAT, so do not subtract `total` from a payout figure until that is verified on live reports.
 *
 * An invalid money string makes `total` `NaN` (never silently dropped), like `parseMoneyAmount`.
 * Pure function: no I/O.
 *
 * @param rows - Sales report rows (detailed or list items)
 * @returns `{ applicable, total, rowsWithField }`
 *
 * @example
 * ```typescript
 * import { sumAgencyVat } from 'daytona-wildberries-typescript-sdk';
 *
 * const rows = await sdk.finances.getSalesReportsDetailed({
 *   dateFrom: '2027-01-01',
 *   dateTo: '2027-01-07',
 * });
 * const vat = sumAgencyVat(rows);
 * console.log(vat.applicable ? vat.total : 'not applicable');
 * ```
 *
 * @since task-430.3
 */
export function sumAgencyVat(
  rows: readonly { agencyVatAmount?: string; agencyVatSum?: string }[]
): AgencyVatSummary {
  let sum = 0;
  let rowsWithField = 0;

  for (const row of rows) {
    const value = row.agencyVatAmount ?? row.agencyVatSum;
    if (value == null) continue;
    sum += parseMoneyAmount(value);
    rowsWithField += 1;
  }

  return {
    applicable: rowsWithField > 0,
    total: Math.round(sum * 100) / 100,
    rowsWithField,
  };
}

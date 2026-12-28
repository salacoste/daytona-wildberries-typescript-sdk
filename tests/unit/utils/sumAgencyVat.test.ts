import { describe, it, expect, expectTypeOf } from 'vitest';
import { sumAgencyVat, type AgencyVatSummary } from '../../../src/utils/sumAgencyVat';
import type {
  SalesReportDetailedItem,
  SalesReportListItem,
} from '../../../src/types/finances.types';

describe('sumAgencyVat', () => {
  it('sums agencyVatAmount over detailed rows', () => {
    const rows: SalesReportDetailedItem[] = [
      { agencyVatAmount: '12.33' },
      { agencyVatAmount: '7.67' },
    ];
    expect(sumAgencyVat(rows)).toEqual({ applicable: true, total: 20, rowsWithField: 2 });
  });

  it('sums agencyVatSum over list rows', () => {
    const rows: SalesReportListItem[] = [{ agencyVatSum: '24.68' }, { agencyVatSum: '0.32' }];
    expect(sumAgencyVat(rows)).toEqual({ applicable: true, total: 25, rowsWithField: 2 });
  });

  it('counts only rows that carry the field (mixed presence)', () => {
    const rows = [{ agencyVatAmount: '5.5' }, {}, { agencyVatAmount: '1.5' }, {}];
    expect(sumAgencyVat(rows)).toEqual({ applicable: true, total: 7, rowsWithField: 2 });
  });

  it("treats '0' as applicable with total 0", () => {
    expect(sumAgencyVat([{ agencyVatAmount: '0' }, { agencyVatAmount: '0.00' }])).toEqual({
      applicable: true,
      total: 0,
      rowsWithField: 2,
    });
  });

  it('is not applicable when no row has the field', () => {
    expect(sumAgencyVat([{}, {}])).toEqual({ applicable: false, total: 0, rowsWithField: 0 });
  });

  it('is not applicable for an empty array', () => {
    expect(sumAgencyVat([])).toEqual({ applicable: false, total: 0, rowsWithField: 0 });
  });

  it('rounds float sums to 2 decimals', () => {
    const result = sumAgencyVat([{ agencyVatAmount: '0.1' }, { agencyVatAmount: '0.2' }]);
    expect(result.total).toBe(0.3);
  });

  it('returns NaN total for an invalid money string, still counting the row', () => {
    const result = sumAgencyVat([{ agencyVatAmount: '1.00' }, { agencyVatAmount: '12.invalid' }]);
    expect(result.total).toBeNaN();
    expect(result.applicable).toBe(true);
    expect(result.rowsWithField).toBe(2);
  });

  it('prefers agencyVatAmount over agencyVatSum when both are present', () => {
    const result = sumAgencyVat([{ agencyVatAmount: '3', agencyVatSum: '100' }]);
    expect(result.total).toBe(3);
  });

  it('accepts SalesReportDetailedItem[] and SalesReportListItem[] without a cast', () => {
    const detailed: SalesReportDetailedItem[] = [];
    const list: SalesReportListItem[] = [];
    const readonlyRows: readonly SalesReportListItem[] = list;

    expectTypeOf(sumAgencyVat(detailed)).toEqualTypeOf<AgencyVatSummary>();
    expectTypeOf(sumAgencyVat(list)).toEqualTypeOf<AgencyVatSummary>();
    expectTypeOf(sumAgencyVat(readonlyRows)).toEqualTypeOf<AgencyVatSummary>();
  });

  it('is exported from the package root', async () => {
    const root = await import('../../../src/index');
    expect(root.sumAgencyVat).toBe(sumAgencyVat);
  });
});

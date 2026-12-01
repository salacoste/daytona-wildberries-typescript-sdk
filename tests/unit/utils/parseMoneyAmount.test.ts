import { describe, it, expect } from 'vitest';
import MockAdapter from 'axios-mock-adapter';
import { BaseClient } from '../../../src/client/base-client';
import { FinancesModule } from '../../../src/modules/finances';
import { parseMoneyAmount } from '../../../src/utils/parseMoneyAmount';

describe('parseMoneyAmount', () => {
  it('should parse a valid money string to number', () => {
    expect(parseMoneyAmount('367.99')).toBe(367.99);
  });

  it('should return 0 for null', () => {
    expect(parseMoneyAmount(null)).toBe(0);
  });

  it('should return 0 for undefined', () => {
    expect(parseMoneyAmount(undefined)).toBe(0);
  });

  it('should treat an empty string as a missing amount', () => {
    expect(parseMoneyAmount('')).toBe(0);
  });

  it('should return NaN for a non-numeric string', () => {
    expect(parseMoneyAmount('abc')).toBeNaN();
  });

  it('should parse scientific notation', () => {
    expect(parseMoneyAmount('1e10')).toBe(10000000000);
  });

  it('should parse negative numbers', () => {
    expect(parseMoneyAmount('-42.5')).toBe(-42.5);
  });

  it('should parse zero string', () => {
    expect(parseMoneyAmount('0')).toBe(0);
  });

  it.each([
    'Infinity',
    '-Infinity',
    '12.invalid',
    '12suffix',
    '12,34',
    '1 234.56',
    ' 12.34',
    '12.34\n',
    ' ',
    '0x10',
    '.',
    '1e309',
  ])('rejects invalid or out-of-range amount %j', (value) => {
    expect(parseMoneyAmount(value)).toBeNaN();
  });

  it.each([
    ['12.', 12],
    ['.34', 0.34],
    ['1.2340', 1.234],
    ['1e-4', 0.0001],
    ['+.5', 0.5],
  ])('keeps parsing the decimal form %j as before', (value, expected) => {
    expect(parseMoneyAmount(value)).toBe(expected);
  });

  it('rejects a syntactically valid decimal integer that overflows Number', () => {
    expect(parseMoneyAmount('9'.repeat(309))).toBeNaN();
  });

  it.each([
    ['1.349', 1.349],
    ['-0.001', -0.001],
    ['+42.00', 42],
    ['1e-3', 0.001],
    ['1.2345e1', 12.345],
    ['1.7976931348623157e308', Number.MAX_VALUE],
  ])('accepts finite decimal amount %j with at most three fractional digits', (value, expected) => {
    expect(parseMoneyAmount(value)).toBe(expected);
  });

  it('distinguishes malformed and missing amounts in an Axios finance response', async () => {
    const client = new BaseClient({ apiKey: 'test-key', retryConfig: { maxRetries: 0 } });
    // eslint-disable-next-line @typescript-eslint/dot-notation -- Attach the mock to the private transport.
    const mock = new MockAdapter(client['axios']);
    try {
      mock
        .onPost('https://finance-api.wildberries.ru/api/finance/v1/sales-reports/list')
        .reply(
          200,
          '[{"forPaySum":"Infinity"},{"forPaySum":"12.invalid"},{"forPaySum":""},{"forPaySum":null},{"forPaySum":"1.349"}]'
        );
      const reports = await new FinancesModule(client).getSalesReportsList({
        dateFrom: '2026-03-17',
        dateTo: '2026-03-20',
      });
      expect(reports.map((report) => parseMoneyAmount(report.forPaySum))).toEqual([
        NaN,
        NaN,
        0,
        0,
        1.349,
      ]);
    } finally {
      mock.restore();
    }
  });
});

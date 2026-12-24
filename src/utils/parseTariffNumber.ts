/**
 * Parse a tariff rate or percentage with a dot or decimal comma.
 * Cost calculations supply a fallback for all non-finite values.
 * Comparisons omit it to keep infinities and map missing or unparseable values to zero.
 * @since task-385
 */
export function parseTariffNumber(value: string | undefined | null, fallback?: number): number {
  if (value === undefined || value === null) {
    return fallback ?? 0;
  }
  const normalized = /^\s*[+-]?\d+,\d+\s*$/.test(value) ? value.replace(',', '.') : value;
  const parsed = parseFloat(normalized);
  if (fallback !== undefined && !Number.isFinite(parsed)) {
    return fallback;
  }
  return Number.isNaN(parsed) ? 0 : parsed;
}

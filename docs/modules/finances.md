# Finances Module

The **Finances** module provides access to seller account balance, detailed sales and acquiring reports (v1 endpoints), and document management (categories, listings, and downloads). The legacy v5 sales report was removed in v4.0.0; use the v1 methods instead.

---

## Overview

| Property | Value |
|----------|-------|
| **Module Name** | `finances` |
| **SDK Namespace** | `sdk.finances.*` |
| **Base URLs** | `https://finance-api.wildberries.ru`, `https://statistics-api.wildberries.ru`, `https://documents-api.wildberries.ru` |
| **Source Swagger** | `wildberries_api_doc/13-finances/` |
| **Methods** | 11 (all active) |
| **Authentication** | API Key (Header) |

### What's New

#### 8.3.0

- **`sumAgencyVat(rows)`**: totals the tax agent VAT WB withheld over `SalesReportDetailedItem[]` (`agencyVatAmount`) or `SalesReportListItem[]` (`agencyVatSum`) and returns `{ applicable, total, rowsWithField }`. `applicable: false` means no row carried the field (other sellers, reports before 2027-01-01), which is not the same as `total: 0` withheld. It does not compute payout. See [Agency VAT fields](#agency-vat-fields-from-2027-01-01) below.

#### 8.2.0

- **`agencyVatSum` on `SalesReportListItem`**: tax agent VAT withheld (string money). `getSalesReportsList()` returns it only to sellers from **China, the UAE, Tajikistan and Uzbekistan**, in reports for **2027-01-01 onward** (daily report for 2027-01-01, weekly report for 2027-01-01..03). Read it with `parseMoneyAmount()`.
- **`agencyVatAmount` on `SalesReportDetailedItem`**: tax agent VAT withheld, an **amount** (string money). `getSalesReportsDetailed()` and `getSalesReportsDetailedByReportId()` return it to sellers from **China, Kyrgyzstan, the UAE, Tajikistan, Turkey and Uzbekistan**, in reports for 2027-01-01 onward. Read it with `parseMoneyAmount()`; with selective loading, add `'agencyVatAmount'` to `fields`.
- Both fields are absent (`undefined`) for every other seller and for earlier reports. `parseMoneyAmount(undefined)` and `parseMoneyAmount('0')` both return `0`; check `!== undefined` when "not applicable" and "zero withheld" must differ. WB's spec declares both as `string` ("Удержание Агентского НДС", examples `'24.68'` and `'12.33'`, checked 2026-12-28).
- **`agencyVat` deprecated**: the percent field for sellers from **Kyrgyzstan** only. WB stops returning it on **2027-02-02** (it will be `undefined`). Before that date, switch to `agencyVatAmount` and remove `'agencyVat'` from `fields` arrays. This is not a rename: `agencyVat` is a percent, `agencyVatAmount` is the withheld amount, so read the amount directly instead of multiplying the percent by a base. WB already removed `agencyVat` from its published spec (as of 2026-12-28) but still returns it until 2027-02-02, so the SDK keeps it in 8.x; it is removed in 9.0.0.

#### v3.8.0

- **`SalesReportDetailedField` union type**: New string literal union type for the `fields` parameter on `getSalesReportsDetailed()` and `getSalesReportsDetailedByReportId()`. Provides autocomplete for all ~70 available field names.
- **`AcquiringReportDetailedField` union type**: New string literal union type for the `fields` parameter on `getAcquiringReportsDetailed()` and `getAcquiringReportsDetailedByReportId()`. Provides autocomplete for available field names.
- **`warnOnce()` for deprecated method**: `getSupplierReportDetailByPeriod()` now uses the shared `warnOnce()` utility (replacing the previous static flag pattern). Deprecation warning is still emitted once per process on first call.
- **New exports**: `warnOnce()` and `resetDeprecationWarnings()` are now exported from the SDK for use in tests and custom deprecation patterns.

#### v3.7.0 (Sprint 10)

- **6 new v1 report methods**: Sales Reports (`getSalesReportsList`, `getSalesReportsDetailed`, `getSalesReportsDetailedByReportId`) and Acquiring Reports (`getAcquiringReportsList`, `getAcquiringReportsDetailed`, `getAcquiringReportsDetailedByReportId`)
- **`getSupplierReportDetailByPeriod()` deprecated**: Will be disabled by Wildberries on **2026-07-15**. Migrate to `getSalesReportsDetailed()`. See the [migration guide](/guides/migration-finance-reports-v5-to-v1).
- **`parseMoneyAmount()` helper**: New utility for converting v1 string money amounts to numbers
- **10 new types**: `SalesReportListRequest`, `SalesReportListItem`, `SalesReportDetailedRequest`, `SalesReportDetailedByIdRequest`, `SalesReportDetailedItem`, `AcquiringReportListRequest`, `AcquiringReportListItem`, `AcquiringReportDetailedRequest`, `AcquiringReportDetailedByIdRequest`, `AcquiringReportDetailedItem`

#### v3.6.0 (Sprint 7)

- **4 new fields on `DetailReportItem`**: `article_substitution`, `sale_price_affiliated_discount_prc`, `agency_vat`, `sale_price_wholesale_discount_prc`
- See [Tracking Promotion Channels with Substitute Articles](/guides/tracking-promotion-channels-with-substitute-articles) for details on the substitute article fields.

---

## Quick Start

```typescript
import { WildberriesSDK, parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// Get account balance
const balance = await sdk.finances.getAccountBalance();

// NEW (v3.7.0): Get sales reports list (v1)
const reports = await sdk.finances.getSalesReportsList({
  dateFrom: '2026-03-17',
  dateTo: '2026-03-20',
  period: 'weekly',
});
console.log(parseMoneyAmount(reports[0].forPaySum)); // string → number

// NEW (v3.7.0): Get detailed sales report rows (v1)
const rows = await sdk.finances.getSalesReportsDetailed({
  dateFrom: '2026-03-17',
  dateTo: '2026-03-20',
  limit: 100000,
  rrdId: 0,
});
const totalPayout = rows.reduce((sum, r) => sum + parseMoneyAmount(r.forPay), 0);

// Get document categories
const categories = await sdk.finances.getDocumentsCategories();

// List seller documents
const docs = await sdk.finances.getDocumentsList();
```

---

## v5 vs v1 API Differences

The v1 endpoints replaced the v5 `getSupplierReportDetailByPeriod()`, which was **removed in v4.0.0** (WB disabled the endpoint on 2026-07-15). This field-by-field mapping is retained as a migration reference:

| Aspect | v5 (removed) | v1 (current) |
|--------|-----------------|----------|
| **HTTP method** | GET | POST |
| **Domain** | `statistics-api.wildberries.ru` | `finance-api.wildberries.ru` |
| **Field names** | `snake_case` (e.g. `ppvz_for_pay`) | `camelCase` (e.g. `forPay`) |
| **Money amounts** | `number` | `string` (use `parseMoneyAmount()`) |
| **Field selection** | Not available | `fields[]` parameter for selective loading |
| **Token types** | All | Personal and Service only |
| **Method** | `getSupplierReportDetailByPeriod()` (removed) | `getSalesReportsDetailed()` |

For a complete field-by-field mapping, see the [Migration Guide: Finance Reports v5 to v1](/guides/migration-finance-reports-v5-to-v1).

### parseMoneyAmount Helper

The v1 finance endpoints return all money amounts as **strings** to preserve precision. Use `parseMoneyAmount()` to convert them to numbers for arithmetic:

```typescript
import { parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

// Valid numeric string → number
parseMoneyAmount('367.99');    // → 367.99
parseMoneyAmount('1.349');     // → 1.349

// Missing amount → 0
parseMoneyAmount(null);        // → 0
parseMoneyAmount('');          // → 0
// Invalid amount → NaN
parseMoneyAmount('12.invalid'); // → NaN
parseMoneyAmount('Infinity');  // → NaN
```

The helper validates the whole string: an optional sign, digits with an optional `.` decimal part or scientific notation. Spaces and grouping separators are invalid.

::: warning Precision
For exact arithmetic, use a decimal library (`decimal.js`, `big.js`) with the original amount string.
:::

---

## Methods Reference

### Balance (1 method)

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getAccountBalance()` | GET | `/api/v1/account/balance` | Get seller account balance |

### v1 Sales Reports (3 methods) - NEW in v3.7.0

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getSalesReportsList(data)` | POST | `/api/finance/v1/sales-reports/list` | List sales reports by period |
| `getSalesReportsDetailed(data)` | POST | `/api/finance/v1/sales-reports/detailed` | Detailed sales report rows by period |
| `getSalesReportsDetailedByReportId(reportId, data?)` | POST | `/api/finance/v1/sales-reports/detailed/{reportId}` | Detailed rows for a specific report |

::: info Token Types
v1 Sales Report methods accept **Personal**, **Service** and **Basic-with-secret** tokens. A Basic token without a secret is accepted only by `getSalesReportsDetailed()`, with a 2-requests-per-24-hours quota (see Rate Limits below). The list and by-report-ID methods reject it, as they reject Test tokens, with 401/403.
:::

### v1 Acquiring Reports (3 methods) - NEW in v3.7.0

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getAcquiringReportsList(data)` | POST | `/api/finance/v1/acquiring/list` | List acquiring (payment) reports |
| `getAcquiringReportsDetailed(data)` | POST | `/api/finance/v1/acquiring/detailed` | Detailed acquiring report rows by period |
| `getAcquiringReportsDetailedByReportId(reportId, data?)` | POST | `/api/finance/v1/acquiring/detailed/{reportId}` | Detailed rows for a specific acquiring report |

::: warning Russian Sellers Only
Acquiring report methods are available **only to Russian sellers**. Requires Personal or Service tokens.
:::

### Documents (4 methods)

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getDocumentsCategories(options?)` | GET | `/api/v1/documents/categories` | Get document categories |
| `getDocumentsList(options?)` | GET | `/api/v1/documents/list` | Get seller documents list |
| `getDocumentsDownload(options)` | GET | `/api/v1/documents/download` | Download single document |
| `createDownloadAll(data?)` | POST | `/api/v1/documents/download/all` | Download multiple documents |

### v5 Sales Report (removed)

> **Removed in v4.0.0** — `getSupplierReportDetailByPeriod()` (the legacy v5 finance report) was deleted; WB disabled the endpoint on 2026-07-15. Use the v1 sales-reports methods (`getSalesReportsList`, `getSalesReportsDetailed`, `getSalesReportsDetailedByReportId`) instead. See `docs/guides/migration-v4.md` and the [v5→v1 finance-reports migration guide](/guides/migration-finance-reports-v5-to-v1).

---

## Rate Limits

| Operation | Limit | Interval | Burst | Basic without secret |
|-----------|-------|----------|-------|----------------------|
| Account balance | 1 req/min | 60s | 1 | 1 req/24h, burst 1 |
| v1 Sales Reports (list/detailed/byId) | 1 req/min | 60s | 1 | detailed: 2 req/24h, 12h interval, burst 1 |
| v1 Acquiring Reports (list/detailed/byId) | 1 req/min | 60s | 1 | — |
| Document categories / list / download | 1 req/10s | 10s | 5 | 1 req/24h, burst 1 |
| Download all documents | 1 req/5min | 300s | 5 | 1 req/24h, burst 1 |

The first three columns apply to Personal, Service and Basic-with-secret tokens. WB publishes a separate 24-hour quota for Basic tokens without a secret on 6 operations. The SDK applies it automatically for `tokenType: 'basic'` without `basicTokenHasSecret`. Operations marked "—" publish no per-token split, so Basic tokens get the SDK's reduced estimate.

---

## Usage Examples

### getAccountBalance()

```typescript
const balance = await sdk.finances.getAccountBalance();
console.log(`Currency: ${balance.currency}`);
console.log(`Balance: ${balance.current}`);
console.log(`Available for withdrawal: ${balance.for_withdraw}`);
```

### getSalesReportsList() - NEW in v3.7.0

Returns a list of sales reports for a date range, with summary money amounts as strings.

```typescript
import { parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

const reports = await sdk.finances.getSalesReportsList({
  dateFrom: '2026-03-17',
  dateTo: '2026-03-31',
  period: 'weekly',    // 'weekly' (default) or 'daily'
  limit: 100,
  offset: 0,
});

for (const report of reports) {
  console.log(`Report #${report.reportId}: ${report.dateFrom} — ${report.dateTo}`);
  console.log(`  Payout: ${parseMoneyAmount(report.forPaySum)}`);
  console.log(`  Retail: ${parseMoneyAmount(report.retailAmountSum)}`);
  console.log(`  Penalties: ${parseMoneyAmount(report.penaltySum)}`);
  // From 2027-01-01, sellers from China, the UAE, Tajikistan and Uzbekistan only
  console.log(`  Agency VAT withheld: ${parseMoneyAmount(report.agencyVatSum)}`);
}
```

### getSalesReportsDetailed() - NEW in v3.7.0

Returns detailed rows for sales reports within a date range. Replaces the deprecated v5 method. Supports pagination via `rrdId` and selective field loading via `fields`.

```typescript
import { parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

// Paginate through all rows
let rrdId = 0;
let allRows: SalesReportDetailedItem[] = [];

while (true) {
  const rows = await sdk.finances.getSalesReportsDetailed({
    dateFrom: '2026-03-17',
    dateTo: '2026-03-20',
    limit: 100000,
    rrdId,
    period: 'weekly',
  });

  if (rows.length === 0) break; // 204 → empty array means no more data

  allRows.push(...rows);
  rrdId = rows[rows.length - 1].rrdId!;
}

// Selective field loading (only fetch what you need)
const light = await sdk.finances.getSalesReportsDetailed({
  dateFrom: '2026-03-17',
  dateTo: '2026-03-20',
  fields: ['rrdId', 'nmId', 'forPay', 'retailAmount'],
});

const totalPayout = light.reduce((sum, r) => sum + parseMoneyAmount(r.forPay), 0);
```

Detailed rows from both v1 operations can also include B2B document fields:

| Field | Type | Meaning |
|-------|------|---------|
| `buyerTaxRegistrationReasonCode` | `string \| undefined` | Buyer KPP for a B2B sale |
| `utdUcdNumber` | `string \| undefined` | UPD/UKD document number |
| `utdUcdDate` | `string \| undefined` | UPD/UKD date in `YYYY-MM-DD` format |

The pinned supplemental snapshot models these as required, non-null strings and models `utdUcdDate` as a date. Direct retrieval of the expanded official property schema returned HTTP 498, so the SDK keeps the additive fields optional and treats those property details as provisional until an official revision can be compared. A request with `fields` can also intentionally omit them. `buyerTaxRegistrationReasonCode` belongs to the sales-report row and is separate from the acquiring-report field `taxRegistrationReasonCode`.

#### Agency VAT fields (from 2027-01-01)

| Field | Method | Type | Returned to sellers from |
|-------|--------|------|--------------------------|
| `agencyVatSum` | `getSalesReportsList()` | `string \| undefined` | China, the UAE, Tajikistan, Uzbekistan |
| `agencyVatAmount` | `getSalesReportsDetailed()`, `getSalesReportsDetailedByReportId()` | `string \| undefined` | China, Kyrgyzstan, the UAE, Tajikistan, Turkey, Uzbekistan |
| `agencyVat` (**deprecated**) | `getSalesReportsDetailed()`, `getSalesReportsDetailedByReportId()` | `number \| undefined` | Kyrgyzstan; a percent, disabled by WB on 2027-02-02 |

Both new fields are tax agent VAT withheld, as string money: read them with `parseMoneyAmount()`. They appear in reports for 2027-01-01 onward and are absent for every other seller and for earlier reports. WB's spec declares both as `type: string`, "Удержание Агентского НДС" / "Tax agent VAT withholding" (examples `'24.68'` for `agencyVatSum`, `'12.33'` for `agencyVatAmount`; checked 2026-12-28).

```typescript
import { parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

const vatRows = await sdk.finances.getSalesReportsDetailed({
  dateFrom: '2027-01-01',
  dateTo: '2027-01-03',
  fields: ['rrdId', 'agencyVatAmount'],
});

for (const row of vatRows) {
  // parseMoneyAmount(undefined) and parseMoneyAmount('0') both return 0
  if (row.agencyVatAmount === undefined) continue; // not applicable to this seller/report
  console.log(`Row ${row.rrdId}: agency VAT withheld ${parseMoneyAmount(row.agencyVatAmount)}`);
}
```

To total the withheld amount over a report, use `sumAgencyVat()`. It reads `agencyVatAmount ?? agencyVatSum` per row, so it accepts both detailed and list rows, and `applicable` tells "not applicable" (no row has the field) from "WB withheld zero":

```typescript
import { sumAgencyVat } from 'daytona-wildberries-typescript-sdk';

const rows = await sdk.finances.getSalesReportsDetailed({
  dateFrom: '2027-01-01',
  dateTo: '2027-01-03',
});

const vat = sumAgencyVat(rows); // { applicable, total, rowsWithField }
console.log(vat.applicable ? `Agency VAT withheld: ${vat.total}` : 'Agency VAT: not applicable');
```

`sumAgencyVat()` does not compute payout: WB has not said whether `forPay` already nets out agency VAT. `total` is `NaN` if any value is an invalid money string.

`agencyVatAmount` replaces the deprecated `agencyVat`, but it is not a rename: `agencyVat` is a percent, `agencyVatAmount` is the withheld amount. Remove `'agencyVat'` from `fields` arrays before 2027-02-02.

### getSalesReportsDetailedByReportId() - NEW in v3.7.0

Returns detailed rows for a specific report by its ID.

```typescript
// Typical weekly report usage (number is safe for weekly report IDs)
const rows = await sdk.finances.getSalesReportsDetailedByReportId(307401554);

// Daily report with BigInt precision — pass as string or bigint
const rows = await sdk.finances.getSalesReportsDetailedByReportId('9007199254740993', {
  fields: ['rrdId', 'nmId', 'retailAmount'],
});
```

::: info Report ID precision
The SDK decodes report IDs outside the safe integer range as decimal strings at runtime. Pass the ID from `getSalesReportsList()` directly to `getSalesReportsDetailedByReportId()`. The same applies to the acquiring report methods.
:::

### getAcquiringReportsList() - NEW in v3.7.0

Returns a list of acquiring (payment acquisition) reports. Available only to Russian sellers.

```typescript
import { parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

const reports = await sdk.finances.getAcquiringReportsList({
  dateFrom: '2026-03-17',
  dateTo: '2026-03-20',
});

const totalFees = reports.reduce(
  (sum, r) => sum + parseMoneyAmount(r.acquiringFeeSum), 0
);
console.log(`Total acquiring fees: ${totalFees}`);
```

### getAcquiringReportsDetailed() - NEW in v3.7.0

Returns detailed rows for acquiring reports within a date range. Supports selective field loading.

```typescript
import { parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

const rows = await sdk.finances.getAcquiringReportsDetailed({
  dateFrom: '2026-03-17',
  dateTo: '2026-03-20',
  limit: 100000,
  rrdId: 0,
  fields: ['rrdId', 'acquiringBank', 'acquiringFee'],
});

const totalFees = rows.reduce(
  (sum, r) => sum + parseMoneyAmount(r.acquiringFee), 0
);
```

### getAcquiringReportsDetailedByReportId() - NEW in v3.7.0

Returns detailed rows for a specific acquiring report by ID.

```typescript
import { parseMoneyAmount } from 'daytona-wildberries-typescript-sdk';

// Typical number reportId
const rows = await sdk.finances.getAcquiringReportsDetailedByReportId(307401554);

// BigInt precision for daily reports — pass as string or bigint
const rows = await sdk.finances.getAcquiringReportsDetailedByReportId(
  '9007199254740993',
  { fields: ['rrdId', 'acquiringFee'] }
);
```

### getSupplierReportDetailByPeriod() — removed

> **Removed in v4.0.0** — `getSupplierReportDetailByPeriod()` (legacy v5 finance report) was deleted; WB disabled the endpoint on 2026-07-15. Use `getSalesReportsDetailed()` (POST `/api/finance/v1/sales-reports/detailed`) for the same data with camelCase fields and `string` money amounts (via `parseMoneyAmount()`). See `docs/guides/migration-v4.md`.

### Documents

```typescript
// Get categories
const categories = await sdk.finances.getDocumentsCategories({ locale: 'ru' });

// List documents with filtering and sorting
const docs = await sdk.finances.getDocumentsList({
  locale: 'ru',
  sort: 'date',
  order: 'desc',
  beginTime: '2026-01-01',
  endTime: '2026-03-31',
  limit: 50,
  offset: 0,
});

// Download a single document
const doc = await sdk.finances.getDocumentsDownload({
  serviceName: 'act',
  extension: 'pdf',
});

// Download multiple documents
const batch = await sdk.finances.createDownloadAll({
  params: [
    { serviceName: 'act', extension: 'pdf' },
    { serviceName: 'invoice', extension: 'pdf' },
  ],
});
```

---

## Types Reference

### Balance & Documents

| Type | Description |
|------|-------------|
| `AccountBalanceResponse` | Account balance with currency, current balance, and withdrawal amount |
| `DocumentsLocale` | Locale for document endpoints: `'ru' \| 'en' \| 'zh'` |
| `RequestDownload` | Request body for batch document download |
| `GetCategories` | Document categories response |
| `GetList` | Paginated document list response |
| `GetDoc` | Single document response (base64 encoded) |
| `GetDocs` | Multiple documents response (base64 encoded) |

### v5 Sales Report (removed in v4.0.0)

> `DetailReportItem` (the v5 `getSupplierReportDetailByPeriod()` response type) was deleted. Use `SalesReportDetailedItem` (camelCase fields, `string` money amounts via `parseMoneyAmount()`) instead. See `docs/guides/migration-v4.md`.

### v1 Sales Reports (v3.7.0)

| Type | Description |
|------|-------------|
| `SalesReportListRequest` | Request body for `getSalesReportsList()`: `dateFrom`, `dateTo`, `limit`, `offset`, `period` |
| `SalesReportListItem` | Report summary item with `reportId`, date range, and money sums as strings. Includes `agencyVatSum` (tax agent VAT withheld, from 2027-01-01, sellers from China, the UAE, Tajikistan and Uzbekistan) |
| `SalesReportDetailedRequest` | Request body for `getSalesReportsDetailed()`: `dateFrom`, `dateTo`, `limit`, `rrdId`, `period`, `fields` |
| `SalesReportDetailedByIdRequest` | Request body for `getSalesReportsDetailedByReportId()`: `limit`, `rrdId`, `fields` |
| `SalesReportDetailedItem` | Detailed report row (~70 fields). camelCase names, money amounts as strings. Maps 1:1 to `DetailReportItem` fields with v5 equivalents noted in JSDoc. Includes `agencyVatAmount` (tax agent VAT withheld, from 2027-01-01) and the deprecated percent field `agencyVat` (Kyrgyzstan, disabled by WB on 2027-02-02) |

### v1 Field Union Types (v3.8.0)

| Type | Description |
|------|-------------|
| `SalesReportDetailedField` | String literal union of all valid field names for the `fields` parameter on `getSalesReportsDetailed()` and `getSalesReportsDetailedByReportId()`. Enables IDE autocomplete for selective field loading. |
| `AcquiringReportDetailedField` | String literal union of all valid field names for the `fields` parameter on `getAcquiringReportsDetailed()` and `getAcquiringReportsDetailedByReportId()`. Enables IDE autocomplete for selective field loading. |

### v1 Acquiring Reports (v3.7.0)

| Type | Description |
|------|-------------|
| `AcquiringReportListRequest` | Request body for `getAcquiringReportsList()`: `dateFrom`, `dateTo`, `limit`, `offset` |
| `AcquiringReportListItem` | Acquiring report summary with `acquiringFeeSum` and `acquiringFeeVatSum` as strings |
| `AcquiringReportDetailedRequest` | Request body for `getAcquiringReportsDetailed()`: `dateFrom`, `dateTo`, `limit`, `rrdId`, `fields` |
| `AcquiringReportDetailedByIdRequest` | Request body for `getAcquiringReportsDetailedByReportId()`: `limit`, `rrdId`, `fields` |
| `AcquiringReportDetailedItem` | Detailed acquiring row with bank, fee, VAT, and invoice fields. Money amounts as strings |

---

## Related Resources

- [API Reference: FinancesModule](/api/classes/FinancesModule)
- [Migration Guide: Finance Reports v5 to v1](/guides/migration-finance-reports-v5-to-v1)
- [Tracking Promotion Channels with Substitute Articles](/guides/tracking-promotion-channels-with-substitute-articles)
- [Realization Report Guide](/guides/realization-report)
- [Commissions & Fees Guide](/guides/commissions-fees)

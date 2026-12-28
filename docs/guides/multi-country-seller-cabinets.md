---
title: Multi-Country Seller Cabinets
description: Detect the registration country of a Wildberries seller cabinet with sellerInfo(), let the user confirm it, store it per cabinet, and keep finance math driven by the fields WB actually returns. Includes a sourced table of country-specific behaviour.
layout: doc
keywords:
  - wildberries SDK
  - multi-country
  - seller country
  - sellerInfo
  - страна регистрации
  - agency VAT
  - agencyVatAmount
  - finance reconciliation
---

# Multi-Country Seller Cabinets

> **Use case**: Platforms that connect Wildberries seller cabinets registered in different countries (for example Russia and China) and must show the right finance figures for each one.
>
> **Not for**: Choosing tariffs or taxes for the seller. The SDK reports what WB returns; tax treatment is your product's decision.

## Who this is for

You run one app for many sellers, and the sellers are not all registered in Russia. Some WB behaviour depends on the seller's registration country: which reports are available, which tax fields appear in finance reports, and which commission variant the tariffs endpoint returns. This guide shows how to learn the country, where to store it, and how to write finance code that stays correct even when the country is unknown.

The SDK stores nothing. One `WildberriesSDK` client uses one token, and one token belongs to one cabinet, so there is no per-client country setting. Your app owns the country value.

## Detect, confirm, store

Read the country once, when the user connects a cabinet:

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

const { country } = await sdk.general.sellerInfo();

// Suggest the detected value; let the user confirm it or choose another one.
// A missing value means "ask the user", not "Russia".
const suggestedCountry: string | null = country ?? null;
```

Then follow these rules in your app:

1. **Show the detected value and let the user confirm it.** If `country` is missing, or is a code your app does not know, ask the user to choose the country manually.
2. **Store the confirmed country per cabinet, and treat it as fixed.** A seller does not move a cabinet to another jurisdiction. If the jurisdiction changes, create a new cabinet record instead of editing the old one, so historical reports keep the country they were produced under.
3. **Call `sellerInfo()` at onboarding, not per report.** Its limit is 1 request per minute (burst 10).
4. **Use a production token.** `sellerInfo()` rejects test-contour (sandbox) tokens (`src/modules/general/index.ts:173`).

### Which codes are known

WB documents only the example `country: ru` and does not publish the list of codes (`wildberries_api_doc/01-general.yaml:473-481`).

| Code | Status |
| --- | --- |
| `ru` | Verified live (2026-12-28) |
| `cn` | Verified live (2026-12-28, a China-registered cabinet) |
| Any other code | Unconfirmed. Do not guess codes for Kyrgyzstan, Uzbekistan, Tajikistan, the UAE, Turkey or other countries. |

Treat an unknown code as "unknown", never as "not applicable". A guessed code that does not match what WB returns (for example `CN` instead of `cn`) would silently switch off country-specific logic.

## Two different `country` fields

The SDK has two fields called `country`, and they mean different things:

| Field | Meaning | Example |
| --- | --- | --- |
| `SellerInfoResponse.country` (`sdk.general.sellerInfo()`) | Registration country of the seller account, a code | `'ru'` |
| `SalesReportDetailedItem.country` (`sdk.finances.getSalesReportsDetailed()`) | Country of **sale** for one report row, a Russian country name | `'Россия'` |

The second field is not a code and not the seller's country. A Russian seller can have rows with different countries of sale. Do not compare one field with the other.

## Country-specific behaviour

Each row names its source and its verification status: **verified live**, **documented by WB** (in the WB spec), **announced, not in spec** (WB news only), or **conflicting** (sources disagree).

| Behaviour | Countries | SDK field or method | Source | Status |
| --- | --- | --- | --- | --- |
| Registration country code | `ru`, `cn` confirmed; others unknown | `sdk.general.sellerInfo()` → `country` | `wildberries_api_doc/01-general.yaml:473-481`; live check 2026-12-28 | Verified live (`ru`, `cn` only) |
| Acquiring (payment-acceptance cost) reports | Russia only | `getAcquiringReportsList()`, `getAcquiringReportsDetailed()`, `getAcquiringReportsDetailedByReportId()` | `wildberries_api_doc/13-finances.yaml:49`; `src/types/finances.types.ts:477`, `:521`, `:551` | Documented by WB |
| Agency VAT withheld, report total | China, UAE, Tajikistan, Uzbekistan; reports from 2027-01-01 | `SalesReportListItem.agencyVatSum` (string money) | `wildberries_api_doc/13-finances.yaml:1134`; countries from WB news 2026-12-28; `src/types/finances.types.ts:209` | Documented by WB (field); countries announced |
| Agency VAT withheld, per row | China, Kyrgyzstan, UAE, Tajikistan, Turkey, Uzbekistan; reports from 2027-01-01 | `SalesReportDetailedItem.agencyVatAmount` (string money) | `wildberries_api_doc/13-finances.yaml:1706`; countries from WB news 2026-12-28; `src/types/finances.types.ts:437` | Documented by WB (field); countries announced |
| Agency VAT percent (deprecated) | Kyrgyzstan only; WB stops returning it on 2027-02-02 | `SalesReportDetailedItem.agencyVat` (number, `@deprecated`) | WB news 2026-12-28; `src/types/finances.types.ts:421` | Announced, not in spec (already removed from the WB spec) |
| Report currency | Any; values not listed by WB | `currency` on `SalesReportListItem` and `SalesReportDetailedItem` | `wildberries_api_doc/13-finances.yaml:1068-1071`, `:1343-1346`; `src/types/finances.types.ts:157`, `:232` | Documented by WB (example `RUB` only) |
| Commission variant | Default, China, Turkey, Uzbekistan, UAE | `sdk.tariffs.getTariffsCommission()` → `Commission` / `CommissionChina` / `CommissionTurkey` / `CommissionUzbekistan` / `CommissionUAE` | `wildberries_api_doc/10-tariffs.yaml:50-70`; `src/types/tariffs.types.ts:320-325` | Documented by WB; which variant a given cabinet receives is not verified |
| `reportType` `3` = buyout notice for Georgia | Georgia | `reportType?: 1 \| 2 \| 3` on `SalesReportListItem` and `SalesReportDetailedItem` | Current spec lists only `1` and `2`: `wildberries_api_doc/13-finances.yaml:1072-1081`, `:1347-1353`. The older v5 spec listed `3` and `4` for Georgia (`wildberries_api_doc/13-finances.yaml:980` before commit `967e36c05b`) | Conflicting / legacy |

### The `reportType` decision

The SDK keeps `reportType?: 1 | 2 | 3` unchanged in 8.x. The current WB spec lists only `1` (основной, main) and `2` (по выкупам, buyouts). Earlier WB specs listed `3` and `4` as the buyout notice for Georgia. Value `3` stays in the union for backward compatibility, because removing a literal breaks exhaustive `switch` statements. Do not rely on `3` or `4` appearing, and handle an unexpected value as "unknown report type".

### Do not hardcode the currency

The `currency` field tells you the currency of each report. WB shows only `RUB` as an example and lists no values, so read `currency` from the report instead of assuming roubles for any country.

## Data-driven math

Branch on whether a field is present in the data, not on the country code. The report rows already tell you which fields apply to this seller and this period, so a wrong or unknown country code cannot break the math.

```typescript
import { WildberriesSDK, sumAgencyVat } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

const rows = await sdk.finances.getSalesReportsDetailed({
  dateFrom: '2027-01-01',
  dateTo: '2027-01-07',
});

// sumAgencyVat() checks field presence for you (agencyVatAmount ?? agencyVatSum per row).
const vat = sumAgencyVat(rows); // { applicable, total, rowsWithField }

// applicable === false means "not applicable" (other countries, earlier reports):
// show a dash, not 0. applicable === true with total === 0 means WB withheld zero.
console.log(vat.applicable ? vat.total : 'not applicable');
```

`sumAgencyVat()` accepts both `SalesReportDetailedItem[]` and `SalesReportListItem[]`. It does not compute payout: WB has not said whether `forPay` already nets out agency VAT.

Rules for this pattern:

- **Check presence before you parse.** `parseMoneyAmount(undefined)` returns `0`, so a plain sum makes "not applicable" and "zero withheld" look the same. `sumAgencyVat()` does the presence check; if you sum by hand, test `!== undefined` first.
- **Pass only string money to `parseMoneyAmount`.** Its parameter type is `string | null`. `agencyVatSum` and `agencyVatAmount` are strings. The deprecated `agencyVat` is a **number** (a percent): read it directly, never through `parseMoneyAmount`, and switch to `agencyVatAmount` before 2027-02-02.
- **Selective loading.** If you pass `fields`, add `'agencyVatAmount'`, or the field is never present.
- **Commissions work the same way.** `getTariffsCommission()` returns one of five shapes. Check which field the items carry (`kgvpChina`, `kgvpTurkey`, `kgvpMarketplaceUz`, `kgvpUAE`, or the default `kgvpMarketplace`) instead of choosing the shape from the country:

```typescript
const { report = [] } = await sdk.tariffs.getTariffsCommission();

for (const item of report) {
  if ('kgvpChina' in item && item.kgvpChina !== undefined) {
    console.log(item.subjectName, item.kgvpChina);
  }
}
```

The stored country is still useful for things the data cannot tell you: labels in the UI, which reports to offer (do not offer acquiring reports to a non-Russian cabinet), and tax placeholders in your own accounting.

## Known unknowns

- **The full list of country codes.** Only `ru` and `cn` are verified. Codes for the other agency-VAT countries are unknown until a cabinet from that country is checked.
- **Few SDK helpers.** `sumAgencyVat()` totals agency VAT, but a typed country value, a country-capability map and payout breakdown helpers are deferred. If a typed value is added later, it will be open (`KnownSellerCountry | (string & {})`), so unknown codes keep working.
- **WB reference.** The finance endpoints are described in the WB [documents and accounting](https://dev.wildberries.ru/openapi/documents-and-accounting) section.

## See also

- [Finance Reports v5 → v1 Migration](/guides/migration-finance-reports-v5-to-v1) for the full field mapping and `parseMoneyAmount`
- [General module](/modules/general) for `sellerInfo()`

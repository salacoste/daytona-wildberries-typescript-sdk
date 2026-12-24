# Migration Guide: v2.2 to v2.3

This guide helps you migrate from SDK version 2.2.x to version 2.3.0. This release focuses on **type safety improvements** and **API contract alignment** for the Promotion module.

## Overview

Version 2.3.0 includes:

- **18 breaking changes** in method signatures (optional → required parameters)
- **3 new typed responses** for Calendar API methods
- **35 JSDoc fixes** for code examples
- **Improved TypeScript developer experience**

::: danger Breaking Changes
This release contains breaking changes that may cause TypeScript compilation errors in existing code. Read this guide carefully before upgrading.
:::

::: warning Updated for the current SDK
This guide describes the v2.3.0 surface and is kept as migration history. Several methods it names were removed in later releases, so its "After" examples that call them do not compile against the current SDK. The v2.3.0 names are kept for history; in the current SDK use:

| Method in this guide | Removed in | Current SDK method |
|----------------------|------------|--------------------|
| `getAdvStart({ id })` / `getAdvPause({ id })` | v3.0.0 | `startCampaign(id)` / `pauseCampaign(id)` |
| `getAdvBudget({ id })` | v7.0.0 | `postV2Budget({ advertIds: [id] })` |
| `getPromotionCount()` | v3.0.0 | `getCampaignCount()` |
| `getSearchSetPlus()`, `createSearchSetPlu()` | v3.0.0 | no replacement |
| `createSearchSetExcluded()` | v3.0.0 | `setMinusPhrases()` |
| `createAutoSetExcluded()` | v4.0.0 | `setMinusPhrases()` |
| `getAutoGetnmtoadd()` | v3.0.0 | Read assigned products with `getAdvertsV2()` (7.0.0) or `getAdvertsV3()` (Unreleased). Change them with `updateCampaignProducts()`. |
| `createAutoUpdatenm()` | v4.0.0 | `updateCampaignProducts()` |

The other methods listed under [Affected Methods](#affected-methods) still exist. Later steps: [v3.0 Migration Guide](/guides/migration-v3), [v4.0.0 Migration Guide](/guides/migration-v4).
:::

## Quick Migration

### Step 1: Update Package

```bash
npm update daytona-wildberries-typescript-sdk
# or
yarn upgrade daytona-wildberries-typescript-sdk
```

### Step 2: Fix Compilation Errors

After updating, run TypeScript compilation:

```bash
npm run type-check
```

Fix any errors by adding required parameters (see [Affected Methods](#affected-methods) below).

### Step 3: Verify Tests

```bash
npm test
```

## What Changed

### Required Parameters (18 Methods)

In v2.2.x, many Promotion module methods had **optional parameters** that were actually **required by the WB API**. This led to:

- Code that compiled but failed at runtime
- No TypeScript errors for missing required parameters
- Runtime 400 errors from Wildberries API

**v2.3.0 fixes this** by making these parameters required at the TypeScript level.

### Before vs After

```typescript
// sdk-call-check: historical
// ❌ v2.2.x - Compiled without error, but API returned 400
await sdk.promotion.getAdvBudget();
await sdk.promotion.getAdvStart();
```

```typescript
// Invalid even in v2.2.1: options were optional, but supplying them required both dates.
await sdk.promotion.getCalendarPromotions({ allPromo: true });
```

```typescript
// sdk-call-check: historical
// ✅ v2.3.0 - TypeScript catches the error at compile time
await sdk.promotion.getAdvBudget({ id: 12345 });
await sdk.promotion.getAdvStart({ id: 12345 });
```

```typescript
// v2.3.0 — both dates required
await sdk.promotion.getCalendarPromotions({
  startDateTime: '2024-01-01T00:00:00Z',
  endDateTime: '2024-12-31T23:59:59Z',
  allPromo: true
});
```

## Affected Methods

### Campaign Control Methods

| Method | v2.2.x | v2.3.0 |
|--------|--------|--------|
| `getAdvStart()` | `options?: { id: number }` | `options: { id: number }` |
| `getAdvPause()` | `options?: { id: number }` | `options: { id: number }` |
| `getAdvStop()` | `options?: { id: number }` | `options: { id: number }` |
| `getAdvDelete()` | `options?: { id: number }` | `options: { id: number }` |

**Migration:**
```typescript
// sdk-call-check: historical
// Before
await sdk.promotion.getAdvStart();  // Wrong - but compiled

// After
await sdk.promotion.getAdvStart({ id: campaignId });  // Correct
```

### Budget Methods

| Method | v2.2.x | v2.3.0 |
|--------|--------|--------|
| `getAdvBudget()` | `options?: { id: number }` | `options: { id: number }` |
| `createBudgetDeposit()` | `options?: { id: number }` | `options: { id: number }` |

**Migration:**
```typescript
// sdk-call-check: historical
// Before
const budget = await sdk.promotion.getAdvBudget();
```

```typescript
// sdk-call-check: historical
// After
const budget = await sdk.promotion.getAdvBudget({ id: campaignId });
```

### Keyword/Phrase Methods

| Method | v2.2.x | v2.3.0 |
|--------|--------|--------|
| `getSearchSetPlus()` | `options?: { id; fixed? }` | `options: { id; fixed? }` |
| `createSearchSetPlu()` | `options?: { id }` | `options: { id }` |
| `createSearchSetExcluded()` | `options?: { id }` | `options: { id }` |
| `createAutoSetExcluded()` | `options?: { id }` | `options: { id }` |

**Migration:**
```typescript
// sdk-call-check: historical
// Before
await sdk.promotion.createSearchSetExcluded(
  { excluded: ['cheap', 'discount'] }
);

// After
await sdk.promotion.createSearchSetExcluded(
  { excluded: ['cheap', 'discount'] },
  { id: campaignId }  // Required
);
```

### Product Management Methods

| Method | v2.2.x | v2.3.0 |
|--------|--------|--------|
| `getAutoGetnmtoadd()` | `options?: { id }` | `options: { id }` |
| `createAutoUpdatenm()` | `options?: { id }` | `options: { id }` |

### Other Methods

| Method | v2.2.x | v2.3.0 |
|--------|--------|--------|
| `getAdvUpd()` | `options?: { from; to }` | `options: { from; to }` |
| `createAdvRename()` | `data?: { advertId; name }` | `data: { advertId; name }` |

**Migration:**
```typescript
// Before
await sdk.promotion.getAdvUpd();  // Missing required dates

// After
await sdk.promotion.getAdvUpd({
  from: '2024-01-01',
  to: '2024-12-31'
});
```

### Calendar API Methods

| Method | v2.2.x | v2.3.0 |
|--------|--------|--------|
| `getCalendarPromotions()` | `options?: { ... }` | `options: { startDateTime; endDateTime; allPromo; limit?; offset? }` |
| `getPromotionsDetails()` | `options?: { promotionIDs }` | `options: { promotionIDs }` |
| `getPromotionsNomenclatures()` | `options?: { ... }` | `options: { promotionID; inAction; limit?; offset? }` |

**Migration:**
```typescript
// Invalid: missing both dates
const promos = await sdk.promotion.getCalendarPromotions({ allPromo: true });
```

```typescript
// After
const promos = await sdk.promotion.getCalendarPromotions({
  startDateTime: '2024-01-01T00:00:00Z',  // Required
  endDateTime: '2024-12-31T23:59:59Z',     // Required
  allPromo: true                            // Required
});
```

## New Features in v2.3.0

### Typed Calendar API Responses

Calendar API methods now return properly typed responses instead of `Promise<unknown>`:

```typescript
// v2.2.x - No autocomplete, unknown type
const promos = await sdk.promotion.getCalendarPromotions({
  startDateTime: '2024-01-01T00:00:00Z',
  endDateTime: '2024-12-31T23:59:59Z',
  allPromo: true
});
// promos: unknown
```

This example shows the v2.3.0 types. SDK 7.0.0 returns `unknown` again. The release after 7.0.0 restores the typed response.

```typescript
// v2.3.0 and Unreleased after 7.0.0
const promos = await sdk.promotion.getCalendarPromotions({
  startDateTime: '2024-01-01T00:00:00Z',
  endDateTime: '2024-12-31T23:59:59Z',
  allPromo: true
});

// Now with full autocomplete!
promos.data?.promotions?.forEach(promo => {
  console.log(promo.name);          // ✅ TypeScript knows about .name
  console.log(promo.type);          // ✅ TypeScript knows about .type
  console.log(promo.startDateTime); // ✅ TypeScript knows about .startDateTime
});
```

### Response Type Definitions

```typescript
// getCalendarPromotions() response
interface CalendarPromotionsResponse {
  data?: {
    promotions?: Array<{
      id?: number;
      name?: string;
      type?: string;           // 'regular' | 'auto' | 'express'
      startDateTime?: string;  // ISO 8601
      endDateTime?: string;    // ISO 8601
    }>;
  };
}

// getPromotionsDetails() response
interface PromotionsDetailsResponse {
  data?: {
    promotions?: Array<{
      id?: number;
      name?: string;
      description?: string;
      startDateTime?: string;
      endDateTime?: string;
      inPromoActionLeftovers?: number;     // Products in promo with stock
      inPromoActionTotal?: number;          // Total products in promo
      notInPromoActionLeftovers?: number;   // Products not in promo with stock
      notInPromoActionTotal?: number;       // Total products not in promo
    }>;
  };
}

// getPromotionsNomenclatures() response
interface PromotionsNomenclaturesResponse {
  data?: {
    nomenclatures?: Array<{
      nmID?: number;
      vendorCode?: string;
      inAction?: boolean;
    }>;
  };
}
```

### Fixed JSDoc Examples

All 35 Promotion module methods now have correct JSDoc examples using `sdk.promotion.*` instead of the incorrect `sdk.general.*`:

```typescript
// v2.2.x (incorrect)
/**
 * @example
 * const result = await sdk.general.getPromotionCount();  // Wrong namespace
 */

// v2.3.0 (correct)
/**
 * @example
 * const result = await sdk.promotion.getPromotionCount();  // Correct namespace
 */
```

## Complete Migration Checklist

Use this checklist to ensure your migration is complete:

### Required Parameter Updates

- [ ] `getAdvStart()` - Add `{ id }` parameter
- [ ] `getAdvPause()` - Add `{ id }` parameter
- [ ] `getAdvStop()` - Add `{ id }` parameter
- [ ] `getAdvDelete()` - Add `{ id }` parameter
- [ ] `getAdvBudget()` - Add `{ id }` parameter
- [ ] `createBudgetDeposit()` - Add `{ id }` parameter
- [ ] `getSearchSetPlus()` - Add `{ id }` parameter
- [ ] `createSearchSetPlu()` - Add `{ id }` parameter
- [ ] `createSearchSetExcluded()` - Add `{ id }` parameter
- [ ] `createAutoSetExcluded()` - Add `{ id }` parameter
- [ ] `getAutoGetnmtoadd()` - Add `{ id }` parameter
- [ ] `createAutoUpdatenm()` - Add `{ id }` parameter
- [ ] `getAdvUpd()` - Add `{ from, to }` parameters
- [ ] `createAdvRename()` - Ensure `{ advertId, name }` is provided
- [ ] `getCalendarPromotions()` - Add `{ startDateTime, endDateTime, allPromo }` parameters
- [ ] `getPromotionsDetails()` - Add `{ promotionIDs }` parameter
- [ ] `getPromotionsNomenclatures()` - Add `{ promotionID, inAction }` parameters

### Verification Steps

- [ ] Run `npm run type-check` - No TypeScript errors
- [ ] Run `npm test` - All tests pass
- [ ] Test Promotion module methods in development environment
- [ ] Verify Calendar API responses are properly typed

## FAQ

### Why were these changes made?

The WB API requires these parameters - they were never optional. The v2.2.x SDK incorrectly marked them as optional, which meant:
- TypeScript didn't catch missing parameters
- Code compiled but failed at runtime with 400 errors
- Developer experience was poor (no IDE warnings)

### Will this break my production code?

If your code was working before, it was already passing the required parameters. This change will only break code that:
- Called methods without required parameters (which would fail at runtime anyway)
- Used TypeScript strict mode and relied on optional parameters

### Can I stay on v2.2.x?

Yes, but you'll miss out on:
- Calendar API typed responses
- Better TypeScript error messages
- Correct JSDoc examples

### What if I find a bug?

Please report issues at: https://github.com/salacoste/daytona-wildberries-typescript-sdk/issues

## Version History

| Version | Date | Changes |
|---------|------|---------|
| **2.3.0** | Dec 2024 | Breaking: 18 required parameters, Calendar API types, JSDoc fixes |
| 2.2.2 | Dec 2024 | Fixed `getStatsKeywords()` required parameters |
| 2.2.1 | Dec 2024 | Fixed `getStatsKeywords()` URL |
| 2.2.0 | Dec 2024 | Added Promotion module comprehensive testing |

## See Also

- [Promotion & Advertising Guide](/guides/promotion-advertising) - Complete module documentation
- [PromotionModule API Reference](/api/classes/PromotionModule) - Full API reference
- [PromotionModule API reference](/api/classes/PromotionModule) - Current method signatures
- [Troubleshooting Guide](/guides/troubleshooting) - Common issues and solutions

## Related Migration Guides

- [Migration v2.4 - Promotion Deprecation](/guides/migration-v2.4-promotion-deprecation) — next step: Type 8 campaign deprecation notice
- [Type 8 → Type 9 Campaign Migration](/guides/migration-type8-to-type9) — migrate to Type 9 campaigns (deadline: February 2, 2026)
- [Migration v2.7 - Analytics v3 Sales Funnel](/guides/migration-v2.7-analytics-v3) — Analytics module v3 endpoint migration
- [Migration v3.0 - Complete Guide](/guides/migration-v3) — all breaking changes in v3.0.0

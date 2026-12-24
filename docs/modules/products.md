# Products Module

The Products module provides comprehensive access to Wildberries product management APIs, including categories, product cards, media, pricing, warehouse management, and stock control.

## Overview

The Products module (`sdk.products`) is one of the most feature-rich modules in the SDK, covering the complete product lifecycle:

- **Categories & Characteristics**: Navigate product taxonomy and retrieve required fields for product creation
- **Product Cards CRUD**: Create, read, update, and delete product listings
- **Seller Tags**: Organize products with custom labels
- **Media Management**: Upload and manage product images and videos
- **Pricing**: Set and retrieve prices, discounts, and WB Club discounts
- **Warehouse Management**: Create and manage seller warehouses for FBS fulfillment
- **Stock Control**: Manage inventory levels across warehouses

**Base URLs**:
- Content API: `https://content-api.wildberries.ru`
- Pricing API: `https://discounts-prices-api.wildberries.ru`
- Marketplace API: `https://marketplace-api.wildberries.ru`

## What's New (v3.9.0)

- **`SubjectCharacteristic` type**: Dedicated interface for the category characteristics returned by `getObjectCharc()`. Includes the new `isRequiredForCreate` field that indicates whether a characteristic is mandatory when creating product cards (enforced by WB starting April 29, 2026 for select categories).
- **`CardCharacteristicInput` type**: Typed characteristic value for card create/update requests (`createCardsUpload`, `createUploadAdd`, `createCardsUpdate`). Replaces the previous inline `{ id: number; value: unknown }` shape.
- **`CardCharacteristicOutput` type**: Typed characteristic value returned in card listing responses (`getCardsList`, `getTrashedCards`). Includes `name` in addition to `id` and `value`.
- **DRY refactor**: 9 inline type definitions across card CRUD methods were replaced with these three shared interfaces, improving consistency and discoverability.

See the [Mandatory Product Characteristics guide](/guides/mandatory-product-characteristics) for details on the `isRequiredForCreate` enforcement and affected categories.

## What's New (v3.9.2)

- **`isVariable` field on `SubjectCharacteristic`**: New optional boolean that marks a characteristic as a variation axis for merged product cards. When `true`, the characteristic differentiates variants within a merged card (e.g., color or size). When `false` or absent, the value must be identical across all variants.
- **`MergedCardVariant` type**: Represents a single variant entry when building a merged-card payload, carrying its `vendorCode` and the characteristic values specific to that variant.
- **`MergedCardValidationResult` type**: Result shape returned by `validateMergedCardVariants()` — contains `valid: boolean`, an array of `errors` (field + message pairs), and a `summary` string.
- **`validateMergedCardVariants()` helper** (exported from main SDK): Pre-flight validation for merged card payloads. Checks that every variable characteristic (`isVariable: true`) has distinct values across variants and that fixed characteristics are consistent.

```typescript
import { WildberriesSDK, validateMergedCardVariants } from '@anthropic/wildberries-sdk';

// Fetch characteristics and identify variable ones
const charcs = await sdk.products.getObjectCharc(105, { locale: 'ru' });
const variableCharcs = charcs.data?.filter(c => c.isVariable) ?? [];

// Build variant payloads
const variants: MergedCardVariant[] = [
  { vendorCode: 'ART-001-RED', characteristics: [{ id: 14, value: 'Red' }] },
  { vendorCode: 'ART-001-BLU', characteristics: [{ id: 14, value: 'Blue' }] },
];

// Validate before submitting
const result = validateMergedCardVariants(variants, charcs.data ?? []);
if (!result.valid) {
  console.error('Validation failed:', result.errors);
} else {
  await sdk.products.createCardsUpload([{ subjectID: 105, variants }]);
}
```

See the [Mandatory Product Characteristics guide](/guides/mandatory-product-characteristics) (Variable vs Fixed section) and the [Product Card Merging guide](/guides/product-card-merging) (Pre-flight check section) for full details.

## Installation & Setup

```typescript
import { WildberriesSDK } from '@anthropic/wildberries-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!,
});

// Access products module
const products = sdk.products;
```

## Methods Reference

### Categories & Characteristics

Methods for navigating the Wildberries product taxonomy.

| Method | Description | Rate Limit |
|--------|-------------|------------|
| `getParentAll(options?)` | Get all parent categories (e.g., Electronics, Household) | 100 req/min |
| `getObjectAll(options?)` | Get categories/subjects with optional filtering | 100 req/min |
| `getObjectCharc(subjectId, options?)` | Get characteristics for a category (returns `SubjectCharacteristic[]` with `isRequiredForCreate`) | 100 req/min |
| `getBrands(subjectId, next?)` | Get brands available for a subject (paginated) | 1 req/sec |

### Directory Values

Reference data for product characteristics.

| Method | Description | Rate Limit |
|--------|-------------|------------|
| `getDirectoryColors(options?)` | Get available color values | 100 req/min |
| `getDirectoryKinds(options?)` | Get available gender values | 100 req/min |
| `getDirectoryCountries(options?)` | Get available country values | 100 req/min |
| `getDirectorySeasons(options?)` | Get available season values | 100 req/min |
| `getDirectoryVat(options?)` | Get available VAT rate values | 100 req/min |
| `getDirectoryTnved(options)` | Get TNVED codes by subject | 100 req/min |
| `getDirectoryTnvedAll(options?)` | Get the full TN VED directory; `search` is numeric | 100 req/min |
| `getDirectoryOkpd(options)` | Get OKPD2 codes by required `subjectId`; dotted `search` is a string | 100 req/min |
| `getDirectoryOkpdAll(options?)` | Get the full OKPD2 directory; upstream declares `search` as numeric | 100 req/min |

### Seller Tags

Methods for organizing products with custom labels.

| Method | Description | Rate Limit |
|--------|-------------|------------|
| `getContentTags()` | Get all seller tags | 100 req/min |
| `createContentTag(data)` | Create a new tag (max 15 tags) | 100 req/min |
| `updateContentTag(id, data)` | Update tag name/color | 100 req/min |
| `deleteContentTag(id)` | Delete a tag | 100 req/min |
| `createNomenclatureLink(data)` | Add/remove tags from product card | 100 req/min |

### Product Cards CRUD

Core methods for managing product listings.

| Method | Description | Rate Limit |
|--------|-------------|------------|
| `createCardsUpload(data)` | Create new product cards (async) | 10 req/min |
| `createUploadAdd(data)` | Add cards to existing imtID | 10 req/min |
| `getCardsList(data, options?)` | List product cards with pagination | 80 req/min per seller |
| `createCardsUpdate(data)` | Update product cards | 10 req/min |
| `createCardsMovenm(data)` | Merge or split product cards | 100 req/min |
| `createDeleteTrash(data)` | Move cards to trash (soft delete) | 100 req/min |
| `createCardsRecover(data)` | Restore cards from trash | 100 req/min |
| `getTrashedCards(data, options?)` | List cards in trash | 100 req/min |
| `getCardsLimits()` | Get card creation limits | 100 req/min |
| `createContentBarcode(data)` | Generate barcodes for products | 100 req/min |
| `createErrorList(data, options?)` | Get cards with creation errors | 8 req/min per seller |

### Media Management

Methods for managing product images and videos.

| Method | Description | Rate Limit |
|--------|-------------|------------|
| `createMediaFile()` | Upload single media file (multipart) — returns `data.taskId` | 100 req/min |
| `createMediaSave(data)` | Upload media via URLs — returns `data.taskId` | 100 req/min |
| `getMediaUploadStatus(taskId)` | Check media upload task status (`'success'` only after the last file is placed) | 200 req/min |

### Pricing

Methods for managing product prices and discounts.

| Method | Description | Rate Limit |
|--------|-------------|------------|
| `createUploadTask(data)` | Set prices and discounts | 10 req/6s |
| `createTaskSize(data)` | Set per-size prices | 10 req/6s |
| `createTaskClubDiscount(data)` | Set WB Club discounts | 10 req/6s |
| `getHistoryTasks(options)` | Get processed upload status | 10 req/6s |
| `getGoodsTask(options)` | Get upload task details | 10 req/6s |
| `getBufferTasks(options)` | Get pending upload status | 10 req/6s |
| `getBufferGoodsTask(options)` | Get pending upload details | 10 req/6s |
| `getGoodsFilter(options)` | Get products with pricing (paginated) | 10 req/6s |
| `createGoodsFilter(data)` | Get pricing by article IDs | 10 req/6s |
| `getSizeNm(options)` | Get per-size pricing for product | 10 req/6s |
| `getQuarantineGoods(options)` | Get quarantined products | 10 req/6s |

### Warehouse Management

Methods for managing seller warehouses (FBS model).

| Method | Description | Rate Limit |
|--------|-------------|------------|
| `offices()` | Get WB warehouses for FBS binding | 300 req/min |
| `warehouses()` | Get seller's warehouse list | 300 req/min |
| `createWarehouse(data)` | Create seller warehouse | 300 req/min |
| `updateWarehouse(warehouseId, data)` | Update warehouse details | 300 req/min |
| `deleteWarehouse(warehouseId)` | Delete seller warehouse | 300 req/min |
| `getWarehousesContact(warehouseId)` | Get warehouse contacts (DBW only) | 300 req/min |
| `updateWarehousesContact(warehouseId, data)` | Update warehouse contacts | 300 req/min |

### Stock Management

Methods for managing inventory levels.

| Method | Description | Rate Limit |
|--------|-------------|------------|
| `getStocks(warehouseId, data)` | Get stock levels for SKUs | 300 req/min |
| `updateStock(warehouseId, data)` | Update stock quantities | 300 req/min |
| `deleteStock(warehouseId, data)` | Delete stock records (irreversible) | 10 req/min (6s interval, burst 2; a 409 response counts as 10 requests) |

## Usage Examples

### Category Navigation

```typescript
// 1. Get all parent categories
const parents = await sdk.products.getParentAll({ locale: 'ru' });
console.log('Parent categories:', parents.data);

// 2. Get subjects within a parent category
const subjects = await sdk.products.getObjectAll({
  parentID: 306,  // Electronics
  locale: 'ru',
  limit: 50,
});
console.log('Subjects:', subjects.data);

// 3. Get characteristics for a specific subject (returns SubjectCharacteristic[])
const characteristics = await sdk.products.getObjectCharc(105, { locale: 'ru' });
const required = characteristics.data?.filter(c => c.required);
console.log('Required characteristics:', required);

// 3b. Check which characteristics are mandatory for card creation (v3.9.0)
const mandatoryForCreate = characteristics.data?.filter(c => c.isRequiredForCreate);
console.log('Mandatory for creation:', mandatoryForCreate);

// 4. Get brands for product creation
const brands = await sdk.products.getBrands(105);
console.log(`Found ${brands.total} brands`);

// Paginate through all brands
let nextCursor: number | undefined;
do {
  const page = await sdk.products.getBrands(105, nextCursor);
  page.brands.forEach(b => console.log(b.name));
  nextCursor = page.next;
} while (nextCursor);
```

### TN VED and OKPD2 Directories

The three classification-directory methods use the Content API token category and the
shared Content rate limit: 100 requests per minute, a 600 ms interval, and burst 5.

```typescript
const tnved = await sdk.products.getDirectoryTnvedAll({
  search: 6106,
  locale: 'en',
});

const subjectOkpd = await sdk.products.getDirectoryOkpd({
  subjectId: 105,
  search: '61.06',
  locale: 'ru',
});

const allOkpd = await sdk.products.getDirectoryOkpdAll({
  search: 61.06,
  locale: 'ru',
});
```

The official raw Swagger permits only `ru` for both OKPD2 methods. The rendered portal was
observed displaying `ru` and `en` for the full directory on the same date, so the SDK follows
the exact machine-readable request contract without claiming that WB runtime rejects `en`.
The raw schema declares `getDirectoryOkpdAll().search` as a `number`, while its prose describes
dotted text prefixes. The SDK preserves that declared numeric type. By contrast,
`getDirectoryOkpd().search` is a `string` and accepts dotted prefixes such as `61.06`.

### Product Cards Workflow

```typescript
// Create a new product card
const createResult = await sdk.products.createCardsUpload([{
  subjectID: 105,
  variants: [{
    vendorCode: 'ART-001',
    brand: 'MyBrand',
    title: 'Product Name',
    description: 'Product description...',
    dimensions: {
      length: 10,  // cm
      width: 5,    // cm
      height: 2,   // cm
      weightBrutto: 0.5,  // kg
    },
    sizes: [{
      techSize: 'XL',
      wbSize: '52',
      skus: ['1234567890123'],
    }],
    characteristics: [
      { id: 1, value: 'Blue' },
      { id: 2, value: 'Cotton' },
    ],
  }],
}]);
console.log('Product created:', createResult);

// List products with pagination
const productList = await sdk.products.getCardsList({
  settings: {
    cursor: { limit: 100 },
    filter: { withPhoto: -1 },  // -1=all, 0=without, 1=with
  },
}, { locale: 'ru' });

console.log(`Total products: ${productList.cursor?.total}`);

// Paginate through all products
let cursor = productList.cursor;
while (cursor?.nmID) {
  const nextPage = await sdk.products.getCardsList({
    settings: {
      cursor: {
        limit: 100,
        updatedAt: cursor.updatedAt,
        nmID: cursor.nmID,
      },
    },
  });
  cursor = nextPage.cursor;
}
```

### Update Product (Critical: Send All Fields)

```typescript
// WARNING: Updates completely replace the card
// You must send ALL fields, not just changed ones

// First, get the current product data
const currentProducts = await sdk.products.getCardsList({
  settings: {
    filter: { textSearch: '12345678' },
    cursor: { limit: 1 },
  },
});
const product = currentProducts.cards?.[0];

if (product) {
  // Now update with ALL fields included
  await sdk.products.createCardsUpdate([{
    nmID: product.nmID!,
    vendorCode: product.vendorCode!,
    brand: product.brand,
    title: 'Updated Title',  // Changed field
    description: product.description,
    dimensions: product.dimensions,
    characteristics: product.characteristics?.map(c => ({
      id: c.id!,
      value: c.value,
    })) ?? [],
    sizes: product.sizes ?? [],
  }]);
}
```

### Seller Tags Management

```typescript
// Create a tag
await sdk.products.createContentTag({
  name: 'Sale',
  color: 'ff0000',
});

// Get all tags
const tags = await sdk.products.getContentTags();
console.log('Tags:', tags.data);

// Add tag to product
await sdk.products.createNomenclatureLink({
  nmID: 12345678,
  tagsIDs: [1, 2, 3],
});
```

### Media Upload

```typescript
const nmID = 12345678;

// Upload media via URLs (replaces all existing media!)
const upload = await sdk.products.createMediaSave({
  nmId: nmID,
  data: [
    'https://example.com/photo1.jpg',
    'https://example.com/photo2.jpg',
    'https://example.com/video.mp4',
  ],
});

// The upload is asynchronous — a 200 response only means "task accepted".
// Poll with the task id until every file of the task is placed in the listing.
const { taskId } = upload.data;
let done = false;
while (!done) {
  await sleep(2_000); // respect the 200 req/min limit
  try {
    done = (await sdk.products.getMediaUploadStatus(taskId)).data.status === 'success';
  } catch (error) {
    // 404 "requested entity not found" = the upload is not finished yet
    if (!(error instanceof WBAPIError) || error.statusCode !== 404) throw error;
  }
}

// IMPORTANT: To add media without losing existing:
// 1. Get current photos from product card
// 2. Include both old and new URLs in the request
```

`createMediaFile()` returns the same `{ data: { taskId } }` envelope.

#### Media upload status (`getMediaUploadStatus`)

WB news 2026-12-21 (#items). `GET /api/content/v3/media/{taskId}/status` reports whether WB has
finished placing the media files of an upload task.

- `taskId` — UUID from the `data.taskId` of `createMediaFile()` / `createMediaSave()`.
- WB answers `200` with `data.status === 'success'` **only after the last media file of the task
  is placed** in the listing. The status enum has no other value — keep polling until you get
  `'success'`. Video is converted the longest, so a task with a video takes more time.
- While the upload is **not finished yet** the method answers `404` `RequestedEntityNotFound`
  (`errorText: 'requested entity not found'`, `data: null`) — treat it as "keep polling", not as
  a failure. The same `404` is returned 24 hours after the upload is complete and for a
  well-formed but unknown `taskId`. Both are thrown as `WBAPIError` (`statusCode === 404`, body in
  `error.response`).
- A malformed `taskId` answers `404` `InvalidTaskId` (`errorText: 'invalid task id'`).
- Rate limit: **200 req/min**, 300 ms interval, burst 5 (own limit, not the Content API default).
- Tokens: Personal, Service and Base-with-secret only.

### Pricing Management

```typescript
// Set prices and discounts (async operation)
const task = await sdk.products.createUploadTask([
  { nmID: 12345678, price: 2999, discount: 15 },
  { nmID: 87654321, price: 1999, discount: 10 },
]);
console.log('Task ID:', task.data?.id);

// Check task status
const status = await sdk.products.getHistoryTasks({
  uploadID: task.data?.id!,
});
console.log('Status:', status.data?.status);

// Get current pricing
const pricing = await sdk.products.getGoodsFilter({
  limit: 1000,
  offset: 0,
});
console.log('Products with prices:', pricing.data?.listGoods);

// Get pricing for specific products
const specificPricing = await sdk.products.createGoodsFilter({
  nmList: [12345678, 87654321],
});
```

### Warehouse & Stock Management

```typescript
// 1. Get available WB warehouses for FBS binding
const wbWarehouses = await sdk.products.offices();
console.log('Available WB warehouses:', wbWarehouses);

// 2. Create seller warehouse
const newWarehouse = await sdk.products.createWarehouse({
  name: 'Main Warehouse',
  officeId: wbWarehouses[0].id!,  // Bind to WB warehouse
});
console.log('Created warehouse ID:', newWarehouse.id);

// 3. Get seller warehouses
const sellerWarehouses = await sdk.products.warehouses();
console.log('My warehouses:', sellerWarehouses);

// 4. Update stock levels
await sdk.products.updateStock(newWarehouse.id!, {
  stocks: [
    { sku: '1234567890123', amount: 100 },
    { sku: '1234567890124', amount: 50 },
  ],
});

// 5. Get stock levels
const stockLevels = await sdk.products.getStocks(newWarehouse.id!, {
  skus: ['1234567890123', '1234567890124'],
});
console.log('Stock levels:', stockLevels.stocks);

// 6. Delete stock records (IRREVERSIBLE!)
await sdk.products.deleteStock(newWarehouse.id!, {
  skus: ['1234567890123'],
});
```

## Key Types

### Characteristic Types (v3.9.0)

```typescript
// Returned by getObjectCharc() — metadata for a category's characteristics
interface SubjectCharacteristic {
  charcID?: number;              // Characteristic ID
  subjectName?: string;          // Category name
  subjectID?: number;            // Category ID
  name?: string;                 // Characteristic name
  required?: boolean;            // Required in product cards
  isRequiredForCreate?: boolean; // Mandatory for card creation (enforced Apr 29 2026)
  isVariable?: boolean;          // Variation axis for merged cards (v3.9.2)
  unitName?: string;             // Unit (e.g., "cm", "g")
  maxCount?: number;             // Max values allowed
  popular?: boolean;             // Frequently used characteristic
  charcType?: number;            // 0=string, 1=number, 4=array
}

// Used in createCardsUpload(), createUploadAdd(), createCardsUpdate()
interface CardCharacteristicInput {
  id: number;                           // From SubjectCharacteristic.charcID
  value: string | number | string[];    // Type depends on charcType
}

// Returned by getCardsList(), getTrashedCards()
interface CardCharacteristicOutput {
  id?: number;                   // Characteristic ID
  name?: string;                 // Characteristic name
  value?: unknown;               // Characteristic value
}
```

### Additional GTIN

Product card contracts accept an optional additional `gtin` at these exact locations:

| Operation | Field |
|-----------|-------|
| `createCardsUpload()` | `variants[].gtin` |
| `createCardsUpdate()` | each update item’s `gtin` |
| `createUploadAdd()` | `cardsToAdd[].gtin` |
| `getCardsList()` | response `cards[].gtin` (only when populated) |

```typescript
await sdk.products.createCardsUpload([{
  subjectID: 105,
  variants: [{
    vendorCode: 'ART-GTIN',
    gtin: '04600000000018', // already present in skus of another seller listing
    sizes: [{ skus: ['04600000000995'] }],
  }],
}]);
```

WB accepts the additional GTIN only when the same value was previously present in `skus`
of one of the seller’s listings. This does not require it to be the same listing. WB checks
the account’s remote history, and values in `skus` must not be duplicated across listings
or sizes. The SDK passes the field through and does not perform local history validation.
The pinned contract marks the field as available only to sellers registered in Russia.
Existing calls remain compatible because `gtin` is optional.

### Card Documents (v4.3.0)

Product cards support a dedicated `documents` object (WB news 2026-09) in
`createCardsUpload()` (per variant), `createUploadAdd()` (per card to add),
`createCardsUpdate()`, and in `getCardsList()` responses (with validation verdicts).

**Document types** (note: value `6` does not exist):

| Type | Document |
|------|----------|
| `1` | Certificate of Conformity |
| `2` | Correspondence (Conformity) Declaration |
| `3` | Certificate of Registration of SGR |
| `4` | Registration Certificate |
| `5` | Certificate of Registration of the Republic of Belarus |
| `7` | Registration of a Pesticide |
| `8` | Registration of an Agrochemical |
| `9` | Medicine Registration Certificate |

```typescript
// Request side — createCardsUpload() / createUploadAdd()
interface CardDocumentsRequest {
  items?: CardDocumentInput[];   // { type, number, productNumber?, tradeName?,
                                 //   applicant?, startDate?, endDate?, isEndless? }
  excludeDocuments?: boolean;    // true = skip document checks during listing validation
                                 // (all passed values are replaced with empty values)
}

// Request side — createCardsUpdate() (update overwrites the card: pass ALL documents,
// including unchanged ones — reuse their `id` from getCardsList())
interface CardUpdateDocumentsRequest {
  items?: CardUpdateDocumentInput[];  // CardDocumentInput + { id?: string }
  excludeDocuments?: boolean;
}

// Response side — getCardsList() → cards[].documents
interface CardDocumentsResponse {
  items?: CardDocument[];               // includes verdict: { verified, status, reason, ... }
  overallVerdict?: CardDocumentsOverallVerdict;
  excludeDocuments?: boolean;
}
```

> ⚠️ **Pass documents via the `documents` object only.** Passing documents through the
> `characteristics` array is now restricted: it works only if the `documents` object was
> never used for the card AND the "Documents" block in the new WB seller cabinet was never
> filled — otherwise characteristics-based documents may be processed incorrectly.

> ⚠️ **Card update overwrites the card.** When calling `createCardsUpdate()`, pass ALL
> documents, including unchanged ones (reuse their `id`), or the omitted documents are dropped.

Validation reasons (`verdict.reason` / `overallVerdict.reason` for `status: 2`):
documents return `CardDocumentReason` (`document_missing`, `document_not_found`,
`document_inactive`, `document_expired`, `applicant_mismatch`, `trade_name_mismatch`,
`unknown`, `document_type_mismatch`, `document_dates_mismatch`); listings return
`CardListingValidationReason` (`tnved_missing`, `supplier_inn_missing`,
`supplier_not_registered`, `supplier_inactive`, `product_group_not_registered`,
`kiz_required`, `kiz_certificate_missing`).

See the [Working with Product Cards](../guides/working-with-product-cards.md#documents) guide for a full walkthrough.

### Media Upload Types

`createMediaFile()` and `createMediaSave()` resolve to `MediaFilesUploadResponse`. Since WB news
2026-12-21 `data` is a required object with the upload task id (it used to be an empty object):

```typescript
interface MediaUploadTaskData {
  taskId: string; // UUID — pass to getMediaUploadStatus()
}

interface MediaFilesUploadResponse {
  data: MediaUploadTaskData;
  error?: boolean;
  errorText?: string;
  additionalErrors?: Record<string, string> | null;
}
```

`getMediaUploadStatus()` resolves to `MediaUploadStatusResponse` — all four fields are required,
and the status enum contains `'success'` only:

```typescript
type MediaUploadStatus = 'success';

interface MediaUploadStatusResponse {
  data: { status: MediaUploadStatus };
  error: boolean;
  errorText: string;
  additionalErrors: string | null;
}
```

### Product Card Types

```typescript
interface ProductCard {
  nmID?: number;              // WB article ID
  imtID?: number;             // Unified card ID
  nmUUID?: string;            // Unique identifier
  subjectID?: number;         // Category ID
  subjectName?: string;       // Category name
  vendorCode?: string;        // Seller's article code
  brand?: string;             // Brand name
  title?: string;             // Product title
  description?: string;       // Product description
  photos?: PhotoUrl[];        // Photo URLs
  video?: string;             // Video URL
  dimensions?: ProductDimensions;
  characteristics?: CardCharacteristicOutput[];  // v3.9.0: was inline type
  sizes?: ProductSize[];
  tags?: ProductTag[];
  createdAt?: string;         // ISO 8601
  updatedAt?: string;         // ISO 8601
}

interface ProductDimensions {
  length?: number;            // cm
  width?: number;             // cm
  height?: number;            // cm
  weightBrutto?: number;      // kg
  isValid?: boolean;
}

interface ProductSize {
  chrtID?: number;            // Characteristic ID (required for updates)
  techSize?: string;          // Technical size (e.g., "XL")
  wbSize?: string;            // WB display size
  skus?: string[];            // Barcodes
}
```

### Pricing Types

```typescript
interface GoodsList {
  nmID?: number;              // WB article ID
  vendorCode?: string;        // Seller's article
  sizes?: SizePrice[];        // Per-size pricing
  currencyIsoCode4217?: string;  // Currency (e.g., "RUB")
  discount?: number;          // Discount percentage
  clubDiscount?: number;      // WB Club discount
  editableSizePrice?: boolean;  // Can set per-size prices
}

interface SizePrice {
  sizeID: number;             // Size ID (same as chrtID)
  price: number;              // Price before discount
  discountedPrice: number;    // Price after discount
  clubDiscountedPrice: number;  // Price with WB Club
  techSizeName: string;       // Size name
}
```

### Warehouse & Stock Types

```typescript
interface Office {
  id?: number;                // WB warehouse ID
  name?: string;              // Warehouse name
  address?: string;           // Address
  city?: string;              // City
  cargoType?: 1 | 2 | 3;      // 1=small, 2=oversized, 3=large
  deliveryType?: 1 | 2 | 3 | 5 | 6;  // FBS/DBS/DBW/C&C/EDBS
}

interface Warehouse {
  id?: number;                // Seller warehouse ID
  name?: string;              // Warehouse name
  officeId?: number;          // Bound WB warehouse ID
  cargoType?: 1 | 2 | 3;
  deliveryType?: 1 | 2 | 3 | 5 | 6;
  isDeleting?: boolean;
  isProcessing?: boolean;
}

interface StockUpdate {
  sku: string;                // Product barcode
  amount: number;             // Quantity (0-100,000)
}
```

## Error Handling

```typescript
import {
  AuthenticationError,
  RateLimitError,
  ValidationError,
  NetworkError,
} from '@anthropic/wildberries-sdk';

try {
  await sdk.products.createCardsUpload([/* ... */]);
} catch (error) {
  if (error instanceof AuthenticationError) {
    console.error('Invalid API key');
  } else if (error instanceof RateLimitError) {
    console.error(`Rate limited. Retry after ${error.retryAfter}ms`);
  } else if (error instanceof ValidationError) {
    console.error('Invalid request data:', error.message);
  } else if (error instanceof NetworkError) {
    console.error('Network error:', error.message);
  }
}
```

### Common Error Scenarios

| Error | Cause | Solution |
|-------|-------|----------|
| 401 Unauthorized | Invalid API key | Check API key configuration |
| 403 Forbidden | Insufficient permissions | Verify API key has required scope |
| 409 Conflict | WB office already bound | Use different office or delete existing binding |
| 409 Conflict | Warehouse processing | Wait and retry |
| 429 Rate Limit | Too many requests | Wait for rate limit window to reset |

**Important**: 409 errors on stock endpoints count as **10 requests** toward your rate limit.

## Rate Limits

The Products module uses three different API domains with different rate limits:

| API Domain | Default Limit | Interval | Notes |
|------------|---------------|----------|-------|
| Content API | 100 req/min | 600ms | Categories, standard card operations, media, tags |
| Content API (Card list) | 80 req/min per seller | 750 ms | `getCardsList()`, burst 5 |
| Content API (Card errors) | 8 req/min per seller | 7500 ms | `createErrorList()`, burst 5 |
| Content API (Media upload status) | 200 req/min | 300ms | `getMediaUploadStatus()` only; Personal / Service / Base-with-secret tokens |
| Content API (Brands) | 1 req/sec | 1000ms | Brands endpoint only |
| Content API (Mutations) | 10 req/min | 6000ms | Card create/update |
| Pricing API | 10 req/6s | 600ms | Prices and discounts |
| Marketplace API | 300 req/min | 200ms | Warehouses and stocks |

[WB’s rate tables](https://dev.wildberries.ru/docs/openapi/item-management) list
80 requests per minute for `POST /content/v2/get/cards/list` and 8 for
`POST /content/v2/cards/error/list`. The SDK has used these limits since 7.0.0.

In its [12 November 2026 maintenance notice](https://t.me/wb_api_notifications/496),
WB warned that either method could return incomplete batches or fail on the first attempt.
For that maintenance window only, WB recommended omitting `settings.filter.textSearch`
from `getCardsList()` or using it only for SKU barcode searches.
WB [announced completion on 16 November](https://t.me/wb_api_notifications/497).

## Critical Implementation Notes

### 1. Product Updates Replace Entire Card

The `createCardsUpdate` method **completely replaces** the product card. You must send ALL fields, including unchanged ones. Missing fields will be deleted.

### 2. Media Uploads Replace Existing Media

`createMediaSave` replaces ALL existing media. To add new media while keeping existing ones, include both old and new URLs in the request.

Both upload methods are asynchronous and return the task id in `data.taskId`. The files are in the listing only once `getMediaUploadStatus(taskId)` answers `status === 'success'` (after the **last** file of the task is placed).

### 3. Stock Deletion is Irreversible

`deleteStock` permanently removes stock records. You must re-upload stock to resume sales.

### 4. Async Processing for Cards and Pricing

Card creation/update and pricing operations are processed asynchronously. A 200 OK means the request was queued, not completed. Check the error list or task status endpoints for results.

### 5. Pagination Limits

- Product cards: Maximum 100 per request (use cursor pagination)
- Stock updates: 1-1000 SKUs per request
- Stock amounts: 0-100,000 per SKU

### 6. Warehouse Office Binding

- Cannot bind a WB office already in use
- Office binding can only be changed once per 24 hours
- Deleting a warehouse frees the office for reuse

## Type Notes

### Error List Response (`ModelsErrorTableListPublicRespV2Item`)

The `updatedAt` field was added to `ModelsErrorTableListPublicRespV2Item`, representing the date and time when the card batch was created or last modified (i.e., when the card entered drafts). This field is used for cursor-based pagination when calling `createErrorList()`.

### `additionalErrors` Union Type (`ContentErrorResp`)

The `additionalErrors` field on `ContentErrorResp` uses a union type to handle inconsistent API responses across different Wildberries API endpoints (notably Beauty and Chemicals category merging scenarios):

```typescript
additionalErrors?: Record<string, string> | string | { error: string };
```

When handling errors from `createCardsUpload` or `createCardsUpdate`, check the type at runtime:

```typescript
if (typeof response.additionalErrors === 'string') {
  console.error('Error:', response.additionalErrors);
} else if (response.additionalErrors && 'error' in response.additionalErrors) {
  console.error('Error:', response.additionalErrors.error);
} else if (response.additionalErrors) {
  // Record<string, string> — field-level errors
  for (const [field, msg] of Object.entries(response.additionalErrors)) {
    console.error(`${field}: ${msg}`);
  }
}
```

## Deprecated Methods

The following methods are deprecated and will be removed in a future version. Use the recommended replacements:

| Deprecated Method | Use Instead | Reason |
|-------------------|-------------|--------|
| `createCardsList()` | `getCardsList()` | Naming consistency (GET operation) |
| `createCardsTrash()` | `getTrashedCards()` | Naming consistency (GET operation) |
| `getGoodsTask2()` | `getBufferGoodsTask()` | Clearer naming |
| `createStock()` | `getStocks()` | Naming consistency (GET operation) |
| `createWarehous()` | `createWarehouse()` | Typo fix |
| `updateWarehous()` | `updateWarehouse()` | Typo fix |
| `deleteWarehous()` | `deleteWarehouse()` | Typo fix |

> **Note**: Deprecated methods are fully functional and will continue to work. They simply delegate to the recommended methods internally.

## Related Documentation

- [ProductsModule API reference](/api/classes/ProductsModule)
- [Working with product cards](/guides/working-with-product-cards)
- [Product card merging](/guides/product-card-merging)
- [Wildberries API: Work with Products](https://dev.wildberries.ru/openapi/work-with-products)

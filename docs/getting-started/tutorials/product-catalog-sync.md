---
title: Product Catalog Sync
description: Learn to synchronize your product catalog with Wildberries - fetch categories, create cards, upload media, and set prices
layout: doc
---

# Tutorial 1: Product Catalog Sync

Learn how to synchronize your product catalog with Wildberries marketplace.

> **[Русская версия](../../ru/getting-started/tutorials/product-catalog-sync.md)** | English Version

## What You'll Build

A complete product catalog sync script that:
- Fetches the category tree and the characteristics of a subject
- Creates a product card and waits until Wildberries assigns it an article (`nmID`)
- Uploads product photos
- Sets the product price and discount

**Estimated Time:** 30 minutes
**Difficulty:** Beginner

---

## Learning Objectives

By the end of this tutorial, you'll be able to:
- ✅ Retrieve product categories, subjects and their characteristics
- ✅ Create product cards with required attributes
- ✅ Upload product media and track the upload
- ✅ Set prices and discounts and check the result
- ✅ Handle common errors in product management

---

## Prerequisites

Before you begin, ensure you have:
- ✅ Node.js ≥ 20.0.0 installed
- ✅ Wildberries API key (seller account) with the **Content** and **Prices and Discounts** categories
- ✅ SDK installed (`npm install daytona-wildberries-typescript-sdk`)
- ✅ Basic TypeScript knowledge
- ✅ Completed [Quickstart Guide](../quickstart.md)

---

## Introduction

Product catalog synchronization is one of the most common tasks for Wildberries sellers. This tutorial walks you through the complete workflow of managing your products programmatically using the SDK.

**Why This Matters:**
- Automate product uploads for large catalogs
- Keep pricing in sync with your inventory system
- Manage media assets efficiently
- Reduce manual data entry errors

**What You'll Achieve:**
By the end, you'll have a working script that can create products, upload images, and update prices - the foundation for building a complete e-commerce integration.

> ⚠️ **This tutorial writes to your live seller account.** Creating a card adds a real product, and Step 4 changes the price buyers see. Run it with test data you are ready to delete, and review every value before you run a write.

---

## Step 1: Get Product Categories (10 minutes)

First, let's fetch the category structure to understand where our products belong.

### Understanding Categories

Wildberries uses a hierarchical category system:
- **Parent categories:** Top level (e.g., "Electronics", "Household chemicals")
- **Subjects:** Specific product types inside a parent category (e.g., "Smartphones"). A card is always created in a subject, identified by `subjectID`
- **Characteristics:** Attributes defined per subject (e.g., color, memory size). Each has a numeric `charcID`

### Code Example

Create a file `product-sync.ts`:

```typescript
import { WildberriesSDK, WITH_PHOTO_FILTER, WBAPIError } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

async function getCategories() {
  // 1. Parent categories
  const parents = await sdk.products.getParentAll({ locale: 'en' });

  console.log('Available Parent Categories:');
  for (const category of parents.data ?? []) {
    console.log(`  - ${category.name} (ID: ${category.id})`);
  }

  // 2. Subjects of one parent category (use a name from the list above)
  const electronics = parents.data?.find(c => c.name === 'Electronics');
  if (!electronics) return;

  const subjects = await sdk.products.getObjectAll({
    parentID: electronics.id,
    locale: 'en',
    limit: 50
  });

  console.log('\nElectronics Subjects:');
  for (const subject of subjects.data ?? []) {
    console.log(`  - ${subject.subjectName} (subjectID: ${subject.subjectID})`);
  }

  // 3. Characteristics of one subject
  const subjectId = subjects.data?.[0]?.subjectID;
  if (!subjectId) return;

  const characteristics = await sdk.products.getObjectCharc(subjectId, { locale: 'en' });

  console.log('\nRequired Characteristics:');
  for (const charc of characteristics.data ?? []) {
    if (charc.required) {
      console.log(`  - ${charc.name} (charcID: ${charc.charcID}, type: ${charc.charcType}, unit: ${charc.unitName || '-'})`);
    }
  }
}

getCategories().catch(console.error);
```

### Expected Output

Names and IDs below are illustrative; the real list comes from Wildberries.

```
Available Parent Categories:
  - Electronics (ID: 1)
  - Household chemicals (ID: 2)
  - Clothing (ID: 3)
  ...

Electronics Subjects:
  - Smartphones (subjectID: 101)
  - Laptops (subjectID: 102)
  - Tablets (subjectID: 103)
  ...

Required Characteristics:
  - Color (charcID: 14177449, type: 4, unit: -)
  - Built-in memory (charcID: 14177450, type: 1, unit: GB)
  ...
```

### Key Takeaways

- Always fetch categories first to get a valid `subjectID`
- Each subject has its own characteristics; use their `charcID` values when creating a card
- `charcType` tells you the value type: `0` — string, `1` — number, `4` — array of strings
- Characteristics with `existNamedField: true` (brand, title, dimensions) are passed as separate card fields, not inside `characteristics`

---

## Step 2: Create Product Card (10 minutes)

Now let's create a new product card with all required information.

### Product Card Structure

`sdk.products.createCardsUpload()` takes an array of groups. Each group has:
- **`subjectID`:** The subject from Step 1
- **`variants`:** One entry per card, with:
  - `vendorCode` — your own article (required, unique)
  - `brand`, `title`, `description`
  - `dimensions` — package size in centimeters and gross weight in kilograms
  - `characteristics` — `{ id: charcID, value }` pairs
  - `sizes` — sizes with the price before discount (`price`) and barcodes (`skus`)

Stock is not part of the card. It is set later per size at a seller warehouse (see the [Stock Management guide](../../guides/stock-management.md)).

**Card creation is asynchronous.** A successful response only means the request was accepted. Wildberries then creates the card and assigns it an `nmID`; syncing a new card with other services can take up to 30 minutes, and until then you cannot add stock or set prices. If a card was not created, the reason is in `sdk.products.createErrorList()`.

### Code Example

Add these functions to your `product-sync.ts`:

```typescript
const VENDOR_CODE = 'TB-PHONE-PRO15-BLK'; // your own article, unique per card

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function createProduct(subjectId: number): Promise<number | undefined> {
  // Generate a barcode for the size (skip this if you have your own barcodes)
  const barcodes = await sdk.products.createContentBarcode({ count: 1 });

  const result = await sdk.products.createCardsUpload([{
    subjectID: subjectId,
    variants: [{
      vendorCode: VENDOR_CODE,
      brand: 'TechBrand',
      title: 'TechBrand Smartphone Pro 15',
      description: 'Smartphone with a 6.5" display and 128 GB of storage',
      dimensions: { length: 18, width: 10, height: 5, weightBrutto: 0.4 },
      // Use the charcID values returned by getObjectCharc() for your subject
      characteristics: [
        { id: 14177449, value: ['black'] },
        { id: 14177450, value: 128 }
      ],
      sizes: [{ price: 59999, skus: barcodes.data ?? [] }]
    }]
  }]);

  if (result.error) {
    console.error('Card upload rejected:', result.errorText, result.additionalErrors);
    return undefined;
  }

  console.log('Card upload accepted. Waiting for Wildberries to create the card...');
  return waitForCard(VENDOR_CODE);
}

// Poll the card list until the new card appears (up to ~30 minutes)
async function waitForCard(vendorCode: string, attempts = 60): Promise<number | undefined> {
  for (let i = 0; i < attempts; i++) {
    const list = await sdk.products.getCardsList({
      settings: {
        filter: { textSearch: vendorCode, withPhoto: WITH_PHOTO_FILTER.ALL },
        cursor: { limit: 10 }
      }
    });

    const card = list.cards?.find(c => c.vendorCode === vendorCode);
    if (card?.nmID) {
      console.log('Product created successfully!');
      console.log('nmID:', card.nmID);
      console.log('Size chrtID:', card.sizes?.[0]?.chrtID);
      return card.nmID;
    }

    await sleep(30_000);
  }

  // Still not created: look for the reason in the list of failed cards
  const failed = await sdk.products.createErrorList({ cursor: { limit: 100 } });
  const batch = failed.data?.items.find(item => item.vendorCodes.includes(vendorCode));
  console.error('Card was not created:', batch?.errors[vendorCode] ?? 'no errors reported yet');
  return undefined;
}
```

### Expected Output

```
Card upload accepted. Waiting for Wildberries to create the card...
Product created successfully!
nmID: 123456789
Size chrtID: 987654321
```

### Common Errors

**❌ Card upload accepted, but the card never appears**
- **Solution:** Read the reasons with `sdk.products.createErrorList()`
- **Fix:** Correct the data (most often a missing required characteristic) and upload again

**❌ "Missing required characteristic"**
- **Solution:** Check the subject's characteristics with `sdk.products.getObjectCharc(subjectId)`
- **Fix:** Add every characteristic with `required: true` to `characteristics`

**❌ Invalid subject ID**
- **Solution:** Get a valid `subjectID` from `sdk.products.getObjectAll()`

**❌ "Rate limit exceeded"**
- **Note:** Card creation allows 10 requests per minute (6-second interval). One request can create up to 100 cards, so batch your cards instead of sending them one by one
- The SDK queues requests to stay within the limit and retries `429` responses automatically

---

## Step 3: Upload Product Media (5 minutes)

Products need images to be visible in the marketplace. Let's upload product photos to the card created in Step 2.

### Media Requirements

Wildberries requirements for images:
- **Formats:** JPG, PNG, BMP, GIF (static), WebP
- **Size:** Max 32 MB per image
- **Resolution:** Min 700x900 px
- **Quality:** Min 65%
- **Quantity:** Max 30 images per card
- **Order:** The image in slot 1 is the main product photo

A card can also have one video (MOV or MP4, max 50 MB).

### Code Example

`sdk.products.createMediaFile(nmId, photoNumber, formData)` uploads one file into the given slot. The `formData` must contain the file in an `uploadfile` field. The upload is asynchronous: poll `sdk.products.getMediaUploadStatus(taskId)` until it reports `success`.

```typescript
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

async function uploadProductMedia(nmId: number) {
  const imagePaths = [
    './images/product-front.jpg',
    './images/product-back.jpg',
    './images/product-side.jpg'
  ];

  const taskIds: string[] = [];

  for (const [index, imagePath] of imagePaths.entries()) {
    const formData = new FormData();
    formData.append(
      'uploadfile',
      new Blob([new Uint8Array(readFileSync(imagePath))], { type: 'image/jpeg' }),
      basename(imagePath)
    );

    // Slots are 1-based; slot 1 is the main photo
    const result = await sdk.products.createMediaFile(nmId, index + 1, formData);
    taskIds.push(result.data.taskId);

    console.log(`Uploaded: ${imagePath}`);
    console.log(`  - Slot: ${index + 1}`);
    console.log(`  - Task ID: ${result.data.taskId}`);
  }

  for (const taskId of taskIds) {
    await waitForMedia(taskId);
  }

  console.log('\nAll images are placed in the card!');
}

async function waitForMedia(taskId: string, attempts = 30) {
  for (let i = 0; i < attempts; i++) {
    await sleep(2_000); // getMediaUploadStatus allows 200 requests per minute
    try {
      const status = await sdk.products.getMediaUploadStatus(taskId);
      if (status.data.status === 'success') return;
    } catch (error) {
      // 404 means the upload is not finished yet; anything else is a real error
      if (!(error instanceof WBAPIError) || error.statusCode !== 404) throw error;
    }
  }
  throw new Error(`Media upload ${taskId} did not finish in time`);
}
```

### Expected Output

```
Uploaded: ./images/product-front.jpg
  - Slot: 1
  - Task ID: 0b1c2d3e-0000-4000-8000-000000000001

Uploaded: ./images/product-back.jpg
  - Slot: 2
  - Task ID: 0b1c2d3e-0000-4000-8000-000000000002

Uploaded: ./images/product-side.jpg
  - Slot: 3
  - Task ID: 0b1c2d3e-0000-4000-8000-000000000003

All images are placed in the card!
```

### Uploading by URL

If your images are already hosted, `sdk.products.createMediaSave({ nmId, data: [url1, url2] })` uploads them by direct links. **It replaces all existing media of the card**, so include the URLs of the photos you want to keep.

### Tips

- Upload high-quality images for better conversion
- The first image is the most important (it shows in search results)
- To add an image to a card that already has photos, use a slot number greater than the current number of media files

---

## Step 4: Update Pricing (5 minutes)

Product prices change frequently. Let's set the price and discount for the new card.

> ⚠️ **This step changes the real price of the product on Wildberries.** Double-check the values before running it.

### Pricing Structure

- **Price (`price`):** The price before discount, in the currency of your seller account
- **Discount (`discount`):** Seller discount in percent
- **Discounted price:** Calculated by Wildberries from the price and discount
- **Quarantine:** If the new discounted price is at least 3 times lower than the old one, the price goes to quarantine and the product keeps selling at the old price until you release it in the seller portal

Prices are set with `sdk.products.createUploadTask()`. It creates an asynchronous upload task; check the result with `sdk.products.getHistoryTasks()` and the per-product errors with `sdk.products.getGoodsTask()`.

### Code Example

```typescript
async function updatePricing(nmId: number) {
  // ⚠️ Changes the real price on Wildberries
  const task = await sdk.products.createUploadTask([
    { nmID: nmId, price: 54999, discount: 15 }
  ]);

  const uploadId = task.data?.id;
  if (task.error || !uploadId) {
    console.error('Price upload rejected:', task.errorText);
    return;
  }
  console.log(`Price upload created: uploadID ${uploadId}`);

  // Wait until the upload is processed
  for (let i = 0; i < 10; i++) {
    await sleep(3_000);
    const history = await sdk.products.getHistoryTasks({ uploadID: uploadId });
    const status = history.data?.status;
    if (status === undefined) continue; // not processed yet

    if (status === 3) {
      console.log('Price updated successfully!');
    } else {
      // 4 = cancelled, 5 = some items have errors, 6 = all items have errors
      console.warn(`Upload finished with status ${status}`);
      const details = await sdk.products.getGoodsTask({ uploadID: uploadId, limit: 100 });
      for (const item of details.data ?? []) {
        if (item.errorText) console.warn(`  nmID ${item.nmID}: ${item.errorText}`);
      }
    }
    break;
  }

  // Read the current price back
  const goods = await sdk.products.createGoodsFilter({ nmList: [nmId] });
  const good = goods.data?.listGoods?.[0];
  const size = good?.sizes?.[0];
  console.log('Price:', size?.price);
  console.log('Discount:', good?.discount + '%');
  console.log('Discounted price:', size?.discountedPrice);
}
```

### Expected Output

```
Price upload created: uploadID 146567
Price updated successfully!
Price: 54999
Discount: 15%
Discounted price: 46749
```

### Bulk Pricing Updates

You do not need one request per product: one upload task accepts up to 1,000 products. Split larger lists into batches of 1,000.

```typescript
async function bulkUpdatePrices(prices: Array<{ nmID: number; price: number; discount?: number }>) {
  // ⚠️ Changes the real prices of all listed products
  const uploadIds: number[] = [];

  for (let i = 0; i < prices.length; i += 1000) {
    const task = await sdk.products.createUploadTask(prices.slice(i, i + 1000));
    if (task.data?.id) uploadIds.push(task.data.id);
  }

  console.log(`Created ${uploadIds.length} price upload task(s): ${uploadIds.join(', ')}`);
  return uploadIds;
}
```

---

## Complete Example

Here's the full working code combining all steps:

```typescript
import { WildberriesSDK, WITH_PHOTO_FILTER, WBAPIError } from 'daytona-wildberries-typescript-sdk';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY!
});

const SUBJECT_ID = 101;                   // subjectID from Step 1
const VENDOR_CODE = 'TB-PHONE-PRO15-BLK'; // your own article
const IMAGES = ['./images/front.jpg', './images/back.jpg'];

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function findCard(vendorCode: string) {
  const list = await sdk.products.getCardsList({
    settings: {
      filter: { textSearch: vendorCode, withPhoto: WITH_PHOTO_FILTER.ALL },
      cursor: { limit: 10 }
    }
  });
  return list.cards?.find(c => c.vendorCode === vendorCode);
}

async function syncProductCatalog() {
  try {
    // Step 1: Get categories
    console.log('Step 1: Fetching categories...');
    const categories = await sdk.products.getParentAll();
    console.log(`✓ Found ${categories.data?.length ?? 0} parent categories\n`);

    // Step 2: Create product and wait for its nmID
    console.log('Step 2: Creating product...');
    const barcodes = await sdk.products.createContentBarcode({ count: 1 });
    const upload = await sdk.products.createCardsUpload([{
      subjectID: SUBJECT_ID,
      variants: [{
        vendorCode: VENDOR_CODE,
        brand: 'TechBrand',
        title: 'TechBrand Smartphone Pro 15',
        description: 'Smartphone with a 6.5" display and 128 GB of storage',
        dimensions: { length: 18, width: 10, height: 5, weightBrutto: 0.4 },
        characteristics: [{ id: 14177449, value: ['black'] }],
        sizes: [{ price: 59999, skus: barcodes.data ?? [] }]
      }]
    }]);
    if (upload.error) throw new Error(`Card upload rejected: ${upload.errorText}`);

    let card = await findCard(VENDOR_CODE);
    for (let i = 0; !card && i < 60; i++) {
      await sleep(30_000);
      card = await findCard(VENDOR_CODE);
    }
    if (!card?.nmID) throw new Error('Card not created yet - check sdk.products.createErrorList()');
    const nmId = card.nmID;
    console.log(`✓ Product created: nmID ${nmId}\n`);

    // Step 3: Upload media
    console.log('Step 3: Uploading product images...');
    const taskIds: string[] = [];
    for (const [index, imagePath] of IMAGES.entries()) {
      const formData = new FormData();
      formData.append(
        'uploadfile',
        new Blob([new Uint8Array(readFileSync(imagePath))], { type: 'image/jpeg' }),
        basename(imagePath)
      );
      const media = await sdk.products.createMediaFile(nmId, index + 1, formData);
      taskIds.push(media.data.taskId);
    }
    for (const taskId of taskIds) {
      for (let done = false; !done;) {
        await sleep(2_000);
        try {
          done = (await sdk.products.getMediaUploadStatus(taskId)).data.status === 'success';
        } catch (error) {
          if (!(error instanceof WBAPIError) || error.statusCode !== 404) throw error;
        }
      }
    }
    console.log(`✓ Uploaded ${IMAGES.length} images\n`);

    // Step 4: Update pricing (⚠️ changes the real price)
    console.log('Step 4: Updating pricing...');
    const priceTask = await sdk.products.createUploadTask([
      { nmID: nmId, price: 54999, discount: 15 }
    ]);
    console.log(`✓ Price upload created: uploadID ${priceTask.data?.id}\n`);

    console.log('🎉 Product catalog sync complete!');
    console.log(`nmID: ${nmId}`);
    console.log('Check the price upload with sdk.products.getHistoryTasks()');

  } catch (error) {
    console.error('❌ Sync failed:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

// Run the sync
syncProductCatalog();
```

If the price upload fails right after the card is created, the card may still be syncing (up to 30 minutes). Run Step 4 again later.

### Run It

```bash
# Set your API key
export WB_API_KEY='your_api_key_here'

# Run the script
npx tsx product-sync.ts
```

### Expected Final Output

```
Step 1: Fetching categories...
✓ Found 15 parent categories

Step 2: Creating product...
✓ Product created: nmID 123456789

Step 3: Uploading product images...
✓ Uploaded 2 images

Step 4: Updating pricing...
✓ Price upload created: uploadID 146567

🎉 Product catalog sync complete!
nmID: 123456789
Check the price upload with sdk.products.getHistoryTasks()
```

---

## Error Handling Best Practices

The SDK throws typed errors. Import the classes and check them with `instanceof`.

### Rate Limiting

Product operations have strict rate limits:

```typescript
import { RateLimitError } from 'daytona-wildberries-typescript-sdk';

try {
  await sdk.products.createCardsUpload(cards);
} catch (error) {
  if (error instanceof RateLimitError) {
    // The SDK already retried; this is reached only when retries are exhausted
    console.log(`Rate limited. Retry after ${error.retryAfter}ms`);
  }
}
```

### Validation Errors

Handle field-level validation:

```typescript
import { ValidationError } from 'daytona-wildberries-typescript-sdk';

try {
  await sdk.products.createCardsUpload(cards);
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Validation errors:', error.message);
    for (const [field, message] of Object.entries(error.fieldErrors ?? {})) {
      console.error(`  ${field}: ${message}`);
    }
    // Fix data and retry
  }
}
```

### Network Errors

Handle transient failures:

```typescript
import { NetworkError } from 'daytona-wildberries-typescript-sdk';

try {
  await sdk.products.createCardsUpload(cards);
} catch (error) {
  if (error instanceof NetworkError) {
    console.error('Network issue:', error.message);
    // Reads are retried automatically. Writes such as card uploads are not
    // repeated after a network failure unless you enable retryConfig.retryWrites,
    // so check the card list before sending the upload again.
  }
}
```

---

## Troubleshooting

### Common Issues

**Issue: "Product creation is slow"**
- **Cause:** Card creation is asynchronous, and the rate limit is 10 requests per minute
- **Solution:** This is normal. Send up to 100 cards per request instead of one card per request.

**Issue: "Image upload fails"**
- **Cause:** File size, format or resolution
- **Solution:** Check the image meets the requirements (JPG/PNG/BMP/GIF/WebP, up to 32 MB, at least 700x900 px)

**Issue: "Missing required characteristics"**
- **Cause:** Subject requirements not met
- **Solution:** Use `sdk.products.getObjectCharc(subjectId)` to see the required characteristics

**Issue: "Card is not in the card list"**
- **Cause:** Wildberries has not finished creating the card, or creation failed
- **Solution:** Wait and query `sdk.products.getCardsList()` again; check `sdk.products.createErrorList()` for errors

**Issue: "Price was not applied"**
- **Cause:** The upload has errors, the card is still syncing, or the price is in quarantine
- **Solution:** Check `sdk.products.getHistoryTasks()` and `sdk.products.getGoodsTask()`; list quarantined products with `sdk.products.getQuarantineGoods()`

---

## Next Steps

Congratulations! You've learned product catalog synchronization. Continue your journey:

1. **[Tutorial 2: Order Fulfillment](./order-fulfillment.md)** - Process customer orders
2. **[Tutorial 3: Analytics Dashboard](./analytics-dashboard.md)** - Track product performance
3. **[Best Practices Guide](../../guides/best-practices.md)** - Production-ready patterns
4. **[API Reference](../../api/)** - Complete products module documentation

---

## Key Takeaways

✅ Subjects define which characteristics a card needs
✅ Card creation is asynchronous: wait for the `nmID`, check failures in the error list
✅ Media uploads are asynchronous too: poll the upload status
✅ Price changes go through upload tasks and affect real prices
✅ The SDK handles rate limiting automatically
✅ Typed errors help you react to each failure correctly

---

[← Back to Getting Started](../index.md) | [Next Tutorial: Order Fulfillment →](./order-fulfillment.md)

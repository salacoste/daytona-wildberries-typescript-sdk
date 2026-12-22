/**
 * Media Upload and Pricing - Complete Product Enhancement Workflow
 *
 * This example demonstrates adding media and pricing to products:
 * - Uploading product images (files or URLs)
 * - Managing media gallery (add, replace, remove)
 * - Setting product prices with async task-based system
 * - Monitoring pricing update status
 * - Verifying pricing changes applied
 *
 * **Complexity**: 🟡 Intermediate
 * **Estimated Time**: 20 minutes
 *
 * **Prerequisites:**
 * - Valid Wildberries API key set in WB_API_KEY environment variable
 * - Products module permissions enabled
 * - Existing product already created (run products-crud.ts first)
 * - Product nmID for media/pricing updates
 * - Image files or URLs for media upload
 *
 * **What This Example Covers:**
 * - **Media Upload**: File upload (Buffer) and URL import
 * - **Media Management**: Add, replace, remove product images
 * - **Pricing Updates**: Async task-based price setting
 * - **Status Monitoring**: Poll pricing task completion
 * - **Error Handling**: Media validation, pricing failures
 *
 * **Expected Output:**
 * ```
 * === Step 1: Upload Media Files ===
 * Uploading image from URL...
 * ✅ Media uploaded successfully (ID: img_12345)
 *
 * === Step 2: Set Product Pricing ===
 * Creating pricing task for 3 SKUs...
 * ✅ Pricing task created (Task ID: task_abc123)
 *
 * === Step 3: Monitor Pricing Task ===
 * Status: processing...
 * Status: completed
 * ✅ All prices updated successfully
 *
 * === Step 4: Verify Pricing ===
 * SKU 123456: 1,999₽
 * SKU 123457: 2,499₽
 * SKU 123458: 2,999₽
 * ```
 *
 * **Usage:**
 * ```bash
 * export WB_API_KEY="your_api_key_here"
 * tsx examples/products-media-pricing.ts
 * ```
 *
 * **Related Examples:**
 * - products-crud.ts - Create products first (required)
 * - complete-product-workflow.ts - Full product setup workflow
 * - products-warehouse-stock.ts - Stock management
 *
 * **Common Issues:**
 * - "Invalid image format": Use JPG/PNG, max 10MB per image
 * - "nmID not found": Ensure product exists and you have permissions
 * - "Pricing task failed": Check SKU validity and price format
 * - "Task timeout": Pricing tasks may take 1-5 minutes to complete
 *
 * @see {@link https://dev.wildberries.ru/openapi/work-with-products} - Official Products API
 */

import {
  WildberriesSDK,
  RateLimitError,
  AuthenticationError,
  ValidationError,
  NetworkError,
  WBAPIError
} from '../src';
import type { Goods, GoodsList } from '../src/types/products.types';

// Initialize SDK with your API key
const sdk = new WildberriesSDK({
  apiKey: process.env.WB_API_KEY || 'your-api-key-here'
});

/**
 * Current photo URLs of a card. WB has no dedicated "list media" endpoint —
 * photos are part of the card returned by `getCardsList()`.
 */
async function getMediaList(nmID: number): Promise<string[]> {
  const page = await sdk.products.getCardsList({
    settings: { filter: { textSearch: String(nmID) }, cursor: { limit: 100 } }
  });
  const photos = page.cards?.find(card => card.nmID === nmID)?.photos ?? [];
  return photos.flatMap(photo => (photo.big ? [photo.big] : []));
}

/**
 * Media and price uploads are asynchronous: `createMediaSave()` / `createUploadTask()`
 * only queue a task. Poll until WB reports the result.
 */
async function waitForMediaUpload(taskId: string, maxPolls = 10): Promise<void> {
  for (let attempt = 1; attempt <= maxPolls; attempt++) {
    const status = await sdk.products.getMediaUploadStatus(taskId);
    if (status.data.status === 'success') {
      return;
    }
    await sleep(2000);
  }
  throw new Error(`Media upload task ${taskId} was not processed in time`);
}

/**
 * Wait for a price upload task to be processed and report per-item errors.
 * `getHistoryTasks()` returns the processed-task metadata, `getGoodsTask()` the
 * per-item outcome (`errorText` is set for items WB rejected).
 */
async function waitForPricingTask(uploadID: number, maxPolls = 10): Promise<void> {
  for (let attempt = 1; attempt <= maxPolls; attempt++) {
    const history = await sdk.products.getHistoryTasks({ uploadID });
    if (history.data?.status !== undefined) {
      const details = await sdk.products.getGoodsTask({ limit: 100, uploadID });
      const items = details.data ?? [];
      const failed = items.filter(item => item.errorText);
      console.log(`✓ Pricing task processed: ${items.length - failed.length} ok, ${failed.length} failed`);
      for (const item of failed) {
        console.log(`  ✗ nmID ${item.nmID}: ${item.errorText}`);
      }
      return;
    }
    console.log(`Polling... (attempt ${attempt}/${maxPolls})`);
    await sleep(2000);
  }
  throw new Error(`Pricing task ${uploadID} was not processed in time`);
}

/** Current prices and discounts of one nomenclature (`nmID`). */
async function getPricing(nmID: number): Promise<GoodsList | undefined> {
  const response = await sdk.products.getGoodsFilter({ limit: 1, filterNmID: nmID });
  return response.data?.listGoods?.[0];
}

/** Current prices and discounts for several nomenclatures at once. */
async function fetchBulkPricing(nmIDs: number[]): Promise<GoodsList[]> {
  const response = await sdk.products.createGoodsFilter({ nmList: nmIDs });
  return response.data?.listGoods ?? [];
}

/** Print one product's pricing (WB reports the price per size). */
function logPricing(pricing: GoodsList): void {
  const price = pricing.sizes?.[0]?.price ?? 0;
  const currency = pricing.currencyIsoCode4217 ?? '';
  const discount = pricing.discount ?? 0;

  console.log(`Product ${pricing.nmID}:`);
  console.log(`  Price: ${price} ${currency}`);
  console.log(`  Discount: ${discount}%`);
  console.log(`  Final: ${price * (1 - discount / 100)} ${currency}`);
  if ((pricing.clubDiscount ?? 0) > 0) {
    console.log(`  WB Club discount: ${pricing.clubDiscount}%`);
  }
  console.log();
}

/**
 * Complete workflow for setting up product with media and pricing
 */
async function setupProductWithMediaAndPricing() {
  try {
    // Use an existing product nmID from your catalog
    const nmID = 12345; // Replace with your product's nmID

    console.log('\n=== Step 1: Upload Media Files ===\n');

    // Option A: Upload file directly (single file per request)
    console.log('Uploading image directly from file...');

    // Example with FormData (Node.js 18+ has fetch, FormData and Blob globally):
    // const blob = new Blob([await fs.readFile('path/to/image.jpg')], { type: 'image/jpeg' });
    // const formData = new FormData();
    // formData.append('photo', blob, 'image.jpg');
    // const upload = await sdk.products.createMediaFile(nmID, 1, formData);  // photo number 1 = main
    // await waitForMediaUpload(upload.data.taskId);
    // console.log('✓ Image 1 uploaded via direct file upload');

    // Option B: Upload via URLs (RECOMMENDED for multiple files)
    console.log('\nUploading media via URLs...');

    const mediaURLs = [
      'https://example.com/product-main.jpg',      // Photo 1 (main)
      'https://example.com/product-side.jpg',      // Photo 2
      'https://example.com/product-back.jpg',      // Photo 3
      'https://example.com/product-detail.jpg',    // Photo 4
      'https://example.com/product-video.mp4'      // Video (always photo number 1)
    ];

    const uploadResponse = await sdk.products.createMediaSave({ nmId: nmID, data: mediaURLs });

    if (uploadResponse.error) {
      console.error('✗ Media upload failed:', uploadResponse.errorText);
      return;
    }

    await waitForMediaUpload(uploadResponse.data.taskId);
    console.log('✓ All media uploaded successfully via URLs');

    // CRITICAL: createMediaSave() REPLACES all existing media
    // To ADD media while preserving existing, you must:
    // 1. Get current media list
    // 2. Include both old and new URLs in upload
    //
    // BAD Example (loses existing media):
    // await sdk.products.createMediaSave({ nmId: nmID, data: ['https://new-photo.jpg'] });
    //
    // GOOD Example (preserves existing media):
    // const existing = await getMediaList(nmID);
    // await sdk.products.createMediaSave({ nmId: nmID, data: [...existing, 'https://new-photo.jpg'] });

    console.log('\n=== Step 2: Verify Media Uploaded ===\n');

    const currentMedia = await getMediaList(nmID);
    console.log(`Product has ${currentMedia.length} media files:`);
    currentMedia.forEach((url, index) => {
      console.log(`  ${index + 1}. ${url}`);
    });

    console.log('\n=== Step 3: Set Pricing and Discounts ===\n');

    // Pricing updates are processed asynchronously
    // You'll receive a task ID (uploadID) and must poll for completion

    const pricingUpdates: Goods = [
      {
        nmID,
        price: 2999,      // Price in rubles (MUST be integer!)
        discount: 15      // Discount percentage (0-99%)
      }
    ];

    console.log('Submitting pricing update...');
    const pricingTask = await sdk.products.createUploadTask(pricingUpdates);
    const uploadID = pricingTask.data?.id;
    if (uploadID === undefined) {
      throw new Error('WB did not return an upload task ID for the pricing update');
    }
    console.log(`✓ Pricing task created: ${uploadID}`);

    // IMPORTANT: 200 OK response means task queued, NOT that prices are updated
    // You MUST poll the task status endpoint to verify completion

    console.log('\n=== Step 4: Monitor Pricing Task Status ===\n');

    // Wait a moment before checking (pricing updates aren't instant)
    await sleep(2000);
    await waitForPricingTask(uploadID);

    console.log('\n=== Step 5: Verify Pricing Applied ===\n');

    // Get current pricing for verification
    const pricing = await getPricing(nmID);

    if (!pricing) {
      console.error('✗ Pricing not found for this nmID');
      return;
    }

    console.log('Current pricing:');
    logPricing(pricing);

    console.log('=== Step 6: Update Media (Remove/Replace) ===\n');

    // Wildberries API doesn't have a dedicated "delete media" endpoint
    // To remove media, use createMediaSave() with only the URLs you want to keep

    console.log('Removing some media files (keeping only first 2)...');

    const keepURLs = currentMedia.slice(0, 2); // Keep only first 2 media files
    const removeResponse = await sdk.products.createMediaSave({ nmId: nmID, data: keepURLs });

    if (!removeResponse.error) {
      await waitForMediaUpload(removeResponse.data.taskId);
      console.log('✓ Media updated (removed extra files)');

      const updatedMedia = await getMediaList(nmID);
      console.log(`Product now has ${updatedMedia.length} media files`);
    }

    console.log('\n=== Workflow Complete! ===\n');
    console.log('Summary:');
    console.log(`  ✓ Uploaded ${mediaURLs.length} media files`);
    console.log(`  ✓ Set price to ${pricing.sizes?.[0]?.price ?? 0} ${pricing.currencyIsoCode4217 ?? ''} with ${pricing.discount ?? 0}% discount`);
    console.log(`  ✓ Managed media (reduced to ${keepURLs.length} files)`);

  } catch (error) {
    console.error('\n✗ Error in workflow:');

    if (error instanceof RateLimitError) {
      console.error(`⏱️  Rate limit exceeded: ${error.message}`);
      console.error(`   Retry after: ${error.retryAfter}ms`);
      console.error(`   Tip: The SDK automatically retries rate-limited requests.`);
      console.error(`        Consider spacing out bulk operations.`);
    } else if (error instanceof AuthenticationError) {
      console.error(`🔐 Authentication failed: ${error.message}`);
      console.error(`   Check your API key is valid and active:`);
      console.error(`   export WB_API_KEY="your-api-key-here"`);
      console.error(`   Verify permissions in Wildberries seller dashboard.`);
    } else if (error instanceof ValidationError) {
      console.error(`❌ Validation error: ${error.message}`);
      console.error(`   Common issues:`);
      console.error(`   - Invalid image format (use JPG/PNG, max 10MB)`);
      console.error(`   - Price must be integer in kopecks`);
      console.error(`   - Discount percentage must be 0-99`);
      console.error(`   - nmID must match existing product`);
    } else if (error instanceof NetworkError) {
      console.error(`🌐 Network error: ${error.message}`);
      console.error(`   Check your internet connection and try again.`);
      console.error(`   Verify Wildberries API status at https://dev.wildberries.ru/`);
    } else if (error instanceof WBAPIError) {
      console.error(`⚠️  API error (${error.statusCode}): ${error.message}`);
      console.error(`   See API documentation: https://dev.wildberries.ru/openapi/work-with-products`);
      if (error.statusCode === 404) {
        console.error(`   Product or media not found - verify nmID exists.`);
      }
    } else if (error instanceof Error) {
      console.error(`💥 Unexpected error: ${error.message}`);
      if (error.stack) {
        console.error(`   Stack trace: ${error.stack}`);
      }
    } else {
      console.error('  Unknown error:', error);
    }
  }
}

/**
 * Example: Get pricing for multiple products
 */
async function getBulkPricing() {
  try {
    console.log('\n=== Bulk Pricing Query ===\n');

    // Query pricing for multiple products at once
    const nmIDs = [12345, 54321, 67890];

    const pricingList = await fetchBulkPricing(nmIDs);

    console.log(`Retrieved pricing for ${pricingList.length} products:\n`);
    pricingList.forEach(pricing => logPricing(pricing));

  } catch (error) {
    if (error instanceof AuthenticationError) {
      console.error('🔐 Authentication failed - check your API key');
    } else if (error instanceof NetworkError) {
      console.error('🌐 Network error - check connectivity');
    } else {
      console.error('Error fetching bulk pricing:', error);
    }
  }
}

/**
 * Example: Bulk pricing update
 */
async function updateBulkPricing() {
  try {
    console.log('\n=== Bulk Pricing Update ===\n');

    // Update pricing for multiple products at once
    const bulkUpdates: Goods = [
      { nmID: 12345, price: 2999, discount: 15 },
      { nmID: 54321, price: 1499, discount: 10 },
      { nmID: 67890, price: 999, discount: 5 }
    ];

    console.log(`Updating pricing for ${bulkUpdates.length} products...`);

    const task = await sdk.products.createUploadTask(bulkUpdates);
    const uploadID = task.data?.id;
    if (uploadID === undefined) {
      throw new Error('WB did not return an upload task ID for the bulk pricing update');
    }
    console.log(`✓ Bulk pricing task created: ${uploadID}`);

    // Poll for completion
    await sleep(2000);
    await waitForPricingTask(uploadID);
    console.log('✓ Bulk pricing task completed');

  } catch (error) {
    if (error instanceof RateLimitError) {
      console.error(`⏱️  Rate limit - retry after ${error.retryAfter}ms`);
    } else if (error instanceof ValidationError) {
      console.error('❌ Invalid pricing data - check format');
    } else {
      console.error('Error updating bulk pricing:', error);
    }
  }
}

/**
 * Helper function for delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Run the examples
if (require.main === module) {
  console.log('='.repeat(60));
  console.log('  Wildberries SDK - Media and Pricing Example');
  console.log('='.repeat(60));

  setupProductWithMediaAndPricing()
    .then(() => getBulkPricing())
    .then(() => updateBulkPricing())
    .then(() => {
      console.log('\n' + '='.repeat(60));
      console.log('  Example completed successfully!');
      console.log('='.repeat(60));
    })
    .catch(error => {
      console.error('\n' + '='.repeat(60));
      console.error('  Example failed!');
      console.error('='.repeat(60));
      console.error(error);
      process.exit(1);
    });
}

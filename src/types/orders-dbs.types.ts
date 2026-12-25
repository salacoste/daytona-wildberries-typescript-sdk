/**
 * Hand-maintained TypeScript types for orders-dbs module
 * OpenAPI reference: wildberries_api_doc/04-orders-dbs.yaml
 *
 * Protected from SDK generator writes.
 *
 * Original generation: 2026-02-02
 */

// ============================================================================
// Core Types
// ============================================================================

/**
 * Address information for DBS delivery
 * Contains full address and GPS coordinates for delivery routing
 */
export interface DBSAddress {
  /** Full delivery address */
  fullAddress?: string;
  /** Longitude coordinate for delivery routing */
  longitude?: number;
  /** Latitude coordinate for delivery routing */
  latitude?: number;
}

/**
 * Delivery model for a test DBS assembly order in the WB sandbox.
 *
 * The official rendered contract documents `dbs` as the omission default.
 * The SDK keeps this field optional and does not inject the default into the
 * serialized request.
 */
export type DbsTestDeliveryType = 'dbs' | 'dbsPickupPoint' | 'edbs';

/** Product and quantity for one test DBS assembly order. */
export interface CreateTestDbsOrderItem {
  /** Seller SKU. The rendered official contract shows no length or pattern bound. */
  sku: string;
  /** Integer quantity. The rendered official contract shows only a maximum of 10. */
  amount: number;
}

/** Delivery address for test DBS assembly orders. */
export interface CreateTestDbsOrdersAddress {
  region: string;
  locality: string;
  street: string;
  houseNumber: string;
  entrance?: string;
  intercom?: string;
  floor?: string;
  apartment?: string;
}

/** Request body for `ordersDBS.createTestOrders()`. */
export interface CreateTestDbsOrdersRequest {
  /** One through ten test orders. */
  orders: CreateTestDbsOrderItem[];
  /**
   * Test delivery model. The official rendered contract displays `dbs` as the
   * default when omitted; the SDK sends omission unchanged.
   */
  deliveryType?: DbsTestDeliveryType;
  /**
   * Delivery address. When omitted, the official documentation describes a
   * WB-provided default Moscow address; this has not been runtime-tested here.
   */
  address?: CreateTestDbsOrdersAddress;
}

/**
 * New DBS order (assembly task) awaiting processing
 * Contains delivery window, customer address, and required metadata
 */
export interface DBSOrderNew {
  /** Order ID */
  id?: number;
  /** Delivery address with GPS coordinates */
  address?: DBSAddress;
  /** Planned delivery date (YYYY-MM-DD) */
  ddate?: string;
  /** Sale price */
  salePrice?: number;
  /** Delivery window start time (HH:MM) */
  dTimeFrom?: string;
  /** Delivery window end time (HH:MM) */
  dTimeTo?: string;
  /** Required metadata types (sgtin, imei, uin, gtin, customsDeclaration) */
  requiredMeta?: string[];
  /** Delivery type: 'dbs' (seller delivery) | 'edbs' (express seller delivery) */
  deliveryType?: 'dbs' | 'edbs';
  /** Customer comment */
  comment?: string;
  /** Transaction ID for grouping orders in same cart */
  orderUid?: string;
  /** Seller article */
  article?: string;
  /** Color code (for customizable products) */
  colorCode?: string;
  /** Unique order ID (srid in other methods) */
  rid?: string;
  /** Order creation date (RFC3339) */
  createdAt?: string;
  /** List of barcodes */
  skus?: string[];
  /** Seller warehouse ID */
  warehouseId?: number;
  /** WB article number */
  nmId?: number;
  /** Product size ID in WB system */
  chrtId?: number;
  /** Price in sale currency * 100 */
  price?: number;
  /** Price in seller's country currency * 100 */
  convertedPrice?: number;
  /** Sale currency code */
  currencyCode?: number;
  /** Seller's country currency code */
  convertedCurrencyCode?: number;
  /** Cargo type: 1 - small, 2 - oversized, 3 - large */
  cargoType?: number;
  /** Whether this is a zero-stock order */
  isZeroOrder?: boolean;
}

/**
 * Completed DBS order information
 * Returned by getOrders for completed/cancelled orders
 */
export interface DBSOrder {
  /** Order ID */
  id?: number;
  /** Delivery address with GPS coordinates */
  address?: DBSAddress;
  /** Delivery type */
  deliveryType?: string;
  /** Transaction ID for grouping orders in same cart */
  orderUid?: string;
  /** Seller article */
  article?: string;
  /** Color code (for customizable products) */
  colorCode?: string;
  /** Unique order ID (srid in other methods) */
  rid?: string;
  /** Order creation date */
  createdAt?: string;
  /** List of barcodes */
  skus?: string[];
  /** Seller warehouse ID */
  warehouseId?: number;
  /** WB article number */
  nmId?: number;
  /** Product size ID in WB system */
  chrtId?: number;
  /** Price in sale currency * 100 */
  price?: number;
  /** Price in seller's country currency * 100 */
  convertedPrice?: number;
  /** Sale currency code */
  currencyCode?: number;
  /** Seller's country currency code */
  convertedCurrencyCode?: number;
  /** Cargo type: 1 - small, 2 - oversized, 3 - large */
  cargoType?: number;
  /** Customer comment */
  comment?: string;
  /** Whether this is a zero-stock order */
  isZeroOrder?: boolean;
}

/**
 * Customer contact information for DBS orders
 * Returned by getClientInfo
 */
export interface DBSClientInfo {
  /** Customer first name */
  firstName?: string;
  /** Customer full name */
  fullName?: string;
  /** Order ID */
  orderID?: number;
  /** Phone number (without country code) */
  phone?: string;
  /** Phone country code */
  phoneCode?: number;
  /** Additional phone country codes */
  additionalPhoneCodes?: number[];
  /** Additional direct contact numbers. Empty array means WB did not provide a number. */
  additionalPhones?: string[];
  /** Additional masked replacement numbers. Empty array means WB did not provide a number. */
  replacementAdditionalPhones?: string[];
}

// ============================================================================
// Bulk Operations Types (New from 14.01.2026)
// ============================================================================

/**
 * DBS supplier status
 * Triggered by seller actions
 */
export type DBSSupplierStatus =
  | 'new'
  | 'confirm'
  | 'deliver'
  | 'receive'
  | 'reject'
  | 'cancel'
  | 'cancel_missed_call';

/**
 * DBS WB system status
 */
export type DBSWbStatus =
  | 'waiting'
  | 'sold'
  | 'canceled'
  | 'canceled_by_client'
  | 'declined_by_client'
  | 'defect'
  | 'ready_for_pickup'
  | 'canceled_by_missed_call';

/**
 * Order status from bulk status info endpoint
 */
export interface DBSOrderStatusBulk {
  /** Order ID */
  orderId?: number;
  /** Supplier status (triggered by seller actions) */
  supplierStatus?: DBSSupplierStatus;
  /** WB system status */
  wbStatus?: string;
  /** Errors if any occurred */
  errors?: {
    /** Error code */
    code?: number;
    /** Error description */
    detail?: string;
  }[];
}

/**
 * Per-order metadata validation status returned in 409 MetaValidationFail responses.
 * When `deliverBulk()` returns this for an order, the marking metadata (SGTIN/IMEI)
 * failed WB's validation — fix the metadata before retrying.
 *
 * @since 3.11.0
 */
export interface MetaValidationDetail {
  /** Order ID this validation status applies to */
  orderId?: number;
  /** Validation result. WB-known values: `'valid'` | `'invalid'`. May contain other server-side strings. */
  status?: 'valid' | 'invalid' | (string & {});
  /** Optional human-readable detail */
  message?: string;
}

/**
 * Response from {@link OrdersDbsModule.checkMetaValidation} and
 * {@link OrdersDbsModule.getMarkingDetails} (POST .../meta/details).
 * WB reports a decision for each marking identifier, including pending checks.
 * In 7.x this name declared a top-level `metaDetails` array that WB never returns.
 * @since 3.16.0
 */
export type DBSCheckMetaValidationResponse = DBSMarkingDetailsResponse;

/**
 * Response from {@link OrdersDbsModule.getMarkingDetails} (POST .../meta/details).
 * WB reports a decision for each marking identifier, including pending checks.
 * @since 7.1.0
 */
export interface DBSMarkingDetailsResponse {
  requestId: string;
  orders: {
    orderId: number;
    isError: boolean;
    errors?: { code?: number; detail?: string }[];
    metaDetails: {
      key: string;
      value: string | null;
      /** WB decision for this key, e.g. pending, required or imeiMaySell. */
      decision: string;
    }[];
  }[];
}

/**
 * Response item for bulk status change operations
 */
export interface StatusSetResponse {
  /** Order ID */
  orderId?: number;
  /** Whether an error occurred */
  isError?: boolean;
  /** Array of errors (if isError is true) */
  errors?: {
    /** Error code */
    code?: number;
    /** Error description */
    detail?: string;
    /**
     * Per-order metadata validation details. Present when `code === 409`
     * and the failure is `MetaValidationFail` (since v3.11.0 — WB API 2026-05-06).
     * Use this to identify which orders need metadata fixes before retrying deliver.
     */
    metaDetails?: MetaValidationDetail[];
  }[];
}

/**
 * Request item for receive/reject operations requiring confirmation code
 */
export interface OrderCodeRequest {
  /** Order ID */
  orderId: number;
  /** Confirmation code (displayed to customer on WB site/app) */
  code: string;
}

/**
 * B2B buyer information result
 */
export interface B2BInfoResult {
  /** Order ID */
  orderId?: number;
  /** Whether an error occurred */
  isError?: boolean;
  /** B2B buyer data (present if isError is false) */
  data?: {
    /** Organization name */
    orgName?: string;
    /** INN (Tax ID) */
    inn?: string;
    /** KPP (may be empty for individual entrepreneurs) */
    kpp?: string;
  };
  /** Array of errors (present if isError is true) */
  errors?: {
    /** Error code */
    code?: number;
    /** Error description */
    detail?: string;
  }[];
}

// ============================================================================
// Metadata Types
// ============================================================================

/**
 * Metadata key types
 */
export type DBSMetadataKey = 'imei' | 'uin' | 'gtin' | 'sgtin' | 'customsDeclaration';

/**
 * Order metadata structure
 */
export interface DBSOrderMeta {
  /** IMEI metadata (15-digit string) */
  imei?: { value?: string };
  /** UIN metadata */
  uin?: { value?: string };
  /** GTIN metadata */
  gtin?: { value?: string };
  /** SGTIN (marking codes) metadata */
  sgtin?: { value?: string[] };
  /** Customs declaration metadata */
  customsDeclaration?: { value?: string };
}

// ============================================================================
// Request/Response Types
// ============================================================================

/**
 * Response from getNewOrders
 */
export interface GetNewOrdersResponse {
  /** List of new orders */
  orders?: DBSOrderNew[];
}

/**
 * Parameters for getOrders
 */
export interface GetOrdersParams {
  /** Number of orders to return (1-1000) */
  limit: number;
  /** Pagination cursor (0 for first request) */
  next: number;
  /** Start date as Unix timestamp in SECONDS (WB rejects JS milliseconds) */
  dateFrom: number;
  /** End date as Unix timestamp in SECONDS (WB rejects JS milliseconds) */
  dateTo: number;
}

/**
 * Response from getOrders
 */
export interface GetOrdersResponse {
  /** Next pagination cursor (0 if no more data) */
  next?: number;
  /** List of completed orders */
  orders?: DBSOrder[];
}

/**
 * Response from getClientInfo
 */
export interface GetClientInfoResponse {
  /** List of customer information, or `null` when WB returns no order collection. */
  orders?: DBSClientInfo[] | null;
}

/**
 * Response from bulk status info endpoint
 */
export interface GetStatusInfoResponse {
  /** List of order statuses */
  orders?: DBSOrderStatusBulk[];
}

/**
 * Response from bulk status change operations
 */
export interface BulkStatusChangeResponse {
  /** Unique request ID */
  requestId?: string;
  /** Results for each order */
  results?: StatusSetResponse[];
}

/**
 * Response from B2B info endpoint
 */
export interface GetB2BInfoResponse {
  /** Unique request ID */
  requestId?: string;
  /** Results for each order */
  results?: B2BInfoResult[];
}

/**
 * Response from getOrderMeta
 */
export interface GetOrderMetaResponse {
  /** Metadata structure */
  meta?: DBSOrderMeta;
}

// ============================================================================
// ============================================================================
// Info Endpoint Types (EPIC 26)
// ============================================================================

/**
 * Request body for getGroupsInfo
 * Used to query order group information
 */
export interface OrderGroupsRequest {
  /** Array of order IDs to query groups for */
  orders: number[];
}

/**
 * A single order group containing related orders
 */
export interface OrderGroup {
  /** Group ID */
  id: number;
  /** Order IDs in this group */
  orders: number[];
  /** Group name */
  name: string;
}

/**
 * Response from getGroupsInfo
 */
export interface OrderGroupsResponse {
  /** List of order groups */
  groups: OrderGroup[];
}

/**
 * Request body for getDeliveryDates
 * Used to query delivery date information for orders
 */
export interface DeliveryDatesRequest {
  /** Array of order IDs to query delivery dates for */
  orders: number[];
}

/**
 * Delivery date information for a single order
 */
export interface DeliveryDateInfo {
  /** Order ID */
  orderId: number;
  /** Planned delivery date (ISO 8601) */
  deliveryDate: string;
  /** Maximum allowed delivery date (ISO 8601) */
  maxDeliveryDate: string;
}

/**
 * Response from getDeliveryDates
 */
export interface DeliveryDatesInfoResponse {
  /** List of delivery date information per order */
  orders: DeliveryDateInfo[];
}

// ============================================================================
// Bulk Metadata Types (EPIC 26)
// ============================================================================

/**
 * Public input for {@link OrdersDbsModule.getMarkingDetails} and the legacy checkMetaValidation.
 */
export interface GetMetaBulkRequest {
  /** Array of order IDs to get metadata for */
  orders: number[];
}

/**
 * Request body for deleteMetaBulk
 */
export interface DeleteMetaBulkRequest {
  /** Array of order IDs to delete metadata from */
  orders: number[];
  /** Metadata key to delete */
  key: string;
}

/**
 * WB api.StatusSetResponses for deleteMetaBulk and all five bulk marking setters.
 * Check each requested order ID for an explicit isError === false before proceeding.
 * Returned by all six methods since 8.x. The 7.x methods forward the same body
 * despite their legacy declarations.
 * @since 7.1.0
 */
export interface DBSBulkMetaWireResponse {
  requestId: string;
  results: {
    orderId: number;
    isError: boolean;
    errors?: { code: number; detail: string }[];
  }[];
}

/**
 * Legacy 7.x deleteMetaBulk declaration. WB never returns this shape.
 * @deprecated Since 8.x deleteMetaBulk returns {@link DBSBulkMetaWireResponse}.
 */
export interface DeleteMetaBulkResponse {
  /** Results for each order */
  orders: { orderId: number; success: boolean; error?: string }[];
}

/**
 * Request body for setSgtinBulk
 */
export interface SetSgtinBulkRequest {
  /** Array of orders with SGTIN codes to set */
  orders: { orderId: number; sgtins: string[] }[];
}

/**
 * Request body for setUinBulk
 */
export interface SetUinBulkRequest {
  /** Array of orders with UIN codes to set */
  orders: { orderId: number; uin: string }[];
}

/**
 * Request body for setImeiBulk
 */
export interface SetImeiBulkRequest {
  /** Array of orders with IMEI codes to set */
  orders: { orderId: number; imei: string }[];
}

/**
 * Request body for setGtinBulk
 */
export interface SetGtinBulkRequest {
  /** Array of orders with GTIN codes to set */
  orders: { orderId: number; gtin: string }[];
}

/**
 * Request body for setCustomsDeclarationBulk
 */
export interface SetCustomsDeclarationBulkRequest {
  /** Array of orders with customs declaration numbers to set */
  orders: {
    orderId: number;
    customsDeclaration: string;
    /** Country of origin code (numeric, Russian classifier of countries https://esnsi.gosuslugi.ru/classifiers/16269). REQUIRED for B2B orders since 2026-07-08. */
    originCountryCode?: number;
  }[];
}

/**
 * Result item for a single order in bulk metadata set response
 */
export interface BulkMetaResultItem {
  /** Order ID */
  orderId: number;
  /** Whether the operation succeeded */
  success: boolean;
  /** Error message if failed */
  error?: string;
}

/**
 * Error detail for a single order in bulk metadata operations
 */
export interface BulkMetaError {
  /** Order ID that caused the error */
  orderId: number;
  /** Error message */
  message: string;
  /** Error code */
  code: string;
}

/**
 * Legacy 7.x declaration for the five bulk marking setters, including customs.
 * WB never returns this shape.
 * @deprecated Since 8.x the setters return {@link DBSBulkMetaWireResponse}.
 */
export interface SetMetaBulkResponse {
  /** Results for each order */
  orders: BulkMetaResultItem[];
  /** Additional errors if any */
  errors?: BulkMetaError[];
}

// ============================================================================
// Error Types
// ============================================================================

/**
 * API Error response
 */
export interface DBSError {
  /** Error code */
  code?: string;
  /** Error message */
  message?: string;
}

/**
 * Detailed error response for bulk operations
 */
export interface DBSBulkErrorResponse {
  /** Error details */
  detail?: Record<string, unknown>;
  /** Internal WB service ID */
  origin?: string;
  /** Unique request ID */
  requestId?: string;
  /** Error title */
  title?: string;
}

/**
 * Sticker types for DBS assembly orders.
 *
 * These mirror the orders-fbs `Sticker*` types (StickerType, StickerParams,
 * StickerRequest, StickerItem, StickerResponse). They are duplicated here to
 * keep the DBS module self-contained — no cross-module type imports is the
 * established convention in this codebase. Verify field-level details against
 * the live orders-dbs spec (task-166).
 */

/** Output format for an assembly-order sticker. */
export type StickerType = 'svg' | 'zplv' | 'zplh' | 'png';

/** Query parameters for sticker format and dimensions. */
export interface StickerParams {
  /** Output format */
  type: StickerType;
  /** Sticker width in mm (58 or 40) */
  width: number;
  /** Sticker height in mm (40 or 30) */
  height: number;
  /** Index signature for compatibility with Record<string, unknown> */
  [key: string]: unknown;
}

/** Request body for retrieving DBS order stickers (max 100 order IDs). */
export interface StickerRequest {
  /** List of order IDs (max 100) */
  orders?: number[];
}

/** Individual DBS sticker data item. */
export interface StickerItem {
  /** Order ID */
  orderId?: number;
  /** Sticker part A value */
  partA?: string;
  /** Sticker part B value */
  partB?: string;
  /** Encoded barcode value */
  barcode?: string;
  /** Base64-encoded sticker file */
  file?: string;
}

/** Response containing DBS order stickers. */
export interface StickerResponse {
  /** List of sticker data */
  stickers?: StickerItem[];
}

// ============================================================================
// Final-Price Types (task-203, WB news 2026-09)
// POST /api/marketplace/v3/dbs/orders/final-price
// ============================================================================

/** Request body for {@link OrdersDbsModule.getOrdersFinalPrice}. */
export interface OrdersFinalPriceRequest {
  /** Assembly order IDs to get prices for. */
  orders?: number[];
}

/**
 * Seller prices and buyer-payable sums for one assembly order.
 *
 * All amounts are multiplied by 100 (kopecks etc.). For calculations use
 * `originalFinalPrice` / `convertedOriginalFinalPrice` — the seller prices
 * (`originalPrice` / `convertedOriginalPrice`) exclude discounts, while the
 * final prices include ALL discounts and cashback.
 *
 * @since 4.4.0
 */
export interface FinalPriceData {
  /** Seller price in the currency of sale, excluding discounts, multiplied by 100. */
  originalPrice?: number;
  /** Seller price in the currency of the seller country, excluding discounts, multiplied by 100. */
  convertedOriginalPrice?: number;
  /** Sum charged to the buyer in the currency of sale including all discounts and cashback, multiplied by 100. Informational. */
  originalFinalPrice?: number;
  /** Sum charged to the buyer in the currency of the seller country including all discounts and cashback, multiplied by 100. Informational. */
  convertedOriginalFinalPrice?: number;
  /** Sale currency code (ISO 4217 numeric, e.g. `643` for RUB). */
  currencyCode?: number;
  /** Currency code of the seller country (ISO 4217 numeric). */
  convertedCurrencyCode?: number;
}

/**
 * Per-order error from {@link OrdersDbsModule.getOrdersFinalPrice}.
 * Known values: `404`/`NotFound`, `400`/`StatusMismatch`,
 * `422`/`PriceNotCalculated` (orders created before 23.07.2026).
 *
 * @since 4.4.0
 */
export interface FinalPriceError {
  /** Error code: `404` (NotFound), `400` (StatusMismatch), `422` (PriceNotCalculated). */
  code: number;
  /** Error description: `NotFound`, `StatusMismatch`, or `PriceNotCalculated`. */
  detail: string;
}

/**
 * Per-order result in the final-price response.
 *
 * The DBS schema (`api.OrderFinalPriceResult` in `wildberries_api_doc/04-orders-dbs/_schemas.yaml`)
 * makes `data` optional and disallows `null`.
 *
 * - If `isError` is true or `errors` is non-empty, the order failed even if `data` is absent.
 * - Only when a successful result omits `data`, use that order's `finalPrice`/
 *   `convertedFinalPrice` from `getNewOrders()` or `getOrders()`.
 * - `data: {}` means generation is pending. Retry later (up to about a minute).
 * - Treat a missing result or explicit `data: null` as incomplete.
 *
 * @since 4.4.0
 */
export interface OrderFinalPriceResult {
  /** Assembly order ID. */
  orderId: number;
  /** Seller prices and buyer-payable sums (see {@link FinalPriceData}). */
  data?: FinalPriceData;
  /** Error details (present when the order failed). */
  errors?: FinalPriceError[];
  /** Whether any errors occurred for this order. */
  isError?: boolean;
}

/** Response from {@link OrdersDbsModule.getOrdersFinalPrice}. @since 4.4.0 */
export interface OrdersFinalPriceResponse {
  /** Unique request ID. */
  requestId: string;
  /** Results for each requested order. */
  results: OrderFinalPriceResult[];
}

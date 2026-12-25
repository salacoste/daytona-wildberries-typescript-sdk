/**
 * Orders DBS Module - Delivery by Seller
 * Hand-maintained against: wildberries_api_doc/04-orders-dbs.yaml
 *
 * Provides methods for managing DBS (Delivery by Seller) orders where
 * sellers handle both storage AND delivery directly to customers.
 *
 * Key DBS Characteristics:
 * - Direct Delivery: Seller delivers to customer's address (not pickup points)
 * - Customer Contact: Access to customer phone and full address with coordinates
 * - Delivery Windows: Specific delivery date/time windows (dTimeFrom, dTimeTo)
 * - Required Metadata: Orders may require IMEI, UIN, GTIN, SGTIN, or customs declarations
 *
 * @module orders-dbs
 */

import { BaseClient } from '../../client/base-client';
import { ValidationError } from '../../errors';
import type {
  GetNewOrdersResponse,
  GetOrdersParams,
  GetOrdersResponse,
  GetClientInfoResponse,
  GetB2BInfoResponse,
  GetStatusInfoResponse,
  BulkStatusChangeResponse,
  OrderCodeRequest,
  OrderGroupsRequest,
  OrderGroupsResponse,
  DeliveryDatesRequest,
  DeliveryDatesInfoResponse,
  GetMetaBulkRequest,
  DeleteMetaBulkRequest,
  DeleteMetaBulkResponse,
  SetSgtinBulkRequest,
  SetUinBulkRequest,
  SetImeiBulkRequest,
  SetGtinBulkRequest,
  SetCustomsDeclarationBulkRequest,
  SetMetaBulkResponse,
  DBSCheckMetaValidationResponse,
  DBSMarkingDetailsResponse,
  StickerParams,
  StickerRequest,
  StickerResponse,
  OrdersFinalPriceRequest,
  OrdersFinalPriceResponse,
  CreateTestDbsOrdersRequest,
} from '../../types/orders-dbs.types';

/** Base URL for DBS API endpoints */
const BASE_URL = 'https://marketplace-api.wildberries.ru';

/** Fixed WB sandbox URL for creating test DBS assembly orders. */
const SANDBOX_CREATE_TEST_ORDERS_URL =
  'https://marketplace-api-sandbox.wildberries.ru/api/v3/test/dbs/orders/make';

/** Maximum date range in seconds (30 days) */
const MAX_DATE_RANGE_SECONDS = 30 * 24 * 60 * 60;

/**
 * Orders DBS Module for managing Delivery by Seller orders
 *
 * DBS (Delivery by Seller) is a fulfillment model where sellers handle
 * both storage AND delivery directly to customers. Unlike FBS (where WB
 * delivers to pickup points) or FBW (where WB stores and delivers),
 * DBS gives sellers full control over the delivery process.
 *
 * @example
 * ```typescript
 * const sdk = new WildberriesSDK({ apiKey: 'your-api-key' });
 *
 * // Get new orders awaiting processing
 * const newOrders = await sdk.ordersDBS.getNewOrders();
 *
 * // Get customer contact info for delivery coordination
 * const clientInfo = await sdk.ordersDBS.getClientInfo([123456]);
 * ```
 */
export class OrdersDbsModule {
  constructor(private client: BaseClient) {}

  /**
   * Create DBS assembly orders in the WB test environment.
   *
   * This method always targets the fixed WB sandbox host. Use it from a
   * separate SDK instance initialized with a token that has the Test scope and
   * `tokenType: 'test'`. It never routes through production base URLs.
   *
   * The official rendered request contract allows one through ten orders,
   * shows `amount` as an integer no greater than 10, and documents `dbs` as the
   * omission default for `deliveryType`. The SDK preserves omission and does
   * not inject either a delivery type or an address.
   *
   * Rate limit: 1 request/second (60 requests/minute), burst 1.
   *
   * @param request - Test orders and optional delivery model/address
   * @returns Promise resolving after the documented 204 response
   * @throws {ValidationError} When the request has fewer than 1 or more than 10 orders,
   * or when an amount is not an integer or exceeds the displayed maximum of 10
   * @throws {AuthenticationError} When the Test-scope token is invalid
   * @throws {RateLimitError} When the sandbox rate limit is exceeded
   * @throws {NetworkError} When the sandbox request fails
   * @see {@link https://dev.wildberries.ru/en/docs/openapi-other/sandbox-environment#tag/marketplaceDbs/operation/postV3TestDbsOrdersMake}
   *
   * @example
   * ```typescript
   * const sandbox = new WildberriesSDK({
   *   apiKey: 'caller-provided-test-scope-token',
   *   tokenType: 'test',
   * });
   *
   * await sandbox.ordersDBS.createTestOrders({
   *   orders: [{ sku: '4600000000001', amount: 1 }],
   *   deliveryType: 'dbsPickupPoint',
   * });
   * ```
   */
  async createTestOrders(request: CreateTestDbsOrdersRequest): Promise<void> {
    if (request.orders.length < 1 || request.orders.length > 10) {
      throw new ValidationError('orders array must contain between 1 and 10 items');
    }

    for (const order of request.orders) {
      if (!Number.isInteger(order.amount)) {
        throw new ValidationError('amount must be an integer');
      }
      if (order.amount > 10) {
        throw new ValidationError('amount cannot exceed 10');
      }
    }

    await this.client.post(SANDBOX_CREATE_TEST_ORDERS_URL, request, {
      rateLimitKey: 'sandbox-dbs.createTestOrders',
      operationKey: 'ordersDBS.createTestOrders',
    });
  }

  /**
   * Get list of new DBS assembly tasks
   *
   * Returns all new orders awaiting processing. Each order includes:
   * - Customer address with GPS coordinates for delivery routing
   * - Delivery window (ddate, dTimeFrom, dTimeTo)
   * - requiredMeta indicating which metadata must be added before shipping
   *
   * Rate limit: 300 requests/min, 200ms interval, 20 burst
   *
   * @returns Promise resolving to list of new DBS orders
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails
   *
   * @see {@link https://dev.wildberries.ru/openapi/orders-dbs#tag/Sborochnye-zadaniya-DBS/paths/~1api~1v3~1dbs~1orders~1new/get}
   *
   * @example
   * ```typescript
   * const { orders } = await sdk.ordersDBS.getNewOrders();
   * // Count orders without exposing addresses or delivery times.
   * const newOrderCount = orders?.length;
   * ```
   */
  async getNewOrders(): Promise<GetNewOrdersResponse> {
    return this.client.get<GetNewOrdersResponse>(`${BASE_URL}/api/v3/dbs/orders/new`, {
      rateLimitKey: 'orders-dbs.getNewOrders',
    });
  }

  /**
   * Get completed DBS orders with pagination and date filtering
   *
   * Returns orders that have been completed (delivered) or cancelled.
   * Maximum 30 calendar days per request.
   *
   * Rate limit: 300 requests/min, 200ms interval, 20 burst
   *
   * @param params - Query parameters for filtering and pagination
   * @param params.limit - Number of orders to return (1-1000)
   * @param params.next - Pagination cursor (0 for first request)
   * @param params.dateFrom - Start date as Unix timestamp in SECONDS (not JS ms — use `Math.floor(Date.now()/1000)`)
   * @param params.dateTo - End date as Unix timestamp in SECONDS (not JS ms — use `Math.floor(Date.now()/1000)`)
   * @returns Promise resolving to orders and next pagination cursor
   * @throws {ValidationError} When parameters are invalid (limit out of range, date range > 30 days)
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails
   *
   * @see {@link https://dev.wildberries.ru/openapi/orders-dbs#tag/Zakazy-DBS/paths/~1api~1v3~1dbs~1orders/get}
   *
   * @example
   * ```typescript
   * // Get orders from last 7 days with pagination
   * const now = Math.floor(Date.now() / 1000);
   * const weekAgo = now - 7 * 24 * 60 * 60;
   *
   * let next = 0;
   * do {
   *   const result = await sdk.ordersDBS.getOrders({
   *     limit: 100,
   *     next,
   *     dateFrom: weekAgo,
   *     dateTo: now
   *   });
   *
   *   console.log(`Fetched ${result.orders?.length ?? 0} orders`);
   *   next = result.next ?? 0;
   * } while (next > 0);
   * ```
   */
  async getOrders(params: GetOrdersParams): Promise<GetOrdersResponse> {
    // Validate limit range
    if (params.limit < 1 || params.limit > 1000) {
      throw new ValidationError('limit must be between 1 and 1000');
    }

    // Validate next cursor
    if (params.next < 0) {
      throw new ValidationError('next must be >= 0');
    }

    // Validate date range (max 30 days)
    const dateRange = params.dateTo - params.dateFrom;
    if (dateRange > MAX_DATE_RANGE_SECONDS) {
      throw new ValidationError('Date range cannot exceed 30 calendar days');
    }

    if (dateRange < 0) {
      throw new ValidationError('dateFrom must be less than or equal to dateTo');
    }

    return this.client.get<GetOrdersResponse>(`${BASE_URL}/api/v3/dbs/orders`, {
      params: {
        limit: params.limit,
        next: params.next,
        dateFrom: params.dateFrom,
        dateTo: params.dateTo,
      },
      rateLimitKey: 'orders-dbs.getOrders',
    });
  }

  /**
   * Get customer contact information for DBS orders
   *
   * Returns customer name, phone number, and additional contact codes.
   * Use this to contact customers for delivery coordination.
   *
   * Rate limit: 300 requests/min, 200ms interval, 20 burst
   *
   * @param orderIds - Array of order IDs to get client info for
   * @returns Promise resolving to customer contact information
   * @throws {ValidationError} When orderIds array is empty
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {NotFoundError} When order not found (404)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails
   *
   * @see {@link https://dev.wildberries.ru/openapi/orders-dbs#tag/Zakazy-DBS/paths/~1api~1v3~1dbs~1orders~1client/post}
   *
   * @example
   * ```typescript
   * const { orders } = await sdk.ordersDBS.getClientInfo([123456, 234567]);
   * // Keep buyer contact details in the delivery workflow.
   * const contactRecordCount = orders?.length ?? 0;
   * ```
   */
  async getClientInfo(orderIds: number[]): Promise<GetClientInfoResponse> {
    // Validate orderIds array
    if (orderIds.length === 0) {
      throw new ValidationError('orderIds array cannot be empty');
    }

    return this.client.post<GetClientInfoResponse>(
      `${BASE_URL}/api/v3/dbs/orders/client`,
      { orders: orderIds },
      { rateLimitKey: 'orders-dbs.getClientInfo' }
    );
  }

  /**
   * Get B2B buyer information for DBS orders
   *
   * Returns B2B buyer details (organization name, INN, KPP) for orders
   * placed by business customers. For B2C orders, returns an error
   * indicating the order is not a B2B order.
   *
   * Note: Individual Entrepreneurs (IP) may have empty KPP field
   * and a 12-digit INN instead of 10-digit INN for legal entities.
   *
   * Rate limit: 300 requests/min, 200ms interval, 20 burst
   *
   * @param orderIds - Array of order IDs to get B2B info for (1-1000 items)
   * @returns Promise resolving to B2B buyer information for each order
   * @throws {ValidationError} When orderIds array is empty or exceeds 1000 items
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails
   *
   * @see {@link https://dev.wildberries.ru/openapi/orders-dbs#tag/B2B}
   *
   * @example
   * ```typescript
   * const { results = [] } = await sdk.ordersDBS.getB2BInfo([123456, 234567]);
   * // Count orders with buyer details without logging identifiers or tax information.
   * const b2bOrderCount = results.filter(({ isError, data }) => !isError && data).length;
   * ```
   */
  async getB2BInfo(orderIds: number[]): Promise<GetB2BInfoResponse> {
    // Validate orderIds array is not empty
    if (orderIds.length === 0) {
      throw new ValidationError('orderIds array cannot be empty');
    }

    // Validate orderIds array does not exceed maximum
    if (orderIds.length > 1000) {
      throw new ValidationError('orderIds array cannot exceed 1000 items');
    }

    return this.client.post<GetB2BInfoResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/b2b/info`,
      { ordersIds: orderIds },
      { rateLimitKey: 'orders-dbs.getB2BInfo' }
    );
  }

  // ==========================================================================
  // New Info Endpoints (Story 26.1)
  // ==========================================================================

  /**
   * Get paid delivery group information
   *
   * Rate limit: 300 requests/min, 200ms interval, 20 burst (409×10 penalty)
   *
   * @param request - Request with order IDs
   * @returns Promise resolving to order group information
   *
   * @example
   * ```typescript
   * const groups = await sdk.ordersDBS.getGroupsInfo({ orders: [123456] });
   * ```
   */
  async getGroupsInfo(request: OrderGroupsRequest): Promise<OrderGroupsResponse> {
    return this.client.post<OrderGroupsResponse>(`${BASE_URL}/api/v3/dbs/groups/info`, request, {
      rateLimitKey: 'orders-dbs.getGroupsInfo',
    });
  }

  /**
   * Get delivery dates for DBS orders
   *
   * Rate limit: 300 requests/min, 200ms interval, 20 burst (409×10 penalty)
   *
   * @param request - Request with order IDs
   * @returns Promise resolving to delivery date information
   *
   * @example
   * ```typescript
   * const dates = await sdk.ordersDBS.getDeliveryDates({ orders: [123456] });
   * ```
   */
  async getDeliveryDates(request: DeliveryDatesRequest): Promise<DeliveryDatesInfoResponse> {
    return this.client.post<DeliveryDatesInfoResponse>(
      `${BASE_URL}/api/v3/dbs/orders/delivery-date`,
      request,
      { rateLimitKey: 'orders-dbs.getDeliveryDates' }
    );
  }

  // ==========================================================================
  // Bulk Metadata Endpoints (Story 26.2) - Replace deprecated single-order methods
  // ==========================================================================

  /**
   * Delete metadata for multiple orders (bulk)
   *
   * Replaces the deprecated single-order deleteMeta() method.
   * Shares the 150/min budget with both marking reads on this client. Each HTTP 4XX costs 10.
   *
   * @param request - Request with order IDs and metadata key to delete
   * @returns Unmodified WB body (DBSBulkMetaWireResponse). The 7.x signature is legacy.
   *   Check results[].isError for every requested order before continuing.
   *
   * @example
   * ```typescript
   * const result = await sdk.ordersDBS.deleteMetaBulk({ orders: [123456], key: 'imei' });
   * ```
   */
  async deleteMetaBulk(request: DeleteMetaBulkRequest): Promise<DeleteMetaBulkResponse> {
    return this.client.post<DeleteMetaBulkResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/delete`,
      { key: request.key, orderIds: request.orders },
      { rateLimitKey: 'orders-dbs.deleteMetaBulk' }
    );
  }

  /**
   * Set SGTIN codes for multiple orders (bulk)
   *
   * Replaces the deprecated single-order setSgtin() method.
   * Rate limit: 500 requests/min, 120ms interval, 20 burst
   *
   * @param request - Request with order SGTIN data
   * @returns Unmodified WB body (DBSBulkMetaWireResponse). The 7.x signature is legacy.
   *   Check results[].isError for every requested order before continuing.
   *
   * @example
   * ```typescript
   * const result = await sdk.ordersDBS.setSgtinBulk({
   *   orders: [{ orderId: 123456, sgtins: ['1234567890123456'] }]
   * });
   * ```
   */
  async setSgtinBulk(request: SetSgtinBulkRequest): Promise<SetMetaBulkResponse> {
    return this.client.post<SetMetaBulkResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/sgtin`,
      request,
      { rateLimitKey: 'orders-dbs.setSgtinBulk' }
    );
  }

  /**
   * Set UIN codes for multiple orders (bulk)
   *
   * Replaces the deprecated single-order setUin() method.
   * Rate limit: 500 requests/min, 120ms interval, 20 burst
   *
   * @param request - Request with order UIN data
   * @returns Unmodified WB body (DBSBulkMetaWireResponse). The 7.x signature is legacy.
   *   Check results[].isError for every requested order before continuing.
   *
   * @example
   * ```typescript
   * const result = await sdk.ordersDBS.setUinBulk({
   *   orders: [{ orderId: 123456, uin: '1234567890123456' }]
   * });
   * ```
   */
  async setUinBulk(request: SetUinBulkRequest): Promise<SetMetaBulkResponse> {
    return this.client.post<SetMetaBulkResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/uin`,
      request,
      { rateLimitKey: 'orders-dbs.setUinBulk' }
    );
  }

  /**
   * Set IMEI codes for multiple orders (bulk)
   *
   * Replaces the deprecated single-order setImei() method.
   * Rate limit: 500 requests/min, 120ms interval, 20 burst
   *
   * @param request - Request with order IMEI data
   * @returns Unmodified WB body (DBSBulkMetaWireResponse). The 7.x signature is legacy.
   *   Check results[].isError for every requested order before continuing.
   *
   * @example
   * ```typescript
   * const result = await sdk.ordersDBS.setImeiBulk({
   *   orders: [{ orderId: 123456, imei: '123456789012345' }]
   * });
   * ```
   */
  async setImeiBulk(request: SetImeiBulkRequest): Promise<SetMetaBulkResponse> {
    return this.client.post<SetMetaBulkResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/imei`,
      request,
      { rateLimitKey: 'orders-dbs.setImeiBulk' }
    );
  }

  /**
   * Set GTIN codes for multiple orders (bulk)
   *
   * Replaces the deprecated single-order setGtin() method.
   * Rate limit: 500 requests/min, 120ms interval, 20 burst
   *
   * @param request - Request with order GTIN data
   * @returns Unmodified WB body (DBSBulkMetaWireResponse). The 7.x signature is legacy.
   *   Check results[].isError for every requested order before continuing.
   *
   * @example
   * ```typescript
   * const result = await sdk.ordersDBS.setGtinBulk({
   *   orders: [{ orderId: 123456, gtin: '1234567890123' }]
   * });
   * ```
   */
  async setGtinBulk(request: SetGtinBulkRequest): Promise<SetMetaBulkResponse> {
    return this.client.post<SetMetaBulkResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/gtin`,
      request,
      { rateLimitKey: 'orders-dbs.setGtinBulk' }
    );
  }

  /**
   * Set customs declaration for multiple orders (bulk)
   *
   * Replaces the deprecated single-order setCustomsDeclaration() method.
   * Rate limit: 500 requests/min, 120ms interval, 20 burst
   *
   * @param request - Request with order customs declaration data
   * @returns Unmodified WB body (DBSBulkMetaWireResponse). The 7.x signature is legacy.
   *   Check results[].isError even on HTTP 200. InvalidOriginCountryCode is a row error detail.
   *
   * **B2B requirement (since 2026-07-08):** B2B orders MUST include `originCountryCode` (numeric
   * country code, Russian classifier of countries). Without it the declaration cannot be linked.
   *
   * @example
   * ```typescript
   * const result = await sdk.ordersDBS.setCustomsDeclarationBulk({
   *   orders: [{ orderId: 123456, customsDeclaration: 'CD-123456789', originCountryCode: 643 }]
   * });
   * ```
   */
  async setCustomsDeclarationBulk(
    request: SetCustomsDeclarationBulkRequest
  ): Promise<SetMetaBulkResponse> {
    return this.client.post<SetMetaBulkResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/customs-declaration`,
      request,
      { rateLimitKey: 'orders-dbs.setCustomsDeclarationBulk' }
    );
  }

  // ==========================================================================
  // Bulk Status Management Methods (Story 12.2)
  // ==========================================================================

  /**
   * Get status information for multiple DBS orders (bulk)
   *
   * Retrieves the current status and tracking information for up to 1000 orders
   * in a single request. This is more efficient than individual status queries
   * for batch processing scenarios.
   *
   * Rate limit: 300 requests/min, 200ms interval, 20 burst
   *
   * @param orderIds - Array of order IDs to get status for (1-1000 items)
   * @returns Promise resolving to status information for each order
   * @throws {ValidationError} When orderIds array is empty or exceeds 1000 items
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails
   *
   * @see {@link https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS}
   *
   * @example
   * ```typescript
   * async function summarizeStatuses(orderIds: number[]) {
   *   if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
   *   const { orders: items = [] } = await sdk.ordersDBS.getStatusesBulk(orderIds);
   *   const byId = new Map(items.map(item => [item.orderId, item]));
   *   if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
   *   const counts = { available: 0, failed: 0, incomplete: 0 };
   *   for (const orderId of orderIds) {
   *     const item = byId.get(orderId);
   *     if (item && item.errors?.length) counts.failed++;
   *     else if (item && item.wbStatus && item.supplierStatus) counts.available++;
   *     else counts.incomplete++;
   *   }
   *   return counts;
   * }
   * ```
   */
  async getStatusesBulk(orderIds: number[]): Promise<GetStatusInfoResponse> {
    if (orderIds.length === 0) {
      throw new ValidationError('orderIds array cannot be empty');
    }
    if (orderIds.length > 1000) {
      throw new ValidationError('orderIds array cannot exceed 1000 items');
    }
    return this.client.post<GetStatusInfoResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/status/info`,
      { ordersIds: orderIds },
      { rateLimitKey: 'orders-dbs.getStatusesBulk' }
    );
  }

  /**
   * Confirm multiple DBS orders for assembly (bulk)
   *
   * Moves up to 1000 orders from "new" to "confirmed" status in a single request.
   * This indicates the seller has acknowledged the orders and will begin
   * preparing them for delivery.
   *
   * Rate limit: 60 requests/min, 1s interval, 10 burst
   *
   * @param orderIds - Array of order IDs to confirm (1-1000 items)
   * @returns Promise resolving to confirmation results for each order
   * @throws {ValidationError} When orderIds array is empty or exceeds 1000 items
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails
   *
   * @see {@link https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS}
   *
   * @example
   * ```typescript
   * async function confirmOrders(orderIds: number[]) {
   *   if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
   *   const { results: items = [] } = await sdk.ordersDBS.confirmBulk(orderIds);
   *   const byId = new Map(items.map(item => [item.orderId, item]));
   *   if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
   *   const counts = { confirmed: 0, failed: 0, unverified: 0 };
   *   for (const orderId of orderIds) {
   *     const item = byId.get(orderId);
   *     if (item && (item.isError || item.errors?.length)) counts.failed++;
   *     else if (item?.isError === false) counts.confirmed++;
   *     else counts.unverified++;
   *   }
   *   return counts;
   * }
   * ```
   */
  async confirmBulk(orderIds: number[]): Promise<BulkStatusChangeResponse> {
    if (orderIds.length === 0) {
      throw new ValidationError('orderIds array cannot be empty');
    }
    if (orderIds.length > 1000) {
      throw new ValidationError('orderIds array cannot exceed 1000 items');
    }
    return this.client.post<BulkStatusChangeResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/status/confirm`,
      { ordersIds: orderIds },
      { rateLimitKey: 'orders-dbs.confirmBulk' }
    );
  }

  /**
   * Mark multiple DBS orders as delivered (bulk)
   *
   * Moves up to 1000 orders to "delivered" status in a single request.
   * Use this when the seller has handed over the packages for delivery
   * to the customer. This triggers the delivery tracking process.
   *
   * **Important:** Orders requiring IMEI must have it attached before calling this method.
   * Check `requiredMeta` array in `getNewOrders()` response — if it contains `"imei"`,
   * call `setImei()` first. Otherwise this method returns 409 with `"detail":"ImeiIsNotFilled"`.
   *
   * Rate limit: 60 requests/min, 1s interval, 10 burst
   *
   * @param orderIds - Array of order IDs to mark as delivered (1-1000 items)
   * @returns Promise resolving to delivery status results for each order. When WB returns
   *   application-level 409 MetaValidationFail, it surfaces in `result.results[].errors[]`
   *   with `code === 409` and `detail === 'MetaValidationFail'`; check
   *   `result.results[].errors[].metaDetails[]` per-order before retrying. (since 3.11.0 — WB API 2026-05-06)
   * @throws {ValidationError} When orderIds array is empty or exceeds 1000 items
   * @throws {WBAPIError} 409 — ImeiIsNotFilled: mandatory IMEI not attached to order
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails
   *
   * @see {@link https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS}
   *
   * @example
   * ```typescript
   * async function deliverOrders(orderIds: number[]) {
   *   if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
   *   const { results: items = [] } = await sdk.ordersDBS.deliverBulk(orderIds);
   *   const byId = new Map(items.map(item => [item.orderId, item]));
   *   if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
   *   const counts = { dispatched: 0, failed: 0, unverified: 0 };
   *   for (const orderId of orderIds) {
   *     const item = byId.get(orderId);
   *     if (item && (item.isError || item.errors?.length)) counts.failed++;
   *     else if (item?.isError === false) counts.dispatched++;
   *     else counts.unverified++;
   *   }
   *   return counts;
   * }
   * ```
   */
  async deliverBulk(orderIds: number[]): Promise<BulkStatusChangeResponse> {
    if (orderIds.length === 0) {
      throw new ValidationError('orderIds array cannot be empty');
    }
    if (orderIds.length > 1000) {
      throw new ValidationError('orderIds array cannot exceed 1000 items');
    }
    return this.client.post<BulkStatusChangeResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/status/deliver`,
      { ordersIds: orderIds },
      { rateLimitKey: 'orders-dbs.deliverBulk' }
    );
  }

  /**
   * Confirm customer receipt for multiple DBS orders (bulk)
   *
   * Moves up to 1000 orders to "received" status in a single request.
   * Use this when the customer has received and accepted the delivery.
   * Requires the customer confirmation code for each order.
   *
   * Rate limit: 60 requests/min, 1s interval, 10 burst
   *
   * @param orders - Array of orders with IDs and customer confirmation codes (1-1000 items)
   * @returns Promise resolving to receive confirmation results for each order
   * @throws {ValidationError} When orders array is empty, exceeds 1000 items, contains invalid orderId, or missing code
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails
   *
   * @see {@link https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS}
   *
   * @example
   * ```typescript
   * async function receiveOrders(orders: { orderId: number; code: string }[]) {
   *   const orderIds = orders.map(order => order.orderId);
   *   if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
   *   const { results: items = [] } = await sdk.ordersDBS.receiveBulk(orders);
   *   const byId = new Map(items.map(item => [item.orderId, item]));
   *   if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
   *   const counts = { received: 0, failed: 0, unverified: 0 };
   *   for (const orderId of orderIds) {
   *     const item = byId.get(orderId);
   *     if (item && (item.isError || item.errors?.length)) counts.failed++;
   *     else if (item?.isError === false) counts.received++;
   *     else counts.unverified++;
   *   }
   *   return counts;
   * }
   * ```
   */
  async receiveBulk(orders: OrderCodeRequest[]): Promise<BulkStatusChangeResponse> {
    if (orders.length === 0) {
      throw new ValidationError('orders array cannot be empty');
    }
    if (orders.length > 1000) {
      throw new ValidationError('orders array cannot exceed 1000 items');
    }
    for (const order of orders) {
      if (order.orderId <= 0) {
        throw new ValidationError('orderId must be a positive number');
      }
      if (!order.code || order.code === '') {
        throw new ValidationError('code cannot be empty');
      }
    }
    return this.client.post<BulkStatusChangeResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/status/receive`,
      { orders },
      { rateLimitKey: 'orders-dbs.receiveBulk' }
    );
  }

  /**
   * Reject delivery for multiple DBS orders (bulk)
   *
   * Moves up to 1000 orders to "rejected" status in a single request.
   * Use this when the customer has refused to accept the delivery
   * (e.g., wrong product, damaged package, changed mind).
   * Requires the rejection code for each order.
   *
   * Rate limit: 60 requests/min, 1s interval, 10 burst
   *
   * @param orders - Array of orders with IDs and rejection codes (1-1000 items)
   * @returns Promise resolving to rejection results for each order
   * @throws {ValidationError} When orders array is empty, exceeds 1000 items, contains invalid orderId, or missing code
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails
   *
   * @see {@link https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS}
   *
   * @example
   * ```typescript
   * async function rejectOrders(orders: { orderId: number; code: string }[]) {
   *   const orderIds = orders.map(order => order.orderId);
   *   if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
   *   const { results: items = [] } = await sdk.ordersDBS.rejectBulk(orders);
   *   const byId = new Map(items.map(item => [item.orderId, item]));
   *   if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
   *   const counts = { rejected: 0, failed: 0, unverified: 0 };
   *   for (const orderId of orderIds) {
   *     const item = byId.get(orderId);
   *     if (item && (item.isError || item.errors?.length)) counts.failed++;
   *     else if (item?.isError === false) counts.rejected++;
   *     else counts.unverified++;
   *   }
   *   return counts;
   * }
   * ```
   */
  async rejectBulk(orders: OrderCodeRequest[]): Promise<BulkStatusChangeResponse> {
    if (orders.length === 0) {
      throw new ValidationError('orders array cannot be empty');
    }
    if (orders.length > 1000) {
      throw new ValidationError('orders array cannot exceed 1000 items');
    }
    for (const order of orders) {
      if (order.orderId <= 0) {
        throw new ValidationError('orderId must be a positive number');
      }
      if (!order.code || order.code === '') {
        throw new ValidationError('code cannot be empty');
      }
    }
    return this.client.post<BulkStatusChangeResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/status/reject`,
      { orders },
      { rateLimitKey: 'orders-dbs.rejectBulk' }
    );
  }

  /**
   * Cancel multiple DBS orders (bulk)
   *
   * Cancels up to 1000 orders in a single request. Use this when the seller
   * cannot fulfill the orders (e.g., out of stock, unable to deliver).
   * Orders can only be cancelled before they are delivered.
   *
   * Rate limit: 60 requests/min, 1s interval, 10 burst
   *
   * @param orderIds - Array of order IDs to cancel (1-1000 items)
   * @returns Promise resolving to cancellation results for each order
   * @throws {ValidationError} When orderIds array is empty or exceeds 1000 items
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails
   *
   * @see {@link https://dev.wildberries.ru/openapi/orders-dbs#tag/Status-DBS}
   *
   * @example
   * ```typescript
   * async function cancelOrders(orderIds: number[]) {
   *   if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
   *   const { results: items = [] } = await sdk.ordersDBS.cancelBulk(orderIds);
   *   const byId = new Map(items.map(item => [item.orderId, item]));
   *   if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
   *   const counts = { cancelled: 0, failed: 0, unverified: 0 };
   *   for (const orderId of orderIds) {
   *     const item = byId.get(orderId);
   *     if (item && (item.isError || item.errors?.length)) counts.failed++;
   *     else if (item?.isError === false) counts.cancelled++;
   *     else counts.unverified++;
   *   }
   *   return counts;
   * }
   * ```
   */
  async cancelBulk(orderIds: number[]): Promise<BulkStatusChangeResponse> {
    if (orderIds.length === 0) {
      throw new ValidationError('orderIds array cannot be empty');
    }
    if (orderIds.length > 1000) {
      throw new ValidationError('orderIds array cannot exceed 1000 items');
    }
    return this.client.post<BulkStatusChangeResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/status/cancel`,
      { ordersIds: orderIds },
      { rateLimitKey: 'orders-dbs.cancelBulk' }
    );
  }

  /**
   * Read DBS marking identifiers and WB decisions for each order.
   *
   * Same request, response, quota and retry policy as {@link getMarkingDetails}.
   * Check isError and optional errors before reviewing each key and decision.
   * Values may be null. Keep marking data out of logs. Review pending or unknown
   * decisions before any status change. In 7.x this method declared a top-level
   * `metaDetails` array; read `orders[].metaDetails` instead.
   *
   * @param request - 1–1000 DBS order IDs, sent as ordersIds
   * @returns Request ID and per-order marking details
   * @throws {ValidationError} When orders is empty or exceeds 1000 items
   * @since 3.16.0
   * @example
   * ```typescript
   * const { orders } = await sdk.ordersDBS.checkMetaValidation({ orders: [123456, 234567] });
   * const failed = orders.filter(order => order.isError || order.errors?.length);
   * ```
   */
  async checkMetaValidation(request: GetMetaBulkRequest): Promise<DBSCheckMetaValidationResponse> {
    return this.getMarkingDetails(request);
  }

  /**
   * Read DBS marking identifiers and WB decisions for each order.
   *
   * Check isError and optional errors before reviewing each key and decision.
   * Values may be null. Keep marking data out of logs. Review pending or unknown
   * decisions before any status change. Delivery is a separate action.
   *
   * Shares 150/min (400 ms refill, burst 20, HTTP 4XX costs 10) with {@link deleteMetaBulk}.
   * Coordinate separate clients for the same seller profile.
   *
   * @param request - 1–1000 DBS order IDs, sent as ordersIds
   * @returns Request ID and per-order marking details
   * @throws {ValidationError} When orders is empty or exceeds 1000 items
   * @since 7.1.0
   * @example
   * ```typescript
   * const { orders } = await sdk.ordersDBS.getMarkingDetails({ orders: [123456, 234567] });
   * const failed = orders.filter(order => order.isError || order.errors?.length);
   * const pending = orders.filter(order =>
   *   !order.isError && !order.errors?.length && order.metaDetails.some(detail => detail.decision === 'pending')
   * );
   * ```
   */
  async getMarkingDetails(request: GetMetaBulkRequest): Promise<DBSMarkingDetailsResponse> {
    if (request.orders.length === 0) {
      throw new ValidationError('orders array cannot be empty');
    }
    if (request.orders.length > 1000) {
      throw new ValidationError('orders array cannot exceed 1000 items');
    }
    return this.client.post<DBSMarkingDetailsResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/details`,
      { ordersIds: request.orders },
      { rateLimitKey: 'orders-dbs.checkMetaValidation' }
    );
  }

  /**
   * Get DBS assembly-order stickers
   *
   * Returns stickers for DBS (Delivery by Seller) assembly orders with delivery
   * to a pickup point, in SVG, ZPLV, ZPLH, or PNG format. Maximum 100 stickers
   * per request.
   *
   * Mirrors the FBS `createOrdersSticker` method at the DBS endpoint path.
   * Request/response shape mirrors FBS stickers — verify field-level details
   * against the live orders-dbs spec.
   *
   * Access (expanded): available to registered/authorized services via a basic
   * token + secret, as well as personal/service tokens.
   *
   * Rate limit: 300 requests per minute, 200ms interval, burst 20 (mirrors FBS
   * stickers; confirm against the live spec).
   *
   * @param options - Sticker format and dimensions (`type`, `width`, `height`)
   * @param data - Request body containing order IDs (max 100)
   * @returns Promise resolving to the stickers response
   * @throws {ValidationError} When the orders array exceeds 100 items
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://openapi.wildberries.ru/#tag/Sborochnye-zadaniya-DBS/paths/~1api~1marketplace~1v3~1dbs~1orders~1stickers/post}
   * @example
   * ```typescript
   * const result = await sdk.ordersDBS.createOrdersStickers(
   *   { type: 'png', width: 58, height: 40 },
   *   { orders: [123, 456] },
   * );
   * // Keep sticker files in the printing workflow.
   * const stickerCount = result.stickers?.length ?? 0;
   * ```
   */
  async createOrdersStickers(
    options?: StickerParams,
    data?: StickerRequest
  ): Promise<StickerResponse> {
    if (data?.orders && data.orders.length > 100) {
      throw new ValidationError('orders array cannot exceed 100 items');
    }
    return this.client.post<StickerResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/stickers`,
      data,
      { params: options, rateLimitKey: 'orders-dbs.createOrdersStickers' }
    );
  }

  /**
   * Get seller prices and buyer-payable sums for assembly orders (task-203)
   *
   * Returns, per assembly order ID:
   * - seller prices excluding discounts (`originalPrice`/`convertedOriginalPrice`)
   * - sums charged to the buyer including ALL discounts and cashback
   *   (`originalFinalPrice`/`convertedOriginalFinalPrice`)
   *
   * For calculations, use `originalFinalPrice`/`convertedOriginalFinalPrice`.
   * The September 2026 WB news described missing data as `null`. The DBS
   * schema (`api.OrderFinalPriceResult` in `wildberries_api_doc/04-orders-dbs/_schemas.yaml`)
   * makes `data` optional and disallows `null`.
   *
   * - Check for failures first. `isError: true` or a non-empty `errors` array
   *   indicates a failed order even when `data` is absent. Known errors include
   *   `404` NotFound, `400` StatusMismatch,
   *   `422` PriceNotCalculated (orders created before 23.07.2026).
   * - Only when a successful result omits `data`, use that order's
   *   `finalPrice`/`convertedFinalPrice` from `getNewOrders()` or `getOrders()`.
   * - `"data": {}` means generation is pending. Retry later (up to about a minute).
   * - Treat a missing result or explicit `"data": null` as incomplete.
   *
   * Rate limit: 150 req/min, 400ms interval, burst 20; a request with a 4XX
   * response code is counted as 10 requests.
   *
   * @param request - Request with assembly order IDs
   * @returns Promise resolving to per-order prices and sums
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails or times out
   * @since 4.4.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/orders-dbs#tag/dbsAssemblyOrders/operation/postV3DbsOrdersFinalPrice}
   * @example
   * ```typescript
   * async function summarizeFinalPrices(orderIds: number[]) {
   *   if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');
   *   const { results: items } = await sdk.ordersDBS.getOrdersFinalPrice({ orders: orderIds });
   *   const byId = new Map(items.map(item => [item.orderId, item]));
   *   if (byId.size !== items.length) throw new Error('Duplicate order ID in response');
   *   const counts = { ready: 0, pending: 0, fallback: 0, failed: 0, incomplete: 0 };
   *   for (const orderId of orderIds) {
   *     const item = byId.get(orderId);
   *     if (!item) counts.incomplete++;
   *     else if (item.isError || item.errors?.length) counts.failed++;
   *     else if (item.data === undefined) counts.fallback++; // Use the order listing's finalPrice.
   *     else if (item.data === null) counts.incomplete++; // Unexpected under the WB schema.
   *     else if (Object.keys(item.data).length === 0) counts.pending++; // Retry later.
   *     else if (Number.isFinite(item.data.originalFinalPrice)) counts.ready++;
   *     else counts.incomplete++;
   *   }
   *   return counts;
   * }
   * ```
   */
  async getOrdersFinalPrice(request: OrdersFinalPriceRequest): Promise<OrdersFinalPriceResponse> {
    return this.client.post<OrdersFinalPriceResponse>(
      `${BASE_URL}/api/marketplace/v3/dbs/orders/final-price`,
      request,
      { rateLimitKey: 'orders-dbs.getOrdersFinalPrice' }
    );
  }
}

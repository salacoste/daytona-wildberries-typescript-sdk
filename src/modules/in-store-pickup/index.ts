/**
 * In-Store Pickup Module
 * Hand-maintained against: wildberries_api_doc/06-in-store-pickup.yaml
 *
 * Provides methods for managing click-and-collect (self-pickup) orders,
 * including assembly task lifecycle, customer verification, and metadata management.
 *
 * @module modules/in-store-pickup
 */

import { BaseClient } from '../../client/base-client';
import { ValidationError } from '../../errors';
import type {
  ApiCheckIdentityRequest,
  ApiCheckedIdentity,
  ApiNewOrders,
  ApiOrderClientInfoResp,
  ApiOrders,
  ApiOrdersRequest,
  BulkStatusChangeResponse,
  CustomsDeclarationSetResponse,
  DeleteMetaBulkRequest,
  DeleteMetaBulkResponse,
  GetMetaBulkRequest,
  GetStatusInfoResponse,
  OrdersFinalPriceRequest,
  OrdersFinalPriceResponse,
  PickupMetaDetailsResponse,
  PickupPrepareResponse,
  SetCustomsDeclarationBulkRequest,
  SetGtinBulkRequest,
  SetImeiBulkRequest,
  SetMetaBulkResponse,
  SetSgtinBulkRequest,
  SetUinBulkRequest,
} from '../../types/in-store-pickup.types';

/** Base URL for marketplace click-collect (batch) API endpoints. */
const BASE_URL = 'https://marketplace-api.wildberries.ru';

export class InStorePickupModule {
  constructor(private client: BaseClient) {}

  /**
   * Получить список новых сборочных заданий
   *
   * Метод возвращает список всех новых сборочных заданий, которые есть у продавца на момент запроса.
   *
   * @returns Список новых сборочных заданий
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.inStorePickup.getOrdersNew();
   * console.log(result);
   */
  async getOrdersNew(): Promise<ApiNewOrders> {
    return this.client.get<ApiNewOrders>(
      'https://marketplace-api.wildberries.ru/api/v3/click-collect/orders/new',
      { rateLimitKey: 'in-store-pickup.clickCollectOrdersNew' }
    );
  }

  /**
   * Перевести на сборку (batch)
   *
   * Moves up to 1000 assembly orders to `confirm` status in a single request.
   * Replaces the dead single-order PATCH `.../orders/{id}/confirm` path.
   *
   * @param orderIds - Array of assembly order IDs (1-1000 items)
   * @returns Per-order confirmation results
   * @throws {ValidationError} When orderIds array is empty or exceeds 1000
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.17.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.confirmBulk([123456, 234567]);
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
      `${BASE_URL}/api/marketplace/v3/click-collect/orders/status/confirm`,
      { ordersIds: orderIds },
      { rateLimitKey: 'in-store-pickup.confirmBulk' }
    );
  }

  /**
   * Сообщить, что сборочное задание готово к выдаче (batch)
   *
   * Moves up to 1000 assembly orders to `prepare` status (ready for pickup).
   * HTTP 200 can include failed orders. The release after 7.0.0 types
   * `results[].errors[].metaDetails` for per-order marking failures.
   *
   * @param orderIds - Array of assembly order IDs (1-1000 items)
   * @returns Per-order results
   * @throws {ValidationError} When orderIds array is empty or exceeds 1000
   * @throws {MetaValidationFailError} For HTTP 409 with a top-level metaDetails array
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.17.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.prepareBulk([123456, 234567]);
   * ```
   */
  async prepareBulk(orderIds: number[]): Promise<PickupPrepareResponse> {
    if (orderIds.length === 0) {
      throw new ValidationError('orderIds array cannot be empty');
    }
    if (orderIds.length > 1000) {
      throw new ValidationError('orderIds array cannot exceed 1000 items');
    }
    return this.client.post<PickupPrepareResponse>(
      `${BASE_URL}/api/marketplace/v3/click-collect/orders/status/prepare`,
      { ordersIds: orderIds },
      { rateLimitKey: 'in-store-pickup.prepareBulk' }
    );
  }

  /**
   * Информация о покупателе
   *
   * Метод возвращает информацию о покупателе по ID сборочного задания.
   * Доступно только для сборочных заданий в статусах confirm и prepare.
   *
   * @param data - Request body data
   * @returns Информация о покупателе
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.inStorePickup.createOrdersClient({ orders: [12345] });
   * console.log(result);
   */
  async createOrdersClient(data: ApiOrdersRequest): Promise<ApiOrderClientInfoResp> {
    return this.client.post<ApiOrderClientInfoResp>(
      'https://marketplace-api.wildberries.ru/api/v3/click-collect/orders/client',
      data,
      { rateLimitKey: 'in-store-pickup.postClickCollectOrdersClient' }
    );
  }

  /**
   * Проверить, что заказ принадлежит покупателю
   *
   * Метод сообщает, принадлежит ли проверяемый заказ покупателю или нет по переданному коду.
   * Доступно, если хотя бы одно сборочное задание из заказа находится в статусе prepare.
   *
   * @param data - Request body data
   * @returns Результат проверки идентификации
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.inStorePickup.createClientIdentity({ orderCode: '170046918-0011', passcode: '4567' });
   * console.log(result);
   */
  async createClientIdentity(data: ApiCheckIdentityRequest): Promise<ApiCheckedIdentity> {
    return this.client.post<ApiCheckedIdentity>(
      'https://marketplace-api.wildberries.ru/api/v3/click-collect/orders/client/identity',
      data,
      { rateLimitKey: 'in-store-pickup.postClickCollectOrdersClientIdentity' }
    );
  }

  /**
   * Сообщить, что заказ принят покупателем (batch)
   *
   * Moves up to 1000 assembly orders to `receive` status (received by buyer).
   * Replaces the dead single-order PATCH `.../orders/{id}/receive` path.
   *
   * NOTE: pickup `receive` takes NO passcodes (unlike DBS) — just order IDs.
   *
   * @param orderIds - Array of assembly order IDs (1-1000 items)
   * @returns Per-order results
   * @throws {ValidationError} When orderIds array is empty or exceeds 1000
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.17.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.receiveBulk([123456, 234567]);
   * ```
   */
  async receiveBulk(orderIds: number[]): Promise<BulkStatusChangeResponse> {
    if (orderIds.length === 0) {
      throw new ValidationError('orderIds array cannot be empty');
    }
    if (orderIds.length > 1000) {
      throw new ValidationError('orderIds array cannot exceed 1000 items');
    }
    return this.client.post<BulkStatusChangeResponse>(
      `${BASE_URL}/api/marketplace/v3/click-collect/orders/status/receive`,
      { ordersIds: orderIds },
      { rateLimitKey: 'in-store-pickup.receiveBulk' }
    );
  }

  /**
   * Сообщить, что покупатель отказался от заказа (batch)
   *
   * Moves up to 1000 assembly orders to `reject` status (buyer refused).
   * Replaces the dead single-order PATCH `.../orders/{id}/reject` path.
   *
   * NOTE: pickup `reject` takes NO passcodes (unlike DBS) — just order IDs.
   *
   * @param orderIds - Array of assembly order IDs (1-1000 items)
   * @returns Per-order results
   * @throws {ValidationError} When orderIds array is empty or exceeds 1000
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.17.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.rejectBulk([123456, 234567]);
   * ```
   */
  async rejectBulk(orderIds: number[]): Promise<BulkStatusChangeResponse> {
    if (orderIds.length === 0) {
      throw new ValidationError('orderIds array cannot be empty');
    }
    if (orderIds.length > 1000) {
      throw new ValidationError('orderIds array cannot exceed 1000 items');
    }
    return this.client.post<BulkStatusChangeResponse>(
      `${BASE_URL}/api/marketplace/v3/click-collect/orders/status/reject`,
      { ordersIds: orderIds },
      { rateLimitKey: 'in-store-pickup.rejectBulk' }
    );
  }

  /**
   * Получить статусы сборочных заданий (batch)
   *
   * Returns statuses for up to 1000 assembly orders in a single request.
   * Replaces the dead single-batch POST `.../orders/status` path.
   *
   * @param orderIds - Array of assembly order IDs (1-1000 items)
   * @returns Status information for each order
   * @throws {ValidationError} When orderIds array is empty or exceeds 1000
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.17.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.getStatusesBulk([123456, 234567]);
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
      `${BASE_URL}/api/marketplace/v3/click-collect/orders/status/info`,
      { ordersIds: orderIds },
      { rateLimitKey: 'in-store-pickup.getStatusesBulk' }
    );
  }

  /**
   * Получить информацию о завершённых сборочных заданиях
   *
   * Метод возвращает информацию о завершённых сборочных заданиях после продажи или отмены заказа.
   * Можно получить данные за заданный период, максимум 30 календарных дней одним запросом.
   *
   * @param [options] - Query parameters
   * @returns Список завершённых сборочных заданий
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.inStorePickup.getClickCollectOrders({ limit: 10, next: 0, dateFrom: 0, dateTo: 0 });
   * console.log(result);
   */
  async getClickCollectOrders(options: {
    limit: number;
    next: number;
    dateFrom: number;
    dateTo: number;
  }): Promise<ApiOrders> {
    return this.client.get<ApiOrders>(
      'https://marketplace-api.wildberries.ru/api/v3/click-collect/orders',
      { params: options, rateLimitKey: 'in-store-pickup.clickCollectOrders' }
    );
  }

  /**
   * Отменить сборочное задание (batch)
   *
   * Moves up to 1000 assembly orders to `cancel` status (canceled by seller).
   * Replaces the dead single-order PATCH `.../orders/{id}/cancel` path.
   *
   * @param orderIds - Array of assembly order IDs (1-1000 items)
   * @returns Per-order results
   * @throws {ValidationError} When orderIds array is empty or exceeds 1000
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.17.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.cancelBulk([123456, 234567]);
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
      `${BASE_URL}/api/marketplace/v3/click-collect/orders/status/cancel`,
      { ordersIds: orderIds },
      { rateLimitKey: 'in-store-pickup.cancelBulk' }
    );
  }

  /**
   * Получить идентификаторы маркировки сборочных заданий (batch)
   *
   * WB returns the same nested metaDetails as checkMetaValidation for up to 1000 orders.
   * Check isError first. Each detail has a string or null value and keys can repeat.
   * Shares the marking quota with checkMetaValidation and deleteMetaBulk.
   * The default is 150 req/min, 400 ms per slot, burst 20. Each 4XX costs 10 slots.
   *
   * @param request - Request with order IDs (max 1000)
   * @returns Unmodified WB marking decisions and per-order errors.
   * @throws {ValidationError} When ordersIds array is empty or exceeds 1000
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.17.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.getMetaBulk({ ordersIds: [123456] });
   * const order = result.orders.find(item => item.orderId === 123456);
   * if (!order || order.isError) throw new Error('Cannot read markings');
   * const codes = order.metaDetails.filter(detail => detail.key === 'sgtin');
   * ```
   */
  async getMetaBulk(request: GetMetaBulkRequest): Promise<PickupMetaDetailsResponse> {
    if (request.ordersIds.length === 0) {
      throw new ValidationError('ordersIds array cannot be empty');
    }
    if (request.ordersIds.length > 1000) {
      throw new ValidationError('ordersIds array cannot exceed 1000 items');
    }
    return this.client.post<PickupMetaDetailsResponse>(
      `${BASE_URL}/api/marketplace/v3/click-collect/orders/meta/details`,
      request,
      { rateLimitKey: 'in-store-pickup.getMetaBulk' }
    );
  }

  /**
   * Удалить идентификаторы маркировки сборочных заданий (batch)
   *
   * Deletes one label-identifier type (imei/uin/gtin/sgtin/customsDeclaration)
   * for up to 1000 assembly orders. Replaces the dead single-order DELETE
   * `.../orders/{id}/meta` path.
   * Shares the marking quota with getMetaBulk and checkMetaValidation.
   * The default is 150 req/min, 400 ms per slot, burst 20. Each 4XX costs 10 slots.
   *
   * @param request - Request with key + order IDs (max 1000)
   * @returns Per-order results
   * @throws {ValidationError} When ordersIds array is empty or exceeds 1000
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.17.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.deleteMetaBulk({ key: 'imei', ordersIds: [123456] });
   * ```
   */
  async deleteMetaBulk(request: DeleteMetaBulkRequest): Promise<DeleteMetaBulkResponse> {
    if (request.ordersIds.length === 0) {
      throw new ValidationError('ordersIds array cannot be empty');
    }
    if (request.ordersIds.length > 1000) {
      throw new ValidationError('ordersIds array cannot exceed 1000 items');
    }
    return this.client.post<DeleteMetaBulkResponse>(
      `${BASE_URL}/api/marketplace/v3/click-collect/orders/meta/delete`,
      request,
      { rateLimitKey: 'in-store-pickup.deleteMetaBulk' }
    );
  }

  /**
   * Закрепить за сборочными заданиями коды маркировки SGTIN (batch)
   *
   * Sets Chestny ZNAK labeling codes for up to 1000 assembly orders.
   * Replaces the dead single-order PUT `.../orders/{id}/meta/sgtin` path.
   *
   * @param request - Orders with SGTIN codes (max 1000)
   * @returns Per-order results
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.17.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.setSgtinBulk({
   *   orders: [{ orderId: 123456, sgtins: ['1234567890123456'] }]
   * });
   * ```
   */
  async setSgtinBulk(request: SetSgtinBulkRequest): Promise<SetMetaBulkResponse> {
    return this.client.post<SetMetaBulkResponse>(
      `${BASE_URL}/api/marketplace/v3/click-collect/orders/meta/sgtin`,
      request,
      { rateLimitKey: 'in-store-pickup.setSgtinBulk' }
    );
  }

  /**
   * Закрепить за сборочными заданиями УИН (batch)
   *
   * Sets UIN values for up to 1000 assembly orders. Replaces the dead
   * single-order PUT `.../orders/{id}/meta/uin` path.
   *
   * @param request - Orders with UIN values (max 1000)
   * @returns Per-order results
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.17.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.setUinBulk({
   *   orders: [{ orderId: 123456, uin: '1234567890123456' }]
   * });
   * ```
   */
  async setUinBulk(request: SetUinBulkRequest): Promise<SetMetaBulkResponse> {
    return this.client.post<SetMetaBulkResponse>(
      `${BASE_URL}/api/marketplace/v3/click-collect/orders/meta/uin`,
      request,
      { rateLimitKey: 'in-store-pickup.setUinBulk' }
    );
  }

  /**
   * Закрепить за сборочными заданиями IMEI (batch)
   *
   * Sets IMEI values for up to 1000 assembly orders. Replaces the dead
   * single-order PUT `.../orders/{id}/meta/imei` path.
   *
   * @param request - Orders with IMEI values (max 1000)
   * @returns Per-order results
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.17.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.setImeiBulk({
   *   orders: [{ orderId: 123456, imei: '123456789012345' }]
   * });
   * ```
   */
  async setImeiBulk(request: SetImeiBulkRequest): Promise<SetMetaBulkResponse> {
    return this.client.post<SetMetaBulkResponse>(
      `${BASE_URL}/api/marketplace/v3/click-collect/orders/meta/imei`,
      request,
      { rateLimitKey: 'in-store-pickup.setImeiBulk' }
    );
  }

  /**
   * Закрепить за сборочными заданиями GTIN (batch)
   *
   * Sets GTIN values for up to 1000 assembly orders. Replaces the dead
   * single-order PUT `.../orders/{id}/meta/gtin` path.
   *
   * @param request - Orders with GTIN values (max 1000)
   * @returns Per-order results
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.17.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.setGtinBulk({
   *   orders: [{ orderId: 123456, gtin: '1234567890123' }]
   * });
   * ```
   */
  async setGtinBulk(request: SetGtinBulkRequest): Promise<SetMetaBulkResponse> {
    return this.client.post<SetMetaBulkResponse>(
      `${BASE_URL}/api/marketplace/v3/click-collect/orders/meta/gtin`,
      request,
      { rateLimitKey: 'in-store-pickup.setGtinBulk' }
    );
  }

  // ============================================================================
  // Bulk B2B marking validation + customs-declaration (task-158)
  // ============================================================================

  /**
   * Check marking-metadata validation (B2B Chestny ZNAK pre-flight)
   *
   * Returns label-identifier validation statuses for assembly orders. Call BEFORE
   * transferring an order to `prepare` to identify orders that would get 409
   * MetaValidationFail. WB deprecated bulk `POST .../meta/info` on July 15 —
   * use this `meta/details` method instead. WB requires each detail's value (string or null).
   * Check isError and review every decision, including repeated keys.
   *
   * Shares the marking quota with getMetaBulk and deleteMetaBulk.
   * The default is 150 req/min, 400 ms per slot, burst 20. Each 4XX costs 10 slots.
   *
   * @param orders - Array of assembly order IDs (max 1000)
   * @returns Per-order label identifiers + validation statuses
   * @throws {ValidationError} When orders array is empty or exceeds 1000
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @since 3.16.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.checkMetaValidation([123456, 234567]);
   * for (const order of result.orders) {
   *   if (order.isError) continue;
   *   for (const { key, value, decision } of order.metaDetails)
   *     console.log(key, decision, value !== null);
   * }
   * ```
   */
  async checkMetaValidation(orders: number[]): Promise<PickupMetaDetailsResponse> {
    if (orders.length === 0) {
      throw new ValidationError('orders array cannot be empty');
    }
    if (orders.length > 1000) {
      throw new ValidationError('orders array cannot exceed 1000 items');
    }
    return this.client.post<PickupMetaDetailsResponse>(
      'https://marketplace-api.wildberries.ru/api/marketplace/v3/click-collect/orders/meta/details',
      { ordersIds: orders },
      { rateLimitKey: 'in-store-pickup.checkMetaValidation' }
    );
  }

  /**
   * Bulk add customs declaration numbers + country-of-origin codes (B2B)
   *
   * Sets customs declaration (ДТ) numbers + origin country codes for assembly
   * orders (statuses `confirm` or `prepare` only). **B2B requirement (since
   * 2026-07-08):** B2B orders MUST include `originCountryCode` (numeric ОКСМ
   * code, https://esnsi.gosuslugi.ru/classifiers/16269). Invalid/missing code
   * for a B2B order → HTTP 200 with `InvalidOriginCountryCode` in that order's
   * `errors[]` (partial success — check `results[].isError`).
   *
   * Rate limit: 20 req/min, 3s interval, burst 500 (409×10 penalty)
   *
   * @param request - Orders with customs declarations + origin country codes
   * @returns Per-order results
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @since 3.16.0
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.setCustomsDeclarationBulk({
   *   orders: [{ orderId: 123456, customsDeclaration: '10704010/010624/0000302', originCountryCode: '643' }]
   * });
   * const failed = result.results.filter(r => r.isError);
   * ```
   */
  async setCustomsDeclarationBulk(
    request: SetCustomsDeclarationBulkRequest
  ): Promise<CustomsDeclarationSetResponse> {
    return this.client.post<CustomsDeclarationSetResponse>(
      'https://marketplace-api.wildberries.ru/api/marketplace/v3/click-collect/orders/meta/customs-declaration',
      request,
      { rateLimitKey: 'in-store-pickup.setCustomsDeclarationBulk' }
    );
  }

  /**
   * Get seller prices and amounts charged to the buyer (task-203)
   *
   * Returns, per assembly order ID:
   * - seller prices excluding discounts (`originalPrice`/`convertedOriginalPrice`)
   * - sums charged to the buyer including ALL discounts and cashback
   *   (`originalFinalPrice`/`convertedOriginalFinalPrice`)
   *
   * **Calculation guidance (WB news 2026-09):** use `originalFinalPrice`/
   * `convertedOriginalFinalPrice` for calculations. Fall back to
   * `finalPrice`/`convertedFinalPrice` from `getOrdersNew()`/
   * `getClickCollectOrders()` responses ONLY when this method returns
   * `"data": null` for those order IDs.
   *
   * - `"data": {}` (empty object) — data is still being generated, retry later
   *   (maximum generation time is approximately 1 minute).
   * - per-order `errors[]`: `404` NotFound, `400` StatusMismatch,
   *   `422` PriceNotCalculated (orders created before 23.07.2026).
   *
   * Rate limit: 150 req/min, 400ms interval, burst 20; a request with a 4XX
   * response code is counted as 10 requests. In the Sandbox — maximum of
   * 1 request per second for all Marketplace methods in total.
   *
   * @param request - Request with assembly order IDs
   * @returns Promise resolving to per-order prices and sums
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since task-203
   * @see {@link https://dev.wildberries.ru/docs/openapi/in-store-pickup#tag/inStorePickupAssemblyOrders/operation/postV3ClickCollectOrdersFinalPrice}
   * @example
   * ```typescript
   * const result = await sdk.inStorePickup.getOrdersFinalPrice({ orders: [1234567890] });
   * for (const item of result.results) {
   *   if (item.isError) {
   *     console.log(`Order ${item.orderId}: ${item.errors?.[0]?.detail}`);
   *   } else if (item.data && Object.keys(item.data).length > 0) {
   *     // use for calculations per WB guidance
   *     console.log(`Order ${item.orderId}: buyer pays ${item.data.originalFinalPrice! / 100}`);
   *   } else {
   *     // data is null — fall back to finalPrice from getOrdersNew()/getClickCollectOrders()
   *   }
   * }
   * ```
   */
  async getOrdersFinalPrice(request: OrdersFinalPriceRequest): Promise<OrdersFinalPriceResponse> {
    return this.client.post<OrdersFinalPriceResponse>(
      `${BASE_URL}/api/marketplace/v3/click-collect/orders/final-price`,
      request,
      { rateLimitKey: 'in-store-pickup.getOrdersFinalPrice' }
    );
  }
}

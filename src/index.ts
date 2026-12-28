/**
 * Wildberries API TypeScript SDK
 * Main entry point
 *
 * @packageDocumentation
 */

import pkg from '../package.json';
import { BaseClient } from './client/base-client';
import { GeneralModule } from './modules/general';
import { ProductsModule } from './modules/products';
import { OrdersFbsModule } from './modules/orders-fbs';
import { OrdersFbwModule } from './modules/orders-fbw';
import { FinancesModule } from './modules/finances';
import { AnalyticsModule } from './modules/analytics';
import { CommunicationsModule } from './modules/communications';
import { ReportsModule } from './modules/reports';
import { PromotionModule } from './modules/promotion';
import { TariffsModule } from './modules/tariffs';
import { InStorePickupModule } from './modules/in-store-pickup';
import { OrdersDbsModule } from './modules/orders-dbs';
import { UserManagementModule } from './modules/user-management';
import { ReturnsModule } from './modules/returns';
import { AuthenticationError } from './errors/auth-error';
import type { SDKConfig } from './config/sdk-config';

/**
 * Main SDK class providing access to all Wildberries API modules.
 *
 * This class serves as the primary entry point for interacting with the Wildberries API.
 * It manages authentication, configuration, and provides access to all API modules through
 * a single unified interface.
 *
 * @example Basic usage
 * ```typescript
 * import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';
 *
 * const sdk = new WildberriesSDK({
 *   apiKey: process.env.WB_API_KEY!
 * });
 *
 * // Test connectivity
 * const response = await sdk.general.ping();
 * console.log('Status:', response.Status); // 'OK'
 * ```
 *
 * @example Advanced configuration
 * ```typescript
 * const sdk = new WildberriesSDK({
 *   apiKey: process.env.WB_API_KEY!,
 *   timeout: 60000, // 60 seconds for long operations
 *   retryConfig: {
 *     maxRetries: 5,
 *     retryDelay: 2000,
 *     exponentialBackoff: true
 *   },
 *   logLevel: 'debug'
 * });
 * ```
 *
 * @example Error handling
 * ```typescript
 * import { WildberriesSDK, AuthenticationError, RateLimitError } from 'daytona-wildberries-typescript-sdk';
 *
 * try {
 *   const sdk = new WildberriesSDK({ apiKey: '' });
 * } catch (error) {
 *   if (error instanceof AuthenticationError) {
 *     console.error('Invalid API key:', error.message);
 *   }
 * }
 * ```
 */
export class WildberriesSDK {
  /**
   * Internal HTTP client shared across all modules
   * @private
   */
  private readonly client: BaseClient;

  /**
   * General API module
   *
   * Provides access to general utility endpoints:
   * - Ping (connectivity testing)
   * - Server timestamps
   *
   * @see {@link GeneralModule} for available methods
   *
   * @example
   * ```typescript
   * const response = await sdk.general.ping();
   * console.log('Server time:', response.TS);
   * ```
   */
  public readonly general: GeneralModule;

  /**
   * Products API module
   *
   * Provides access to product management endpoints:
   * - Product card creation and editing
   * - Category and characteristic management
   * - Media (images, videos) upload
   * - Pricing and stock management
   *
   * @see {@link ProductsModule} for available methods
   *
   * @example
   * ```typescript
   * // Get parent categories
   * const parents = await sdk.products.getParentAll();
   *
   * // Get categories by parent
   * const categories = await sdk.products.getObjectAll({ parentID: 479 });
   *
   * // Get characteristics for a category
   * const characteristics = await sdk.products.getObjectCharc(105);
   * ```
   */
  public readonly products: ProductsModule;

  /**
   * Orders FBS (Fulfillment by Seller) API module
   *
   * Provides access to FBS order management endpoints:
   * - New order retrieval
   * - Order listing with filters and pagination
   * - Order status tracking (supplier and WB system status)
   *
   * @see {@link OrdersFbsModule} for available methods
   *
   * @example
   * ```typescript
   * // Get new orders awaiting processing
   * const newOrders = await sdk.ordersFBS.getNewOrders();
   *
   * // Get orders from last 7 days
   * const sevenDaysAgo = Math.floor(Date.now() / 1000) - (7 * 24 * 60 * 60);
   * const orders = await sdk.ordersFBS.getOrders({ dateFrom: sevenDaysAgo });
   *
   * // Check order statuses
   * const orderIds = orders.orders.map(o => o.id);
   * const statuses = await sdk.ordersFBS.getOrderStatuses(orderIds);
   * ```
   */
  public readonly ordersFBS: OrdersFbsModule;

  /**
   * Orders FBW (Fulfillment by Wildberries) API module
   *
   * Provides access to FBW warehouse supply and acceptance endpoints:
   * - Warehouse selection and availability
   * - Acceptance options for goods
   * - Supply planning and management
   * - Transit tariff calculation
   *
   * Acceptance coefficients are served by the tariffs module
   * ({@link TariffsModule.getAcceptanceCoefficients}), not by this one.
   *
   * @see {@link OrdersFbwModule} for available methods
   *
   * @example
   * ```typescript
   * // Get available warehouses
   * const warehouses = await sdk.ordersFBW.warehouses();
   *
   * // Check acceptance coefficients for next 14 days (tariffs module)
   * const coefficients = await sdk.tariffs.getAcceptanceCoefficients();
   *
   * // Get acceptance options for goods
   * const goods = [{ barcode: '1234567891234', quantity: 10 }];
   * const options = await sdk.ordersFBW.createAcceptanceOption(goods);
   *
   * // Get supply details
   * const details = await sdk.ordersFBW.getSupply(12345);
   * ```
   */
  public readonly ordersFBW: OrdersFbwModule;

  /**
   * Finances API module
   *
   * Provides access to financial data endpoints:
   * - Account balance retrieval
   * - Sales reports by realization period
   * - Document management (categories, list, download)
   *
   * @see {@link FinancesModule} for available methods
   *
   * @example
   * ```typescript
   * // Get current balance
   * const balance = await sdk.finances.getAccountBalance();
   * console.log(`Available: ${balance.for_withdraw} ${balance.currency}`);
   *
   * // List seller documents
   * const docs = await sdk.finances.getDocumentsList();
   * ```
   */
  public readonly finances: FinancesModule;

  /**
   * Analytics API module
   *
   * Provides access to analytics and reporting endpoints:
   * - Sales funnel v3: product statistics, daily history, grouped history
   * - Search query analysis and product search texts
   * - Stock history (inventory tracking)
   * - CSV report generation and download
   *
   * **v3 Sales Funnel methods (replace deprecated v2):**
   * - `getSalesFunnelProducts()` — product statistics with conversion metrics
   * - `getSalesFunnelProductsHistory()` — daily/weekly time-series per product
   * - `getSalesFunnelGroupedHistory()` — daily/weekly time-series grouped by subject/brand/tag
   *
   * @see {@link AnalyticsModule} for available methods
   *
   * @example
   * ```typescript
   * // Get sales funnel metrics (v3)
   * const funnel = await sdk.analytics.getSalesFunnelProducts({
   *   selectedPeriod: { start: '2026-01-01', end: '2026-01-31' },
   *   orderBy: { field: 'orderCount', mode: 'desc' },
   *   limit: 10,
   *   offset: 0,
   * });
   * console.log(funnel.products[0].statistic.selected.openCount);
   *
   * // Get daily history for specific products (v3)
   * const history = await sdk.analytics.getSalesFunnelProductsHistory({
   *   selectedPeriod: { start: '2026-01-01', end: '2026-01-07' },
   *   nmIds: [12345, 67890],
   *   aggregationLevel: 'day',
   * });
   * ```
   */
  public readonly analytics: AnalyticsModule;

  /**
   * Communications API module
   *
   * Provides access to customer communication endpoints:
   *
   * **Chat Management:**
   * - Get all chat conversations
   * - Poll for new chat events
   * - Send messages to customers (with file attachments)
   * - Extract chat metadata (replySign, chatID)
   *
   * **Product Q&A Management:**
   * - Get product questions (answered/unanswered, with filtering)
   * - Answer or reject customer questions
   * - Mark questions as viewed
   *
   * **Customer Reviews Management:**
   * - Get customer reviews (answered/unanswered, with filtering)
   * - View review details (text, photos, videos, ratings)
   * - Respond to reviews
   * - Edit review responses
   *
   * @see {@link CommunicationsModule} for available methods
   *
   * @example Reply to a selected chat, question or review
   * ```typescript
   * // Refresh the signature for the selected chat just before sending.
   * export async function replyInChat(chatID: string, message: string) {
   *   const chats = await sdk.communications.getSellerChats();
   *   const replySign = chats.result?.find(chat => chat.chatID === chatID)?.replySign;
   *   if (chats.errors?.length || !replySign) throw new Error('Chat unavailable');
   *   const sent = await sdk.communications.createSellerMessage({ replySign, message });
   *   if (sent.errors?.length || sent.result?.chatID !== chatID) {
   *     throw new Error('Message delivery unconfirmed');
   *   }
   * }
   *
   * // Use an ID selected from the current page of unanswered items.
   * export async function answerOnPage(kind: 'question' | 'review', id: string, text: string, skip = 0) {
   *   const page = { isAnswered: false, take: 10, skip };
   *   if (kind === 'question') {
   *     const questions = await sdk.communications.questions(page);
   *     if (questions.error || !id || !questions.data?.questions?.some(q => q.id === id)) {
   *       throw new Error('Question unavailable');
   *     }
   *     const result = await sdk.communications.updateQuestion({
   *       id, answer: { text }, state: 'wbRu'
   *     });
   *     if (result.error) throw new Error('Question update failed');
   *   } else {
   *     const reviews = await sdk.communications.feedbacks(page);
   *     if (reviews.error || !id || !reviews.data?.feedbacks?.some(r => r.id === id)) {
   *       throw new Error('Review unavailable');
   *     }
   *     // WB can accept an invalid review ID without reporting an error.
   *     await sdk.communications.createFeedbacksAnswer({ id, text });
   *   }
   * }
   * ```
   */
  public readonly communications: CommunicationsModule;

  /**
   * Reports API module
   *
   * Provides access to reporting and analytics data endpoints:
   * - Stock levels with quantity breakdown
   * - Customer orders tracking
   * - Sales and returns analysis
   * - Excise/compliance reports
   * - Async reports: warehouse remains, paid acceptance, paid storage
   *
   * Inbound shipments (`GET /api/v1/supplier/incomes`) have no method here: WB removed the
   * endpoint on 11 March 2026. Use the async paid acceptance report
   * ({@link ReportsModule.acceptanceReport}) instead.
   *
   * @see {@link ReportsModule} for available methods
   *
   * @example
   * ```typescript
   * // Get current stock levels
   * const stocks = await sdk.reports.getSupplierStocks({ dateFrom: '2024-01-01' });
   *
   * // Generate and download the warehouse remains report
   * const task = await sdk.reports.warehouseRemains({ locale: 'ru' });
   * const status = await sdk.reports.getWarehouseRemainsTaskStatus(task.data.taskId);
   * if (status.data?.status === 'done') {
   *   const rows = await sdk.reports.downloadWarehouseRemainsReport(task.data.taskId);
   * }
   * ```
   */
  public readonly reports: ReportsModule;

  /**
   * Promotion API module
   *
   * Provides access to promotional campaign endpoints:
   * - Campaign creation, management, and control
   * - Campaign count and information retrieval
   * - Auction (manual bid) campaign management
   * - Configuration values and minimum bids
   * - Budget deposits and management
   * - Product and category selection for campaigns
   * - Statistics and performance tracking
   *
   * @see {@link PromotionModule} for available methods
   *
   * @example
   * ```typescript
   * // Get campaign count summary
   * const summary = await sdk.promotion.getCampaignCount();
   *
   * // Create a new campaign
   * const campaignId = await sdk.promotion.createCampaign({
   *   name: 'Winter Sale Campaign',
   *   nms: [12345, 67890],
   *   bid_type: 'manual',
   *   payment_type: 'cpm',
   *   placement_types: ['search', 'recommendation']
   * });
   *
   * // Get minimum bids for products
   * const minBids = await sdk.promotion.getBidsMinV2({
   *   advert_id: campaignId,
   *   nm_ids: [12345, 67890],
   *   payment_type: 'cpm',
   *   placement_types: ['search', 'recommendation']
   * });
   * ```
   */
  public readonly promotion: PromotionModule;

  /**
   * Tariffs API module
   *
   * Provides access to tariff and commission information:
   * - Commission rates by category
   * - Box storage tariffs
   * - Pallet storage tariffs
   * - Return handling tariffs
   *
   * @see {@link TariffsModule} for available methods
   *
   * @example
   * ```typescript
   * // Get commission rates for all categories
   * const commissions = await sdk.tariffs.getTariffsCommission();
   *
   * // Get box storage tariffs
   * const boxTariffs = await sdk.tariffs.getTariffsBox('2026-01-15');
   *
   * // Get pallet storage tariffs
   * const palletTariffs = await sdk.tariffs.getTariffsPallet('2026-01-15');
   *
   * // Get return handling tariffs
   * const returnTariffs = await sdk.tariffs.getTariffsReturn('2026-01-15');
   * ```
   */
  public readonly tariffs: TariffsModule;

  /**
   * In-Store Pickup API module (Click & Collect)
   *
   * Provides comprehensive methods for managing click & collect orders:
   * - Order assembly lifecycle management (new → confirm → prepare → receive/reject)
   * - Customer verification at pickup
   * - Product metadata management (SGTIN, UIN, IMEI, GTIN)
   * - Order queries and status tracking
   *
   * @see {@link InStorePickupModule} for available methods
   *
   * @example Process one pickup order in stages
   * ```typescript
   * export async function startAssembly(orderId: number) {
   *   const { orders } = await sdk.inStorePickup.getOrdersNew();
   *   const order = orders?.find(item => item.id === orderId);
   *   if (!order?.orderCode) throw new Error('New pickup order unavailable');
   *
   *   const { results } = await sdk.inStorePickup.confirmBulk([orderId]);
   *   if (!results.some(r => r.orderId === orderId && !r.isError)) {
   *     throw new Error('Confirmation failed');
   *   }
   *   return { orderId, orderCode: order.orderCode };
   * }
   *
   * // Call only after assembly and approval of all required markings.
   * export async function markReady(orderId: number) {
   *   const { results } = await sdk.inStorePickup.prepareBulk([orderId]);
   *   if (!results.some(r => r.orderId === orderId && !r.isError)) {
   *     throw new Error('Order is not ready for pickup');
   *   }
   * }
   *
   * // At pickup, use the same order and the code supplied by the buyer.
   * export async function handOver(order: { orderId: number; orderCode: string }, passcode: string) {
   *   const { orderId, orderCode } = order;
   *   const { ok } = await sdk.inStorePickup.createClientIdentity({ orderCode, passcode });
   *   if (ok !== true) throw new Error('Buyer not verified');
   *   const { results } = await sdk.inStorePickup.receiveBulk([orderId]);
   *   if (!results.some(r => r.orderId === orderId && !r.isError)) {
   *     throw new Error('Receipt not confirmed');
   *   }
   * }
   * ```
   *
   * @example Add a required marking during assembly and review its status
   * ```typescript
   * // Use only for eligible orders in confirm status. IMEI requires WB delivery.
   * export async function addMarking(orderId: number, key: 'sgtin' | 'imei', code: string) {
   *   async function readMarkings() {
   *     const { orders } = await sdk.inStorePickup.checkMetaValidation([orderId]);
   *     const order = orders.find(item => item.orderId === orderId);
   *     if (!order || order.isError) throw new Error('Markings unavailable');
   *     return order.metaDetails;
   *   }
   *
   *   const details = await readMarkings();
   *   if (!details.some(item => item.key === key && item.decision === 'required')) {
   *     throw new Error('Marking not requested');
   *   }
   *   const { results } = key === 'sgtin'
   *     ? await sdk.inStorePickup.setSgtinBulk({ orders: [{ orderId, sgtins: [code] }] })
   *     : await sdk.inStorePickup.setImeiBulk({ orders: [{ orderId, imei: code }] });
   *   if (!results.some(r => r.orderId === orderId && !r.isError)) {
   *     throw new Error('Marking update failed');
   *   }
   *
   *   // Keep repeated keys. A supplied value may still be pending validation.
   *   return (await readMarkings()).map(({ key, decision, value }) => ({
   *     key, decision, hasValue: value != null
   *   }));
   * }
   * ```
   */
  public readonly inStorePickup: InStorePickupModule;

  /**
   * Orders DBS (Delivery by Seller) API module
   *
   * Provides comprehensive methods for managing DBS orders where sellers handle
   * both storage AND delivery directly to customers:
   *
   * **Core Operations:**
   * - Get new orders awaiting delivery with full delivery details
   * - Query completed orders with date range filtering and pagination
   * - Get customer contact information for delivery coordination
   *
   * **Status Management:**
   * - Bulk status operations: confirm, deliver, receive, reject, cancel
   * - Single-order status methods were removed in v3.0.0. Use bulk calls even for one order.
   * - Status information retrieval for multiple orders
   *
   * **Metadata Operations:**
   * - SGTIN (marking codes), IMEI, UIN, GTIN management
   * - Customs declaration handling
   * - Metadata retrieval and deletion
   *
   * **B2B Support:**
   * - Get organizational buyer information (company name, INN, KPP)
   *
   * Both examples require 7.1.0. It sends `ordersIds` for
   * confirmation, dispatch and marking checks and types the nested marking decisions.
   *
   * @see {@link OrdersDbsModule} for available methods
   *
   * @example Process one seller-delivered order in separate stages
   * ```typescript
   * // Stop and reconcile any unconfirmed result before the next stage.
   * type StatusBatch = Awaited<ReturnType<typeof sdk.ordersDBS.confirmBulk>>;
   * function checkStatus(orderId: number, { results }: StatusBatch) {
   *   const row = results?.[0];
   *   if (results?.length !== 1 || row?.orderId !== orderId || row.isError !== false || row.errors?.length) {
   *     throw new Error('Order status change unconfirmed');
   *   }
   * }
   *
   * export async function startAssembly(orderId: number) {
   *   const { orders } = await sdk.ordersDBS.getNewOrders();
   *   if (!orders?.some(order => order.id === orderId)) throw new Error('New order unavailable');
   *   checkStatus(orderId, await sdk.ordersDBS.confirmBulk([orderId]));
   * }
   *
   * // Dispatch only after assembly and approval of all required markings.
   * export async function dispatch(orderId: number) {
   *   const clients = await sdk.ordersDBS.getClientInfo([orderId]);
   *   const buyer = clients.orders?.find(client => client.orderID === orderId);
   *   if (!buyer) throw new Error('Delivery contact unavailable');
   *   // Coordinate delivery privately with the buyer before dispatch.
   *   checkStatus(orderId, await sdk.ordersDBS.deliverBulk([orderId]));
   * }
   *
   * // At handover, use the verification code supplied by the buyer.
   * export async function handOver(orderId: number, code: string) {
   *   checkStatus(orderId, await sdk.ordersDBS.receiveBulk([{ orderId, code }]));
   * }
   * ```
   *
   * @example Add a required marking during assembly and review WB decisions
   * ```typescript
   * // Only in confirm status. IMEI is restricted to orders delivered by WB.
   * export async function addMarking(orderId: number, key: 'sgtin' | 'imei', code: string) {
   *   async function readMarkings() {
   *     const { orders } = await sdk.ordersDBS.getMarkingDetails({ orders: [orderId] });
   *     const [row] = orders;
   *     if (orders.length !== 1 || row?.orderId !== orderId || row.isError !== false || row.errors?.length) {
   *       throw new Error('Marking details unavailable');
   *     }
   *     return row.metaDetails;
   *   }
   *
   *   const details = await readMarkings();
   *   if (!details.some(item => item.key === key && item.decision === 'required')) {
   *     throw new Error('Marking not requested');
   *   }
   *   // SDK 7.x declares orders[].success but passes through WB's results.
   *   const body: unknown = key === 'sgtin'
   *     ? await sdk.ordersDBS.setSgtinBulk({ orders: [{ orderId, sgtins: [code] }] })
   *     : await sdk.ordersDBS.setImeiBulk({ orders: [{ orderId, imei: code }] });
   *   if (!body || typeof body !== 'object' ||
   *       !('requestId' in body) || typeof body.requestId !== 'string' ||
   *       !('results' in body) || !Array.isArray(body.results) || body.results.length !== 1) {
   *     throw new Error('Marking batch unconfirmed');
   *   }
   *   const [result] = body.results;
   *   if (result?.orderId !== orderId || result.isError !== false ||
   *       (result.errors !== undefined && (!Array.isArray(result.errors) || result.errors.length))) {
   *     throw new Error('Reconcile the marking result before retrying');
   *   }
   *
   *   // A successful write can still leave validation pending. Keep repeated keys.
   *   return (await readMarkings()).map(({ key, decision, value }) => ({
   *     key, decision, hasValue: value != null
   *   }));
   * }
   * ```
   */
  public readonly ordersDBS: OrdersDbsModule;

  /**
   * User Management API module
   *
   * Provides access to seller profile user management endpoints:
   * - Create invitations for new users with access settings
   * - List active and invited users with pagination
   * - Update user access rights to seller profile sections
   * - Delete users from seller profile
   *
   * @see {@link UserManagementModule} for available methods
   *
   * @example
   * ```typescript
   * // Get all users
   * const result = await sdk.userManagement.getUsers({ limit: 50, offset: 0 });
   * console.log(result.total);
   *
   * // Invite a new user
   * const invite = await sdk.userManagement.createInvite({
   *   invite: { phoneNumber: '+79991234567', position: 'Manager' },
   *   access: [{ code: 'balance', disabled: false }],
   * });
   * console.log(invite.inviteUrl);
   *
   * // Update user access
   * await sdk.userManagement.updateUserAccess({
   *   usersAccesses: [{
   *     userId: 12345,
   *     access: [{ code: 'finance', disabled: true }],
   *   }],
   * });
   *
   * // Delete a user
   * await sdk.userManagement.deleteUser(12345);
   * ```
   */
  public readonly userManagement: UserManagementModule;

  /**
   * Returns aggregator module (since v3.10.0)
   *
   * Unified return analytics across FBO + FBS + Finance sources:
   * - Fetches active and archived FBO returns via `sdk.reports.getAnalyticsV1GoodsReturn()`
   * - Enriches records with financial amounts from `sdk.finances.getSalesReportsDetailed()`
   * - Partial-failure tolerant: one source failing does not abort the response
   *
   * @see {@link ReturnsModule} for available methods
   *
   * @example
   * ```typescript
   * const result = await sdk.returns.getReturns({
   *   dateFrom: '2026-04-01',
   *   dateTo: '2026-04-30',
   * });
   * console.log(result.data);           // ReturnItem[]
   * console.log(result.partialFailures); // per-source failures
   * console.log(result._meta.sources);  // telemetry
   * ```
   */
  public readonly returns: ReturnsModule;

  /**
   * Initialize the Wildberries SDK with configuration
   *
   * Creates a new SDK instance with the provided configuration.
   * The SDK uses a single shared HTTP client for all API modules to ensure
   * consistent authentication, rate limiting, and error handling.
   *
   * @param config - SDK configuration options
   * @throws {AuthenticationError} If API key is missing or invalid
   * @throws {TypeError} If a baseUrls entry is not a valid HTTP or HTTPS origin
   *
   * @example
   * ```typescript
   * const sdk = new WildberriesSDK({
   *   apiKey: process.env.WB_API_KEY!,
   *   timeout: 30000,
   *   logLevel: 'info'
   * });
   * ```
   */
  constructor(config: SDKConfig) {
    // Validate API key
    if (!config.apiKey || config.apiKey.trim() === '') {
      throw new AuthenticationError(
        'API key is required. Please provide a valid Wildberries API key in the configuration.',
        401
      );
    }

    // Create shared BaseClient instance
    this.client = new BaseClient(config);

    // Warn about reduced rate limits for Basic/Test tokens
    const tokenType = config.tokenType ?? 'personal';
    if (tokenType === 'basic' || tokenType === 'test') {
      // eslint-disable-next-line no-console -- One-time init warning for token type awareness
      console.warn(
        `[WildberriesSDK] ${tokenType.charAt(0).toUpperCase() + tokenType.slice(1)} token detected. ` +
          'Reduced rate limits apply. Consider upgrading to a Personal or Service token. ' +
          'See https://dev.wildberries.ru/news/281'
      );
    }

    // Initialize General module (Story 1.9 - implemented)
    this.general = new GeneralModule(this.client);

    // Initialize Products module (Stories 2.1-2.4 - implemented)
    this.products = new ProductsModule(this.client);

    // Initialize Orders FBS module (Stories 2.5-2.6 - implemented)
    this.ordersFBS = new OrdersFbsModule(this.client);

    // Initialize Orders FBW module (Story 2.7 - implemented)
    this.ordersFBW = new OrdersFbwModule(this.client);

    // Initialize Finances module (Stories 3.1-3.2 - implemented)
    this.finances = new FinancesModule(this.client);

    // Initialize Analytics module (Stories 3.3-3.4 - implemented)
    this.analytics = new AnalyticsModule(this.client);

    // Initialize Communications module (Stories 3.5-3.6 - implemented)
    this.communications = new CommunicationsModule(this.client);

    // Initialize Reports module (Story 3.7 - implemented)
    this.reports = new ReportsModule(this.client);

    // Initialize Promotion module (Story 4.5 - implemented)
    this.promotion = new PromotionModule(this.client);

    // Initialize Tariffs module (Story 4.5 - implemented)
    this.tariffs = new TariffsModule(this.client);

    // Initialize In-Store Pickup module (Story 4.6 - implemented)
    this.inStorePickup = new InStorePickupModule(this.client);

    // Initialize Orders DBS module (Epic 12 - implemented)
    this.ordersDBS = new OrdersDbsModule(this.client);

    // Initialize User Management module (Story 14.4 - implemented)
    this.userManagement = new UserManagementModule(this.client);

    // Initialize Returns aggregator module (Story 13.2 - implemented)
    // Must be last — depends on this.reports, this.ordersFBS, this.finances
    this.returns = new ReturnsModule(this.client, this.reports, this.ordersFBS, this.finances);
  }
}

// ============================================================================
// Exports
// ============================================================================

/**
 * SDK version
 */
export const version = pkg.version;

// Main SDK class
export { WildberriesSDK as default };

// Configuration types
export type { SDKConfig, RequestOptions } from './config/sdk-config';
export {
  ALL_RATE_LIMITS,
  generalRateLimits,
  productsRateLimits,
  ordersFbsRateLimits,
  ordersFbwRateLimits,
  ordersDbsRateLimits,
  userManagementRateLimits,
  financesRateLimits,
  promotionRateLimits,
  tariffsRateLimits,
  inStorePickupRateLimits,
  analyticsRateLimits,
  communicationsRateLimits,
  reportsRateLimits,
  // Operation metadata (x-readonly-method, x-category from Swagger)
  operationMetadata,
  isOperationReadonly,
  getOperationCategory,
  getOperationRateLimitKey,
  getOperationMetadata,
  getOperationsByCategory,
  getReadonlyOperations,
  getWriteOperations,
} from './config';
export type {
  EndpointLimits,
  QueueWarningEvent,
  RateLimitConfig,
  RateLimiterOptions,
} from './client/rate-limiter';
export type { OperationMetadata } from './config';

// Core infrastructure
export { BaseClient } from './client/base-client';

// API Modules
export { GeneralModule } from './modules/general';
export { ProductsModule, WITH_PHOTO_FILTER } from './modules/products';
export { OrdersFbsModule } from './modules/orders-fbs';
export { OrdersFbwModule } from './modules/orders-fbw';
export { FinancesModule } from './modules/finances';
export { AnalyticsModule } from './modules/analytics';
export { CommunicationsModule, COMMUNICATIONS_LIMITS } from './modules/communications';
export { ReportsModule } from './modules/reports';
export { PromotionModule } from './modules/promotion';
export type {
  V0BidsRecommendationsWireResponse,
  V0DeleteNormQueryBidsRequest,
  V0DeleteNormQueryBidsRequestItem,
  V0GetNormQueryBidsResponse,
  V0GetNormQueryListWireResponse,
  V1GetNormQueryStatsWireResponse,
} from './types/promotion.types';
// Promotion finance / minimum bids / calendar types (task-295 — named request, query and
// response types of getAdvBalance, createBudgetDeposit, getAdvUpd, getAdvPayments, getBidsMinV2,
// getCalendarPromotions; tasks 293/392 — request and response of uploadPromotionProducts)
// @since 7.1.0
export type {
  /** sdk.promotion.getAdvBalance() response */
  AdvBalanceResponse,
  /** Item of `cashbacks` in the sdk.promotion.getAdvBalance() response */
  AdvBalanceCashback,
  /** Request body of sdk.promotion.createBudgetDeposit() */
  BudgetDepositRequest,
  /** Query parameters of sdk.promotion.createBudgetDeposit() */
  BudgetDepositParams,
  /** Query parameters of sdk.promotion.getAdvUpd() */
  GetAdvUpdParams,
  /** Item of the sdk.promotion.getAdvUpd() response */
  AdvUpdItem,
  /** Query parameters of sdk.promotion.getAdvPayments() */
  GetAdvPaymentsParams,
  /** Item of the sdk.promotion.getAdvPayments() response */
  AdvPaymentItem,
  /** Node.js response body of sdk.promotion.getAdvPayments() including HTTP 204 */
  AdvPaymentsResponse,
  /** Request body of sdk.promotion.getBidsMinV2() */
  BidsMinRequest,
  /** sdk.promotion.getBidsMinV2() response */
  BidsMinResponse,
  /** Item of `bids` in the sdk.promotion.getBidsMinV2() response (one product card) */
  BidsMinItem,
  /** Minimum bid for one placement in a BidsMinItem */
  BidsMinPlacementBid,
  /** Query parameters of sdk.promotion.getCalendarPromotions() */
  GetCalendarPromotionsParams,
  /** sdk.promotion.getCalendarPromotions() response */
  PromotionsListResponse,
  /** `data` of the sdk.promotion.getCalendarPromotions() response */
  PromotionsListResponseData,
  /** Item of `data.promotions` in the sdk.promotion.getCalendarPromotions() response */
  PromotionItem,
  /** Request body of sdk.promotion.uploadPromotionProducts(data) */
  PromotionSupplierTaskRequest,
  /** `data` of the sdk.promotion.uploadPromotionProducts(data) request body */
  PromotionSupplierTaskRequestData,
  /** sdk.promotion.uploadPromotionProducts(data) response */
  PromotionUploadResponse,
  /** `data` of the sdk.promotion.uploadPromotionProducts(data) response */
  PromotionUploadResponseData,
} from './types/promotion.types';
// Promotion v4 campaign statistics (task-418 — request, response and row types of
// getAdvV4Fullstats, the replacement for the v3 getAdvFullstats)
// @since 8.1.2
export type {
  /** Request body of sdk.promotion.getAdvV4Fullstats() */
  GetV4FullStatsParams,
  /** sdk.promotion.getAdvV4Fullstats() response */
  V4FullStatsResponse,
  /** Item of `rows` in the sdk.promotion.getAdvV4Fullstats() response */
  V4FullStatsRow,
  /** `placement` of a V4FullStatsRow */
  V4FullStatsPlacement,
  /** `conversionType` of a V4FullStatsRow */
  V4FullStatsConversionType,
} from './types/promotion.types';
// Promotion campaign management, media, statistics and calendar queries
export type {
  AdvAdvertItem,
  AdvAdvertResponse,
  AdvCountResponse,
  AdvIdParams,
  AdvRenameRequest,
  GetAdvAdvertsParams,
  GetAdvFullstatsParams,
  GetAdvertsV2Params,
  GetAdvertsV2Response,
  GetPromotionsDetailsParams,
  GetPromotionsDetailsQuery,
  GetPromotionsNomenclaturesParams,
  PromotionDetailItem,
  PromotionRangingItem,
  PromotionsDetailsResponse,
  PromotionsDetailsResponseData,
  PromotionsGoodsList,
  PromotionsNomenclaturesResponse,
  PromotionsNomenclaturesResponseData,
  ResponseFullStats,
  UpdateAuctionNmRequest,
  UpdateAuctionNmResponse,
  UpdateAuctionPlacementRequest,
} from './types/promotion.types';
export { TariffsModule } from './modules/tariffs';
export { InStorePickupModule } from './modules/in-store-pickup';
export { OrdersDbsModule } from './modules/orders-dbs';
export { UserManagementModule } from './modules/user-management';

// Type definitions
// NOTE: Types are NOT re-exported from the main entry to avoid name conflicts (Error, Date, etc.)
//
// To import types, use the module subpath import for any module that has one
// (since v3.6.1 — finances, analytics, communications, reports re-export their types):
//   import type { SalesReportDetailedItem } from 'daytona-wildberries-typescript-sdk/finances';
//   import type { MainResponse } from 'daytona-wildberries-typescript-sdk/analytics';
//   import type { PinReviewItem } from 'daytona-wildberries-typescript-sdk/communications';
//   import type { StocksItem } from 'daytona-wildberries-typescript-sdk/reports';
//
// The root entry re-exports a curated allowlist only (the `export type { ... }` blocks below),
// not every type of every module. Modules without a subpath export (products, orders-fbs,
// orders-fbw, promotion, tariffs, in-store-pickup, general, user-management) are reachable from
// the root only through the types listed below.

// Pickup response types
export type {
  PickupMetaDetailsResponse,
  PickupPrepareResponse,
} from './types/in-store-pickup.types';

// Orders DBS types (no name conflicts with global types)
export type {
  DBSClientInfo,
  DBSBulkMetaWireResponse,
  DBSMarkingDetailsResponse,
  GetClientInfoResponse,
  MetaValidationDetail,
  DbsTestDeliveryType,
  CreateTestDbsOrderItem,
  CreateTestDbsOrdersAddress,
  CreateTestDbsOrdersRequest,
} from './types/orders-dbs.types';

// Orders FBS public types (since v3.15.0 — MetaDetail referenced in migration guide Pattern A)
export type {
  MetaDetail,
  OrderMetaResponse,
  OrderMetaItem,
  OrdersMetaResponse,
  APIError,
  APIErrorV2,
} from './types/orders-fbs.types';

// Orders FBW / DBW bulk types (v3.11.0)
export type {
  DBWDeleteMetaBulkRequest,
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- legacy 8.x return type, kept until 9.0.0
  DBWDeleteMetaBulkResponse,
  DBWSetSgtinBulkRequest,
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- legacy 8.x return type, kept until 9.0.0
  DBWSetMetaBulkResponse,
  DBWBulkStatusChangeResponse,
  DBWStatusSetResponse,
  DBWMetaValidationDetail,
  DBWCheckMetaValidationRequest,
  DBWCheckMetaValidationResponse,
  // DBW bulk confirm / cancel (task-261)
  DBWOrdersRequestV2,
  DBWBatchErrorResponse,
  DBWStatusSetResult,
  DBWStatusSetResponses,
  // DBW bulk marking wire body (task-412)
  DBWBulkMetaWireResponse,
} from './types/orders-fbw.types';

// Orders FBW supply / warehouse types (task-286 — return types of sdk.ordersFBW.* methods)
// @since 7.1.0
export type {
  /** Item of the sdk.ordersFBW.listSupplies() response */
  ModelsSupply,
  /** sdk.ordersFBW.getSupply() response */
  ModelsSupplyDetails,
  /** Item of the sdk.ordersFBW.getSuppliesGood() response */
  ModelsGoodInSupply,
  /** Item of the sdk.ordersFBW.getSuppliesPackage() response */
  ModelsBox,
  /** Request body of sdk.ordersFBW.listSupplies() */
  ModelsSuppliesFiltersRequest,
  /** Item of the sdk.ordersFBW.createAcceptanceOption() request body */
  ModelsGood,
  /** sdk.ordersFBW.createAcceptanceOption() response */
  ModelsOptionsResultModel,
  /** Item of the sdk.ordersFBW.warehouses() response */
  ModelsWarehousesResultItems,
  /** Item of the sdk.ordersFBW.transitTariffs() response */
  ModelsTransitTariff,
} from './types/orders-fbw.types';
// BulkStatusChangeResponse and StatusSetResponse are re-exported from orders-dbs.types via orders-fbw.types
// Export them here under the DBS canonical path to avoid duplicate export conflicts.
// (They are already available via orders-dbs.types if consumers need them directly.)
// DBW-prefixed aliases (DBWBulkStatusChangeResponse, DBWStatusSetResponse, DBWMetaValidationDetail)
// are exported from orders-fbw.types above for API symmetry.

// Communications types (v3.13.0 — createSellerMessage multipart body)
export type { SellerMessageRequest } from './types/communications.types';

// Communications feedback & questions types (task-284 — named rows/responses, question state union)
export type {
  FeedbackItem,
  ResponseFeedback,
  FeedbackListResponse,
  FeedbackArchiveListResponse,
  FeedbackErrorResponse,
  ChatsResponse,
  Chat,
  EventsResponse,
  MessageResponse,
  QuestionState,
  QuestionAnswerState,
  QuestionAnswer,
  QuestionProductDetails,
  QuestionItem,
  QuestionsListResponse,
  QuestionResponse,
  QuestionUpdateRequest,
  QuestionUpdateResponse,
} from './types/communications.types';

// Analytics types (task-284 — report status union; request/response of the report list)
export type {
  AnalyticsReportStatus,
  NmReportGetReportsResponse,
  SearchReportTextReq,
  SalesFunnelProductsResponse,
  SalesFunnelGroupedHistoryWireResponse,
} from './types/analytics.types';

// Reports types (task-284 — async report task status union)
export type {
  ReportTaskStatus,
  GetTasksResponse,
  GetTasksResponseData,
} from './types/reports.types';

// Products stock management types (v3.12.0 — sku → chrtId migration)
export type {
  StockItem,
  StocksRequest,
  UpdateStockRequest,
  GetStocksResponse,
} from './types/products.types';

// Products card trash management types (v3.13.1 — sandbox-first permanent delete)
export type {
  DeleteCardsFromTrashRequest,
  DeleteCardsFromTrashResponse,
} from './types/products.types';

// Products classification directory types (WB news 2026-10)
export type {
  TnvedDirectoryLocale,
  OkpdDirectoryLocale,
  OkpdFullDirectoryLocale,
  GetDirectoryTnvedAllOptions,
  GetDirectoryOkpdOptions,
  GetDirectoryOkpdAllOptions,
  TnvedDirectoryEntry,
  OkpdDirectoryEntry,
  GetDirectoryTnvedAllResponse,
  GetDirectoryOkpdResponse,
  GetDirectoryOkpdAllResponse,
} from './types/products.types';

// Products card documents types (v4.3.0 — WB news 2026-09: dedicated documents object)
export type {
  CardDocumentType,
  CardDocumentInput,
  CardDocumentsRequest,
  CardUpdateDocumentInput,
  CardUpdateDocumentsRequest,
  CardDocumentReason,
  CardListingValidationReason,
  CardDocumentVerdict,
  CardDocumentsOverallVerdict,
  CardDocument,
  CardDocumentsResponse,
} from './types/products.types';

// Products media upload types (WB news 2026-12-21 — media upload task id + status)
export type {
  MediaUploadTaskData,
  MediaFilesUploadResponse,
  MediaUploadStatus,
  MediaUploadStatusData,
  MediaUploadStatusResponse,
} from './types/products.types';

// Products card list / create / update bodies (task-284 — named types for getCardsList,
// createCardsUpload, createCardsUpdate)
export type {
  CardListFilter,
  CardListRequest,
  CardListRequestCursor,
  CardListResponse,
  CardListCursor,
  CardListItem,
  CardListDimensions,
  CardListTag,
  CardPhoto,
  CardDimensions,
  CardSize,
  CardsUpdateRequest,
  CardUpdateItem,
  CardsUploadRequest,
  CardUploadGroup,
  CardUploadVariant,
  CardUploadSize,
} from './types/products.types';

// Tariffs types (task-284 — acceptance coefficients of sdk.tariffs.getAcceptanceCoefficients())
export type { ModelsAcceptanceCoefficient } from './types/tariffs.types';

// User Management types (no name conflicts with global types)
export type {
  AccessCode,
  AccessItem,
  InviteeInfo,
  UserInfo,
  GetUsersResponse,
  GetUsersParams,
  CreateInviteRequest,
  CreateInviteResponse,
  UserAccess,
  UpdateUserAccessRequest,
  UserManagementErrorResponse,
} from './types/user-management.types';

// Error classes
export { WBAPIError } from './errors/base-error';
export { AuthenticationError } from './errors/auth-error';
export { RateLimitError } from './errors/rate-limit-error';
export { ValidationError } from './errors/validation-error';
export { NetworkError } from './errors/network-error';
export { PromotionMutationError } from './errors/promotion-mutation-error';
export type {
  PromotionClusterKey,
  PromotionMutationFailure,
} from './errors/promotion-mutation-error';
export {
  CampaignNotFoundError,
  InvalidBidError,
  BudgetExceededError,
  InvalidCampaignStateError,
} from './errors/promotion-errors';
export { BidOutOfRangeError, parseBidOutOfRangeDetail } from './errors/bid-out-of-range-error';
export {
  PickupOrderNotFoundError,
  InvalidOrderStateError,
  CustomerVerificationError,
  MetadataValidationError,
} from './errors/in-store-pickup-errors';

// FBS marking-code validation error (since 3.15.0)
export { MetaValidationFailError } from './errors/meta-validation-fail-error';

// FBS customs declaration (DT) required error (409 CustomsDeclarationIsRequired — since 4.3.0)
export { CustomsDeclarationIsRequiredError } from './errors/customs-declaration-is-required-error';

// WB warehouse maintenance error (406 WarehouseStocksUpdateBlock — stocks PUT retryable)
export { WarehouseStocksUpdateBlockError } from './errors/warehouse-stocks-update-block-error';

// Utility functions
export {
  calculateSupplyCost,
  compareTariffs,
  parseMoneyAmount,
  sumAgencyVat,
  validateRequiredCharacteristics,
  validateMergedCardVariants,
  classifyReturnReason,
  enrichReturnsWithType,
  reconcileBuyoutsAndReturns,
  reconcileAcceptanceDelta,
  classifyFbsReturnCategory,
  warnOnce,
  resetDeprecationWarnings,
  parseMetaValidationFail,
  type MetaValidationFailPayload,
  type SupplyCostInput,
  type SupplyCostResult,
  type AgencyVatSummary,
  type CompareTariffsInput,
  type TariffComparison,
  type TariffData,
  type TariffDifference,
  type TariffRecommendation,
  type MergedCardVariant,
  type MergedCardValidationResult,
  type ReturnReasonCode,
  type WbReturn,
  type FbsReturnInput,
  type BuyoutInput,
  type ReconciliationAnomaly,
  type ReconciliationResult,
  type ReconcileOptions,
  type AcceptanceDeltaItem,
  type ReconcileAcceptanceDeltaInput,
  type ReconcileAcceptanceDeltaResult,
  type FbsStatusEvent,
  validateBid,
  clampBid,
  extractBidRange,
  type BidRange,
  computeROAS,
  type ROASResult,
  type ComputeROASOptions,
  type ROASStatsInput,
} from './utils';

// Returns module types (since v3.10.0 — populated by sdk.returns module in story 13.2)
export type { ReturnItem, ReturnStatus, ReturnCategory } from './types/returns.types';
export { ReturnsModule } from './modules/returns';
export type {
  ReturnsApiRequest,
  ReturnsApiResponse,
  PartialFailure,
  ReturnsMeta,
  ReturnByOrderIdParams,
  ReturnStatsParams,
  ReturnStatsResult,
  ReturnStatsBucket,
} from './types/returns.types';

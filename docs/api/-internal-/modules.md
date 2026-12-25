[Wildberries API TypeScript SDK](../modules.md) / \<internal\>

# \<internal\>

## Classes

| Class | Description |
| ------ | ------ |
| [\_TokenBucket](classes/TokenBucket.md) | Internal token bucket implementation for rate limiting. |
| [\_GlobalBudget](classes/GlobalBudget.md) | Each rolling window needs only the timestamps of its most recent limit attempts. |
| [RateLimiter](classes/RateLimiter.md) | Rate limiter for API endpoints using the token bucket algorithm. |
| [RetryHandler](classes/RetryHandler.md) | RetryHandler - Automatic retry with exponential backoff |

## Interfaces

| Interface | Description |
| ------ | ------ |
| [ProblemJsonFields](interfaces/ProblemJsonFields.md) | Parsed fields from an RFC 7807 problem+json error response. |
| [PendingRequest](interfaces/PendingRequest.md) | - |
| [RequestWindow](interfaces/RequestWindow.md) | - |
| [RetryConfig](interfaces/RetryConfig.md) | Configuration options for retry behavior |
| [RetryOptions](interfaces/RetryOptions.md) | Options for controlling retry behavior per-operation |
| [ParsedBidRange](interfaces/ParsedBidRange.md) | Parsed components of a WB advert "wrong bid value" 400 detail string. |
| [MainRequest](interfaces/MainRequest.md) | Параметры запроса для формирования главной страницы: - `currentPeriod` — текущий период - `pastPeriod` — предыдущий период для сравнения |
| [MainResponse](interfaces/MainResponse.md) | - |
| [CommonInfo](interfaces/CommonInfo.md) | - |
| [PositionInfo](interfaces/PositionInfo.md) | Информация о позиции товара |
| [SearchReportPositionChartItem](interfaces/SearchReportPositionChartItem.md) | - |
| [SearchReportPositionClusters](interfaces/SearchReportPositionClusters.md) | Количество товаров со средней позицией в поиске: - `firstHundred` — от 1 до 100 - `secondHundred` — от 101 до 200 - `below` — от 201 и ниже |
| [VisibilityInfo](interfaces/VisibilityInfo.md) | Видимость карточек и переходы в карточки. По дням, неделям, месяцам |
| [TableGroupItem](interfaces/TableGroupItem.md) | К группе товаров относятся все карточки, подходящие хотя бы по одному из параметров: - `subjectName` — название предмета - `brandName` — бренд - `tagName` — название ярлыка |
| [TableProductItem](interfaces/TableProductItem.md) | Товар в группе для отчёта по поисковым запросам |
| [TableGroupRequest](interfaces/TableGroupRequest.md) | Параметры запроса для пагинации по группам: - `currentPeriod` — текущий период - `pastPeriod` — предыдущий период для сравнения |
| [TableGroupResponse](interfaces/TableGroupResponse.md) | - |
| [TableDetailsRequest](interfaces/TableDetailsRequest.md) | Параметры запроса для пагинации по товарам в группе: - `currentPeriod` — текущий период - `pastPeriod` — предыдущий период для сравнения |
| [TableDetailsResponse](interfaces/TableDetailsResponse.md) | - |
| [ProductSearchTextsRequest](interfaces/ProductSearchTextsRequest.md) | Параметры для запроса по рейтингу поисковых запросов: - `currentPeriod` — текущий период - `pastPeriod` — предыдущий период для сравнения |
| [ProductSearchTextsResponse](interfaces/ProductSearchTextsResponse.md) | - |
| [TableSearchTextItem](interfaces/TableSearchTextItem.md) | - |
| [ProductOrdersRequest](interfaces/ProductOrdersRequest.md) | - |
| [ProductOrdersResponse](interfaces/ProductOrdersResponse.md) | - |
| [ProductOrdersTextItem](interfaces/ProductOrdersTextItem.md) | - |
| [ProductOrdersMetrics](interfaces/ProductOrdersMetrics.md) | - |
| [OrderBy](interfaces/OrderBy.md) | Параметры сортировки |
| [OrderByGrTe](interfaces/OrderByGrTe.md) | Параметры сортировки |
| [PeriodOrdersRequest](interfaces/PeriodOrdersRequest.md) | Текущий период. Максимум 7 суток |
| [Period](interfaces/Period.md) | Текущий период |
| [PastPeriod](interfaces/PastPeriod.md) | Прошлый период для сравнения. Количество дней — меньше или равно `currentPeriod` |
| [CommonResponseProperties](interfaces/CommonResponseProperties.md) | Результат запроса |
| [SalesFunnelProductReq](interfaces/SalesFunnelProductReq.md) | DETAIL_HISTORY_REPORT: С 2026-09-24 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов. |
| [SalesFunnelGroupReq](interfaces/SalesFunnelGroupReq.md) | GROUPED_HISTORY_REPORT: С 2026-09-24 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов. |
| [SearchReportGroupReq](interfaces/SearchReportGroupReq.md) | SEARCH_QUERIES_PREMIUM_REPORT_GROUP: С 2026-10-12 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов. |
| [SearchReportProductReq](interfaces/SearchReportProductReq.md) | SEARCH_QUERIES_PREMIUM_REPORT_PRODUCT: С 2026-10-12 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов. |
| [StocksReportReq](interfaces/StocksReportReq.md) | - |
| [InventoryHistoryReportReq](interfaces/InventoryHistoryReportReq.md) | Параметры запроса для отчёта по истории запасов (reportType `STOCK_HISTORY_DAILY_CSV`). |
| [NmReportRetryReportRequest](interfaces/NmReportRetryReportRequest.md) | - |
| [NmReportCreateReportResponse](interfaces/NmReportCreateReportResponse.md) | - |
| [NmReportRetryReportResponse](interfaces/NmReportRetryReportResponse.md) | - |
| [CommonReportFilters](interfaces/CommonReportFilters.md) | Общие фильтры по отчёту |
| [PeriodSt](interfaces/PeriodSt.md) | Период |
| [TableOrderBy](interfaces/TableOrderBy.md) | Вид сортировки данных |
| [TableGroupResponseSt](interfaces/TableGroupResponseSt.md) | - |
| [TableGroupItemSt](interfaces/TableGroupItemSt.md) | Данные по группе |
| [TableCommonMetrics](interfaces/TableCommonMetrics.md) | Метрики |
| [FloatGraphByPeriodItem](interfaces/FloatGraphByPeriodItem.md) | Среднее количество заказов за месяц |
| [TableProductItemSt](interfaces/TableProductItemSt.md) | Данные по товару |
| [CommonProductFilters](interfaces/CommonProductFilters.md) | Общие фильтры по товару |
| [TableProductResponse](interfaces/TableProductResponse.md) | - |
| [CommonSizeFilters](interfaces/CommonSizeFilters.md) | Общие фильтры по размеру |
| [TableSizeResponse](interfaces/TableSizeResponse.md) | - |
| [TableOfficeItem](interfaces/TableOfficeItem.md) | Данные по складу |
| [CommonShippingOfficeFilters](interfaces/CommonShippingOfficeFilters.md) | Общие фильтры по регионам отгрузки |
| [TableShippingOfficeResponse](interfaces/TableShippingOfficeResponse.md) | - |
| [TableShippingOfficeItem](interfaces/TableShippingOfficeItem.md) | Данные по региону отгрузки |
| [TableShippingOfficeMetrics](interfaces/TableShippingOfficeMetrics.md) | Общие метрики по регионам/складам отгрузки |
| [DatePeriod](interfaces/DatePeriod.md) | Период дат для v3 Sales Funnel запросов |
| [SalesFunnelOrderBy](interfaces/SalesFunnelOrderBy.md) | Параметры сортировки для v3 Sales Funnel |
| [SalesFunnelTag](interfaces/SalesFunnelTag.md) | Ярлык товара (v3) |
| [SalesFunnelTimeToReady](interfaces/SalesFunnelTimeToReady.md) | Среднее время доставки |
| [SalesFunnelConversions](interfaces/SalesFunnelConversions.md) | Конверсии |
| [SalesFunnelWbClubMetrics](interfaces/SalesFunnelWbClubMetrics.md) | Статистика WB Клуба |
| [SalesFunnelWbClubMetricsDynamic](interfaces/SalesFunnelWbClubMetricsDynamic.md) | Динамика статистики WB Клуба |
| [SalesFunnelProductsRequest](interfaces/SalesFunnelProductsRequest.md) | Запрос списка товаров воронки продаж v3 (Swagger: ProductsRequest) |
| [SalesFunnelProductsHistoryRequest](interfaces/SalesFunnelProductsHistoryRequest.md) | Запрос истории по товарам воронки продаж v3 (Swagger: ProductHistoryRequest) |
| [SalesFunnelGroupedHistoryRequest](interfaces/SalesFunnelGroupedHistoryRequest.md) | Запрос сгруппированной истории воронки продаж v3 (Swagger: GroupedHistoryRequest) |
| [SalesFunnelProduct](interfaces/SalesFunnelProduct.md) | Карточка товара v3 (Swagger: Product) |
| [SalesFunnelHistoryProduct](interfaces/SalesFunnelHistoryProduct.md) | Облегчённая карточка товара для истории v3 (Swagger: HistoryProduct) |
| [SalesFunnelStatistic](interfaces/SalesFunnelStatistic.md) | Статистика за период v3 (Swagger: Statistic) |
| [SalesFunnelComparison](interfaces/SalesFunnelComparison.md) | Сравнение двух периодов v3 (Swagger: Comparison) |
| [SalesFunnelStatistics](interfaces/SalesFunnelStatistics.md) | Статистика по периодам v3 (Swagger: Statistics) |
| [SalesFunnelHistory](interfaces/SalesFunnelHistory.md) | Запись истории v3 (Swagger: History) — использует `date` вместо `dt` |
| [WbWarehousesStockRequest](interfaces/WbWarehousesStockRequest.md) | Request for WB warehouses current inventory |
| [WbWarehouseStockItem](interfaces/WbWarehouseStockItem.md) | Single inventory item — 1 size in 1 WB warehouse |
| [WbWarehousesStockResponse](interfaces/WbWarehousesStockResponse.md) | Response from POST /api/analytics/v1/stocks-report/wb-warehouses |
| [SellerWarehousesStockRequest](interfaces/SellerWarehousesStockRequest.md) | Request for seller warehouses current inventory. No warehouse or size IDs are required — the report covers all seller warehouses. |
| [SellerWarehouseStockItem](interfaces/SellerWarehouseStockItem.md) | Single inventory item — 1 size in 1 seller warehouse. Unlike the WB-warehouses report, no in-transit quantities are returned. |
| [SellerWarehousesStockResponse](interfaces/SellerWarehousesStockResponse.md) | Response from POST /api/analytics/v1/stocks-report/seller-warehouses |
| [PeriodItemRating](interfaces/PeriodItemRating.md) | Current period for item rating. Dates use `YYYY-MM-DD` format. `start` must not be later than `end`, and neither may be earlier than 364 days before yesterday. |
| [PastPeriodItemRating](interfaces/PastPeriodItemRating.md) | Previous period for comparison. Day count must be less than or equal to `currentPeriod`. |
| [OrderByItemRating](interfaces/OrderByItemRating.md) | Sorting parameters for item rating. |
| [ItemRatingRequest](interfaces/ItemRatingRequest.md) | Request parameters for POST /api/analytics/v1/item-rating. Supports a single-period mode (`currentPeriod` only) and a compare mode (`currentPeriod` + `pastPeriod`). |
| [ItemRatingStarMetric](interfaces/ItemRatingStarMetric.md) | Per-star feedback counts with current period, total, and optional dynamics. |
| [TableItemFloat](interfaces/TableItemFloat.md) | Seller rating summary (current + optional dynamics). |
| [FeedbacksIncreaseItem](interfaces/FeedbacksIncreaseItem.md) | Feedback increase summary: total plus per-star breakdown (1-5). |
| [DistributionFeedbackRating](interfaces/DistributionFeedbackRating.md) | Feedback rating value: current rating, optional dynamics, optional percentile. |
| [TableItemBaseCommon](interfaces/TableItemBaseCommon.md) | Base item fields shared by per-item rows. |
| [DistributionTableIndicator](interfaces/DistributionTableIndicator.md) | Per-star/feedback indicator with current value and optional dynamics. |
| [DistributionTableIndicators](interfaces/DistributionTableIndicators.md) | Per-item indicator breakdown (feedback count + per-star counts + disqualified). |
| [DistributionTableItem](interfaces/DistributionTableItem.md) | Single item row in the item-rating response: base fields merged with indicator breakdown. |
| [ItemRatingResponse](interfaces/ItemRatingResponse.md) | Response body for POST /api/analytics/v1/item-rating (the `data` payload). |
| [ItemRatingResponseWrapper](interfaces/ItemRatingResponseWrapper.md) | Top-level response wrapper for POST /api/analytics/v1/item-rating. |
| [ItemRatingV2Request](interfaces/ItemRatingV2Request.md) | Request parameters for the v2 item-rating report. |
| [DistributionFeedbackRatingV2](interfaces/DistributionFeedbackRatingV2.md) | Feedback rating returned for a v2 item row. |
| [DistributionTableItemV2](interfaces/DistributionTableItemV2.md) | A product row returned by the v2 item-rating report. |
| [ItemRatingV2Response](interfaces/ItemRatingV2Response.md) | Response payload for POST /api/analytics/v2/item-rating. |
| [ItemRatingV2ResponseWrapper](interfaces/ItemRatingV2ResponseWrapper.md) | Top-level response wrapper for POST /api/analytics/v2/item-rating. |
| [OrderFeedSelectedPeriod](interfaces/OrderFeedSelectedPeriod.md) | Requested period for the Order Feed report — by date of the current order status. |
| [OrderFeedPagination](interfaces/OrderFeedPagination.md) | Pagination within a single Order Feed data snapshot. |
| [OrderFeedRequest](interfaces/OrderFeedRequest.md) | Request body for POST /api/analytics/v1/order-feed. |
| [OrderFeedOrder](interfaces/OrderFeedOrder.md) | A single order row in the Order Feed report (1 order = 1 assembly order = 1 item). |
| [OrderFeedResponse](interfaces/OrderFeedResponse.md) | Response payload (the `data` object) for POST /api/analytics/v1/order-feed. |
| [OrderFeedResponseWrapper](interfaces/OrderFeedResponseWrapper.md) | Top-level response wrapper for POST /api/analytics/v1/order-feed. |
| [PinnedReviewError](interfaces/PinnedReviewError.md) | Error details for pinned reviews operations |
| [PinReviewItem](interfaces/PinReviewItem.md) | Request item for pinning a review |
| [PinReviewItemResultData](interfaces/PinReviewItemResultData.md) | Result item from pin operation |
| [PinnedReviewItemResult](interfaces/PinnedReviewItemResult.md) | Detailed information about a pinned/unpinned review |
| [PinnedReviewsCreateResponse](interfaces/PinnedReviewsCreateResponse.md) | Response from pin reviews operation |
| [PinnedReviewsDeleteResponse](interfaces/PinnedReviewsDeleteResponse.md) | Response from unpin reviews operation |
| [PinnedReviewsListParams](interfaces/PinnedReviewsListParams.md) | Parameters for listing pinned/unpinned reviews |
| [PinnedReviewsListResponse](interfaces/PinnedReviewsListResponse.md) | Response from list pinned/unpinned reviews |
| [PinnedReviewsCountParams](interfaces/PinnedReviewsCountParams.md) | Parameters for counting pinned/unpinned reviews |
| [PinnedReviewsCountResponse](interfaces/PinnedReviewsCountResponse.md) | Response from count pinned/unpinned reviews |
| [SellerLimit](interfaces/SellerLimit.md) | Seller limit details for pinned reviews |
| [SellerLimitsData](interfaces/SellerLimitsData.md) | Seller limits data for subscription and tariff |
| [PinnedReviewsLimitsResponse](interfaces/PinnedReviewsLimitsResponse.md) | Response from get pinned reviews limits |
| [LastMessage](interfaces/LastMessage.md) | Информация о последнем сообщении в чате |
| [Event](interfaces/Event.md) | - |
| [EventAttachments](interfaces/EventAttachments.md) | Вложения |
| [File](interfaces/File.md) | - |
| [GoodCard](interfaces/GoodCard.md) | Информация о заказе |
| [Image](interfaces/Image.md) | Изображение |
| [EventsResult](interfaces/EventsResult.md) | - |
| [AccountBalanceResponse](interfaces/AccountBalanceResponse.md) | Response from the balance endpoint |
| [RequestDownload](interfaces/RequestDownload.md) | - |
| [GetCategories](interfaces/GetCategories.md) | - |
| [GetList](interfaces/GetList.md) | - |
| [GetDoc](interfaces/GetDoc.md) | - |
| [GetDocs](interfaces/GetDocs.md) | - |
| [SalesReportListRequest](interfaces/SalesReportListRequest.md) | Request body for `getSalesReportsList()` (v1). |
| [SalesReportDetailedRequest](interfaces/SalesReportDetailedRequest.md) | Request body for `getSalesReportsDetailed()` (v1). |
| [SalesReportDetailedByIdRequest](interfaces/SalesReportDetailedByIdRequest.md) | Request body for `getSalesReportsDetailedByReportId()` (v1). |
| [SalesReportListItem](interfaces/SalesReportListItem.md) | Item returned by `getSalesReportsList()` — metadata for a single sales report. All money amounts are `string` (not number) to preserve precision. Use `parseMoneyAmount()` helper for math. |
| [SalesReportDetailedItem](interfaces/SalesReportDetailedItem.md) | Item returned by `getSalesReportsDetailed()` and `getSalesReportsDetailedByReportId()`. |
| [AcquiringReportListRequest](interfaces/AcquiringReportListRequest.md) | Request body for `getAcquiringReportsList()` (v1). |
| [AcquiringReportDetailedRequest](interfaces/AcquiringReportDetailedRequest.md) | Request body for `getAcquiringReportsDetailed()` (v1). |
| [AcquiringReportDetailedByIdRequest](interfaces/AcquiringReportDetailedByIdRequest.md) | Request body for `getAcquiringReportsDetailedByReportId()` (v1). |
| [AcquiringReportListItem](interfaces/AcquiringReportListItem.md) | Item returned by `getAcquiringReportsList()` — metadata for a single acquiring report. All money sums are `string` (not number) — use `parseMoneyAmount()` helper for math. |
| [AcquiringReportDetailedItem](interfaces/AcquiringReportDetailedItem.md) | Item returned by `getAcquiringReportsDetailed()` and `getAcquiringReportsDetailedByReportId()`. Detailed row for acquiring (payment acquisition) fees. |
| [PingResponse](interfaces/PingResponse.md) | Response structure for ping endpoint |
| [NewsItem](interfaces/NewsItem.md) | News item structure from news endpoint |
| [NewsTag](interfaces/NewsTag.md) | News tag structure |
| [NewsResponse](interfaces/NewsResponse.md) | Response structure for news endpoint |
| [NewsRequestParams](interfaces/NewsRequestParams.md) | Parameters for news endpoint request |
| [GetNotificationsParams](interfaces/GetNotificationsParams.md) | Parameters for the seller-portal notifications request |
| [SellerNotificationLinkData](interfaces/SellerNotificationLinkData.md) | Notification button data |
| [SellerNotification](interfaces/SellerNotification.md) | Seller-portal notification item |
| [GetNotificationsResponse](interfaces/GetNotificationsResponse.md) | Response for GET /api/communications/v1/notifications |
| [SellerInfoResponse](interfaces/SellerInfoResponse.md) | Response structure for seller info endpoint |
| [AccessItem](interfaces/AccessItem.md) | Access permission item |
| [InviteInfo](interfaces/InviteInfo.md) | Invite information |
| [CreateInviteRequest](interfaces/CreateInviteRequest.md) | Request to create user invitation |
| [CreateInviteResponse](interfaces/CreateInviteResponse.md) | Response from create invitation endpoint |
| [InviteeInfo](interfaces/InviteeInfo.md) | Invitee information (for invited users) |
| [UserInfo](interfaces/UserInfo.md) | User information |
| [GetUsersParams](interfaces/GetUsersParams.md) | Parameters for getting users list |
| [GetUsersResponse](interfaces/GetUsersResponse.md) | Response from get users endpoint |
| [UserAccessUpdate](interfaces/UserAccessUpdate.md) | User access update item |
| [UpdateUserAccessRequest](interfaces/UpdateUserAccessRequest.md) | Request to update user access |
| [JamSubscriptionDetails](interfaces/JamSubscriptionDetails.md) | Detailed Jam subscription information from GET /api/common/v1/subscriptions |
| [SellerRatingResponse](interfaces/SellerRatingResponse.md) | Seller rating and review count from GET /api/common/v1/rating |
| [GetTariffConstructorOptionsParams](interfaces/GetTariffConstructorOptionsParams.md) | Parameters for GET /api/common/v1/tariff-constructor/options |
| [PlanBuilderPromotion](interfaces/PlanBuilderPromotion.md) | Promo applied to a Plan Builder option. Returned when the option is activated via a promo and the promo period has not expired. |
| [PlanBuilderOptionShort](interfaces/PlanBuilderOptionShort.md) | Short option reference embedded inside an option package. |
| [PlanBuilderOption](interfaces/PlanBuilderOption.md) | An option activated in the Plan Builder outside of any package. |
| [PlanBuilderPackage](interfaces/PlanBuilderPackage.md) | An option package activated in the Plan Builder. |
| [PlanBuilderOptionsInfo](interfaces/PlanBuilderOptionsInfo.md) | Information about all options and option packages the seller activated in the Plan Builder (Tariff Constructor). Returned by GET /api/common/v1/tariff-constructor/options. |
| [ApiCheckedIdentity](interfaces/ApiCheckedIdentity.md) | Hand-maintained TypeScript types for in-store-pickup module OpenAPI reference: wildberries_api_doc/06-in-store-pickup.yaml |
| [ApiCheckIdentityRequest](interfaces/ApiCheckIdentityRequest.md) | - |
| [ApiNewOrder](interfaces/ApiNewOrder.md) | - |
| [ApiNewOrders](interfaces/ApiNewOrders.md) | - |
| [ApiOrder](interfaces/ApiOrder.md) | - |
| [ApiOrderClientInfo](interfaces/ApiOrderClientInfo.md) | - |
| [ApiOrderClientInfoResp](interfaces/ApiOrderClientInfoResp.md) | - |
| [ApiOrders](interfaces/ApiOrders.md) | - |
| [ApiOrdersRequest](interfaces/ApiOrdersRequest.md) | - |
| [PickupMetaDetail](interfaces/PickupMetaDetail.md) | Per-order label-identifier validation detail (meta/details response). |
| [PickupMetaDetailsOrder](interfaces/PickupMetaDetailsOrder.md) | Per-order result in the meta/details response. |
| [CheckMetaValidationResponse](interfaces/CheckMetaValidationResponse.md) | Response from [InStorePickupModule.checkMetaValidation](../classes/InStorePickupModule.md#checkmetavalidation). |
| [PickupCustomsDeclarationItem](interfaces/PickupCustomsDeclarationItem.md) | Per-order item in a setCustomsDeclarationBulk request. |
| [SetCustomsDeclarationBulkRequest](interfaces/SetCustomsDeclarationBulkRequest.md) | Request body for [InStorePickupModule.setCustomsDeclarationBulk](../classes/InStorePickupModule.md#setcustomsdeclarationbulk). |
| [PickupCustomsDeclarationResult](interfaces/PickupCustomsDeclarationResult.md) | Per-order result in the setCustomsDeclarationBulk response. |
| [CustomsDeclarationSetResponse](interfaces/CustomsDeclarationSetResponse.md) | Response from [InStorePickupModule.setCustomsDeclarationBulk](../classes/InStorePickupModule.md#setcustomsdeclarationbulk). |
| [BatchError](interfaces/BatchError.md) | Per-order error in a batch response. |
| [StatusSetResponse](interfaces/StatusSetResponse.md) | Per-order result in a batch status-change response. |
| [BulkStatusChangeResponse](interfaces/BulkStatusChangeResponse.md) | Response from batch status setters (confirm/prepare/receive/reject/cancel). |
| [PickupPrepareError](interfaces/PickupPrepareError.md) | - |
| [PickupPrepareResult](interfaces/PickupPrepareResult.md) | - |
| [PickupOrderStatusBulk](interfaces/PickupOrderStatusBulk.md) | Per-order status in the batch status-info response. |
| [GetStatusInfoResponse](interfaces/GetStatusInfoResponse.md) | Response from [InStorePickupModule.getStatusesBulk](../classes/InStorePickupModule.md#getstatusesbulk). |
| [GetMetaBulkRequest](interfaces/GetMetaBulkRequest.md) | Request body for [InStorePickupModule.getMetaBulk](../classes/InStorePickupModule.md#getmetabulk). |
| [OrderMetaV2](interfaces/OrderMetaV2.md) | Legacy 7.x declaration. WB documents metaDetails entries instead of these flat fields. |
| [GetOrderMetaBulkResponse](interfaces/GetOrderMetaBulkResponse.md) | Historical 7.x return type of [InStorePickupModule.getMetaBulk](../classes/InStorePickupModule.md#getmetabulk). See [PickupMetaDetailsResponse](../interfaces/PickupMetaDetailsResponse.md) for the documented body. The SDK does no flattening. |
| [DeleteMetaBulkRequest](interfaces/DeleteMetaBulkRequest.md) | Request body for [InStorePickupModule.deleteMetaBulk](../classes/InStorePickupModule.md#deletemetabulk). |
| [DeleteMetaBulkResponse](interfaces/DeleteMetaBulkResponse.md) | Response from [InStorePickupModule.deleteMetaBulk](../classes/InStorePickupModule.md#deletemetabulk). |
| [SetSgtinBulkRequest](interfaces/SetSgtinBulkRequest.md) | Request body for [InStorePickupModule.setSgtinBulk](../classes/InStorePickupModule.md#setsgtinbulk). |
| [SetUinBulkRequest](interfaces/SetUinBulkRequest.md) | Request body for [InStorePickupModule.setUinBulk](../classes/InStorePickupModule.md#setuinbulk). |
| [SetImeiBulkRequest](interfaces/SetImeiBulkRequest.md) | Request body for [InStorePickupModule.setImeiBulk](../classes/InStorePickupModule.md#setimeibulk). |
| [SetGtinBulkRequest](interfaces/SetGtinBulkRequest.md) | Request body for [InStorePickupModule.setGtinBulk](../classes/InStorePickupModule.md#setgtinbulk). |
| [SetMetaBulkResponse](interfaces/SetMetaBulkResponse.md) | Response from batch meta-set operations (sgtin/uin/imei/gtin). |
| [OrdersFinalPriceRequest](interfaces/OrdersFinalPriceRequest.md) | Request body for [InStorePickupModule.getOrdersFinalPrice](../classes/InStorePickupModule.md#getordersfinalprice). |
| [FinalPriceData](interfaces/FinalPriceData.md) | Seller prices and buyer-payable sums for one assembly order. |
| [FinalPriceError](interfaces/FinalPriceError.md) | Per-order error from [InStorePickupModule.getOrdersFinalPrice](../classes/InStorePickupModule.md#getordersfinalprice). Known values: `404`/`NotFound`, `400`/`StatusMismatch`, `422`/`PriceNotCalculated` (orders created before 23.07.2026). |
| [OrderFinalPriceResult](interfaces/OrderFinalPriceResult.md) | Per-order result in the final-price response. |
| [OrdersFinalPriceResponse](interfaces/OrdersFinalPriceResponse.md) | Response from [InStorePickupModule.getOrdersFinalPrice](../classes/InStorePickupModule.md#getordersfinalprice). |
| [DBSAddress](interfaces/DBSAddress.md) | Address information for DBS delivery Contains full address and GPS coordinates for delivery routing |
| [DBSOrderNew](interfaces/DBSOrderNew.md) | New DBS order (assembly task) awaiting processing Contains delivery window, customer address, and required metadata |
| [DBSOrder](interfaces/DBSOrder.md) | Completed DBS order information Returned by getOrders for completed/cancelled orders |
| [DBSOrderStatusBulk](interfaces/DBSOrderStatusBulk.md) | Order status from bulk status info endpoint |
| [DBSCheckMetaValidationResponse](interfaces/DBSCheckMetaValidationResponse.md) | Historical 7.x declaration for [OrdersDbsModule.checkMetaValidation](../classes/OrdersDbsModule.md#checkmetavalidation). WB returns the raw body with orders[].metaDetails. Accessing top-level metaDetails is unsafe even when TypeScript accepts it. |
| [StatusSetResponse](interfaces/StatusSetResponse-1.md) | Response item for bulk status change operations |
| [OrderCodeRequest](interfaces/OrderCodeRequest.md) | Request item for receive/reject operations requiring confirmation code |
| [B2BInfoResult](interfaces/B2BInfoResult.md) | B2B buyer information result |
| [GetNewOrdersResponse](interfaces/GetNewOrdersResponse.md) | Response from getNewOrders |
| [GetOrdersParams](interfaces/GetOrdersParams.md) | Parameters for getOrders |
| [GetOrdersResponse](interfaces/GetOrdersResponse.md) | Response from getOrders |
| [GetStatusInfoResponse](interfaces/GetStatusInfoResponse-1.md) | Response from bulk status info endpoint |
| [BulkStatusChangeResponse](interfaces/BulkStatusChangeResponse-1.md) | Response from bulk status change operations |
| [GetB2BInfoResponse](interfaces/GetB2BInfoResponse.md) | Response from B2B info endpoint |
| [OrderGroupsRequest](interfaces/OrderGroupsRequest.md) | Request body for getGroupsInfo Used to query order group information |
| [OrderGroup](interfaces/OrderGroup.md) | A single order group containing related orders |
| [OrderGroupsResponse](interfaces/OrderGroupsResponse.md) | Response from getGroupsInfo |
| [DeliveryDatesRequest](interfaces/DeliveryDatesRequest.md) | Request body for getDeliveryDates Used to query delivery date information for orders |
| [DeliveryDateInfo](interfaces/DeliveryDateInfo.md) | Delivery date information for a single order |
| [DeliveryDatesInfoResponse](interfaces/DeliveryDatesInfoResponse.md) | Response from getDeliveryDates |
| [GetMetaBulkRequest](interfaces/GetMetaBulkRequest-1.md) | Public input for [OrdersDbsModule.getMarkingDetails](../classes/OrdersDbsModule.md#getmarkingdetails) and the legacy checkMetaValidation. |
| [DeleteMetaBulkRequest](interfaces/DeleteMetaBulkRequest-1.md) | Request body for deleteMetaBulk |
| [DeleteMetaBulkResponse](interfaces/DeleteMetaBulkResponse-1.md) | Legacy 7.x deleteMetaBulk declaration. See [DBSBulkMetaWireResponse](../interfaces/DBSBulkMetaWireResponse.md) for the WB body. The SDK does not synthesize orders or success flags. |
| [SetSgtinBulkRequest](interfaces/SetSgtinBulkRequest-1.md) | Request body for setSgtinBulk |
| [SetUinBulkRequest](interfaces/SetUinBulkRequest-1.md) | Request body for setUinBulk |
| [SetImeiBulkRequest](interfaces/SetImeiBulkRequest-1.md) | Request body for setImeiBulk |
| [SetGtinBulkRequest](interfaces/SetGtinBulkRequest-1.md) | Request body for setGtinBulk |
| [SetCustomsDeclarationBulkRequest](interfaces/SetCustomsDeclarationBulkRequest-1.md) | Request body for setCustomsDeclarationBulk |
| [BulkMetaResultItem](interfaces/BulkMetaResultItem.md) | Result item for a single order in bulk metadata set response |
| [BulkMetaError](interfaces/BulkMetaError.md) | Error detail for a single order in bulk metadata operations |
| [SetMetaBulkResponse](interfaces/SetMetaBulkResponse-1.md) | Legacy 7.x declaration for the five bulk marking setters, including customs. See [DBSBulkMetaWireResponse](../interfaces/DBSBulkMetaWireResponse.md) for the WB body with per-row errors. |
| [StickerParams](interfaces/StickerParams.md) | Query parameters for sticker format and dimensions. |
| [StickerRequest](interfaces/StickerRequest.md) | Request body for retrieving DBS order stickers (max 100 order IDs). |
| [StickerItem](interfaces/StickerItem.md) | Individual DBS sticker data item. |
| [StickerResponse](interfaces/StickerResponse.md) | Response containing DBS order stickers. |
| [OrdersFinalPriceRequest](interfaces/OrdersFinalPriceRequest-1.md) | Request body for [OrdersDbsModule.getOrdersFinalPrice](../classes/OrdersDbsModule.md#getordersfinalprice). |
| [FinalPriceData](interfaces/FinalPriceData-1.md) | Seller prices and buyer-payable sums for one assembly order. |
| [FinalPriceError](interfaces/FinalPriceError-1.md) | Per-order error from [OrdersDbsModule.getOrdersFinalPrice](../classes/OrdersDbsModule.md#getordersfinalprice). Known values: `404`/`NotFound`, `400`/`StatusMismatch`, `422`/`PriceNotCalculated` (orders created before 23.07.2026). |
| [OrderFinalPriceResult](interfaces/OrderFinalPriceResult-1.md) | Per-order result in the final-price response. |
| [OrdersFinalPriceResponse](interfaces/OrdersFinalPriceResponse-1.md) | Response from [OrdersDbsModule.getOrdersFinalPrice](../classes/OrdersDbsModule.md#getordersfinalprice). |
| [GetOrdersParams](interfaces/GetOrdersParams-1.md) | Parameters for paginated order listing |
| [StickerRequest](interfaces/StickerRequest-1.md) | Request body for retrieving order stickers |
| [StickerParams](interfaces/StickerParams-1.md) | Query parameters for sticker format and dimensions |
| [CrossBorderStickerRequest](interfaces/CrossBorderStickerRequest.md) | Request body for cross-border order stickers |
| [StatusHistoryRequest](interfaces/StatusHistoryRequest.md) | Request body for cross-border status history lookup |
| [DeleteMetaParams](interfaces/DeleteMetaParams.md) | Query parameters for deleting order metadata by key |
| [MetaSgtinRequest](interfaces/MetaSgtinRequest.md) | Request body for attaching SGTIN marking codes to an order |
| [MetaUinRequest](interfaces/MetaUinRequest.md) | Request body for attaching a UIN to an order |
| [MetaImeiRequest](interfaces/MetaImeiRequest.md) | Request body for attaching an IMEI to an order |
| [MetaGtinRequest](interfaces/MetaGtinRequest.md) | Request body for attaching a GTIN to an order |
| [MetaExpirationRequest](interfaces/MetaExpirationRequest.md) | Request body for attaching an expiration date to an order |
| [MetaCustomsDeclarationRequest](interfaces/MetaCustomsDeclarationRequest.md) | Request body for attaching a customs declaration number to an order |
| [SupplyCreateRequest](interfaces/SupplyCreateRequest.md) | Request body for creating a new supply |
| [AddOrdersToSupplyRequest](interfaces/AddOrdersToSupplyRequest.md) | Request body for adding orders to a supply |
| [TransferSupplyOrdersRequest](interfaces/TransferSupplyOrdersRequest.md) | Request body for moving assembly orders from delivery back to assembly. |
| [TransferOrderToAssembly](interfaces/TransferOrderToAssembly.md) | Per-order result of moving an assembly order from delivery back to assembly. Maps to swagger schema: v3.TransferOrderToAssembly |
| [TransferOrdersToAssemblyResponse](interfaces/TransferOrdersToAssemblyResponse.md) | Response for PATCH /api/marketplace/v3/fbs/supplies/{supplyId}/orders/transfer. Maps to swagger schema: v3.TransferOrdersToAssemblyResponse |
| [TrbxCreateRequest](interfaces/TrbxCreateRequest.md) | Request body for creating boxes (trbx) in a supply |
| [TrbxDeleteRequest](interfaces/TrbxDeleteRequest.md) | Request body for deleting boxes from a supply |
| [TrbxStickerRequest](interfaces/TrbxStickerRequest.md) | Request body for retrieving box stickers |
| [PassCreateRequest](interfaces/PassCreateRequest.md) | Request body for creating a seller pass |
| [PassCreateResponse](interfaces/PassCreateResponse.md) | Response after creating a seller pass |
| [GetSuppliesParams](interfaces/GetSuppliesParams.md) | Query parameters for fetching supplies list |
| [BarcodeParams](interfaces/BarcodeParams.md) | Query parameters for sticker/barcode format |
| [GetMetaMultiRequest](interfaces/GetMetaMultiRequest.md) | Request body for retrieving metadata of multiple orders (max 100) |
| [OrdersRequestAPI](interfaces/OrdersRequestAPI.md) | Generic order IDs request body used across multiple endpoints |
| [OrdersNewResponse](interfaces/OrdersNewResponse.md) | Response containing a list of new (unprocessed) orders |
| [OrdersResponse](interfaces/OrdersResponse.md) | Paginated response containing orders |
| [OrderStatusItem](interfaces/OrderStatusItem.md) | Individual order status entry |
| [OrderStatusResponse](interfaces/OrderStatusResponse.md) | Response containing order statuses |
| [ReshipmentResponse](interfaces/ReshipmentResponse.md) | Response containing orders that require reshipment |
| [ReshipmentOrder](interfaces/ReshipmentOrder.md) | An order that requires reshipment |
| [StickerItem](interfaces/StickerItem-1.md) | Individual sticker data item |
| [StickerResponse](interfaces/StickerResponse-1.md) | Response containing order stickers |
| [CrossBorderStickerItem](interfaces/CrossBorderStickerItem.md) | Individual cross-border sticker data item |
| [CrossBorderStickerResponse](interfaces/CrossBorderStickerResponse.md) | Response containing cross-border order stickers |
| [StatusHistoryEntry](interfaces/StatusHistoryEntry.md) | Individual status entry in status history |
| [StatusHistoryItem](interfaces/StatusHistoryItem.md) | Individual order status history item |
| [StatusHistoryResponse](interfaces/StatusHistoryResponse.md) | Response containing cross-border status history |
| [SupplyCreateResponse](interfaces/SupplyCreateResponse.md) | Response after creating a new supply |
| [SuppliesResponse](interfaces/SuppliesResponse.md) | Paginated response containing supplies |
| [SupplyOrderIdsResponse](interfaces/SupplyOrderIdsResponse.md) | Response containing order IDs within a supply |
| [BarcodeResponse](interfaces/BarcodeResponse.md) | Response containing a supply barcode / QR code |
| [TrbxListResponse](interfaces/TrbxListResponse.md) | Response containing a list of supply boxes |
| [TrbxCreateResponse](interfaces/TrbxCreateResponse.md) | Response after creating boxes in a supply |
| [Order](interfaces/Order.md) | Assembly order (sborochnoe zadanie) with full details |
| [Supply](interfaces/Supply.md) | Supply (postavka) entity representing a shipment batch |
| [OrderNew](interfaces/OrderNew.md) | New (unprocessed) assembly order with additional pricing and metadata fields |
| [SupplyTrbx](interfaces/SupplyTrbx.md) | Supply box (transport box) entity |
| [TrbxStickers](interfaces/TrbxStickers.md) | Box sticker data with encoded barcode and file content |
| [PassOffice](interfaces/PassOffice.md) | Warehouse office data for seller pass registration |
| [Pass](interfaces/Pass.md) | Seller pass for warehouse access |
| [CrossborderTurkeyClientInfo](interfaces/CrossborderTurkeyClientInfo.md) | Client information for cross-border orders from Turkey |
| [CrossborderTurkeyClientInfoResp](interfaces/CrossborderTurkeyClientInfoResp.md) | Response wrapper for cross-border Turkey client information |
| [ArchiveOrderPriceInfo](interfaces/ArchiveOrderPriceInfo.md) | Price information for an archived FBS order Maps to swagger schema: v3.ArchiveOrderPriceInfo |
| [ArchiveOrderProduct](interfaces/ArchiveOrderProduct.md) | Product details for an archived FBS order Maps to swagger schema: v3.ArchiveOrderProduct |
| [ArchiveOrderStatus](interfaces/ArchiveOrderStatus.md) | Status information for an archived FBS order Maps to swagger schema: v3.ArchiveOrderStatus |
| [ArchiveOrder](interfaces/ArchiveOrder.md) | A single archived FBS assembly order Maps to swagger schema: v3.ArchiveOrder |
| [ArchiveOrdersResponse](interfaces/ArchiveOrdersResponse.md) | Response for GET /api/marketplace/v3/fbs/orders/archive Maps to swagger schema: v3.ArchiveOrdersResponse |
| [ArchiveOrdersParams](interfaces/ArchiveOrdersParams.md) | Query parameters for GET /api/marketplace/v3/fbs/orders/archive Maps to swagger schema: v3.ArchiveOrdersParams |
| [SpotCountry](interfaces/SpotCountry.md) | OKSM (All-Russian Classifier of World Countries) country entry |
| [SpotCountriesResponse](interfaces/SpotCountriesResponse.md) | Response for GET /api/marketplace/v3/fbs/dictionaries/countries/oksm Maps to swagger schema: CountriesOKSMList |
| [SupplySpotRequest](interfaces/SupplySpotRequest.md) | Request body for adding SPOT data to a supply. Maps to the inline request body of PUT /api/marketplace/v3/fbs/supplies/{supplyId}/spot |
| [SuppliesSpotListRequest](interfaces/SuppliesSpotListRequest.md) | Request body for getting SPOT data for a list of supplies. Maps to the inline request body of POST /api/marketplace/v3/fbs/supplies/spot/list |
| [SupplySpotError](interfaces/SupplySpotError.md) | Per-supply error entry returned when SPOT data cannot be provided. Maps to swagger schema: ApiErrorV3 |
| [SupplySpotData](interfaces/SupplySpotData.md) | SPOT data for a single supply — echo of the data submitted via `updateSupplySpot()` plus the DOPP formation status. Maps to swagger schema: SupplySpotData |
| [SupplySpotItem](interfaces/SupplySpotItem.md) | Per-supply entry in the SPOT data list response. Maps to swagger schema: SupplySpotDataResponse.supplies items |
| [SuppliesSpotListResponse](interfaces/SuppliesSpotListResponse.md) | Response for POST /api/marketplace/v3/fbs/supplies/spot/list Maps to swagger schema: SupplySpotDataResponse |
| [SupplySpotStickerResponse](interfaces/SupplySpotStickerResponse.md) | Response for GET /api/marketplace/v3/fbs/supplies/{supplyId}/stickers/spot Maps to swagger schema: SupplySpotQRCode |
| [SupplyShippingPoint](interfaces/SupplyShippingPoint.md) | Supply shipping point returned by the per-supply shipping-points method — the points available for the SPECIFIED supply. Unlike the deprecated global ShippingPoint: no `cargoTypes` filter (per-supply availability replaces it), `officeType` adds `pfc`/`gpp`, and each point reports whether it is available for this supply (`available`). Maps to swagger schema: SupplyShippingPoint |
| [SupplyShippingPointsParams](interfaces/SupplyShippingPointsParams.md) | Query parameters for GET /api/marketplace/v3/fbs/supplies/{supplyId}/shipping-points |
| [SupplyShippingPointsResponse](interfaces/SupplyShippingPointsResponse.md) | Response for GET /api/marketplace/v3/fbs/supplies/{supplyId}/shipping-points Maps to swagger schema: SupplyShippingPointsResponse |
| [UpdateSupplyShippingMethod](interfaces/UpdateSupplyShippingMethod.md) | Per-supply shipping parameters entry. Maps to swagger schema: UpdateSupplyShippingMethod |
| [UpdateSuppliesShippingMethodRequest](interfaces/UpdateSuppliesShippingMethodRequest.md) | Request body for PATCH /api/marketplace/v3/fbs/supplies/shipping-method Maps to swagger schema: UpdateSuppliesShippingMethodRequest |
| [SupplyShippingMethodError](interfaces/SupplyShippingMethodError.md) | Per-supply error entry in the shipping-method response. Maps to swagger schema: ReplyBatchError |
| [UpdatedSupplies](interfaces/UpdatedSupplies.md) | Per-supply processing result. Maps to swagger schema: UpdatedSupplies |
| [UpdateSuppliesResponse](interfaces/UpdateSuppliesResponse.md) | Response for PATCH /api/marketplace/v3/fbs/supplies/shipping-method Maps to swagger schema: UpdateSuppliesResponse |
| [UpdateSupplyWaybill](interfaces/UpdateSupplyWaybill.md) | Per-supply electronic waybill (ETrN) entry. Maps to swagger schema: UpdateSupplyWaybill |
| [UpdateSuppliesWaybillRequest](interfaces/UpdateSuppliesWaybillRequest.md) | Request body for PATCH /api/marketplace/v3/fbs/supplies/waybill Maps to swagger schema: UpdateSuppliesWaybill |
| [SupplyWaybillStatusError](interfaces/SupplyWaybillStatusError.md) | Per-supply error entry in the waybill-status response. `detail` is one of: `IncorrectRequestBody` (400 — malformed supply ID), `NotFound` (404), `WaybillUUIDNotSpecified` (409 — no waybill ID set for the supply). Maps to swagger schema: SupplyWaybillStatus.error |
| [SupplyWaybillStatus](interfaces/SupplyWaybillStatus.md) | Per-supply electronic waybill (ETrN) processing status. Maps to swagger schema: SupplyWaybillStatus |
| [GetSuppliesWaybillStatusRequest](interfaces/GetSuppliesWaybillStatusRequest.md) | Request body for POST /api/marketplace/v3/fbs/supplies/waybill/status Maps to swagger schema: GetSuppliesWaybillStatusRequest |
| [GetSuppliesWaybillStatusResponse](interfaces/GetSuppliesWaybillStatusResponse.md) | Response for POST /api/marketplace/v3/fbs/supplies/waybill/status Maps to swagger schema: GetSuppliesWaybillStatusResponse |
| [ModelsVolumeTariff](interfaces/ModelsVolumeTariff.md) | - |
| [ModelsGoodInBox](interfaces/ModelsGoodInBox.md) | - |
| [ModelsDateFilterRequest](interfaces/ModelsDateFilterRequest.md) | - |
| [ModelsItemDiscrepancyResponse](interfaces/ModelsItemDiscrepancyResponse.md) | - |
| [ModelsDiscrepancyResponseItem](interfaces/ModelsDiscrepancyResponseItem.md) | - |
| [ModelsItemScans](interfaces/ModelsItemScans.md) | - |
| [DBWClientInfo](interfaces/DBWClientInfo.md) | Buyer information for a DBW order |
| [GetDBWClientInfoResponse](interfaces/GetDBWClientInfoResponse.md) | Response from POST /api/marketplace/v3/dbw/orders/client |
| [ModelsItem](interfaces/ModelsItem.md) | Товар в запросе добавления в черновик поставки (spec: `models.Item`). |
| [ModelsDraftCreateResponse](interfaces/ModelsDraftCreateResponse.md) | Ответ на создание черновика поставки. |
| [ModelsDraftItem](interfaces/ModelsDraftItem.md) | Черновик поставки — элемент списка `listDrafts()`. |
| [ModelsListDraftsResponse](interfaces/ModelsListDraftsResponse.md) | Ответ на получение списка черновиков поставок. |
| [ModelsDraftItemItem](interfaces/ModelsDraftItemItem.md) | Товар в черновике поставки — элемент списка `getDraftItems()`. |
| [ModelsListDraftItemsResponse](interfaces/ModelsListDraftItemsResponse.md) | Ответ на получение списка товаров в черновике поставки. |
| [ModelsDraftAdditemsRequest](interfaces/ModelsDraftAdditemsRequest.md) | Тело запроса `addDraftItems()` — добавление товаров в черновик поставки. Максимум 1000 элементов в массиве `items`. |
| [ModelsDraftAddItemsResultError](interfaces/ModelsDraftAddItemsResultError.md) | Ошибка валидации SKU при добавлении товаров в черновик. |
| [ModelsDraftAddItemsResultItem](interfaces/ModelsDraftAddItemsResultItem.md) | Элемент результата добавления товаров — невалидный SKU с описанием ошибки. |
| [ModelsDraftAddItemsErrorResponse](interfaces/ModelsDraftAddItemsErrorResponse.md) | Ответ на добавление товаров в черновик поставки. |
| [ModelsDraftDeleteitemsRequest](interfaces/ModelsDraftDeleteitemsRequest.md) | Тело запроса `deleteDraftItems()` — удаление товаров из черновика поставки. |
| [ModelsDraftDeleteItemsErrorResponse](interfaces/ModelsDraftDeleteItemsErrorResponse.md) | Ответ на удаление товаров из черновика поставки. |
| [StoreContactRequestBody](interfaces/StoreContactRequestBody.md) | Контакты склада продавца |
| [ResponseCardCreate](interfaces/ResponseCardCreate.md) | - |
| [RequestMoveNmsImtConn](interfaces/RequestMoveNmsImtConn.md) | - |
| [RequestMoveNmsImtDisconn](interfaces/RequestMoveNmsImtDisconn.md) | - |
| [ResponseContentError](interfaces/ResponseContentError.md) | - |
| [Good](interfaces/Good.md) | - |
| [SizeGoodReq](interfaces/SizeGoodReq.md) | - |
| [ClubDiscReq](interfaces/ClubDiscReq.md) | - |
| [B2bWholesaleGood](interfaces/B2bWholesaleGood.md) | - |
| [B2bWholesaleTaskResult](interfaces/B2bWholesaleTaskResult.md) | Результат обработки одной позиции загрузки оптовых скидок B2B. |
| [GoodsList](interfaces/GoodsList.md) | Размеры товара |
| [WholesaleDiscountThreshold](interfaces/WholesaleDiscountThreshold.md) | Порог оптовой скидки для B2B-продаж. |
| [SizeGood](interfaces/SizeGood.md) | Информация о размере |
| [GoodBufferHistory](interfaces/GoodBufferHistory.md) | - |
| [GoodHistory](interfaces/GoodHistory.md) | - |
| [SupplierTaskMetadata](interfaces/SupplierTaskMetadata.md) | Данные ответа |
| [SupplierTaskMetadataBuffer](interfaces/SupplierTaskMetadataBuffer.md) | Данные ответа |
| [QuarantineGoods](interfaces/QuarantineGoods.md) | - |
| [Office](interfaces/Office.md) | Данные о складе WB |
| [Warehouse](interfaces/Warehouse.md) | Данные о складе продавца |
| [ResponsePublicViewerPublicErrorsTableListV2](interfaces/ResponsePublicViewerPublicErrorsTableListV2.md) | - |
| [ModelsErrorTableListPublicRespV2](interfaces/ModelsErrorTableListPublicRespV2.md) | Данные ответа |
| [ModelsErrorTableListPublicRespV2Item](interfaces/ModelsErrorTableListPublicRespV2Item.md) | - |
| [ViewerContractPublicErrorsCursorOutput](interfaces/ViewerContractPublicErrorsCursorOutput.md) | Пагинатор |
| [ModelsErrorSubject](interfaces/ModelsErrorSubject.md) | - |
| [ModelsErrorBrand](interfaces/ModelsErrorBrand.md) | - |
| [RequestPublicViewerPublicErrorsTableListV2](interfaces/RequestPublicViewerPublicErrorsTableListV2.md) | - |
| [SwaggerPublicErrorsCursorInput](interfaces/SwaggerPublicErrorsCursorInput.md) | Пагинатор |
| [SwaggerPublicErrorsOrderV2](interfaces/SwaggerPublicErrorsOrderV2.md) | Порядок выдачи пакетов |
| [Brand](interfaces/Brand.md) | Бренд |
| [BrandsResponse](interfaces/BrandsResponse.md) | Ответ со списком брендов |
| [UploadTaskResponse](interfaces/UploadTaskResponse.md) | Response for upload task creation (POST /api/v2/upload/task, /task/size, /task/club-discount) |
| [B2bWholesaleUploadTaskResponse](interfaces/B2bWholesaleUploadTaskResponse.md) | Response for B2B wholesale discount upload (POST /api/discounts-prices/v1/upload/task/b2b/wholesale). |
| [TaskHistoryResponse](interfaces/TaskHistoryResponse.md) | Response for processed upload tasks history (GET /api/v2/history/tasks) |
| [GoodsHistoryResponse](interfaces/GoodsHistoryResponse.md) | Response for goods in processed upload (GET /api/v2/history/goods/task) |
| [TaskBufferResponse](interfaces/TaskBufferResponse.md) | Response for buffer upload tasks (GET /api/v2/buffer/tasks) |
| [GoodsBufferResponse](interfaces/GoodsBufferResponse.md) | Response for goods in buffer upload (GET /api/v2/buffer/goods/task) |
| [GoodsFilterResponse](interfaces/GoodsFilterResponse.md) | Response for goods list with prices (GET /api/v2/list/goods/filter) |
| [GoodsFilterByNmResponse](interfaces/GoodsFilterByNmResponse.md) | Response for goods list by article numbers (POST /api/v2/list/goods/filter) |
| [SizeGoodsResponse](interfaces/SizeGoodsResponse.md) | Response for size-specific pricing (GET /api/v2/list/goods/size/nm) |
| [QuarantineGoodsResponse](interfaces/QuarantineGoodsResponse.md) | Response for quarantine goods (GET /api/v2/list/goods/quarantine) |
| [ParentCategory](interfaces/ParentCategory.md) | Родительская категория |
| [GetParentAllResponse](interfaces/GetParentAllResponse.md) | Response for parent categories (GET /content/v2/object/parent/all) |
| [DirectoryColor](interfaces/DirectoryColor.md) | Цвет из справочника |
| [GetDirectoryColorsResponse](interfaces/GetDirectoryColorsResponse.md) | Response for colors directory (GET /content/v2/directory/colors) |
| [DirectoryCountry](interfaces/DirectoryCountry.md) | Страна из справочника |
| [GetDirectoryCountriesResponse](interfaces/GetDirectoryCountriesResponse.md) | Response for countries directory (GET /content/v2/directory/countries) |
| [ContentTag](interfaces/ContentTag.md) | Ярлык (тег контента) |
| [GetContentTagsResponse](interfaces/GetContentTagsResponse.md) | Response for content tags (GET /content/v2/tags) |
| [SubjectCharacteristic](interfaces/SubjectCharacteristic.md) | Characteristic metadata for a product category (subject). Returned by `getObjectCharc()`. |
| [CardCharacteristicInput](interfaces/CardCharacteristicInput.md) | Characteristic value for card create/update requests. Used in `createCardsUpload()`, `createUploadAdd()`, `createCardsUpdate()`. |
| [CardCharacteristicOutput](interfaces/CardCharacteristicOutput.md) | Characteristic value returned in card listing responses. Includes the characteristic name in addition to id and value. Returned by `getCardsList()`, `getCardsCursorList()`. |
| [ResponseWithReturn](interfaces/ResponseWithReturn.md) | - |
| [Timestamps](interfaces/Timestamps.md) | Временные отметки |
| [StatInterval](interfaces/StatInterval.md) | - |
| [StatDate](interfaces/StatDate.md) | - |
| [Stat](interfaces/Stat.md) | - |
| [StatsBlok1](interfaces/StatsBlok1.md) | - |
| [StatsBlok2](interfaces/StatsBlok2.md) | - |
| [RequestWithDate](interfaces/RequestWithDate.md) | - |
| [RequestWithCampaignID](interfaces/RequestWithCampaignID.md) | - |
| [RequestWithInterval](interfaces/RequestWithInterval.md) | - |
| [GetV4FullStatsParams](interfaces/GetV4FullStatsParams.md) | Query-параметры метода getAdvV4Fullstats (GET /api/advert/v4/fullstats). |
| [V4FullStatsRow](interfaces/V4FullStatsRow.md) | Строка статистики V4 fullstats: кампания × артикул × дата × размещение × тип конверсии. |
| [V4FullStatsResponse](interfaces/V4FullStatsResponse.md) | Ответ метода getAdvV4Fullstats (GET /api/advert/v4/fullstats). |
| [FullStatsItem](interfaces/FullStatsItem.md) | Статистика по одной кампании за период, указанный в запросе. По всем артикулам WB и платформам |
| [DaysV3Item](interfaces/DaysV3Item.md) | Элемент статистики по дням (V3) |
| [DaysV3AppItem](interfaces/DaysV3AppItem.md) | Элемент статистики по платформе (V3) |
| [DaysV3NmItem](interfaces/DaysV3NmItem.md) | Элемент статистики по артикулу WB (V3) |
| [BoosterStatsV3Item](interfaces/BoosterStatsV3Item.md) | Элемент статистики по средней позиции товара (V3) |
| [V0GetNormQueryStatsRequest](interfaces/V0GetNormQueryStatsRequest.md) | Запрос статистики по поисковым кластерам |
| [V0GetNormQueryStatsRequestItem](interfaces/V0GetNormQueryStatsRequestItem.md) | Элемент запроса статистики по поисковым кластерам |
| [V0GetNormQueryStatsResponse](interfaces/V0GetNormQueryStatsResponse.md) | Статистика по поисковым кластерам |
| [V0GetNormQueryStatsItem](interfaces/V0GetNormQueryStatsItem.md) | Элемент статистики по поисковым кластерам |
| [V0GetNormQueryStatsItemStat](interfaces/V0GetNormQueryStatsItemStat.md) | Статистика по конкретному поисковому кластеру |
| [V0GetNormQueryListRequest](interfaces/V0GetNormQueryListRequest.md) | Запрос списка активных и неактивных поисковых кластеров (v0) |
| [V0GetNormQueryListRequestItem](interfaces/V0GetNormQueryListRequestItem.md) | Элемент запроса списка поисковых кластеров |
| [V0GetNormQueryListResponse](interfaces/V0GetNormQueryListResponse.md) | Ответ со списком поисковых кластеров (v0). Сохраняет опциональные поля SDK 7.x. |
| [V0GetNormQueryListResponseItem](interfaces/V0GetNormQueryListResponseItem.md) | Элемент ответа со списком поисковых кластеров |
| [V0GetNormQueryListResponseItemNormQueries](interfaces/V0GetNormQueryListResponseItemNormQueries.md) | Поисковые кластеры по статусу |
| [V1GetNormQueryStatsRequest](interfaces/V1GetNormQueryStatsRequest.md) | Запрос ежедневной статистики по поисковым кластерам (v1) |
| [V1GetNormQueryStatsRequestItem](interfaces/V1GetNormQueryStatsRequestItem.md) | Элемент запроса ежедневной статистики по поисковым кластерам |
| [V1GetNormQueryStatsResponse](interfaces/V1GetNormQueryStatsResponse.md) | Ответ с ежедневной статистикой по поисковым кластерам (v1) в SDK 7.x. Фактическая схема WB допускает пропуски и null, см. [V1GetNormQueryStatsWireResponse](../interfaces/V1GetNormQueryStatsWireResponse.md). |
| [V1GetNormQueryStatsResponseItem](interfaces/V1GetNormQueryStatsResponseItem.md) | Элемент ответа с ежедневной статистикой |
| [V1GetNormQueryStatsResponseItemDailyStat](interfaces/V1GetNormQueryStatsResponseItemDailyStat.md) | Статистика за конкретный день |
| [V1GetNormQueryStatsResponseItemStat](interfaces/V1GetNormQueryStatsResponseItemStat.md) | Статистика по конкретному поисковому кластеру (v1) |
| [V0SetNormQueryBidsRequest](interfaces/V0SetNormQueryBidsRequest.md) | Запрос на установку ставок для поисковых кластеров |
| [V0SetNormQueryBidsRequestItem](interfaces/V0SetNormQueryBidsRequestItem.md) | Элемент запроса на установку ставки |
| [V0GetNormQueryBidsRequest](interfaces/V0GetNormQueryBidsRequest.md) | Запрос на получение ставок поисковых кластеров |
| [V0GetNormQueryBidsRequestItem](interfaces/V0GetNormQueryBidsRequestItem.md) | Элемент запроса на получение ставок |
| [V0GetNormQueryBidsItem](interfaces/V0GetNormQueryBidsItem.md) | Элемент ставки поискового кластера |
| [V0SetMinusNormQueryRequest](interfaces/V0SetMinusNormQueryRequest.md) | Запрос на установку/удаление минус-фраз |
| [V0GetNormQueryMinusRequest](interfaces/V0GetNormQueryMinusRequest.md) | Запрос на получение минус-фраз |
| [V0GetNormQueryMinusRequestItem](interfaces/V0GetNormQueryMinusRequestItem.md) | Элемент запроса на получение минус-фраз |
| [V0GetNormQueryMinusResponse](interfaces/V0GetNormQueryMinusResponse.md) | Ответ со списком минус-фраз |
| [V0GetNormQueryMinusResponseItem](interfaces/V0GetNormQueryMinusResponseItem.md) | Элемент ответа со списком минус-фраз |
| [BidsKopecks](interfaces/BidsKopecks.md) | Ставки в копейках для поиска и рекомендаций. Ставка в копейках (например, 250 = 2.50 RUB) |
| [Subject](interfaces/Subject.md) | Предмет/категория товара |
| [NmSettingV2](interfaces/NmSettingV2.md) | Настройки артикула для V2 API. Использует ставки в копейках (bids_kopecks) вместо устаревшего bid. |
| [AdvertTimestamps](interfaces/AdvertTimestamps.md) | Временные метки кампании |
| [AdvertSettings](interfaces/AdvertSettings.md) | Настройки кампании |
| [AdvertPlacements](interfaces/AdvertPlacements.md) | Места размещения кампании |
| [AdvertV2](interfaces/AdvertV2.md) | Информация о кампании из V2 API. Использует bid_type: 'unified' | 'manual' и ставки в копейках. |
| [GetV3AdvertsParams](interfaces/GetV3AdvertsParams.md) | Параметры метода getAdvertsV3 (GET /api/advert/v3/adverts). |
| [V3AdvertSettings](interfaces/V3AdvertSettings.md) | Настройки кампании в V3. Поля в camelCase, `placements` — массив. |
| [V3AdvertBidsKopecks](interfaces/V3AdvertBidsKopecks.md) | Ставка товара в V3 — по одному элементу на место размещения. В V2 ставки задавались объектом `bids_kopecks { search, recommendations }`. |
| [V3AdvertNm](interfaces/V3AdvertNm.md) | Товар (артикул) кампании в V3. Заменяет `NmSettingV2` из V2: `nm_id` → `nmId`, `bids_kopecks` → `bids`. |
| [V3AdvertRestrictions](interfaces/V3AdvertRestrictions.md) | Ограничения кампании в V3. |
| [V3GetAdverts](interfaces/V3GetAdverts.md) | Информация о кампании из V3 API (GET /api/advert/v3/adverts). Поля в camelCase; `advertId` вместо `id` из V2. |
| [V3GetAdvertsResponse](interfaces/V3GetAdvertsResponse.md) | Ответ метода getAdvertsV3 (GET /api/advert/v3/adverts). В отличие от V2 ответ постраничный: `next` — пустая строка, когда все кампании получены. |
| [MediaStatsParams](interfaces/MediaStatsParams.md) | Query-параметры методов статистики WB Медиа (`getMediaCampaignsStats()`, `getMediaGroupsStats()`, `getMediaCreativesStats()`). Серверные значения по умолчанию: `next = ''`, `limit = 20`. |
| [MediaStatsBaseRequest](interfaces/MediaStatsBaseRequest.md) | Базовое тело запроса статистики WB Медиа. `dateFrom` и `dateTo` включаются в период; при постраничном обходе передавайте в каждом запросе те же значения, что и в первом. |
| [MediaGroupsStatsRequest](interfaces/MediaGroupsStatsRequest.md) | Тело запроса метода getMediaGroupsStats (POST /advert/v1/media/groups/stats). |
| [MediaCreativesStatsRequest](interfaces/MediaCreativesStatsRequest.md) | Тело запроса метода getMediaCreativesStats (POST /advert/v1/media/creatives/stats). |
| [AttributionMetrics](interfaces/AttributionMetrics.md) | Метрики атрибуции для групп и креативов. |
| [Attribution](interfaces/Attribution.md) | Атрибуция по группам и креативам (без ДРР). |
| [CampaignAttributionMetrics](interfaces/CampaignAttributionMetrics.md) | Метрики атрибуции для кампаний — как [AttributionMetrics](interfaces/AttributionMetrics.md) плюс ДРР. |
| [CampaignAttribution](interfaces/CampaignAttribution.md) | Атрибуция по кампаниям. |
| [VideoStats](interfaces/VideoStats.md) | Видеометрика. Заполняется для кампаний типа `video`; у остальных типов поле `video` отсутствует. |
| [MediaCampaignStats](interfaces/MediaCampaignStats.md) | Строка статистики по кампании — ответ метода getMediaCampaignsStats. |
| [MediaGroupStats](interfaces/MediaGroupStats.md) | Строка статистики по группе — ответ метода getMediaGroupsStats. |
| [MediaCreativeStats](interfaces/MediaCreativeStats.md) | Строка статистики по креативу — ответ метода getMediaCreativesStats. |
| [MediaCampaignsStatsResponse](interfaces/MediaCampaignsStatsResponse.md) | Ответ метода getMediaCampaignsStats. `next` — пустая строка, когда все данные получены. |
| [MediaGroupsStatsResponse](interfaces/MediaGroupsStatsResponse.md) | Ответ метода getMediaGroupsStats. `next` — пустая строка, когда все данные получены. |
| [MediaCreativesStatsResponse](interfaces/MediaCreativesStatsResponse.md) | Ответ метода getMediaCreativesStats. `next` — пустая строка, когда все данные получены. |
| [CampaignListItem](interfaces/CampaignListItem.md) | Campaign list item in count response |
| [CampaignGroup](interfaces/CampaignGroup.md) | Campaign group by type/status in count response |
| [GetCampaignCountResponse](interfaces/GetCampaignCountResponse.md) | Response from campaign count endpoint |
| [CreateCampaignRequest](interfaces/CreateCampaignRequest.md) | Request to create a campaign |
| [SupplierSubject](interfaces/SupplierSubject.md) | Subject item for campaigns |
| [GetSupplierSubjectsParams](interfaces/GetSupplierSubjectsParams.md) | Parameters for getting supplier subjects |
| [SupplierNmItem](interfaces/SupplierNmItem.md) | Product card item for campaigns |
| [UpdateBidsRequest](interfaces/UpdateBidsRequest.md) | Request for updating bids in campaigns (V1 API) |
| [UpdateBidsCampaign](interfaces/UpdateBidsCampaign.md) | Campaign bid configuration |
| [UpdateBidsArticle](interfaces/UpdateBidsArticle.md) | Article bid configuration in kopecks |
| [UpdateBidsResponse](interfaces/UpdateBidsResponse.md) | Response from updateBids (V1 API) |
| [UpdateBidsResultCampaign](interfaces/UpdateBidsResultCampaign.md) | Result of bid update for a campaign |
| [UpdateBidsResultArticle](interfaces/UpdateBidsResultArticle.md) | Result of bid update for an article |
| [V2GetConfigResponse](interfaces/V2GetConfigResponse.md) | Ответ метода GET /api/advert/v1/config — конфигурация кабинета продвижения. |
| [V1SetNormQueryBidsRequestItem](interfaces/V1SetNormQueryBidsRequestItem.md) | Элемент запроса на установку ставки для поискового кластера (V1, валюта кабинета). |
| [V1SetNormQueryBidsRequest](interfaces/V1SetNormQueryBidsRequest.md) | Запрос на установку ставок для поисковых кластеров (V1, валюта кабинета). |
| [V1SetNormQueryBidsSuccessItem](interfaces/V1SetNormQueryBidsSuccessItem.md) | Успешно обработанный элемент ставки (V1). |
| [V1SetNormQueryBidsFailItem](interfaces/V1SetNormQueryBidsFailItem.md) | Элемент с причиной отклонения ставки (V1). |
| [V1SetNormQueryBidsResponse](interfaces/V1SetNormQueryBidsResponse.md) | Ответ метода POST /api/advert/v1/normquery/bids (V1, валюта кабинета). |
| [UpdateCampaignProductsRequest](interfaces/UpdateCampaignProductsRequest.md) | Request for adding/removing products from campaigns |
| [CampaignProductsUpdate](interfaces/CampaignProductsUpdate.md) | Single campaign update item |
| [UpdateCampaignProductsResponse](interfaces/UpdateCampaignProductsResponse.md) | Response from updateCampaignProducts |
| [CampaignProductsResult](interfaces/CampaignProductsResult.md) | Result for a single campaign update |
| [GetMinusPhrasesRequest](interfaces/GetMinusPhrasesRequest.md) | Request to get minus phrases for campaigns |
| [GetMinusPhrasesRequestItem](interfaces/GetMinusPhrasesRequestItem.md) | Item in get minus phrases request |
| [GetMinusPhrasesResponse](interfaces/GetMinusPhrasesResponse.md) | Response with minus phrases |
| [GetMinusPhrasesResponseItem](interfaces/GetMinusPhrasesResponseItem.md) | Item in get minus phrases response |
| [SetMinusPhrasesRequest](interfaces/SetMinusPhrasesRequest.md) | Request to set minus phrases for a campaign WARNING: Sending an empty norm_queries array REMOVES ALL minus phrases! |
| [GetSearchClusterStatsRequest](interfaces/GetSearchClusterStatsRequest.md) | Request to get search cluster statistics |
| [GetSearchClusterStatsRequestItem](interfaces/GetSearchClusterStatsRequestItem.md) | Item in search cluster stats request |
| [GetSearchClusterStatsResponse](interfaces/GetSearchClusterStatsResponse.md) | Response with search cluster statistics |
| [GetSearchClusterStatsItem](interfaces/GetSearchClusterStatsItem.md) | Statistics item for a campaign/product |
| [SearchClusterStatEntry](interfaces/SearchClusterStatEntry.md) | Statistics entry for a single search cluster |
| [GetBidsRecommendationsParams](interfaces/GetBidsRecommendationsParams.md) | Parameters for the bid recommendations endpoint |
| [ReachBid](interfaces/ReachBid.md) | Bid value in kopecks |
| [NormQueryBidRecommendation](interfaces/NormQueryBidRecommendation.md) | Recommended bids for a search cluster (norm query) |
| [BaseBidRecommendation](interfaces/BaseBidRecommendation.md) | Recommended base bids for the product card |
| [CpcBidRecommendationLevel](interfaces/CpcBidRecommendationLevel.md) | Recommended CPC bids per listing position range. |
| [BidsRecommendationsResponse](interfaces/BidsRecommendationsResponse.md) | Response from GET /api/advert/v0/bids/recommendations |
| [WireBid](interfaces/WireBid.md) | - |
| [WireReachBid](interfaces/WireReachBid.md) | - |
| [RecommendationError](interfaces/RecommendationError.md) | Per-item error returned in the `errors` array on partial success (HTTP 200). |
| [RecommendationsSetItem](interfaces/RecommendationsSetItem.md) | A recommended-items assignment for one product card (`/set` request item). |
| [RecommendationEntry](interfaces/RecommendationEntry.md) | One product's current recommendation assignments (`/list` response entry). |
| [SetRecommendationsResponse](interfaces/SetRecommendationsResponse.md) | Response for POST /api/content/v1/recommendations/set. `data` is `null`. On PARTIAL success WB still returns HTTP 200 — inspect `errors`. |
| [ListRecommendationsRequest](interfaces/ListRecommendationsRequest.md) | Request filter for POST /api/content/v1/recommendations/list. INFERRED shape — verify the exact filter fields against the live spec (AC#9). |
| [ListRecommendationsResponse](interfaces/ListRecommendationsResponse.md) | Response for POST /api/content/v1/recommendations/list — entries in `data`. |
| [V2BudgetRequest](interfaces/V2BudgetRequest.md) | Запрос метода POST /api/advert/v2/budget — бюджеты нескольких кампаний. |
| [V2BudgetAdvert](interfaces/V2BudgetAdvert.md) | Элемент ответа метода POST /api/advert/v2/budget — бюджет одной кампании. |
| [V2BudgetResponse](interfaces/V2BudgetResponse.md) | Ответ метода POST /api/advert/v2/budget — бюджеты кампаний. |
| [V0DailyLimitAdvert](interfaces/V0DailyLimitAdvert.md) | Элемент ответа метода GET /api/advert/v0/daily-limits — настройки дневного лимита одной CPC-кампании. |
| [V0GetDailyLimitsResponse](interfaces/V0GetDailyLimitsResponse.md) | Ответ метода GET /api/advert/v0/daily-limits — текущие настройки дневных лимитов CPC-кампаний. |
| [V0PutDailyLimitsRequest](interfaces/V0PutDailyLimitsRequest.md) | Запрос метода PUT /api/advert/v0/daily-limits — включение, обновление или отключение дневного лимита бюджета CPC-кампаний. |
| [V0AutobidPositionRange](interfaces/V0AutobidPositionRange.md) | Диапазон поисковых позиций, который поддерживает автобиддер. |
| [V0AutobidSetting](interfaces/V0AutobidSetting.md) | Настройка автобиддера одной кампании и одного артикула — элемент ответа метода GET /api/advert/v0/autobid. |
| [V0GetAutobidResponse](interfaces/V0GetAutobidResponse.md) | Ответ метода GET /api/advert/v0/autobid — текущие настройки автобиддера. |
| [V0PutAutobidSetting](interfaces/V0PutAutobidSetting.md) | Настройка автобиддера — элемент запроса метода PUT /api/advert/v0/autobid. |
| [V0PutAutobidRequest](interfaces/V0PutAutobidRequest.md) | Запрос метода PUT /api/advert/v0/autobid — настройка автобиддера кампании. |
| [V0PutDailyLimitsAdvertResult](interfaces/V0PutDailyLimitsAdvertResult.md) | Элемент ответа метода PUT /api/advert/v0/daily-limits — результат установки дневного лимита одной кампании. |
| [V0PutDailyLimitsResponse](interfaces/V0PutDailyLimitsResponse.md) | Ответ метода PUT /api/advert/v0/daily-limits — результаты установки дневных лимитов кампаний. |
| [GetV0PositionsParams](interfaces/GetV0PositionsParams.md) | Query-параметры метода getV0Positions (GET /api/advert/v0/positions). |
| [V0PositionsRange](interfaces/V0PositionsRange.md) | Распределение показов и кликов по одному диапазону поисковых позиций — элемент массива `ranges` ответа метода GET /api/advert/v0/positions. |
| [V0PositionsRow](interfaces/V0PositionsRow.md) | Позиции в поисковой выдаче по одной кампании × артикул × дата — строка ответа метода GET /api/advert/v0/positions. |
| [V0PositionsResponse](interfaces/V0PositionsResponse.md) | Ответ метода getV0Positions (GET /api/advert/v0/positions). |
| [StocksItem](interfaces/StocksItem.md) | Hand-maintained TypeScript types for reports module OpenAPI reference: wildberries_api_doc/12-reports.yaml |
| [OrdersItem](interfaces/OrdersItem.md) | - |
| [SalesItem](interfaces/SalesItem.md) | - |
| [ExciseReportRequest](interfaces/ExciseReportRequest.md) | - |
| [ExciseReportResponse](interfaces/ExciseReportResponse.md) | - |
| [ModelsExciseReportResponse](interfaces/ModelsExciseReportResponse.md) | - |
| [Penalty](interfaces/Penalty.md) | Measurement-penalty report item (one element of `data.reports[]` in the `MeasurementPenalties` response schema). |
| [Measurement](interfaces/Measurement.md) | Warehouse-measurement report item (one element of `data.reports[]` in the `WHM` response schema). |
| [CreateTaskResponse](interfaces/CreateTaskResponse.md) | - |
| [CreateTaskResponseData](interfaces/CreateTaskResponseData.md) | - |
| [AntifraudDetailsItem](interfaces/AntifraudDetailsItem.md) | Antifraud details report item (self-purchase deductions) |
| [AntifraudDetailsResponse](interfaces/AntifraudDetailsResponse.md) | Response for getAnalyticsAntifraudDetails |
| [GoodsLabelingItem](interfaces/GoodsLabelingItem.md) | Goods labeling report item |
| [GoodsLabelingResponse](interfaces/GoodsLabelingResponse.md) | Response for getAnalyticsGoodsLabeling |
| [RegionSaleItem](interfaces/RegionSaleItem.md) | Region sale report item |
| [RegionSaleResponse](interfaces/RegionSaleResponse.md) | Response for getAnalyticsRegionSale |
| [BrandShareBrandsResponse](interfaces/BrandShareBrandsResponse.md) | Response for getBrandShareBrands |
| [BrandShareParentSubjectsItem](interfaces/BrandShareParentSubjectsItem.md) | Brand share parent subjects item |
| [BrandShareParentSubjectsResponse](interfaces/BrandShareParentSubjectsResponse.md) | Response for getBrandShareParentSubjects |
| [BrandShareItem](interfaces/BrandShareItem.md) | Brand share report item |
| [BrandShareResponse](interfaces/BrandShareResponse.md) | Response for getAnalyticsBrandShare |
| [WarehouseRemainsDownloadItem](interfaces/WarehouseRemainsDownloadItem.md) | Warehouse remains download item (extracted from getTasksDownload inline type) |
| [WarehouseQuantity](interfaces/WarehouseQuantity.md) | Warehouse quantity for remains report |
| [AcceptanceReportDownloadItem](interfaces/AcceptanceReportDownloadItem.md) | Acceptance report download item (extracted from getTasksDownload2 inline type) |
| [BannedProductBlockedItem](interfaces/BannedProductBlockedItem.md) | Banned product item for blocked products report |
| [BannedProductsBlockedResponse](interfaces/BannedProductsBlockedResponse.md) | Response for getBannedProductsBlocked |
| [BannedProductShadowedItem](interfaces/BannedProductShadowedItem.md) | Banned product item for shadowed products report |
| [BannedProductsShadowedResponse](interfaces/BannedProductsShadowedResponse.md) | Response for getBannedProductsShadowed |
| [GetAnalyticsV1GoodsReturnParams](interfaces/GetAnalyticsV1GoodsReturnParams.md) | Query parameters for getAnalyticsV1GoodsReturn |
| [GoodsReturnV1Item](interfaces/GoodsReturnV1Item.md) | Item of the goods-return report (v1, analytics) |
| [GoodsReturnV1Response](interfaces/GoodsReturnV1Response.md) | Response for getAnalyticsV1GoodsReturn |
| [MeasurementPenaltiesParams](interfaces/MeasurementPenaltiesParams.md) | Parameters for getMeasurementPenalties |
| [WarehouseMeasurementsV2Params](interfaces/WarehouseMeasurementsV2Params.md) | Parameters for getWarehouseMeasurementsV2 |
| [DeductionsParams](interfaces/DeductionsParams.md) | Parameters for getDeductions |
| [DeductionItem](interfaces/DeductionItem.md) | Deduction report item |
| [DeductionsResponse](interfaces/DeductionsResponse.md) | Response for getDeductions |
| [MeasurementPenaltiesResponse](interfaces/MeasurementPenaltiesResponse.md) | Response for getMeasurementPenalties Uses the Penalty interface for report items |
| [WarehouseMeasurementsV2Response](interfaces/WarehouseMeasurementsV2Response.md) | Response for getWarehouseMeasurementsV2 Uses the Measurement interface for report items |
| [ModelsTariffsBoxResponse](interfaces/ModelsTariffsBoxResponse.md) | Hand-maintained TypeScript types for tariffs module OpenAPI reference: wildberries_api_doc/10-tariffs.yaml |
| [ModelsWarehousesBoxRates](interfaces/ModelsWarehousesBoxRates.md) | - |
| [ModelsWarehouseBoxRates](interfaces/ModelsWarehouseBoxRates.md) | - |
| [ModelsTariffsPalletResponse](interfaces/ModelsTariffsPalletResponse.md) | - |
| [ModelsWarehousesPalletRates](interfaces/ModelsWarehousesPalletRates.md) | - |
| [ModelsWarehousePalletRates](interfaces/ModelsWarehousePalletRates.md) | - |
| [ModelsReturnTariffsResponse](interfaces/ModelsReturnTariffsResponse.md) | - |
| [ModelsWarehousesReturnRates](interfaces/ModelsWarehousesReturnRates.md) | - |
| [ModelsWarehouseReturnRates](interfaces/ModelsWarehouseReturnRates.md) | - |
| [TariffsBoxResponse](interfaces/TariffsBoxResponse.md) | - |
| [TariffsPalletResponse](interfaces/TariffsPalletResponse.md) | - |
| [ReturnTariffsResponse](interfaces/ReturnTariffsResponse.md) | - |
| [Commission](interfaces/Commission.md) | - |
| [CommissionChina](interfaces/CommissionChina.md) | - |
| [CommissionTurkey](interfaces/CommissionTurkey.md) | - |
| [CommissionUzbekistan](interfaces/CommissionUzbekistan.md) | - |
| [CommissionUAE](interfaces/CommissionUAE.md) | - |
| [FboReturnInput](interfaces/FboReturnInput.md) | Minimal FBO return shape — what consumers should pass for FBO returns. Structural type: satisfies both the legacy goods-return report items (removed from the SDK in v5.0.0 — WB disabled the endpoint on 2026-10-26) and the current `GoodsReturnV1Item` records from `getAnalyticsV1GoodsReturn().report` (map `returnReason` → `reason` when feeding v1 data). |

## Type Aliases

| Type Alias | Description |
| ------ | ------ |
| [HttpMethod](type-aliases/HttpMethod.md) | - |
| [OperationEffect](type-aliases/OperationEffect.md) | - |
| [PositionCluster](type-aliases/PositionCluster.md) | Товары с какой средней позицией в поиске показывать в отчёте: - `all` — все - `firstHundred` — от 1 до 100 - `secondHundred` — от 101 до 200 - `below` — от 201 и ниже |
| [TableGroupRequestSt](type-aliases/TableGroupRequestSt.md) | - |
| [StockType](type-aliases/StockType.md) | Тип складов хранения товаров: - `""` — все - `wb` — Склады WB - `mp` — Склады Маркетплейс (FBS) |
| [AvailabilityFilters](type-aliases/AvailabilityFilters.md) | Доступность товара (массив фильтров): - `deficient` — Дефицит - `actual` — Актуальный - `balanced` — Баланс - `nonActual` — Неактуальный - `nonLiquid` — Неликвид - `invalidData` — Не рассчитано |
| [TableGroupField](type-aliases/TableGroupField.md) | Cортировка по полю: - `ordersCount` — Заказы, шт. - `ordersSum` — Заказы, сумма - `avgOrders` — Среднее количество заказов в день - `buyoutCount` — Выкупы, шт. - `buyoutSum` — Выкупы, сумма - `buyoutPercent` — Процент выкупа - `stockCount` — Остатки на текущий день, шт. - `stockSum` — Стоимость остатков на текущий день - `saleRate` — Оборачиваемость текущих остатков - `avgStockTurnover` — Оборачиваемость средних остатков - `toClientCount` — В пути к клиенту, шт. - `fromClientCount` — В пути от клиента, шт. - `minPrice` — Минимальная цена продавца со скидкой продавца (без учёта скидки WB Клуба) - `maxPrice` — Максимальная цена продавца со скидкой продавца (без учёта скидки WB Клуба) - `officeMissingTime` — Время отсутствия товара на складе - `lostOrdersCount` — Упущенные заказы, шт. - `lostOrdersSum` — Упущенные заказы, сумма - `lostBuyoutsCount` — Упущенные выкупы, шт. - `lostBuyoutsSum` — Упущенные выкупы, сумма |
| [OrderByMode](type-aliases/OrderByMode.md) | Порядок сортировки: - asc — по возрастанию - desc — по убыванию |
| [TableGroups](type-aliases/TableGroups.md) | Множество данных по группам |
| [TableProductRequest](type-aliases/TableProductRequest.md) | Параметры запроса об остатках по товарам |
| [AggregationLevel](type-aliases/AggregationLevel.md) | Тип агрегации: по дням или по неделям |
| [SalesFunnelProductsHistoryResponse](type-aliases/SalesFunnelProductsHistoryResponse.md) | Ответ истории по товарам воронки продаж v3 (Swagger: ProductHistoryResponse) |
| [SalesFunnelGroupedHistoryResponse](type-aliases/SalesFunnelGroupedHistoryResponse.md) | Строки сгруппированной истории v3 (GroupedHistoryResponse) внутри поля data. |
| [ItemRatingOrderByField](type-aliases/ItemRatingOrderByField.md) | Sorting field for item rating. |
| [ItemRatingOrderByMode](type-aliases/ItemRatingOrderByMode.md) | Sorting mode for item rating. |
| [ReviewPinMethod](type-aliases/ReviewPinMethod.md) | Method for pinning reviews - `subscription` - Jam subscription (подписка Джем) - `tariff` - Tariff option (тарифная опция) |
| [ReviewPinOn](type-aliases/ReviewPinOn.md) | Location where review is pinned - `nm` - Product card (карточка товара) - `imt` - Group of merged product cards (группа объединённых карточек товаров) |
| [ReviewState](type-aliases/ReviewState.md) | State of pinned review - `pinned` - Review is pinned - `unpinned` - Review is unpinned |
| [UnpinnedCause](type-aliases/UnpinnedCause.md) | Cause for review being unpinned automatically |
| [PinnedReviewErrorStatus](type-aliases/PinnedReviewErrorStatus.md) | Error status codes for pinned reviews operations |
| [PinnedReviewsCreateRequest](type-aliases/PinnedReviewsCreateRequest.md) | Request body for pinning reviews (array of items, max 500) |
| [PinnedReviewsDeleteRequest](type-aliases/PinnedReviewsDeleteRequest.md) | Request body for unpinning reviews (array of pin IDs, max 500) |
| [Sender](type-aliases/Sender.md) | Отправитель: - `client` — покупатель - `seller` — продавец - `wb` — Wildberries |
| [DocumentsLocale](type-aliases/DocumentsLocale.md) | Supported locale values for document endpoints |
| [AccessCode](type-aliases/AccessCode.md) | Access code for user permissions Determines which sections of the seller profile the user can access |
| [PlanBuilderActivationStatus](type-aliases/PlanBuilderActivationStatus.md) | Activation status of a Plan Builder (Tariff Constructor) option or package. |
| [PlanBuilderLocale](type-aliases/PlanBuilderLocale.md) | Response language for Plan Builder option/package names. |
| [PickupMetadataKey](type-aliases/PickupMetadataKey.md) | Metadata key type for label identifiers (delete + validation). |
| [DBSSupplierStatus](type-aliases/DBSSupplierStatus.md) | DBS supplier status Triggered by seller actions |
| [StickerType](type-aliases/StickerType.md) | Output format for an assembly-order sticker. |
| [OrderSupplierStatus](type-aliases/OrderSupplierStatus.md) | Supplier-side order status |
| [OrderWbStatus](type-aliases/OrderWbStatus.md) | Wildberries system order status. |
| [CargoType](type-aliases/CargoType.md) | Cargo type: 1 = small, 2 = oversized, 3 = large |
| [StickerType](type-aliases/StickerType-1.md) | Sticker output format |
| [SpotStatus](type-aliases/SpotStatus.md) | SPOT status — stage of the DOPP (Declaration of Upcoming Supply) formation. Maps to swagger schema: SupplySpotData.status |
| [SupplyShippingPointOfficeType](type-aliases/SupplyShippingPointOfficeType.md) | Shipping point type for the per-supply shipping-points method: - `sc` — sorting center - `sw` — warehouse - `pp` — pickup point - `pfc` — partner fulfillment center - `gpp` — items acceptance point |
| [SupplyShippingType](type-aliases/SupplyShippingType.md) | Type of shipping to the shipping point: - `selfShipping` — shipping at the seller's expense - `transportCompany` — delivery via a transport company. For this shipping type the electronic waybill ID (ETrN) must also be attached to the supply — see `updateSuppliesWaybill()` Maps to swagger schema: UpdateSupplyShippingMethod.shippingType |
| [SupplyWaybillProcessingStatus](type-aliases/SupplyWaybillProcessingStatus.md) | Electronic waybill (ETrN) processing status of a supply: - `processing` — the waybill is being processed - `complete` — processing completed - `error` — processing or signing error - `inconsistentTareType` — the declared shipping-unit type mismatches the actual type at acceptance Maps to swagger schema: SupplyWaybillStatus.status |
| [ModelsHandySupplyStatus](type-aliases/ModelsHandySupplyStatus.md) | - |
| [Goods](type-aliases/Goods.md) | Товары, цены и скидки для них. Максимум 1 000 товаров. Цена и скидка не могут быть пустыми одновременно. |
| [SizeGoodsBody](type-aliases/SizeGoodsBody.md) | Размеры и цены для них. Максимум 1 000 размеров. |
| [ClubDisc](type-aliases/ClubDisc.md) | Товары и скидки WB Клуба для них. Максимум 1 000 товаров. |
| [B2bWholesaleGoods](type-aliases/B2bWholesaleGoods.md) | Товары и пороги оптовых скидок для B2B-продаж. Максимум 1 000 товаров. |
| [PlacementType](type-aliases/PlacementType.md) | Места размещения (перечисление WB `PlacementType`): - `search` — поиск - `recommendation` — рекомендации - `combined` — поиск и рекомендации |
| [DailyStats1](type-aliases/DailyStats1.md) | - |
| [Stats1](type-aliases/Stats1.md) | - |
| [DailyStats2](type-aliases/DailyStats2.md) | - |
| [Stats2](type-aliases/Stats2.md) | - |
| [V4FullStatsPlacement](type-aliases/V4FullStatsPlacement.md) | Размещение, на котором был показ, — строка статистики V4 fullstats. - `search` — поиск - `recommendation` — рекомендации |
| [V4FullStatsConversionType](type-aliases/V4FullStatsConversionType.md) | Тип конверсии — строка статистики V4 fullstats. - `direct` — переход в карточку товара - `multicard` — мультикарточка - `associated` — связанная карточка |
| [DaysV3](type-aliases/DaysV3.md) | Статистка по дням (V3) |
| [BoosterStatsV3](type-aliases/BoosterStatsV3.md) | Статистика по средней позиции товара (для кампаний с единой ставкой) (V3) |
| [V3AdvertStatus](type-aliases/V3AdvertStatus.md) | Статус кампании в V3. Статусы `-1` (удалена) и `8` (отменена), которые были в V2, больше не возвращаются. - `4` — готова к запуску - `7` — завершена - `9` — активна - `11` — на паузе |
| [V3Placements](type-aliases/V3Placements.md) | Место размещения в V3. - `search` — поиск - `recommendations` — рекомендации (во множественном числе) - `combined` — поиск и рекомендации со стандартной ставкой |
| [MediaStatsPaymentType](type-aliases/MediaStatsPaymentType.md) | Тип оплаты медиакампании. - `cpm` — за показы - `cpc` — за клик |
| [MediaCampaignType](type-aliases/MediaCampaignType.md) | Тип медиакампании. |
| [BidType](type-aliases/BidType.md) | Bid type for campaign (per WB OpenAPI etalon `08-promotion.yaml` enum). - `unified` — единая ставка (Type 8; ставкой управляет WB). - `manual` — ручная ставка (Type 9; ставку задаёт продавец). |
| [CampaignPlacementType](type-aliases/CampaignPlacementType.md) | Campaign placement types (per WB OpenAPI etalon `PlacementType` enum). - `combined` — search and recommendation - `search` — search only - `recommendation` — recommendation only (singular) |
| [SetRecommendationsRequest](type-aliases/SetRecommendationsRequest.md) | Request body for POST /api/content/v1/recommendations/set — array of per-product assignments. |
| [V0PositionsRangeBucket](type-aliases/V0PositionsRangeBucket.md) | Диапазон поисковых позиций — фиксированный интервал выдачи, для которого считается распределение показов (перечисление WB). - `1-2` — позиции 1–2 - `3-10` — позиции 3–10 - `11-34` — позиции 11–34 - `35-50` — позиции 35–50 - `51-100` — позиции 51–100 - `101-300` — позиции 101–300 - `301+` — позиции 301 и далее |
| [ModelsExciseReportResponseData](type-aliases/ModelsExciseReportResponseData.md) | - |
| [ResponsePaidStorage](type-aliases/ResponsePaidStorage.md) | - |
| [GoodsReturnStatus](type-aliases/GoodsReturnStatus.md) | Return status filter for the goods-return report (v1, analytics) |
| [GoodsReturnLocale](type-aliases/GoodsReturnLocale.md) | Response language of the goods-return report (v1, analytics). |
| [SupplyType](type-aliases/SupplyType.md) | Supply types offered by a warehouse, as used by the supply cost helpers |

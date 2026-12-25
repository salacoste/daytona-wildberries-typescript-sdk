# Wildberries API TypeScript SDK v7.1.0

Wildberries API TypeScript SDK
Main entry point

## Modules

| Module | Description |
| ------ | ------ |
| [\<internal\>](-internal-/modules.md) | - |

## Classes

| Class | Description |
| ------ | ------ |
| [BaseClient](classes/BaseClient.md) | Base HTTP client for all Wildberries API modules |
| [AuthenticationError](classes/AuthenticationError.md) | Authentication error thrown when API key is invalid or lacks permissions. |
| [WBAPIError](classes/WBAPIError.md) | Base error class for all Wildberries SDK errors. |
| [BidOutOfRangeError](classes/BidOutOfRangeError.md) | Error thrown when WB rejects a bid for being out of the accepted range. |
| [CustomsDeclarationIsRequiredError](classes/CustomsDeclarationIsRequiredError.md) | Error thrown when WB returns HTTP 409 with body `code: 'CustomsDeclarationIsRequired'` — at least one assembly order in the request lacks a required customs-declaration (ДТ, декларация на товары) number. |
| [PickupOrderNotFoundError](classes/PickupOrderNotFoundError.md) | Error thrown when a pickup order is not found |
| [InvalidOrderStateError](classes/InvalidOrderStateError.md) | Error thrown when an order state transition is invalid |
| [CustomerVerificationError](classes/CustomerVerificationError.md) | Error thrown when customer identity verification fails |
| [MetadataValidationError](classes/MetadataValidationError.md) | Error thrown when product metadata validation fails |
| [MetaValidationFailError](classes/MetaValidationFailError.md) | Error thrown when `PATCH /api/v3/supplies/{supplyId}/deliver` returns HTTP 409 with marking-code validation failures in the `metaDetails` response array. |
| [NetworkError](classes/NetworkError.md) | Network error thrown for connection failures, timeouts, and server errors. |
| [CampaignNotFoundError](classes/CampaignNotFoundError.md) | Error thrown when a campaign is not found by its ID. |
| [InvalidBidError](classes/InvalidBidError.md) | Error thrown when bid amount is invalid or below minimum. |
| [BudgetExceededError](classes/BudgetExceededError.md) | Error thrown when campaign budget is exceeded or insufficient. |
| [InvalidCampaignStateError](classes/InvalidCampaignStateError.md) | Error thrown when attempting invalid campaign state transitions. |
| [PromotionMutationError](classes/PromotionMutationError.md) | A successful (2xx) promotion mutation response that explicitly reports rejected items. |
| [RateLimitError](classes/RateLimitError.md) | Rate limit error thrown when API rate limits are exceeded. |
| [ValidationError](classes/ValidationError.md) | Validation error thrown when request data fails validation. |
| [WarehouseStocksUpdateBlockError](classes/WarehouseStocksUpdateBlockError.md) | Error thrown when WB returns HTTP 406 `WarehouseStocksUpdateBlock` on inventory updates. |
| [WildberriesSDK](classes/WildberriesSDK.md) | Main SDK class providing access to all Wildberries API modules. |
| [AnalyticsModule](classes/AnalyticsModule.md) | - |
| [CommunicationsModule](classes/CommunicationsModule.md) | - |
| [FinancesModule](classes/FinancesModule.md) | - |
| [GeneralModule](classes/GeneralModule.md) | - |
| [InStorePickupModule](classes/InStorePickupModule.md) | - |
| [OrdersDbsModule](classes/OrdersDbsModule.md) | Orders DBS Module for managing Delivery by Seller orders |
| [OrdersFbsModule](classes/OrdersFbsModule.md) | - |
| [OrdersFbwModule](classes/OrdersFbwModule.md) | - |
| [ProductsModule](classes/ProductsModule.md) | - |
| [PromotionModule](classes/PromotionModule.md) | - |
| [ReportsModule](classes/ReportsModule.md) | - |
| [ReturnsModule](classes/ReturnsModule.md) | Returns aggregator module — combines FBO, FBS, and Finance sources into a unified `ReturnItem[]` with full partial-failure tolerance. |
| [TariffsModule](classes/TariffsModule.md) | - |
| [UserManagementModule](classes/UserManagementModule.md) | - |

## Interfaces

| Interface | Description |
| ------ | ------ |
| [RateLimitConfig](interfaces/RateLimitConfig.md) | Configuration for rate limiting a specific endpoint. |
| [QueueWarningEvent](interfaces/QueueWarningEvent.md) | A request that has waited in the queue longer than `queueWarningMs`. |
| [RateLimiterOptions](interfaces/RateLimiterOptions.md) | Optional tuning for [RateLimiter](-internal-/classes/RateLimiter.md). |
| [OperationMetadata](interfaces/OperationMetadata.md) | Metadata for a single SDK operation |
| [SDKConfig](interfaces/SDKConfig.md) | Configuration options for initializing the Wildberries SDK |
| [RequestOptions](interfaces/RequestOptions.md) | Per-request options that can override SDK defaults |
| [PromotionClusterKey](interfaces/PromotionClusterKey.md) | Identity of a search cluster in a promotion request or response. |
| [PromotionMutationFailure](interfaces/PromotionMutationFailure.md) | An application-level rejection reported by Wildberries. |
| [SearchReportTextReq](interfaces/SearchReportTextReq.md) | SEARCH_QUERIES_PREMIUM_REPORT_TEXT: С 2026-10-12 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов. С 2026-10-12 только SEARCH_QUERIES_PREMIUM_REPORT_TEXT не содержит колонок OpenCardPercentile, AddToCartPercentile, OpenToCartPercentile, OrdersPercentile, CartToOrderPercentile. Остальные поля и варианты отчёта сохраняются. Это параметры генерации, а не тип строки CSV; скачивание возвращает ArrayBuffer. |
| [NmReportGetReportsResponse](interfaces/NmReportGetReportsResponse.md) | - |
| [SalesFunnelProductsResponse](interfaces/SalesFunnelProductsResponse.md) | Ответ списка товаров воронки продаж v3 (Swagger: ProductsResponse) |
| [SalesFunnelGroupedHistoryWireResponse](interfaces/SalesFunnelGroupedHistoryWireResponse.md) | Тело ответа HTTP 200 для /api/analytics/v3/sales-funnel/grouped/history. В SDK 7.x метод объявлен как возвращающий массив, но передаёт тело без изменений. |
| [FeedbackItem](interfaces/FeedbackItem.md) | One customer review, as returned by `communications.feedbacks()` / `communications.getFeedbacksArchive()`. |
| [QuestionAnswer](interfaces/QuestionAnswer.md) | Seller's answer to a customer question. |
| [QuestionProductDetails](interfaces/QuestionProductDetails.md) | Product the question is about. |
| [QuestionItem](interfaces/QuestionItem.md) | One customer question, as returned by `communications.questions()` (list) and `communications.question()` (single). |
| [FeedbackErrorResponse](interfaces/FeedbackErrorResponse.md) | Standard `feedbacks-api` error envelope shared by all questions & feedbacks methods. |
| [QuestionsListResponse](interfaces/QuestionsListResponse.md) | Response from [CommunicationsModule.questions](classes/CommunicationsModule.md#questions) — one page of the questions list. |
| [QuestionResponse](interfaces/QuestionResponse.md) | Response from [CommunicationsModule.question](classes/CommunicationsModule.md#question) — a single question. |
| [QuestionUpdateResponse](interfaces/QuestionUpdateResponse.md) | Response from [CommunicationsModule.updateQuestion](classes/CommunicationsModule.md#updatequestion). |
| [FeedbackArchiveListResponse](interfaces/FeedbackArchiveListResponse.md) | Response from [CommunicationsModule.getFeedbacksArchive](classes/CommunicationsModule.md#getfeedbacksarchive) — one page of archived reviews. Unlike [FeedbackListResponse](interfaces/FeedbackListResponse.md) it carries no counters. |
| [Chat](interfaces/Chat.md) | - |
| [ChatsResponse](interfaces/ChatsResponse.md) | - |
| [MessageResponse](interfaces/MessageResponse.md) | - |
| [SellerMessageRequest](interfaces/SellerMessageRequest.md) | Request body for [CommunicationsModule.createSellerMessage](classes/CommunicationsModule.md#createsellermessage). |
| [EventsResponse](interfaces/EventsResponse.md) | - |
| [FeedbackListResponse](interfaces/FeedbackListResponse.md) | Response from the feedbacks() method - list of feedbacks |
| [PickupMetaDetailsResponse](interfaces/PickupMetaDetailsResponse.md) | Documented WB 200 body for pickup POST orders/meta/details (api.OrdersMetaDetailsResponse). Both 7.x methods pass the body through. Their historical declarations differ from this schema. |
| [PickupPrepareResponse](interfaces/PickupPrepareResponse.md) | HTTP 200 response from prepareBulk (api.MetaDetailsResponse). Check each result even when the request succeeds. |
| [CreateTestDbsOrderItem](interfaces/CreateTestDbsOrderItem.md) | Product and quantity for one test DBS assembly order. |
| [CreateTestDbsOrdersAddress](interfaces/CreateTestDbsOrdersAddress.md) | Delivery address for test DBS assembly orders. |
| [CreateTestDbsOrdersRequest](interfaces/CreateTestDbsOrdersRequest.md) | Request body for `ordersDBS.createTestOrders()`. |
| [DBSClientInfo](interfaces/DBSClientInfo.md) | Customer contact information for DBS orders Returned by getClientInfo |
| [MetaValidationDetail](interfaces/MetaValidationDetail.md) | Per-order metadata validation status returned in 409 MetaValidationFail responses. When `deliverBulk()` returns this for an order, the marking metadata (SGTIN/IMEI) failed WB's validation — fix the metadata before retrying. |
| [DBSMarkingDetailsResponse](interfaces/DBSMarkingDetailsResponse.md) | Response from [OrdersDbsModule.getMarkingDetails](classes/OrdersDbsModule.md#getmarkingdetails) (POST .../meta/details). WB reports a decision for each marking identifier, including pending checks. |
| [GetClientInfoResponse](interfaces/GetClientInfoResponse.md) | Response from getClientInfo |
| [DBSBulkMetaWireResponse](interfaces/DBSBulkMetaWireResponse.md) | WB api.StatusSetResponses for deleteMetaBulk and all five bulk marking setters. Check each requested order ID for an explicit isError === false before proceeding. The 7.x methods forward this body unchanged despite their legacy declarations. |
| [OrderMetaResponse](interfaces/OrderMetaResponse.md) | Response containing metadata for a single order |
| [OrdersMetaResponse](interfaces/OrdersMetaResponse.md) | Response containing metadata for multiple orders |
| [OrderMetaItem](interfaces/OrderMetaItem.md) | A single order's metadata entry (used in bulk metadata responses) |
| [MetaDetail](interfaces/MetaDetail.md) | Metadata detail item with validation status Replaces the deprecated `meta` object. Use with `/api/marketplace/v3/orders/meta` endpoint. |
| [APIError](interfaces/APIError.md) | API error response (v3 schema) Maps to swagger schema: v3.APIError |
| [APIErrorV2](interfaces/APIErrorV2.md) | WB v3 APIErrorV2 envelope -- the newer V2 error shape returned by some v3 endpoints (e.g. 400/403 responses). Maps to swagger schema: v3.APIErrorV2. |
| [ModelsTransitTariff](interfaces/ModelsTransitTariff.md) | Hand-maintained TypeScript types for orders-fbw module OpenAPI reference: wildberries_api_doc/07-orders-fbw.yaml |
| [ModelsBox](interfaces/ModelsBox.md) | - |
| [ModelsSuppliesFiltersRequest](interfaces/ModelsSuppliesFiltersRequest.md) | - |
| [ModelsGoodInSupply](interfaces/ModelsGoodInSupply.md) | - |
| [ModelsSupplyDetails](interfaces/ModelsSupplyDetails.md) | - |
| [ModelsSupply](interfaces/ModelsSupply.md) | - |
| [ModelsWarehousesResultItems](interfaces/ModelsWarehousesResultItems.md) | - |
| [ModelsGood](interfaces/ModelsGood.md) | - |
| [ModelsOptionsResultModel](interfaces/ModelsOptionsResultModel.md) | - |
| [DBWDeleteMetaBulkRequest](interfaces/DBWDeleteMetaBulkRequest.md) | Request body for bulk deletion of marking metadata from DBW orders. Mirrors DBS `DeleteMetaBulkRequest`. |
| [DBWDeleteMetaBulkResponse](interfaces/DBWDeleteMetaBulkResponse.md) | Response from bulk metadata deletion for DBW orders. Mirrors DBS `DeleteMetaBulkResponse`. |
| [DBWSetSgtinBulkRequest](interfaces/DBWSetSgtinBulkRequest.md) | Request body for bulk SGTIN code assignment on DBW orders. Mirrors DBS `SetSgtinBulkRequest`. |
| [DBWSetMetaBulkResponse](interfaces/DBWSetMetaBulkResponse.md) | Response from bulk metadata set operations for DBW orders. Mirrors DBS `SetMetaBulkResponse`. |
| [DBWOrdersRequestV2](interfaces/DBWOrdersRequestV2.md) | Request body for [OrdersFbwModule.confirmBulk](classes/OrdersFbwModule.md#confirmbulk) and [OrdersFbwModule.cancelBulk](classes/OrdersFbwModule.md#cancelbulk). Mirrors WB schema `api.OrdersRequestV2` — the same envelope as the Pickup bulk status setters. Note the difference from `deliverBulk()` / `checkMetaValidation()`, which send `{ orders }`. |
| [DBWBatchErrorResponse](interfaces/DBWBatchErrorResponse.md) | Per-order error in a DBW confirm/cancel response (`results[].errors[]`). Mirrors WB schema `api.BatchErrorResponse`. |
| [DBWStatusSetResult](interfaces/DBWStatusSetResult.md) | Per-order result in a DBW confirm/cancel response. Mirrors WB schema `api.StatusSetResponse`. A successful order comes back with `isError: false`; check it per order — the promise resolves even when some orders fail. |
| [DBWStatusSetResponses](interfaces/DBWStatusSetResponses.md) | Response from [OrdersFbwModule.confirmBulk](classes/OrdersFbwModule.md#confirmbulk) and [OrdersFbwModule.cancelBulk](classes/OrdersFbwModule.md#cancelbulk). Mirrors WB schema `api.StatusSetResponses`. |
| [DBWCheckMetaValidationRequest](interfaces/DBWCheckMetaValidationRequest.md) | Request body for [OrdersFbwModule.checkMetaValidation](classes/OrdersFbwModule.md#checkmetavalidation). |
| [DBWCheckMetaValidationResponse](interfaces/DBWCheckMetaValidationResponse.md) | Response from [OrdersFbwModule.checkMetaValidation](classes/OrdersFbwModule.md#checkmetavalidation). Each item in `metaDetails[]` reports the validation status of a single order's marking metadata. Use this *before* calling deliverBulk() to detect orders that would fail with 409 MetaValidationFail. |
| [GetDirectoryTnvedAllOptions](interfaces/GetDirectoryTnvedAllOptions.md) | Query parameters for GET /api/content/v2/directory/tnved/all. |
| [GetDirectoryOkpdOptions](interfaces/GetDirectoryOkpdOptions.md) | Query parameters for GET /api/content/v2/directory/okpd. |
| [GetDirectoryOkpdAllOptions](interfaces/GetDirectoryOkpdAllOptions.md) | Query parameters for GET /api/content/v2/directory/okpd/all. |
| [TnvedDirectoryEntry](interfaces/TnvedDirectoryEntry.md) | TN VED entry returned by GET /api/content/v2/directory/tnved/all. |
| [OkpdDirectoryEntry](interfaces/OkpdDirectoryEntry.md) | OKPD2 entry returned by the OKPD2 directory methods. |
| [GetDirectoryTnvedAllResponse](interfaces/GetDirectoryTnvedAllResponse.md) | Successful full TN VED directory response. |
| [GetDirectoryOkpdResponse](interfaces/GetDirectoryOkpdResponse.md) | Successful OKPD2 directory response. |
| [CardDocumentInput](interfaces/CardDocumentInput.md) | A single product card document in create requests. Used in `createCardsUpload()` (per variant), `createUploadAdd()` (per card to add). |
| [CardDocumentsRequest](interfaces/CardDocumentsRequest.md) | Documents block of a product card in create requests (`createCardsUpload()`, `createUploadAdd()`). |
| [CardUpdateDocumentInput](interfaces/CardUpdateDocumentInput.md) | A single product card document in update requests (`createCardsUpdate()`). |
| [CardUpdateDocumentsRequest](interfaces/CardUpdateDocumentsRequest.md) | Documents block of a product card in update requests (`createCardsUpdate()`). |
| [CardDocumentVerdict](interfaces/CardDocumentVerdict.md) | Validation verdict of a single card document. Returned in `getCardsList()` responses when the document validation is completed. |
| [CardDocumentsOverallVerdict](interfaces/CardDocumentsOverallVerdict.md) | Overall validation verdict of the card listing documents. Returned in `getCardsList()` responses when the validation is completed. |
| [CardDocument](interfaces/CardDocument.md) | A single product card document as returned by `getCardsList()`. |
| [CardDocumentsResponse](interfaces/CardDocumentsResponse.md) | Documents block of a product card in `getCardsList()` responses. |
| [StockItem](interfaces/StockItem.md) | A single stock record on a seller warehouse. |
| [StocksRequest](interfaces/StocksRequest.md) | Request body for [ProductsModule.getStocks](classes/ProductsModule.md#getstocks) and [ProductsModule.deleteStock](classes/ProductsModule.md#deletestock). |
| [UpdateStockRequest](interfaces/UpdateStockRequest.md) | Request body for [ProductsModule.updateStock](classes/ProductsModule.md#updatestock). |
| [GetStocksResponse](interfaces/GetStocksResponse.md) | Response from [ProductsModule.getStocks](classes/ProductsModule.md#getstocks). |
| [DeleteCardsFromTrashRequest](interfaces/DeleteCardsFromTrashRequest.md) | Request body for [ProductsModule.deleteCardsFromTrash](classes/ProductsModule.md#deletecardsfromtrash). |
| [DeleteCardsFromTrashResponse](interfaces/DeleteCardsFromTrashResponse.md) | Response from [ProductsModule.deleteCardsFromTrash](classes/ProductsModule.md#deletecardsfromtrash). |
| [MediaUploadTaskData](interfaces/MediaUploadTaskData.md) | Data of a media upload task — returned by [ProductsModule.createMediaFile](classes/ProductsModule.md#createmediafile) and [ProductsModule.createMediaSave](classes/ProductsModule.md#createmediasave). |
| [MediaFilesUploadResponse](interfaces/MediaFilesUploadResponse.md) | Response from [ProductsModule.createMediaFile](classes/ProductsModule.md#createmediafile) and [ProductsModule.createMediaSave](classes/ProductsModule.md#createmediasave). |
| [MediaUploadStatusData](interfaces/MediaUploadStatusData.md) | `data` payload of [MediaUploadStatusResponse](interfaces/MediaUploadStatusResponse.md). |
| [MediaUploadStatusResponse](interfaces/MediaUploadStatusResponse.md) | Response from [ProductsModule.getMediaUploadStatus](classes/ProductsModule.md#getmediauploadstatus). |
| [CardPhoto](interfaces/CardPhoto.md) | Photo of a product card, as returned by [ProductsModule.getCardsList](classes/ProductsModule.md#getcardslist). |
| [CardDimensions](interfaces/CardDimensions.md) | Card dimensions in create/update requests. Dimensions in cm, weight in kg. |
| [CardListDimensions](interfaces/CardListDimensions.md) | Card dimensions, as returned by [ProductsModule.getCardsList](classes/ProductsModule.md#getcardslist). Extends [CardDimensions](interfaces/CardDimensions.md) with WB's validity flag. |
| [CardSize](interfaces/CardSize.md) | Size (variant) row of a card: a `chrtID`-identified size with its barcodes. Used by [ProductsModule.getCardsList](classes/ProductsModule.md#getcardslist) and [ProductsModule.createCardsUpdate](classes/ProductsModule.md#createcardsupdate). |
| [CardUploadSize](interfaces/CardUploadSize.md) | Size row of a card being created: no `chrtID` yet, WB price per size is allowed. Used by [ProductsModule.createCardsUpload](classes/ProductsModule.md#createcardsupload). |
| [CardListTag](interfaces/CardListTag.md) | Tag attached to a product card, as returned by [ProductsModule.getCardsList](classes/ProductsModule.md#getcardslist). |
| [CardListItem](interfaces/CardListItem.md) | One product card, as returned by [ProductsModule.getCardsList](classes/ProductsModule.md#getcardslist). |
| [CardListCursor](interfaces/CardListCursor.md) | Pagination cursor returned by [ProductsModule.getCardsList](classes/ProductsModule.md#getcardslist). |
| [CardListResponse](interfaces/CardListResponse.md) | Response from [ProductsModule.getCardsList](classes/ProductsModule.md#getcardslist). |
| [CardListFilter](interfaces/CardListFilter.md) | Card filter of [ProductsModule.getCardsList](classes/ProductsModule.md#getcardslist) (`settings.filter`). |
| [CardListRequestCursor](interfaces/CardListRequestCursor.md) | Pagination cursor of [ProductsModule.getCardsList](classes/ProductsModule.md#getcardslist) (`settings.cursor`). `limit` must be 1..100. |
| [CardListRequest](interfaces/CardListRequest.md) | Request body of [ProductsModule.getCardsList](classes/ProductsModule.md#getcardslist). |
| [CardUpdateItem](interfaces/CardUpdateItem.md) | One product card to update, an element of [ProductsModule.createCardsUpdate](classes/ProductsModule.md#createcardsupdate). The card is fully overwritten, so all parameters must be sent including unchanged ones. |
| [CardUploadVariant](interfaces/CardUploadVariant.md) | One card (variant) to create, an element of [CardUploadGroup.variants](interfaces/CardUploadGroup.md#variants). |
| [CardUploadGroup](interfaces/CardUploadGroup.md) | A group of cards sharing one subject: one merged card (imtID) of up to 30 cards. Element of [ProductsModule.createCardsUpload](classes/ProductsModule.md#createcardsupload). |
| [PromotionsGoodsList](interfaces/PromotionsGoodsList.md) | - |
| [V0GetNormQueryListWireResponse](interfaces/V0GetNormQueryListWireResponse.md) | Тело ответа HTTP 200 POST /adv/v0/normquery/list по схеме WB. Для фикстур и проверенных данных. В SDK 7.x метод возвращает V0GetNormQueryListResponse. |
| [V1GetNormQueryStatsWireResponse](interfaces/V1GetNormQueryStatsWireResponse.md) | Схема ответа WB для POST /adv/v1/normquery/stats. Для CPC значения views, ctr и cpm могут быть null. |
| [V0GetNormQueryBidsResponse](interfaces/V0GetNormQueryBidsResponse.md) | Ответ со списком ставок поисковых кластеров |
| [V0DeleteNormQueryBidsRequestItem](interfaces/V0DeleteNormQueryBidsRequestItem.md) | Ключ поискового кластера для удаления ставки v0 |
| [V0DeleteNormQueryBidsRequest](interfaces/V0DeleteNormQueryBidsRequest.md) | Запрос на удаление ставок поисковых кластеров v0 (до 100 элементов) |
| [GetAdvertsV2Response](interfaces/GetAdvertsV2Response.md) | Тип ответа устаревшего метода getAdvertsV2: Wildberries отключает `GET /api/advert/v2/adverts` 2027-01-10. Для новых интеграций используйте `getAdvertsV3()` и типы `V3GetAdverts*`. |
| [PromotionsListResponse](interfaces/PromotionsListResponse.md) | Ответ `GET /api/v1/calendar/promotions` (ответ WB `PromotionsSuccessResponse`) — список акций ([PromotionModule.getCalendarPromotions](classes/PromotionModule.md#getcalendarpromotions)). |
| [PromotionsListResponseData](interfaces/PromotionsListResponseData.md) | Данные ответа списка акций — содержимое поля `data` в [PromotionsListResponse](interfaces/PromotionsListResponse.md) |
| [PromotionItem](interfaces/PromotionItem.md) | Элемент акции |
| [PromotionsDetailsResponse](interfaces/PromotionsDetailsResponse.md) | WB PromotionsGetByIDSuccessResponse. No fields are marked required. |
| [PromotionsDetailsResponseData](interfaces/PromotionsDetailsResponseData.md) | - |
| [PromotionsNomenclaturesResponse](interfaces/PromotionsNomenclaturesResponse.md) | WB ResponsePromotionsGoodsLists. Each entry describes one product. |
| [PromotionsNomenclaturesResponseData](interfaces/PromotionsNomenclaturesResponseData.md) | - |
| [PromotionDetailItem](interfaces/PromotionDetailItem.md) | Детальная информация об акции |
| [PromotionRangingItem](interfaces/PromotionRangingItem.md) | Элемент ранжирования |
| [PromotionSupplierTaskRequestData](interfaces/PromotionSupplierTaskRequestData.md) | Данные запроса на добавление товаров в акцию — содержимое поля `data` в [PromotionSupplierTaskRequest](interfaces/PromotionSupplierTaskRequest.md). |
| [PromotionSupplierTaskRequest](interfaces/PromotionSupplierTaskRequest.md) | Тело запроса `POST /api/v1/calendar/promotions/upload` — добавление товаров в акцию ([PromotionModule.uploadPromotionProducts](classes/PromotionModule.md#uploadpromotionproducts)). Передаётся в WB без изменений. |
| [PromotionUploadResponseData](interfaces/PromotionUploadResponseData.md) | Данные ответа на добавление товаров в акцию — содержимое поля `data` в [PromotionUploadResponse](interfaces/PromotionUploadResponse.md). |
| [PromotionUploadResponse](interfaces/PromotionUploadResponse.md) | Ответ `POST /api/v1/calendar/promotions/upload` (схема WB `UploadSuccessResponse`). В схеме нет списка `required`, поэтому все поля необязательны. |
| [GetTasksResponse](interfaces/GetTasksResponse.md) | - |
| [GetTasksResponseData](interfaces/GetTasksResponseData.md) | - |
| [ReturnItem](interfaces/ReturnItem.md) | Unified return record across FBO and FBS sources. |
| [ReturnsApiRequest](interfaces/ReturnsApiRequest.md) | Request parameters for `sdk.returns.getReturns()`. |
| [PartialFailure](interfaces/PartialFailure.md) | Per-source failure record returned in ReturnsApiResponse. |
| [ReturnsMeta](interfaces/ReturnsMeta.md) | Per-source telemetry — surfaces what was fetched/skipped. |
| [ReturnsApiResponse](interfaces/ReturnsApiResponse.md) | Response from `sdk.returns.getReturns()`. |
| [ReturnByOrderIdParams](interfaces/ReturnByOrderIdParams.md) | Parameters for `sdk.returns.getReturnByOrderId()`. Date window is required because WB API requires it. |
| [ReturnStatsParams](interfaces/ReturnStatsParams.md) | Parameters for `sdk.returns.getReturnStats()`. |
| [ReturnStatsBucket](interfaces/ReturnStatsBucket.md) | Single bucket in a return statistics aggregation. |
| [ReturnStatsResult](interfaces/ReturnStatsResult.md) | Aggregated return statistics returned by `sdk.returns.getReturnStats()`. Surfaces underlying getReturns() telemetry transparently. |
| [ModelsAcceptanceCoefficient](interfaces/ModelsAcceptanceCoefficient.md) | Acceptance coefficient for warehouse supplies Used by getAcceptanceCoefficients endpoint Returns tariffs for supplies to specific warehouses for the next 14 days |
| [AccessItem](interfaces/AccessItem.md) | Элемент настройки доступа к разделу профиля продавца |
| [InviteeInfo](interfaces/InviteeInfo.md) | Информация о приглашении пользователя |
| [UserInfo](interfaces/UserInfo.md) | Информация о пользователе профиля продавца |
| [GetUsersResponse](interfaces/GetUsersResponse.md) | Ответ на запрос списка пользователей |
| [GetUsersParams](interfaces/GetUsersParams.md) | Параметры запроса для получения списка пользователей |
| [CreateInviteRequest](interfaces/CreateInviteRequest.md) | Запрос на создание приглашения пользователя |
| [CreateInviteResponse](interfaces/CreateInviteResponse.md) | Ответ на запрос создания приглашения |
| [UserAccess](interfaces/UserAccess.md) | Настройки доступа для конкретного пользователя |
| [UpdateUserAccessRequest](interfaces/UpdateUserAccessRequest.md) | Запрос на обновление настроек доступа пользователей |
| [UserManagementErrorResponse](interfaces/UserManagementErrorResponse.md) | Ответ с информацией об ошибке от User Management API |
| [BidRange](interfaces/BidRange.md) | Recommended bid range for an article, in kopecks. |
| [SupplyCostInput](interfaces/SupplyCostInput.md) | Input parameters for supply cost calculation |
| [SupplyCostResult](interfaces/SupplyCostResult.md) | Result of supply cost calculation |
| [FbsStatusEvent](interfaces/FbsStatusEvent.md) | Single FBS status event from order status history. Consumer shapes this from their `order_wb_status_history` table or SDK call. |
| [CompareTariffsInput](interfaces/CompareTariffsInput.md) | Input parameters for tariff comparison |
| [TariffData](interfaces/TariffData.md) | Tariff data from a single source |
| [TariffDifference](interfaces/TariffDifference.md) | Percentage differences between inventory and supply tariffs |
| [TariffComparison](interfaces/TariffComparison.md) | Complete tariff comparison result |
| [WbReturn](interfaces/WbReturn.md) | Unified return record across FBO and FBS sources. |
| [FbsReturnInput](interfaces/FbsReturnInput.md) | Minimal FBS return shape — what consumers should pass for FBS returns. The actual FBS return data comes from order status history; consumers shape it into this minimal record before calling enrichReturnsWithType(). |
| [MetaValidationFailPayload](interfaces/MetaValidationFailPayload.md) | Parsed payload extracted from a MetaValidationFailError or a compatible plain object. |
| [AcceptanceDeltaItem](interfaces/AcceptanceDeltaItem.md) | Per-nmId acceptance delta (declared vs accepted). |
| [ReconcileAcceptanceDeltaInput](interfaces/ReconcileAcceptanceDeltaInput.md) | Input for [reconcileAcceptanceDelta](functions/reconcileAcceptanceDelta.md). |
| [ReconcileAcceptanceDeltaResult](interfaces/ReconcileAcceptanceDeltaResult.md) | Aggregated acceptance reconciliation result. |
| [BuyoutInput](interfaces/BuyoutInput.md) | Buyout record input — minimal shape derived from sdk.analytics getStocksReportProducts() output. Consumers shape their data into this before calling reconcileBuyoutsAndReturns(). |
| [ReconciliationAnomaly](interfaces/ReconciliationAnomaly.md) | Anomaly detected during reconciliation. |
| [ReconciliationResult](interfaces/ReconciliationResult.md) | Per-nmId reconciliation summary. |
| [ReconcileOptions](interfaces/ReconcileOptions.md) | Optional configuration for reconciliation. |
| [ROASResult](interfaces/ROASResult.md) | Result of [computeROAS](functions/computeROAS.md). |
| [ComputeROASOptions](interfaces/ComputeROASOptions.md) | Options for [computeROAS](functions/computeROAS.md). |
| [MergedCardVariant](interfaces/MergedCardVariant.md) | A single product variant within a merged card. |
| [MergedCardValidationResult](interfaces/MergedCardValidationResult.md) | Result of merged card variant validation. |

## Type Aliases

| Type Alias | Description |
| ------ | ------ |
| [EndpointLimits](type-aliases/EndpointLimits.md) | Mapping of endpoint keys to their rate limit configurations. |
| [AnalyticsReportStatus](type-aliases/AnalyticsReportStatus.md) | Статус отчёта в списке отчётов (`GET /api/v2/nm-report/downloads`, [AnalyticsModule.getNmReportDownloads](classes/AnalyticsModule.md#getnmreportdownloads)): - `WAITING` — в очереди на обработку - `PROCESSING` — генерируется - `SUCCESS` — готов - `RETRY` — ожидает повторной обработки - `FAILED` — не получилось сгенерировать, сгенерируйте повторно |
| [ResponseFeedback](type-aliases/ResponseFeedback.md) | Массив отзывов |
| [QuestionState](type-aliases/QuestionState.md) | Question state, as returned by `communications.questions()` / `communications.question()`: - `none` — вопрос отклонён продавцом (такой вопрос не отображается на портале покупателей) - `wbRu` — ответ предоставлен, вопрос отображается на сайте покупателей - `suppliersPortalSynch` — новый вопрос |
| [QuestionAnswerState](type-aliases/QuestionAnswerState.md) | Question state accepted by `communications.updateQuestion()` when answering: - `none` — отклонить вопрос - `wbRu` — ответить на вопрос или отредактировать ответ |
| [QuestionUpdateRequest](type-aliases/QuestionUpdateRequest.md) | Request body of [CommunicationsModule.updateQuestion](classes/CommunicationsModule.md#updatequestion) — one of: - mark the question as viewed (`wasViewed`) - reject it, answer it or edit the answer (`answer` + `state`) |
| [DbsTestDeliveryType](type-aliases/DbsTestDeliveryType.md) | Delivery model for a test DBS assembly order in the WB sandbox. |
| [DBWBulkStatusChangeResponse](type-aliases/DBWBulkStatusChangeResponse.md) | Response shape for DBW bulk status-change operations (alias for [BulkStatusChangeResponse](-internal-/interfaces/BulkStatusChangeResponse-1.md)). Maintained as a DBW-prefixed alias to preserve API symmetry with DBW request types. |
| [DBWStatusSetResponse](type-aliases/DBWStatusSetResponse.md) | Per-order result item in a DBW bulk status-change response (alias for [StatusSetResponse](-internal-/interfaces/StatusSetResponse-1.md)). |
| [DBWMetaValidationDetail](type-aliases/DBWMetaValidationDetail.md) | Per-order metadata validation detail (alias for [MetaValidationDetail](interfaces/MetaValidationDetail.md)). |
| [TnvedDirectoryLocale](type-aliases/TnvedDirectoryLocale.md) | Supported response language for the full TN VED directory. |
| [OkpdDirectoryLocale](type-aliases/OkpdDirectoryLocale.md) | Supported response language for the subject-specific OKPD2 directory. |
| [OkpdFullDirectoryLocale](type-aliases/OkpdFullDirectoryLocale.md) | Supported response language for the full OKPD2 directory. |
| [GetDirectoryOkpdAllResponse](type-aliases/GetDirectoryOkpdAllResponse.md) | Successful full OKPD2 directory response. |
| [CardDocumentType](type-aliases/CardDocumentType.md) | Product card document type (WB register document kinds). |
| [CardDocumentReason](type-aliases/CardDocumentReason.md) | Reason a card document failed validation. Returned for `verdict.status: 2` (validation rejected) in `getCardsList()` responses. |
| [CardListingValidationReason](type-aliases/CardListingValidationReason.md) | Reason a card listing failed validation. Returned for `overallVerdict.status: 2` (validation rejected) in `getCardsList()` responses. |
| [MediaUploadStatus](type-aliases/MediaUploadStatus.md) | Status of a media upload task, as returned by `GET /api/content/v3/media/{taskId}/status`. |
| [CardsUpdateRequest](type-aliases/CardsUpdateRequest.md) | Request body of [ProductsModule.createCardsUpdate](classes/ProductsModule.md#createcardsupdate): up to 3000 cards, 10 MB max. |
| [CardsUploadRequest](type-aliases/CardsUploadRequest.md) | Request body of [ProductsModule.createCardsUpload](classes/ProductsModule.md#createcardsupload): up to 100 groups, 10 MB max. |
| [ResponseFullStats](type-aliases/ResponseFullStats.md) | Статистика по кампаниям за период, указанный в запросе. По всем артикулам WB и платформам |
| [AdvIdParams](type-aliases/AdvIdParams.md) | - |
| [AdvRenameRequest](type-aliases/AdvRenameRequest.md) | - |
| [UpdateAuctionPlacementRequest](type-aliases/UpdateAuctionPlacementRequest.md) | - |
| [UpdateAuctionNmRequest](type-aliases/UpdateAuctionNmRequest.md) | - |
| [UpdateAuctionNmResponse](type-aliases/UpdateAuctionNmResponse.md) | - |
| [AdvCountResponse](type-aliases/AdvCountResponse.md) | - |
| [GetAdvAdvertsParams](type-aliases/GetAdvAdvertsParams.md) | - |
| [AdvAdvertItem](type-aliases/AdvAdvertItem.md) | - |
| [AdvAdvertResponse](type-aliases/AdvAdvertResponse.md) | - |
| [GetAdvFullstatsParams](type-aliases/GetAdvFullstatsParams.md) | - |
| [GetAdvertsV2Params](type-aliases/GetAdvertsV2Params.md) | - |
| [GetCalendarPromotionsParams](type-aliases/GetCalendarPromotionsParams.md) | Query-параметры `GET /api/v1/calendar/promotions` — список акций ([PromotionModule.getCalendarPromotions](classes/PromotionModule.md#getcalendarpromotions)). |
| [GetPromotionsDetailsParams](type-aliases/GetPromotionsDetailsParams.md) | Legacy string query. A comma-separated string remains one parameter. |
| [GetPromotionsDetailsQuery](type-aliases/GetPromotionsDetailsQuery.md) | WB requires 1–100 distinct integer IDs. Arrays use one promotionIDs key per ID. |
| [GetPromotionsNomenclaturesParams](type-aliases/GetPromotionsNomenclaturesParams.md) | Query for getPromotionsNomenclatures (regular promotions only). |
| [V0BidsRecommendationsWireResponse](type-aliases/V0BidsRecommendationsWireResponse.md) | WB HTTP 200 body for GET /api/advert/v0/bids/recommendations. The 7.x method still returns [BidsRecommendationsResponse](-internal-/interfaces/BidsRecommendationsResponse.md). Check each amount independently, including inside required CPC ranges. |
| [AdvBalanceCashback](type-aliases/AdvBalanceCashback.md) | Промо-бонусы в ответе [AdvBalanceResponse](type-aliases/AdvBalanceResponse.md). |
| [AdvBalanceResponse](type-aliases/AdvBalanceResponse.md) | Ответ `GET /adv/v1/balance` — счёт, баланс и бонусы кабинета WB Продвижение ([PromotionModule.getAdvBalance](classes/PromotionModule.md#getadvbalance)). |
| [BudgetDepositRequest](type-aliases/BudgetDepositRequest.md) | Тело запроса `POST /adv/v1/budget/deposit` — пополнение бюджета кампании ([PromotionModule.createBudgetDeposit](classes/PromotionModule.md#createbudgetdeposit)). |
| [BudgetDepositParams](type-aliases/BudgetDepositParams.md) | Query-параметры `POST /adv/v1/budget/deposit` ([PromotionModule.createBudgetDeposit](classes/PromotionModule.md#createbudgetdeposit)). |
| [GetAdvUpdParams](type-aliases/GetAdvUpdParams.md) | Query-параметры `GET /adv/v1/upd` — история затрат ([PromotionModule.getAdvUpd](classes/PromotionModule.md#getadvupd)). |
| [AdvUpdItem](type-aliases/AdvUpdItem.md) | Элемент ответа `GET /adv/v1/upd` — одно списание ([PromotionModule.getAdvUpd](classes/PromotionModule.md#getadvupd)). |
| [GetAdvPaymentsParams](type-aliases/GetAdvPaymentsParams.md) | Query-параметры `GET /adv/v1/payments` — история пополнений счёта ([PromotionModule.getAdvPayments](classes/PromotionModule.md#getadvpayments)). |
| [AdvPaymentItem](type-aliases/AdvPaymentItem.md) | Элемент ответа `GET /adv/v1/payments` — одно пополнение счёта ([PromotionModule.getAdvPayments](classes/PromotionModule.md#getadvpayments)). |
| [AdvPaymentsResponse](type-aliases/AdvPaymentsResponse.md) | Node.js body of `GET /adv/v1/payments`: payment history (200) or an empty string (204). The 7.x method keeps its array-only declaration for compatibility. |
| [BidsMinRequest](type-aliases/BidsMinRequest.md) | Тело запроса `POST /api/advert/v1/bids/min` — минимальные ставки для карточек товаров ([PromotionModule.getBidsMinV2](classes/PromotionModule.md#getbidsminv2)). |
| [BidsMinPlacementBid](type-aliases/BidsMinPlacementBid.md) | Минимальная ставка для одного места размещения в [BidsMinItem](type-aliases/BidsMinItem.md). |
| [BidsMinItem](type-aliases/BidsMinItem.md) | Карточка товара со ставками в [BidsMinResponse](type-aliases/BidsMinResponse.md). |
| [BidsMinResponse](type-aliases/BidsMinResponse.md) | Ответ `POST /api/advert/v1/bids/min` — минимальные ставки для карточек товаров ([PromotionModule.getBidsMinV2](classes/PromotionModule.md#getbidsminv2)). |
| [ReportTaskStatus](type-aliases/ReportTaskStatus.md) | Статус задания на генерацию отчёта (warehouse remains, paid acceptance, paid storage): - `new` — новое - `processing` — обрабатывается - `done` — отчёт готов - `purged` — отчёт удалён - `canceled` — отклонено |
| [ReturnStatus](type-aliases/ReturnStatus.md) | Current state of a return. |
| [ReturnCategory](type-aliases/ReturnCategory.md) | Categorized return type, derived from order fulfillment path and status history. |
| [AccessCode](type-aliases/AccessCode.md) | Код раздела профиля продавца, к которому пользователь получит доступ. |
| [ReturnReasonCode](type-aliases/ReturnReasonCode.md) | Standardized return reason codes derived from Wildberries free-text reason strings. |
| [TariffRecommendation](type-aliases/TariffRecommendation.md) | Recommendation based on tariff comparison |
| [ROASStatsInput](type-aliases/ROASStatsInput.md) | Input accepted by [computeROAS](functions/computeROAS.md): - [FullStatsItem](-internal-/interfaces/FullStatsItem.md) — one campaign of the deprecated v3 `getAdvFullstats()` response (uses its `.days`); - `DaysV3Item[]` — v3 per-day rows (e.g. `FullStatsItem.days`); - `V4FullStatsRow[]` — flat rows of the v4 `getAdvV4Fullstats()` response. |

## Variables

| Variable | Description |
| ------ | ------ |
| [analyticsRateLimits](variables/analyticsRateLimits.md) | - |
| [communicationsRateLimits](variables/communicationsRateLimits.md) | - |
| [financesRateLimits](variables/financesRateLimits.md) | - |
| [generalRateLimits](variables/generalRateLimits.md) | - |
| [inStorePickupRateLimits](variables/inStorePickupRateLimits.md) | - |
| [operationMetadata](variables/operationMetadata.md) | Registry of operation metadata for all SDK operations |
| [ordersDbsRateLimits](variables/ordersDbsRateLimits.md) | - |
| [ordersFbsRateLimits](variables/ordersFbsRateLimits.md) | - |
| [ordersFbwRateLimits](variables/ordersFbwRateLimits.md) | - |
| [productsRateLimits](variables/productsRateLimits.md) | - |
| [ALL\_RATE\_LIMITS](variables/ALL_RATE_LIMITS.md) | Aggregated rate limit configuration for all SDK modules. |
| [reportsRateLimits](variables/reportsRateLimits.md) | - |
| [tariffsRateLimits](variables/tariffsRateLimits.md) | - |
| [promotionRateLimits](variables/promotionRateLimits.md) | Promotion rate limits updated from the published WB specification. |
| [userManagementRateLimits](variables/userManagementRateLimits.md) | - |
| [version](variables/version.md) | SDK version |
| [COMMUNICATIONS\_LIMITS](variables/COMMUNICATIONS_LIMITS.md) | Exported limits for external testability and documentation. |
| [WITH\_PHOTO\_FILTER](variables/WITH_PHOTO_FILTER.md) | Filter values for [ProductsModule.getCardsList](classes/ProductsModule.md#getcardslist) `data.settings.filter.withPhoto`. |

## Functions

| Function | Description |
| ------ | ------ |
| [isOperationReadonly](functions/isOperationReadonly.md) | Check if an operation is readonly (safe to retry) |
| [getOperationCategory](functions/getOperationCategory.md) | Get the API category for an operation |
| [getOperationRateLimitKey](functions/getOperationRateLimitKey.md) | Get the rate limit key for an operation |
| [getOperationMetadata](functions/getOperationMetadata.md) | Get full metadata for an operation |
| [getOperationsByCategory](functions/getOperationsByCategory.md) | Get all operations for a specific category |
| [getReadonlyOperations](functions/getReadonlyOperations.md) | Get all readonly operations |
| [getWriteOperations](functions/getWriteOperations.md) | Get all write operations (not readonly) |
| [parseBidOutOfRangeDetail](functions/parseBidOutOfRangeDetail.md) | Parse a WB advert `detail` string for the bid-out-of-range format. |
| [extractBidRange](functions/extractBidRange.md) | Compute the effective bid range for an article from a recommendations response. |
| [validateBid](functions/validateBid.md) | Validate a desired bid against an article's recommendation range. |
| [clampBid](functions/clampBid.md) | Clamp a desired bid into an article's recommendation range. |
| [calculateSupplyCost](functions/calculateSupplyCost.md) | Calculates the total supply cost including acceptance, storage, and logistics |
| [classifyFbsReturnCategory](functions/classifyFbsReturnCategory.md) | Classifies an FBS order's return category by analyzing its status history. |
| [classifyReturnReason](functions/classifyReturnReason.md) | Classifies a Wildberries return reason string into a standardized enum code. |
| [compareTariffs](functions/compareTariffs.md) | Compare tariffs between inventory storage (tariffs/box) and supply (acceptance/coefficients) APIs |
| [warnOnce](functions/warnOnce.md) | Emit a deprecation warning for a method, at most once per process. |
| [resetDeprecationWarnings](functions/resetDeprecationWarnings.md) | Reset all deprecation warning flags. **Test helper only.** |
| [enrichReturnsWithType](functions/enrichReturnsWithType.md) | Builds a unified WbReturn[] from FBO returns and optional FBS returns (derived from sdk.ordersFBS status history). |
| [parseMetaValidationFail](functions/parseMetaValidationFail.md) | Extracts marking-code validation failure details from an unknown caught value. |
| [parseMoneyAmount](functions/parseMoneyAmount.md) | Parse a money amount string from v1 finance reports to a JavaScript number. |
| [reconcileAcceptanceDelta](functions/reconcileAcceptanceDelta.md) | Reconciles declared vs accepted quantity per nmId for FBO acceptance. |
| [reconcileBuyoutsAndReturns](functions/reconcileBuyoutsAndReturns.md) | Reconciles buyouts and returns per nmId for unified analytics. |
| [computeROAS](functions/computeROAS.md) | Compute ROAS (Return on Ad Spend) from WB fullstats per-day data (v3 or v4). |
| [validateMergedCardVariants](functions/validateMergedCardVariants.md) | Client-side validator for merged product card variants. |
| [validateRequiredCharacteristics](functions/validateRequiredCharacteristics.md) | Validates that all mandatory characteristics are present in a card creation request. Returns the list of missing mandatory characteristics. |

## References

### default

Renames and re-exports [WildberriesSDK](classes/WildberriesSDK.md)

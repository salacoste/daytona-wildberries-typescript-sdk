/**
 * Hand-maintained module
 * OpenAPI reference: wildberries_api_doc/11-analytics.yaml
 * Protected from SDK generator writes.
 */

import { BaseClient } from '../../client/base-client';
import { warnOnce } from '../../utils/deprecation';
import type {
  CommonResponseProperties,
  MainRequest,
  MainResponse,
  NmReportCreateReportResponse,
  NmReportGetReportsResponse,
  NmReportRetryReportRequest,
  NmReportRetryReportResponse,
  OrderFeedRequest,
  OrderFeedResponseWrapper,
  ProductOrdersRequest,
  ProductOrdersResponse,
  ProductSearchTextsRequest,
  ProductSearchTextsResponse,
  SalesFunnelGroupReq,
  SalesFunnelProductReq,
  SalesFunnelProductsRequest,
  SalesFunnelProductsResponse,
  SalesFunnelProductsHistoryRequest,
  SalesFunnelProductsHistoryResponse,
  SalesFunnelGroupedHistoryRequest,
  SalesFunnelGroupedHistoryWireResponse,
  SearchReportGroupReq,
  SearchReportProductReq,
  SearchReportTextReq,
  StocksReportReq,
  InventoryHistoryReportReq,
  TableDetailsRequest,
  TableDetailsResponse,
  TableGroupRequest,
  TableGroupRequestSt,
  TableGroupResponse,
  TableGroupResponseSt,
  TableProductRequest,
  TableProductResponse,
  TableShippingOfficeRequest,
  TableShippingOfficeResponse,
  TableSizeRequest,
  TableSizeResponse,
  WbWarehousesStockRequest,
  WbWarehousesStockResponse,
  SellerWarehousesStockRequest,
  SellerWarehousesStockResponse,
  ItemRatingRequest,
  ItemRatingResponseWrapper,
  ItemRatingV2Request,
  ItemRatingV2ResponseWrapper,
} from '../../types/analytics.types';

export class AnalyticsModule {
  constructor(private client: BaseClient) {}

  /**
   * Получить список отчётов
   *
   * Метод возвращает список отчётов с расширенной аналитикой продавца. Ответ содержит ID созданных отчётов и статусы генерации.
   *
   * Rate limit: 3 requests/minute, 20-second interval, burst 3
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Analitika-prodavca-CSV}
   * @example
   * const result = await sdk.analytics.getNmReportDownloads({});
   * console.log(result);
   */
  async getNmReportDownloads(options?: {
    'filter[downloadIds]'?: string[];
  }): Promise<NmReportGetReportsResponse> {
    return this.client.get<NmReportGetReportsResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v2/nm-report/downloads',
      { params: options, rateLimitKey: 'analytics.nmReportDownloads' }
    );
  }

  /**
   * Создать отчёт
   *
   * Метод создаёт задание на генерацию отчёта с расширенной аналитикой продавца.
   * Вы можете создать CSV-версии отчётов по воронке продаж или параметрам поиска с группировкой по артикулам WB, предметам, брендам и ярлыкам.
   * В отчётах по воронке продаж можно группировать данные по дням, неделям или месяцам.
   * Параметры `includeSubstitutedSKUs` и `includeSearchTexts` не могут одновременно иметь значение `false`.
   *
   * DETAIL_HISTORY_REPORT и GROUPED_HISTORY_REPORT: С 2026-09-24 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов. Order Feed заменяет только данные заказов и выкупов, но не просмотры, добавления в корзину или метрики конверсии.
   * SEARCH_QUERIES_PREMIUM_REPORT_GROUP, SEARCH_QUERIES_PREMIUM_REPORT_PRODUCT и SEARCH_QUERIES_PREMIUM_REPORT_TEXT: С 2026-10-12 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
   *
   * Rate limit: 3 requests/minute, 20-second interval, burst 3
   *
   * @remarks Daily limit: 20 reports per day per seller account.
   * @param [data] - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Analitika-prodavca-CSV}
   * @example
   * const result = await sdk.analytics.createNmReportDownload({});
   * console.log(result);
   *
   * ⚠️ Для типов отчётов STOCK_HISTORY_REPORT_CSV и STOCK_HISTORY_DAILY_CSV с 17.09.2026
   * данные обновляются 1 раз в 2 часа (новость WB от 2026-09). Для остатков без задержки —
   * {@link AnalyticsModule.getSellerWarehousesStock} / {@link AnalyticsModule.getWbWarehousesStock} (task-190).
   */
  async createNmReportDownload(
    data?:
      | SalesFunnelProductReq
      | SalesFunnelGroupReq
      | SearchReportGroupReq
      | SearchReportProductReq
      | SearchReportTextReq
      | StocksReportReq
      | InventoryHistoryReportReq
  ): Promise<NmReportCreateReportResponse> {
    return this.client.post<NmReportCreateReportResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v2/nm-report/downloads',
      data,
      { rateLimitKey: 'analytics.postNmReportDownloads' }
    );
  }

  /**
   * Сгенерировать отчёт повторно
   *
   * Метод создает повторное задание на генерацию отчёта с расширенной аналитикой продавца.
   * Необходимо, если при генерации отчёта вы получили статус `FAILED`.
   *
   * Rate limit: 3 requests/minute, 20-second interval, burst 3
   *
   * @param data - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Analitika-prodavca-CSV}
   * @example
   * const result = await sdk.analytics.createDownloadsRetry({});
   * console.log(result);
   */
  async createDownloadsRetry(
    data: NmReportRetryReportRequest
  ): Promise<NmReportRetryReportResponse> {
    return this.client.post<NmReportRetryReportResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v2/nm-report/downloads/retry',
      data,
      { rateLimitKey: 'analytics.postNmReportDownloadsRetry' }
    );
  }

  /**
   * Получить отчёт
   *
   * Метод возвращает отчёт с расширенной аналитикой продавца по ID задания на генерацию.
   * Можно получить отчёт, который сгенерирован за последние 48 часов.
   * Отчёт будет загружен внутри архива ZIP в формате CSV.
   *
   * С 2026-10-12 только SEARCH_QUERIES_PREMIUM_REPORT_TEXT не содержит колонок OpenCardPercentile, AddToCartPercentile, OpenToCartPercentile, OrdersPercentile, CartToOrderPercentile. Остальные поля и варианты отчёта сохраняются.
   * SDK возвращает ZIP как ArrayBuffer; CSV-парсер и обязательные колонки в SDK отсутствуют.
   *
   * Rate limit: 3 requests/minute, 20-second interval, burst 3
   *
   * @param downloadId - ID отчёта (UUID format)
   * @returns Успешно - ZIP архив с CSV файлом
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Analitika-prodavca-CSV}
   * @example
   * const result = await sdk.analytics.getDownloadsFile('downloadId-value');
   * console.log(result);
   */
  async getDownloadsFile(downloadId: string): Promise<ArrayBuffer> {
    return this.client.get<ArrayBuffer>(
      `https://seller-analytics-api.wildberries.ru/api/v2/nm-report/downloads/file/${downloadId}`,
      { rateLimitKey: 'analytics.nmReportDownloadsFile' }
    );
  }

  /**
   * Основная страница
   *
   * Метод формирует набор данных для основной страницы отчёта по поисковым запросам с общей информацией, позициями товаров, данными по видимости и переходам в карточку, данными для таблицы по группам.
   * Параметры `includeSubstitutedSKUs` и `includeSearchTexts` не могут одновременно иметь значение `false`.
   *
   * С 2026-10-12 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
   *
   * Rate limit: 3 requests/minute, 20-second interval, burst 3
   *
   * @param data - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Poiskovye-zaprosy}
   * @example
   * const result = await sdk.analytics.createSearchReportReport({
   *   currentPeriod: { start: '2026-01-01', end: '2026-01-31' },
   *   orderBy: { field: 'orders', mode: 'desc' },
   *   positionCluster: 'all'
   * });
   * console.log(result);
   */
  async createSearchReportReport(
    data: MainRequest
  ): Promise<CommonResponseProperties & { data: MainResponse }> {
    return this.client.post<CommonResponseProperties & { data: MainResponse }>(
      'https://seller-analytics-api.wildberries.ru/api/v2/search-report/report',
      data,
      { rateLimitKey: 'analytics.postSearchReportReport' }
    );
  }

  /**
   * Пагинация по группам
   *
   * Метод формирует дополнительные данные к основному отчёту с пагинацией по группам.
   * Пагинация возможна только при наличии фильтра по бренду, предмету или ярлыку.
   * Параметры `includeSubstitutedSKUs` и `includeSearchTexts` не могут одновременно иметь значение `false`.
   *
   * С 2026-10-12 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
   *
   * Rate limit: 3 requests/minute, 20-second interval, burst 3
   *
   * @param data - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Poiskovye-zaprosy}
   * @example
   * const result = await sdk.analytics.createTableGroup({});
   * console.log(result);
   */
  async createTableGroup(
    data: TableGroupRequest
  ): Promise<CommonResponseProperties & { data: TableGroupResponse }> {
    return this.client.post<CommonResponseProperties & { data: TableGroupResponse }>(
      'https://seller-analytics-api.wildberries.ru/api/v2/search-report/table/groups',
      data,
      { rateLimitKey: 'analytics.postSearchReportTableGroups' }
    );
  }

  /**
   * Пагинация по товарам в группе
   *
   * Метод формирует дополнительные данные к основному отчёту с пагинацией по товарам в группе.
   * Пагинация возможна вне зависимости от наличия фильтров.
   * Параметры `includeSubstitutedSKUs` и `includeSearchTexts` не могут одновременно иметь значение `false`.
   *
   * С 2026-10-12 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
   *
   * Rate limit: 3 requests/minute, 20-second interval, burst 3
   *
   * @param data - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Poiskovye-zaprosy}
   * @example
   * const result = await sdk.analytics.createTableDetail({});
   * console.log(result);
   */
  async createTableDetail(
    data: TableDetailsRequest
  ): Promise<CommonResponseProperties & { data: TableDetailsResponse }> {
    return this.client.post<CommonResponseProperties & { data: TableDetailsResponse }>(
      'https://seller-analytics-api.wildberries.ru/api/v2/search-report/table/details',
      data,
      { rateLimitKey: 'analytics.postSearchReportTableDetails' }
    );
  }

  /**
   * Поисковые запросы по товару
   *
   * Метод формирует топ поисковых запросов по товару.
   * Параметры `includeSubstitutedSKUs` и `includeSearchTexts` не могут одновременно иметь значение `false`.
   *
   * С 2026-10-12 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
   *
   * Rate limit: 3 requests/minute, 20-second interval, burst 3
   *
   * @param data - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Poiskovye-zaprosy}
   * @example
   * const result = await sdk.analytics.createProductSearchText({});
   * console.log(result);
   */
  async createProductSearchText(
    data: ProductSearchTextsRequest
  ): Promise<CommonResponseProperties & { data: ProductSearchTextsResponse }> {
    return this.client.post<CommonResponseProperties & { data: ProductSearchTextsResponse }>(
      'https://seller-analytics-api.wildberries.ru/api/v2/search-report/product/search-texts',
      data,
      { rateLimitKey: 'analytics.postSearchReportProductSearchTexts' }
    );
  }

  /**
   * Заказы и позиции по поисковым запросам товара
   *
   * Метод формирует данные для таблицы по количеству заказов и позиций в поиске по запросам покупателя.
   *
   * С 2026-10-12 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
   *
   * Rate limit: 3 requests/minute, 20-second interval, burst 3
   *
   * @param data - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Poiskovye-zaprosy}
   * @example
   * const result = await sdk.analytics.createProductOrder({});
   * console.log(result);
   */
  async createProductOrder(
    data: ProductOrdersRequest
  ): Promise<CommonResponseProperties & { data: ProductOrdersResponse }> {
    return this.client.post<CommonResponseProperties & { data: ProductOrdersResponse }>(
      'https://seller-analytics-api.wildberries.ru/api/v2/search-report/product/orders',
      data,
      { rateLimitKey: 'analytics.postSearchReportProductOrders' }
    );
  }

  /**
   * Данные по группам
   *
   * Метод формирует набор данных об остатках по группам товаров.
   * Группа товаров описывается кортежем `subjectID, brandName, tagID`.
   *
   * Rate limit: 3 requests/minute, 20-second interval, burst 3
   *
   * @param data - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Istoriya-ostatkov}
   * @example
   * const result = await sdk.analytics.createProductsGroup({});
   * console.log(result);
   *
   * ⚠️ С 17.09.2026 данные истории остатков обновляются 1 раз в 2 часа (новость WB от 2026-09).
   * Для остатков без задержки используйте {@link AnalyticsModule.getSellerWarehousesStock}
   * или {@link AnalyticsModule.getWbWarehousesStock} (task-190).
   */
  async createProductsGroup(data: TableGroupRequestSt): Promise<{ data: TableGroupResponseSt }> {
    return this.client.post<{ data: TableGroupResponseSt }>(
      'https://seller-analytics-api.wildberries.ru/api/v2/stocks-report/products/groups',
      data,
      { rateLimitKey: 'analytics.postStocksReportProductsGroups' }
    );
  }

  /**
   * Данные по товарам
   *
   * Метод формирует набор данных об остатках по товарам.
   * Можно получить данные как по отдельным товарам, так и в рамках всего отчёта — если в запросе отсутствуют фильтры: `nmIDs`, `subjectID`, `brandName`, `tagID`.
   *
   * ⚠️ С 2026-12-21 склады WB отображаются в Истории остатков по-новому (новость WB от
   * 2026-12-21): состав и значения полей складов в ответе изменились — не сравнивайте
   * названия (`officeName`) с жёстко заданным списком.
   *
   * Rate limit: 3 requests/minute, 20-second interval, burst 3
   *
   * @param data - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Istoriya-ostatkov}
   * @example
   * const result = await sdk.analytics.createProductsProduct({});
   * console.log(result);
   *
   * ⚠️ С 17.09.2026 данные истории остатков обновляются 1 раз в 2 часа (новость WB от 2026-09).
   * Для остатков без задержки используйте {@link AnalyticsModule.getSellerWarehousesStock}
   * или {@link AnalyticsModule.getWbWarehousesStock} (task-190).
   */
  async createProductsProduct(data: TableProductRequest): Promise<{ data: TableProductResponse }> {
    return this.client.post<{ data: TableProductResponse }>(
      'https://seller-analytics-api.wildberries.ru/api/v2/stocks-report/products/products',
      data,
      { rateLimitKey: 'analytics.postStocksReportProductsProducts' }
    );
  }

  /**
   * Данные по размерам
   *
   * Метод формирует набор данных об остатках по размерам товара.
   * Товар не имеет размера, если у него единственный размер с `"techSize":"0"`.
   * Данные по складам Маркетплейс (FBS) приходят в агрегированном виде.
   *
   * ⚠️ Новое отображение складов WB (новость WB от 2026-11-03): с 2026-11-09 для ODC-отгрузок
   * по РФ выделяется отдельный склад — `officeID` `-999998`, `officeName` «Склад WB СГТ РФ».
   * Определяйте склад по `officeID`, а не по названию.
   *
   * ⚠️ С 2026-12-21 склады WB отображаются в Истории остатков по-новому (новость WB от
   * 2026-12-21): состав и значения полей складов в ответе изменились — не сравнивайте
   * названия (`officeName`) с жёстко заданным списком.
   *
   * С 2026-12-21 в данных по складам (`offices`) появляются поля `countryName` (страна
   * отгрузки) и `cargoType` (тип груза) (task-279).
   *
   * Rate limit: 3 requests/minute, 20-second interval, burst 3
   *
   * @param data - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Istoriya-ostatkov}
   * @example
   * const result = await sdk.analytics.createProductsSize({});
   * console.log(result);
   *
   * ⚠️ С 17.09.2026 данные истории остатков обновляются 1 раз в 2 часа (новость WB от 2026-09).
   * Для остатков без задержки используйте {@link AnalyticsModule.getSellerWarehousesStock}
   * или {@link AnalyticsModule.getWbWarehousesStock} (task-190).
   */
  async createProductsSize(data: TableSizeRequest): Promise<{ data: TableSizeResponse }> {
    return this.client.post<{ data: TableSizeResponse }>(
      'https://seller-analytics-api.wildberries.ru/api/v2/stocks-report/products/sizes',
      data,
      { rateLimitKey: 'analytics.postStocksReportProductsSizes' }
    );
  }

  /**
   * Данные по складам
   *
   * Метод формирует набор данных об остатках по складам.
   * Данные по складам Маркетплейс (FBS) приходят в агрегированном виде — по всем сразу, без детализации по конкретным складам.
   *
   * ⚠️ Новое отображение складов WB (новость WB от 2026-11-03): с 2026-11-09 для ODC-отгрузок
   * по РФ выделяется отдельный склад — `officeID` `-999998`, `officeName` «Склад WB СГТ РФ».
   * Определяйте склад по `officeID`, а не по названию.
   *
   * ⚠️ С 2026-12-21 склады WB отображаются в Истории остатков по-новому (новость WB от
   * 2026-12-21): состав и значения полей складов в ответе изменились — не сравнивайте
   * названия (`officeName`) с жёстко заданным списком.
   *
   * С 2026-12-21 в данных по складам (`offices`) появляются поля `countryName` (страна
   * отгрузки) и `cargoType` (тип груза) (task-279).
   *
   * Rate limit: 3 requests/minute, 20-second interval, burst 3
   *
   * @param data - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Istoriya-ostatkov}
   * @example
   * const result = await sdk.analytics.createStocksReportOffice({});
   * console.log(result);
   *
   * ⚠️ С 17.09.2026 данные истории остатков обновляются 1 раз в 2 часа (новость WB от 2026-09).
   * Для остатков без задержки используйте {@link AnalyticsModule.getSellerWarehousesStock}
   * или {@link AnalyticsModule.getWbWarehousesStock} (task-190).
   */
  async createStocksReportOffice(
    data: TableShippingOfficeRequest
  ): Promise<{ data: TableShippingOfficeResponse }> {
    return this.client.post<{ data: TableShippingOfficeResponse }>(
      'https://seller-analytics-api.wildberries.ru/api/v2/stocks-report/offices',
      data,
      { rateLimitKey: 'analytics.postStocksReportOffices' }
    );
  }

  // ============ v3 Sales Funnel Methods ============

  /**
   * Статистика карточек товаров за период (v3)
   *
   * Возвращает отчёт о товарах с ключевыми показателями — переходы в карточку,
   * добавления в корзину, заказы — за текущий и прошлый периоды.
   *
   * С 2026-09-24 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
   * Order Feed заменяет только данные заказов и выкупов, но не просмотры, добавления в корзину или метрики конверсии.
   *
   * Rate limit: 3 requests/minute, 20-second interval, 3-request burst
   *
   * @param data - Request parameters
   * @returns Sales funnel products statistics
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Voronka-prodazh}
   * @example
   * const result = await sdk.analytics.getSalesFunnelProducts({
   *   selectedPeriod: { start: '2026-01-01', end: '2026-01-31' },
   *   orderBy: { field: 'orderCount', mode: 'desc' },
   *   limit: 10,
   *   offset: 0,
   * });
   * console.log(result.products);
   */
  async getSalesFunnelProducts(
    data: SalesFunnelProductsRequest
  ): Promise<SalesFunnelProductsResponse> {
    return this.client.post<SalesFunnelProductsResponse>(
      'https://seller-analytics-api.wildberries.ru/api/analytics/v3/sales-funnel/products',
      data,
      { rateLimitKey: 'analytics.postSalesFunnelProducts' }
    );
  }

  /**
   * Статистика карточек товаров по дням (v3)
   *
   * Возвращает статистику карточек товаров по дням или неделям.
   *
   * С 2026-09-24 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
   * Order Feed заменяет только данные заказов и выкупов, но не просмотры, добавления в корзину или метрики конверсии.
   *
   * Rate limit: 3 requests/minute, 20-second interval, 3-request burst
   *
   * @param data - Request parameters
   * @returns Products history statistics
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Voronka-prodazh}
   * @example
   * const result = await sdk.analytics.getSalesFunnelProductsHistory({
   *   selectedPeriod: { start: '2026-01-01', end: '2026-01-07' },
   *   nmIds: [268913787],
   *   aggregationLevel: 'day',
   * });
   * console.log(result);
   */
  async getSalesFunnelProductsHistory(
    data: SalesFunnelProductsHistoryRequest
  ): Promise<SalesFunnelProductsHistoryResponse> {
    return this.client.post<SalesFunnelProductsHistoryResponse>(
      'https://seller-analytics-api.wildberries.ru/api/analytics/v3/sales-funnel/products/history',
      data,
      { rateLimitKey: 'analytics.postSalesFunnelProductsHistory' }
    );
  }

  /**
   * Статистика групп карточек товаров по дням (v3)
   *
   * Возвращает статистику карточек товаров по дням, сгруппированных по предметам, брендам и ярлыкам.
   *
   * С 2026-09-24 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
   * Order Feed заменяет только данные заказов и выкупов, но не просмотры, добавления в корзину или метрики конверсии.
   *
   * Rate limit: 3 requests/minute, 20-second interval, 3-request burst
   *
   * @param data - Request parameters
   * @returns Unchanged WB body: an object with the grouped rows in the required `data` array
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/seller-analytics#tag/Voronka-prodazh}
   * @example
   * const result = await sdk.analytics.getSalesFunnelGroupedHistory({
   *   selectedPeriod: { start: '2026-01-01', end: '2026-01-07' },
   *   aggregationLevel: 'day',
   * });
   * for (const row of result.data) {
   *   console.log(row.product.subjectName, row.history.length);
   * }
   */
  async getSalesFunnelGroupedHistory(
    data: SalesFunnelGroupedHistoryRequest
  ): Promise<SalesFunnelGroupedHistoryWireResponse> {
    return this.client.post<SalesFunnelGroupedHistoryWireResponse>(
      'https://seller-analytics-api.wildberries.ru/api/analytics/v3/sales-funnel/grouped/history',
      data,
      { rateLimitKey: 'analytics.postSalesFunnelGroupedHistory' }
    );
  }

  /**
   * Текущие остатки на складах WB
   *
   * Возвращает актуальные остатки товаров на складах Wildberries.
   * Данные обновляются раз в 30 минут. Одна строка = один размер на одном складе.
   * Результаты отсортированы по возрастанию nmId.
   *
   * ⚠️ Новое отображение складов WB (новость WB от 2026-11-03): с 2026-11-09 для ODC-отгрузок
   * по РФ выделяется отдельный склад — `warehouseId` `-999998`, `warehouseName`
   * «Склад WB СГТ РФ», `regionName` «Россия». Определяйте склад по `warehouseId`, а не по названию.
   *
   * ⚠️ С 2026-12-21 склады WB отображаются в Истории остатков по-новому (новость WB от
   * 2026-12-21): состав и значения полей складов в ответе изменились.
   *
   * С 2026-12-21 в ответе появляются поля `countryName` (страна отгрузки) и `cargoType`
   * (тип груза) (task-279).
   *
   * Доступен только для токенов типа Personal и Service.
   *
   * **WB expanded access:** now also available to registered/authorized services
   * via a basic token + secret (not just personal/service tokens).
   *
   * **Заменяет устаревший метод** `GET /api/v1/supplier/stocks`,
   * который будет отключён 23 июня 2026.
   *
   * Rate limit: 3 requests per minute, 20-second interval, burst 1
   *
   * @param data - Filter and pagination parameters (all optional)
   * @param data.nmIds - WB articles to filter (0-1000, empty = all)
   * @param data.chrtIds - Size IDs (only for articles in nmIds)
   * @param data.limit - Rows in response (max 250000, default 250000)
   * @param data.offset - Skip N results for pagination (default 0)
   * @returns Current inventory with warehouse IDs, region names, quantities
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.4.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/analytics#tag/Istoriya-ostatkov/operation/postV1StocksReportWbWarehouses}
   * @see [Stocks History guide](https://dev.wildberries.ru/knowledge-base/articles/019ef14c-c72d-717a-9fc2-b0b2f361dc80)
   * @example
   * ```typescript
   * // Get all inventory
   * const stock = await sdk.analytics.getWbWarehousesStock();
   * for (const item of stock.data.items) {
   *   console.log(`${item.warehouseName} (${item.regionName}): ${item.quantity} шт.`);
   * }
   *
   * // With filters and pagination
   * const page = await sdk.analytics.getWbWarehousesStock({
   *   nmIds: [395996251],
   *   limit: 100,
   *   offset: 0,
   * });
   * ```
   */
  async getWbWarehousesStock(data?: WbWarehousesStockRequest): Promise<WbWarehousesStockResponse> {
    return this.client.post<WbWarehousesStockResponse>(
      'https://seller-analytics-api.wildberries.ru/api/analytics/v1/stocks-report/wb-warehouses',
      data ?? {},
      { rateLimitKey: 'analytics.postStocksReportWbWarehouses' }
    );
  }

  /**
   * Текущие остатки на складах продавца
   *
   * Возвращает актуальные остатки товаров на складах продавца (FBS) сразу по
   * ВСЕМ складам — в запросе не нужно передавать ID складов и размеры товаров
   * (фильтры nmIds/chrtIds опциональны).
   *
   * Данные обновляются раз в 30 минут. Одна строка ответа = один размер
   * товара на одном складе продавца.
   *
   * С 2026-12-21 в ответе появляются поля `countryName` (страна отгрузки) и `cargoType`
   * (тип груза) — новость WB от 2026-12-21 (task-279).
   *
   * Доступен только для токенов типа Personal и Service.
   *
   * **Заменяет использование** `POST /api/v3/stocks/{warehouseId}`
   * (`sdk.products.getStocks`) — WB recommends this report instead
   * of fetching stocks warehouse-by-warehouse.
   *
   * Rate limit: 3 requests per minute, 20-second interval, burst 1 (strict)
   *
   * @param data - Filter and pagination parameters (all optional)
   * @param data.nmIds - WB articles to filter (0-1000, empty = all)
   * @param data.chrtIds - Size IDs (only for articles in nmIds)
   * @param data.limit - Rows in response (max 250000, default 250000)
   * @param data.offset - Skip N results for pagination (default 0)
   * @returns Current seller-warehouse inventory with warehouse IDs, region names, quantities
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 4.4.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/analytics#tag/stocksReport/operation/postAnalyticsV1StocksReportSellerWarehouses}
   * @example
   * ```typescript
   * // Get inventory across ALL seller warehouses — no warehouse/size IDs needed
   * const stock = await sdk.analytics.getSellerWarehousesStock();
   * for (const item of stock.data.items) {
   *   console.log(`${item.warehouseName} (${item.regionName}): ${item.quantity} шт.`);
   * }
   *
   * // With filters and pagination
   * const page = await sdk.analytics.getSellerWarehousesStock({
   *   nmIds: [395996251],
   *   limit: 100,
   *   offset: 0,
   * });
   * ```
   */
  async getSellerWarehousesStock(
    data?: SellerWarehousesStockRequest
  ): Promise<SellerWarehousesStockResponse> {
    return this.client.post<SellerWarehousesStockResponse>(
      'https://seller-analytics-api.wildberries.ru/api/analytics/v1/stocks-report/seller-warehouses',
      data ?? {},
      { rateLimitKey: 'analytics.postStocksReportSellerWarehouses' }
    );
  }

  /**
   * Лента заказов — заказы и продажи в одном отчёте (реальном времени)
   *
   * Метод формирует датасет по заказам и продажам продавца. Данные отчёта
   * обновляются **в реальном времени**. 1 заказ = 1 сборочное задание =
   * 1 единица товара.
   *
   * В отличие от устаревших отчётов `GET /api/v1/supplier/orders` и
   * `GET /api/v1/supplier/sales`, заказы и выкупы возвращаются **одним
   * методом**: статус заказа меняется в той же строке (`created` → `buyout`
   * / `cancel` / `return` / `returnDefective`), отдельные строки для выкупа
   * не создаются. При отмене (`status: "cancel"`) дополнительно возвращается
   * причина `cancelType` (`app` — отказ до получения, `receipt` — отказ в
   * пункте выдачи, `expire` — истёк срок хранения, `other` — техническая
   * отмена). Поле `isB2b` разделяет B2B/B2C-продажи.
   *
   * **Статусы — единственные изменяемые поля**: чтобы отслеживать переходы
   * заказа между статусами, повторно запрашивайте тот же период — строка
   * обновится на месте. Период выбирается **по дате текущего статуса**
   * заказа, максимум 31 день назад.
   *
   * Фильтры `nmIds`, `subjectIds`, `brandNames`, `tagIds` можно передавать
   * пустыми массивами `[]` — тогда вернутся все заказы продавца. Несколько
   * фильтров объединяются по И (AND); если ни один заказ не подошёл,
   * вернётся пустой массив `[]`.
   *
   * Пагинация выполняется по `offset` **в пределах одного снимка данных**:
   * данные обновляются асинхронно, поэтому все запросы одной выборки должны
   * использовать один и тот же курсор `snapshotTime` (из ответа на первый
   * запрос с `offset: 0`). При смене периода или фильтров начинайте выборку
   * заново с `offset: 0` и без `snapshotTime`.
   *
   * **Заменяет** `GET /api/v1/supplier/orders` и `GET /api/v1/supplier/sales`
   * (`sdk.reports.getSupplierOrders` / `sdk.reports.getSupplierSales`) —
   * оба ещё работают, но WB анонсировала их будущее отключение (дата не
   * объявлена).
   *
   * Rate limit: 1 запрос в минуту, интервал 1 минута, burst 1.
   * Базовый токен без секрет: 1 запрос в 3 часа.
   *
   * Доступен для любого типа токена, категория Analytics.
   *
   * @param data - Период, фильтры и параметры пагинации
   * @param data.selectedPeriod - Период по дате текущего статуса заказа (обязательно, максимум 31 день назад)
   * @param data.nmIds - Артикулы WB для фильтрации (0-1000, пустой = все)
   * @param data.subjectIds - ID подкатегорий для фильтрации (0-50)
   * @param data.brandNames - Бренды для фильтрации (0-50)
   * @param data.tagIds - ID меток для фильтрации (0-50)
   * @param data.pagination - Пагинация в пределах одного `snapshotTime` (offset/limit + курсор)
   * @returns Снимок данных с курсором `snapshotTime`, валютой и списком заказов
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 4.4.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/analytics#tag/orderFeed/operation/postV1OrderFeed}
   * @example
   * ```typescript
   * // Первая страница — offset: 0, без snapshotTime
   * const first = await sdk.analytics.getOrderFeed({
   *   selectedPeriod: { start: '2026-08-24T00:00:00Z', end: '2026-09-23T00:00:00Z' },
   *   pagination: { offset: 0, limit: 1000 },
   * });
   *
   * // Следующие страницы — тот же курсор snapshotTime из первого ответа
   * let snapshot = first.data.snapshotTime;
   * let offset = first.data.orders.length;
   * while (offset < 5000) { // пока не собрано всё (лимит запроса — 1 в минуту)
   *   const page = await sdk.analytics.getOrderFeed({
   *     selectedPeriod: { start: '2026-08-24T00:00:00Z', end: '2026-09-23T00:00:00Z' },
   *     pagination: { snapshotTime: snapshot, offset, limit: 1000 },
   *   });
   *   if (page.data.orders.length === 0) break;
   *   offset += page.data.orders.length;
   * }
   * ```
   */
  async getOrderFeed(data: OrderFeedRequest): Promise<OrderFeedResponseWrapper> {
    return this.client.post<OrderFeedResponseWrapper>(
      'https://seller-analytics-api.wildberries.ru/api/analytics/v1/order-feed',
      data,
      { rateLimitKey: 'analytics.postV1OrderFeed' }
    );
  }

  /**
   * Get the v2 item-rating report, including catalog visibility.
   *
   * Use `onlyShadowedNms: true` to replace the deprecated
   * `reports.getBannedProductsShadowed()` report. Each returned item includes
   * `isShadowed`, and the per-product array is named `items` (not the v1 `cards`).
   *
   * Rate limit: 3 requests per minute, 20s interval, burst 3.
   *
   * @param data - V2 report filters, sorting, and pagination.
   * @returns Seller rating, feedback summary, and per-product rows with `isShadowed`.
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 4.1.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/analytics#tag/Ocenka-tovara/operation/postV2ItemRating}
   * @example
   * ```typescript
   * const hiddenProducts = await sdk.analytics.getItemRatingV2({
   *   currentPeriod: { start: '2026-07-01', end: '2026-07-18' },
   *   onlyShadowedNms: true,
   *   orderBy: { field: 'feedbackCount', mode: 'desc' },
   *   offset: 0,
   * });
   * console.log(hiddenProducts.data.items[0]?.isShadowed);
   * ```
   */
  async getItemRatingV2(data: ItemRatingV2Request): Promise<ItemRatingV2ResponseWrapper> {
    return this.client.post<ItemRatingV2ResponseWrapper>(
      'https://seller-analytics-api.wildberries.ru/api/analytics/v2/item-rating',
      data,
      { rateLimitKey: 'analytics.itemRatingV2' }
    );
  }

  /**
   * Get item rating with feedback distribution.
   *
   * Returns the seller rating, a feedback-increase summary (total + per-star 1-5
   * with optional dynamics vs. the previous period), and a per-item breakdown
   * of feedback counts and star distribution.
   *
   * Rate limit: 3 requests per minute, 20s interval, burst 3.
   *
   * @param data - Request parameters. `currentPeriod`, `orderBy`, and `offset` are required.
   * Pass `pastPeriod` to enable compare mode (yields `dynamics` fields in the response).
   * @param data.currentPeriod - Current period (`start`/`end` as `YYYY-MM-DD`).
   * @param data.pastPeriod - Previous period for comparison (optional — compare mode).
   * @param data.nmIds - WB item numbers filter (max 50).
   * @param data.subjectIds - Subcategory IDs filter (max 50).
   * @param data.brandNames - Brand names filter (max 50).
   * @param data.tagIds - Label IDs filter (max 50).
   * @param data.isNotIncludeNMsWithoutSales - Exclude items without sales (default `false`).
   * @param data.orderBy - Sorting parameters (`field` + `mode`).
   * @param data.limit - Items per response (default 100, max 1000).
   * @param data.offset - Skip N results for pagination (required).
   * @returns Seller rating, feedback-increase summary, and per-item array.
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @deprecated Wildberries has disabled `POST /api/analytics/v1/item-rating`
   * (shutdown date 2026-07-30; absent from the WB analytics schema on 2026-12-25), so
   * calls are expected to fail. Logs a once-per-process warning. Use
   * {@link AnalyticsModule.getItemRatingV2}; note the v2 response uses `items`
   * instead of `cards` and the no-sales filter is `isNotIncludeNmsWithoutSales`.
   * Removed in the next major release.
   * @since 3.16.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/analytics#tag/Ocenka-tovara/operation/postV1ItemRating}
   * @example
   * ```typescript
   * // Period mode (single period, no dynamics)
   * const rating = await sdk.analytics.getItemRating({
   *   currentPeriod: { start: '2026-02-10', end: '2026-02-10' },
   *   orderBy: { field: 'feedbackCount', mode: 'desc' },
   *   offset: 0,
   *   limit: 100,
   * });
   * console.log(rating.data.sellerRating.current); // e.g. 3.56
   *
   * // Compare mode (current + past period — yields `dynamics` fields)
   * const compared = await sdk.analytics.getItemRating({
   *   currentPeriod: { start: '2026-02-10', end: '2026-02-10' },
   *   pastPeriod: { start: '2026-02-08', end: '2026-02-08' },
   *   nmIds: [162579635, 166699779],
   *   orderBy: { field: 'fiveStar', mode: 'desc' },
   *   offset: 0,
   * });
   * console.log(compared.data.feedbackIncrease.fiveStar.dynamics); // % change vs past period
   * ```
   */
  async getItemRating(data: ItemRatingRequest): Promise<ItemRatingResponseWrapper> {
    warnOnce(
      'analytics.getItemRating:disabled',
      'analytics.getItemRating (POST /api/analytics/v1/item-rating) is deprecated — WB disabled ' +
        'the endpoint (shutdown 2026-07-30). Migrate to sdk.analytics.getItemRatingV2().'
    );
    return this.client.post<ItemRatingResponseWrapper>(
      'https://seller-analytics-api.wildberries.ru/api/analytics/v1/item-rating',
      data,
      { rateLimitKey: 'analytics.itemRating' }
    );
  }
}
// Re-export all analytics types from the subpath import 'daytona-wildberries-typescript-sdk/analytics'.
// Without these, consumers can import the module class but cannot access type definitions.
// Caught by DX integration test for v3.6.0; generated as explicit list because `export type *`
// did not propagate through the build chain in v3.6.1.
// @since v3.6.1
export type {
  MainRequest,
  MainResponse,
  CommonInfo,
  PositionInfo,
  SearchReportPositionChartItem,
  SearchReportPositionClusters,
  VisibilityInfo,
  TableGroupItem,
  TableProductItem,
  TableGroupRequest,
  TableGroupResponse,
  TableDetailsRequest,
  TableDetailsResponse,
  ProductSearchTextsRequest,
  ProductSearchTextsResponse,
  TableSearchTextItem,
  ProductOrdersRequest,
  ProductOrdersResponse,
  ProductOrdersTextItem,
  ProductOrdersMetrics,
  PositionCluster,
  OrderBy,
  OrderByMainAndDetails,
  OrderByGrTe,
  TextLimit,
  StandardTariff,
  AdvancedTariff,
  Date,
  PeriodOrdersRequest,
  Period,
  PastPeriod,
  CommonResponseProperties,
  ErrorObject400,
  ErrorObject403,
  ErrorObject,
  ResponseError,
  SalesFunnelProductReq,
  SalesFunnelGroupReq,
  SearchReportGroupReq,
  SearchReportProductReq,
  SearchReportTextReq,
  StocksReportReq,
  InventoryHistoryReportReq,
  NmReportRetryReportRequest,
  NmReportCreateReportResponse,
  NmReportGetReportsResponse,
  AnalyticsReportStatus,
  NmReportRetryReportResponse,
  Response429Download,
  Response429DownloadDaily,
  TableGroupRequestSt,
  CommonReportFilters,
  PeriodSt,
  StockType,
  AvailabilityFilters,
  TableOrderBy,
  TableGroupField,
  OrderByMode,
  TableGroupResponseSt,
  TableGroups,
  TableGroupItemSt,
  TableCommonMetrics,
  FloatGraphByPeriodItem,
  TableProductItemSt,
  TableProductRequest,
  CommonProductFilters,
  TableProductResponse,
  TableSizeRequest,
  CommonSizeFilters,
  TableSizeResponse,
  TableOfficeItem,
  TableShippingOfficeRequest,
  CommonShippingOfficeFilters,
  TableShippingOfficeResponse,
  TableShippingOfficeItem,
  TableShippingOfficeMetrics,
  DatePeriod,
  AggregationLevel,
  SalesFunnelOrderBy,
  SalesFunnelTag,
  SalesFunnelTimeToReady,
  SalesFunnelConversions,
  SalesFunnelWbClubMetrics,
  SalesFunnelWbClubMetricsDynamic,
  SalesFunnelProductsRequest,
  SalesFunnelProductsHistoryRequest,
  SalesFunnelGroupedHistoryRequest,
  SalesFunnelProduct,
  SalesFunnelHistoryProduct,
  SalesFunnelStatistic,
  SalesFunnelComparison,
  SalesFunnelStatistics,
  SalesFunnelHistory,
  SalesFunnelProductsResponse,
  SalesFunnelProductsHistoryResponse,
  SalesFunnelGroupedHistoryResponse,
  SalesFunnelGroupedHistoryWireResponse,
  WbWarehousesStockRequest,
  WbWarehouseStockItem,
  WbWarehousesStockResponse,
  SellerWarehousesStockRequest,
  SellerWarehouseStockItem,
  SellerWarehousesStockResponse,
  ItemRatingRequest,
  ItemRatingResponse,
  ItemRatingResponseWrapper,
  ItemRatingV2Request,
  ItemRatingV2Response,
  ItemRatingV2ResponseWrapper,
  DistributionTableItemV2,
  DistributionFeedbackRatingV2,
  PeriodItemRating,
  PastPeriodItemRating,
  OrderByItemRating,
  ItemRatingOrderByField,
  ItemRatingOrderByMode,
  TableItemFloat,
  FeedbacksIncreaseItem,
  ItemRatingStarMetric,
  DistributionTableItem,
  TableItemBaseCommon,
  DistributionTableIndicators,
  DistributionTableIndicator,
  DistributionFeedbackRating,
  OrderFeedSelectedPeriod,
  OrderFeedPagination,
  OrderFeedRequest,
  OrderFeedOrder,
  OrderFeedResponse,
  OrderFeedResponseWrapper,
} from '../../types/analytics.types';

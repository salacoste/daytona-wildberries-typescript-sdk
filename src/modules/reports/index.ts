/**
 * Auto-generated module
 * Generated from: wildberries_api_doc/12-reports.yaml
 * DO NOT EDIT MANUALLY - Changes will be overwritten on next generation
 */

import { BaseClient } from '../../client/base-client';
import { warnOnce } from '../../utils/deprecation';
import type {
  AcceptanceReportDownloadItem,
  AntifraudDetailsResponse,
  BannedProductsBlockedResponse,
  BannedProductsShadowedResponse,
  BrandShareBrandsResponse,
  BrandShareParentSubjectsResponse,
  BrandShareResponse,
  CreateTaskResponse,
  DeductionsParams,
  DeductionsResponse,
  ExciseReportRequest,
  ExciseReportResponse,
  GetAnalyticsV1GoodsReturnParams,
  GetTasksResponse,
  GoodsLabelingResponse,
  GoodsReturnV1Response,
  MeasurementPenaltiesParams,
  MeasurementPenaltiesResponse,
  OrdersItem,
  RegionSaleResponse,
  ResponsePaidStorage,
  SalesItem,
  StocksItem,
  WarehouseMeasurementsV2Params,
  WarehouseMeasurementsV2Response,
  WarehouseRemainsDownloadItem,
} from '../../types/reports.types';

export class ReportsModule {
  constructor(private client: BaseClient) {}

  /**
   * Склады
   *
   * Метод возвращает количество остатков товаров на складах WB.<br>Данные обновляются раз в 30 минут. <br><br> Для одного ответа в системе установлено условное ограничение 60000 строк. Поэтому, чтобы получить все остатки, может потребоваться более, чем один запрос. Во втором и далее запросе в параметре `dateFrom` используйте полное значение поля `lastChangeDate` из последней строки ответа на предыдущий запрос.<br> Если в ответе отдаётся пустой массив `[]`, все остатки уже выгружены. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 минута | 1 запрос | 1 минута | 1 запрос | </div>
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.getSupplierStocks({});
   * console.log(result);
   */
  async getSupplierStocks(options?: { dateFrom: string }): Promise<StocksItem[]> {
    return this.client.get<StocksItem[]>(
      'https://statistics-api.wildberries.ru/api/v1/supplier/stocks',
      { params: options, rateLimitKey: 'reports.supplierStocks' }
    );
  }

  /**
   * Заказы
   *
   * Метод возвращает информацию обо всех заказах.<br>Данные обновляются раз в 30 минут.<br><br> 1 строка = 1 заказ = 1 cборочное задание = 1 единица товара.<br>Для определения заказа рекомендуем использовать поле `srid`.<br><br> Информация о заказе хранится 90 дней с момента оформления.<br><br> Для одного ответа на запрос с `flag=0` или без `flag` в системе установлено условное ограничение 80000 строк. Поэтому, чтобы получить все заказы, может потребоваться более, чем один запрос. Во втором и далее запросе в параметре `dateFrom` используйте полное значение поля `lastChangeDate` из последней строки ответа на предыдущий запрос.<br> Если в ответе отдаётся пустой массив `[]`, все заказы уже выгружены. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 минута | 1 запрос | 1 минута | 1 запрос | </div>
   *
   * NOTE (not deprecated, WB news 2026-09): WB recommends the real-time Order Feed
   * report instead — `sdk.analytics.getOrderFeed()`
   * (POST /api/analytics/v1/order-feed) returns orders and buyouts in one method
   * with statuses, cancel reasons and a B2B flag, updated in real time.
   * GET /api/v1/supplier/orders will be disabled in the future
   * (no date announced yet).
   *
   * NOTE (WB news 2026-11-03): since 2026-11-09 warehouses are displayed differently
   * in this report — ODC shipments across RF get a dedicated warehouse with
   * `warehouseName = "Склад WB СГТ РФ"` (for orders dated 2026-11-09 and later).
   * `warehouseName` is a free-form string: do not match it against a hard-coded list.
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.getSupplierOrders({});
   * console.log(result);
   */
  async getSupplierOrders(options?: { dateFrom: string; flag?: number }): Promise<OrdersItem[]> {
    return this.client.get<OrdersItem[]>(
      'https://statistics-api.wildberries.ru/api/v1/supplier/orders',
      { params: options, rateLimitKey: 'reports.supplierOrders' }
    );
  }

  /**
   * Продажи
   *
   * Метод возвращает информацию о продажах и возвратах.<br>Данные обновляются раз в 30 минут.<br><br> 1 строка = 1 заказ = 1 cборочное задание = 1 единица товара.<br>Для определения заказа рекомендуем использовать поле `srid`.<br><br> Информация о заказе хранится 90 дней с момента оформления.<br><br> Для одного ответа на запрос с `flag=0` или без `flag` в системе установлено условное ограничение 80000 строк. Поэтому, чтобы получить все продажи и возвраты, может потребоваться более, чем один запрос. Во втором и далее запросе в параметре `dateFrom `используйте полное значение поля `lastChangeDate` из последней строки ответа на предыдущий запрос.<br> Если в ответе отдаётся пустой массив `[]`, все продажи и возвраты уже выгружены. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 минута | 1 запрос | 1 минута | 1 запрос | </div>
   *
   * NOTE (not deprecated, WB news 2026-09): WB recommends the real-time Order Feed
   * report instead — `sdk.analytics.getOrderFeed()`
   * (POST /api/analytics/v1/order-feed) returns orders and buyouts in one method
   * with statuses, cancel reasons and a B2B flag, updated in real time.
   * GET /api/v1/supplier/sales will be disabled in the future
   * (no date announced yet).
   *
   * NOTE (WB news 2026-11-03): since 2026-11-09 warehouses are displayed differently
   * in this report — ODC shipments across RF get a dedicated warehouse with
   * `warehouseName = "Склад WB СГТ РФ"` (for sales dated 2026-11-09 and later).
   * `warehouseName` is a free-form string: do not match it against a hard-coded list.
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.getSupplierSales({});
   * console.log(result);
   */
  async getSupplierSales(options?: { dateFrom: string; flag?: number }): Promise<SalesItem[]> {
    return this.client.get<SalesItem[]>(
      'https://statistics-api.wildberries.ru/api/v1/supplier/sales',
      { params: options, rateLimitKey: 'reports.supplierSales' }
    );
  }

  /**
   * Получить отчёт
   *
   * Метод возвращает отчёт с [операциями по товарам с обязательной маркировкой](https://seller.wildberries.ru/analytics-reports/excise-report).<br><br> Данный отчёт можно сохранить в [формате таблиц](https://dev.wildberries.ru/cases/1). <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 5 часов | 10 запросов | 30 минут | 10 запросов | </div>
   *
   * @param [options] - Query parameters
   * @param [data] - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.createAnalyticsExciseReport(
   *   { dateFrom: '2026-01-01', dateTo: '2026-01-31' },
   *   { countries: ['RU'] }
   * );
   * console.log(result);
   */
  async createAnalyticsExciseReport(
    options?: { dateFrom: string; dateTo: string },
    data?: ExciseReportRequest
  ): Promise<ExciseReportResponse> {
    return this.client.post<ExciseReportResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v1/analytics/excise-report',
      data,
      { params: options, rateLimitKey: 'reports.postAnalyticsExciseReport' }
    );
  }

  /**
   * Создать отчёт
   *
   * Метод создаёт [задание на генерацию](/openapi/reports#tag/Otchyot-ob-ostatkah-na-skladah/paths/~1api~1v1~1warehouse_remains~1tasks~1%7Btask_id%7D~1status/get) отчёта об [остатках на складах WB](/openapi/reports#tag/Otchyot-ob-ostatkah-na-skladah/paths/~1api~1v1~1warehouse_remains~1tasks~1%7Btask_id%7D~1download/get).<br><br> Параметры `groupBy` и `filter` (группировки и фильтры) можно задать в любой комбинации — аналогично [версии](https://seller.wildberries.ru/analytics-reports/warehouse-remains) в личном кабинете. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 минута | 1 запрос | 1 минута | 5 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.warehouseRemains({});
   * console.log(result);
   */
  async warehouseRemains(options?: {
    locale?: string;
    groupByBrand?: boolean;
    groupBySubject?: boolean;
    groupBySa?: boolean;
    groupByNm?: boolean;
    groupByBarcode?: boolean;
    groupBySize?: boolean;
    filterPics?: number;
    filterVolume?: number;
  }): Promise<CreateTaskResponse> {
    return this.client.get<CreateTaskResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v1/warehouse_remains',
      { params: options, rateLimitKey: 'reports.warehouse_remains' }
    );
  }

  /**
   * Проверить статус задания на генерацию отчёта об остатках на складах WB
   *
   * @param task_id - ID задания на генерацию
   * @returns Статус задания
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.getWarehouseRemainsTaskStatus('task-uuid');
   * console.log(result.data?.status);
   */
  async getWarehouseRemainsTaskStatus(task_id: string): Promise<GetTasksResponse> {
    return this.client.get<GetTasksResponse>(
      `https://seller-analytics-api.wildberries.ru/api/v1/warehouse_remains/tasks/${task_id}/status`,
      { rateLimitKey: 'reports.warehouse_remainsTasksStatus' }
    );
  }

  /**
   * Получить отчёт об остатках на складах WB
   *
   * @param task_id - ID задания на генерацию
   * @returns Данные отчёта
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.downloadWarehouseRemainsReport('task-uuid');
   * console.log(result);
   */
  async downloadWarehouseRemainsReport(task_id: string): Promise<WarehouseRemainsDownloadItem[]> {
    return this.client.get<WarehouseRemainsDownloadItem[]>(
      `https://seller-analytics-api.wildberries.ru/api/v1/warehouse_remains/tasks/${task_id}/download`,
      { rateLimitKey: 'reports.warehouse_remainsTasksDownload' }
    );
  }

  /**
   * Самовыкупы
   *
   * Метод возвращает отчёт об удержаниях за самовыкупы. Отчёт формируется каждую неделю по средам, до 7:00 по московскому времени, и содержит данные за одну неделю.<br><br> Удержание за самовыкуп — 30% от стоимости товаров.<br>Минимальная сумма всех удержаний — 100 000 ₽, если за неделю в ПВЗ привезли ваших товаров больше, чем на сумму 100 000 ₽.<br><br> Данные доступны с августа 2023. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 100 минут | 10 запросов | 10 минут | 10 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Response data
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.getAnalyticsAntifraudDetails({});
   * console.log(result);
   */
  async getAnalyticsAntifraudDetails(options?: {
    date?: string;
  }): Promise<AntifraudDetailsResponse> {
    return this.client.get<AntifraudDetailsResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v1/analytics/antifraud-details',
      { params: options, rateLimitKey: 'reports.analyticsAntifraudDetails' }
    );
  }

  /**
   * Маркировка товара
   *
   * Метод возвращает отчёт о штрафах за отсутствие обязательной маркировки товаров.<br> В отчёте представлены фотографии товаров, на которых маркировка отсутствует либо не считывается.<br><br> Можно получить данные максимум за 31 день. Данные доступны с марта 2024. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 10 минут | 10 запросов | 1 минута | 10 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Response data
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.getAnalyticsGoodsLabeling({});
   * console.log(result);
   */
  async getAnalyticsGoodsLabeling(options?: {
    dateFrom: string;
    dateTo: string;
  }): Promise<GoodsLabelingResponse> {
    return this.client.get<GoodsLabelingResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v1/analytics/goods-labeling',
      { params: options, rateLimitKey: 'reports.analyticsGoodsLabeling' }
    );
  }

  /**
   * Создать отчёт
   *
   * Метод создаёт [задание на генерацию](/openapi/reports#tag/Platnaya-priyomka/paths/~1api~1v1~1acceptance_report~1tasks~1%7Btask_id%7D~1status/get) отчёта о [платной приёмке](/openapi/reports#tag/Platnaya-priyomka/paths/~1api~1v1~1acceptance_report~1tasks~1%7Btask_id%7D~1download/get).<br><br> Можно получить отчёт максимум за 31 день. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 минута | 1 запрос | 1 минута | 1 запрос | </div>
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.acceptanceReport({
   *   dateFrom: '2026-01-01',
   *   dateTo: '2026-01-31'
   * });
   * console.log(result);
   */
  async acceptanceReport(options?: {
    dateFrom: string;
    dateTo: string;
  }): Promise<CreateTaskResponse> {
    return this.client.get<CreateTaskResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v1/acceptance_report',
      { params: options, rateLimitKey: 'reports.acceptance_report' }
    );
  }

  /**
   * Проверить статус задания на генерацию отчёта о платной приёмке
   *
   * @param task_id - ID задания на генерацию
   * @returns Статус задания
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.getAcceptanceReportTaskStatus('task-uuid');
   * console.log(result.data?.status);
   */
  async getAcceptanceReportTaskStatus(task_id: string): Promise<GetTasksResponse> {
    return this.client.get<GetTasksResponse>(
      `https://seller-analytics-api.wildberries.ru/api/v1/acceptance_report/tasks/${task_id}/status`,
      { rateLimitKey: 'reports.acceptance_reportTasksStatus' }
    );
  }

  /**
   * Получить отчёт о платной приёмке
   *
   * @param task_id - ID задания на генерацию
   * @returns Данные отчёта
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.downloadAcceptanceReport('task-uuid');
   * console.log(result);
   */
  async downloadAcceptanceReport(task_id: string): Promise<AcceptanceReportDownloadItem[]> {
    return this.client.get<AcceptanceReportDownloadItem[]>(
      `https://seller-analytics-api.wildberries.ru/api/v1/acceptance_report/tasks/${task_id}/download`,
      { rateLimitKey: 'reports.acceptance_reportTasksDownload' }
    );
  }

  /**
   * Создать отчёт
   *
   * Метод создаёт [задание на генерацию](/openapi/reports#tag/Platnoe-hranenie/paths/~1api~1v1~1paid_storage~1tasks~1%7Btask_id%7D~1status/get) отчёта о [платном хранении](/openapi/reports#tag/Platnoe-hranenie/paths/~1api~1v1~1paid_storage~1tasks~1%7Btask_id%7D~1download/get).<br><br> Можно получить отчёт максимум за 8 дней. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 минута | 1 запрос | 1 минута | 5 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.paidStorage({});
   * console.log(result);
   */
  async paidStorage(options?: { dateFrom: string; dateTo: string }): Promise<CreateTaskResponse> {
    return this.client.get<CreateTaskResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v1/paid_storage',
      { params: options, rateLimitKey: 'reports.paid_storage' }
    );
  }

  /**
   * Проверить статус задания на генерацию отчёта о платном хранении
   *
   * @param task_id - ID задания на генерацию
   * @returns Статус задания
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.getPaidStorageTaskStatus('task-uuid');
   * console.log(result.data?.status);
   */
  async getPaidStorageTaskStatus(task_id: string): Promise<GetTasksResponse> {
    return this.client.get<GetTasksResponse>(
      `https://seller-analytics-api.wildberries.ru/api/v1/paid_storage/tasks/${task_id}/status`,
      { rateLimitKey: 'reports.paid_storageTasksStatus' }
    );
  }

  /**
   * Получить отчёт о платном хранении
   *
   * @param task_id - ID задания на генерацию
   * @returns Данные отчёта
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.downloadPaidStorageReport('task-uuid');
   * console.log(result);
   */
  async downloadPaidStorageReport(task_id: string): Promise<ResponsePaidStorage> {
    return this.client.get<ResponsePaidStorage>(
      `https://seller-analytics-api.wildberries.ru/api/v1/paid_storage/tasks/${task_id}/download`,
      { rateLimitKey: 'reports.paid_storageTasksDownload' }
    );
  }

  /**
   * Получить отчёт
   *
   * Метод возвращает отчёт с [данными продаж, сгруппированных по регионам стран](https://seller.wildberries.ru/analytics-reports/region-sale).<br><br> Можно получить отчёт максимум за 31 день. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 10 секунд | 1 запрос | 10 секунд | 5 запросов | </div>
   *
   * @deprecated WB disables this endpoint on 2026-11-03. Migrate to
   * `sdk.analytics.getOrderFeed()` and aggregate the returned order events by
   * delivery geography. Order Feed is not a drop-in replacement for the legacy
   * regional money/share metrics; see the regional-sales migration guide.
   *
   * @param [options] - Query parameters
   * @returns Response data
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.getAnalyticsRegionSale({
   *   dateFrom: '2026-01-01',
   *   dateTo: '2026-01-31'
   * });
   * console.log(result);
   */
  async getAnalyticsRegionSale(options?: {
    dateFrom: string;
    dateTo: string;
  }): Promise<RegionSaleResponse> {
    warnOnce(
      'reports.getAnalyticsRegionSale:deprecated',
      'reports.getAnalyticsRegionSale (GET /api/v1/analytics/region-sale) is deprecated — ' +
        'WB disables the endpoint on 2026-11-03. Migrate to sdk.analytics.getOrderFeed() ' +
        'and aggregate by delivery geography; Order Feed is not a drop-in replacement.'
    );
    return this.client.get<RegionSaleResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v1/analytics/region-sale',
      { params: options, rateLimitKey: 'reports.analyticsRegionSale' }
    );
  }

  /**
   * Бренды продавца
   *
   * Метод возвращает список брендов продавца для отчёта о [доле бренда в продажах](https://seller.wildberries.ru/analytics-reports/brand-share). <br><br> Можно получить только бренды, которые: - Продавались за последние 90 дней. - Есть на складе WB. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 минута | 1 запрос | 1 минута | 10 запросов | </div>
   *
   * @returns Response data
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.getBrandShareBrands();
   * console.log(result);
   */
  async getBrandShareBrands(): Promise<BrandShareBrandsResponse> {
    return this.client.get<BrandShareBrandsResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v1/analytics/brand-share/brands',
      { rateLimitKey: 'reports.analyticsBrandShareBrands' }
    );
  }

  /**
   * Родительские категории бренда
   *
   * Метод возвращает родительские категории бренда продавца для отчёта о [доле бренда в продажах](https://seller.wildberries.ru/analytics-reports/brand-share).<br><br> Можно получить отчёт максимум за 365 дней. Данные доступны с 1 ноября 2022. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 5 секунд | 1 запрос | 5 секунд | 20 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Response data
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.getBrandShareParentSubjects({});
   * console.log(result);
   */
  async getBrandShareParentSubjects(options?: {
    locale?: string;
    brand: string;
    dateFrom: string;
    dateTo: string;
  }): Promise<BrandShareParentSubjectsResponse> {
    return this.client.get<BrandShareParentSubjectsResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v1/analytics/brand-share/parent-subjects',
      { params: options, rateLimitKey: 'reports.analyticsBrandShareParentSubjects' }
    );
  }

  /**
   * Получить отчёт
   *
   * Метод возвращает отчёт о [доле бренда продавца в продажах](https://seller.wildberries.ru/analytics-reports/brand-share). <br><br> Можно получить отчёт максимум за 365 дней. Данные доступны с 1 ноября 2022. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 5 секунд | 1 запрос | 5 секунд | 20 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Response data
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.getAnalyticsBrandShare({});
   * console.log(result);
   */
  async getAnalyticsBrandShare(options?: {
    parentId: number;
    brand: string;
    dateFrom: string;
    dateTo: string;
  }): Promise<BrandShareResponse> {
    return this.client.get<BrandShareResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v1/analytics/brand-share',
      { params: options, rateLimitKey: 'reports.analyticsBrandShare' }
    );
  }

  /**
   * Заблокированные карточки
   *
   * Метод возвращает список [заблокированных карточек товаров продавца](https://seller.wildberries.ru/analytics-reports/banned-products) с причинами блокировки. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 10 секунд | 1 запрос | 10 секунд | 6 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
   * const result = await sdk.reports.getBannedProductsBlocked({});
   * console.log(result);
   */
  async getBannedProductsBlocked(options?: {
    sort: 'brand' | 'nmId' | 'title' | 'vendorCode' | 'reason';
    order: 'desc' | 'asc';
  }): Promise<BannedProductsBlockedResponse> {
    return this.client.get<BannedProductsBlockedResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v1/analytics/banned-products/blocked',
      { params: options, rateLimitKey: 'reports.analyticsBannedProductsBlocked' }
    );
  }

  /**
   * Скрытые из каталога
   *
   * Метод возвращает список [товаров продавца, скрытых из каталога](https://seller.wildberries.ru/analytics-reports/banned-products/shadowed). <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 10 секунд | 1 запрос | 10 секунд | 6 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @deprecated Scheduled for removal by Wildberries on 2026-07-30. Use
   * `sdk.analytics.getItemRatingV2({ onlyShadowedNms: true, ... })` instead;
   * v2 returns catalog visibility in `data.items[].isShadowed`.
   * @example
   * const result = await sdk.reports.getBannedProductsShadowed({});
   * console.log(result);
   */
  async getBannedProductsShadowed(options?: {
    sort: 'brand' | 'nmId' | 'title' | 'vendorCode' | 'nmRating';
    order: 'desc' | 'asc';
  }): Promise<BannedProductsShadowedResponse> {
    return this.client.get<BannedProductsShadowedResponse>(
      'https://seller-analytics-api.wildberries.ru/api/v1/analytics/banned-products/shadowed',
      { params: options, rateLimitKey: 'reports.analyticsBannedProductsShadowed' }
    );
  }

  /**
   * Получить отчёт (v1, аналитика) — Возврат и перемещение товаров
   *
   * Новая версия отчёта о [возвратах товаров продавцу](https://seller.wildberries.ru/return-transfer-reports).
   * Заменяет удалённый в v5 метод `getAnalyticsGoodsReturn` — WB отключил
   * старый эндпоинт 26 октября 2026 года.
   *
   * Отличия от старой версии:
   * - параметр `status` — раздельное получение активных (`active`) и архивных
   *   (`archive`) возвратов (заменяет поле `isStatusActive`);
   * - пагинация `limit` + `offset` (старая версия возвращала всё сразу);
   * - поле `count` — общее число возвратов за период (по всем страницам);
   * - переименования полей: `barcode`→`sku`, `status`→`returnStatus`,
   *   `reason`→`returnReason` (только для «Возврат неопознанного товара»);
   *   добавлены `kiz` (Честный знак), `subjectName`, `techSize`.
   *
   * Окно отчёта: максимум 31 день (`dateTo` > `dateFrom`), иначе 400
   * `DateRangeExceeded`. Пустой результат — HTTP 204.
   *
   * Локализация (WB news 2026-12-21): необязательный параметр `locale`
   * переводит поля `returnType`, `returnStatus`, `subjectName` и
   * `repaymentMethod`. Исключение — `dstOfficeAddress`: адреса ПВЗ вне РФ
   * возвращаются на английском при любом `locale`, кроме `ru`; адреса ПВЗ в РФ —
   * всегда на русском.
   *
   * Для трансграничных возвратов (продавцы из Китая, Турции, ОАЭ) элементы
   * отчёта дополнительно содержат `repaymentMethod` и `trackingNumber`.
   *
   * Доступен по токену любого типа, категория «Аналитика».
   *
   * Rate limit: WB не публикует отдельный лимит; в SDK зеркалирует старую
   * версию отчёта — 1 req/min, 1 min interval, burst 1
   *
   * @param params - Query parameters (all required except `locale`)
   * @param params.dateFrom - Начало периода (YYYY-MM-DD)
   * @param params.dateTo - Конец периода (YYYY-MM-DD, строго больше dateFrom)
   * @param params.status - Статус возвратов: `active` или `archive`
   * @param params.limit - Количество возвратов в ответе (0–1000)
   * @param params.offset - Сколько записей пропустить (пагинация)
   * @param params.locale - Язык ответа: `ru` (по умолчанию) | `en` | `zh` |
   *   `hy` (армянский) | `ka` (грузинский) | `kk` (казахский) | `tg` (таджикский) |
   *   `tr` (турецкий) | `uz` (узбекский). Переводит `returnType`, `returnStatus`,
   *   `subjectName`, `repaymentMethod`; `dstOfficeAddress` — см. выше
   * @returns `{ count, report }` — счётчик за период + страница отчёта
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400) — в т.ч. окно > 31 дня
   * @throws {NetworkError} When network request fails or times out
   * @since task-212
   * @since task-265 - optional `locale` param; cross-border `repaymentMethod` / `trackingNumber` item fields
   * @see {@link https://dev.wildberries.ru/docs/openapi/reports#tag/returnsAndItemMovementReport/operation/getAnalyticsV1GoodsReturn}
   * @example
   * ```typescript
   * // Active returns, first page
   * const page1 = await sdk.reports.getAnalyticsV1GoodsReturn({
   *   dateFrom: '2026-09-01',
   *   dateTo: '2026-09-24',
   *   status: 'active',
   *   limit: 1000,
   *   offset: 0
   * });
   * console.log(`Total: ${page1.count}`);
   * // Archive returns, second page
   * const page2 = await sdk.reports.getAnalyticsV1GoodsReturn({
   *   dateFrom: '2026-09-01',
   *   dateTo: '2026-09-24',
   *   status: 'archive',
   *   limit: 1000,
   *   offset: 1000
   * });
   * // English response; cross-border items also carry
   * // repaymentMethod + trackingNumber
   * const pageEn = await sdk.reports.getAnalyticsV1GoodsReturn({
   *   dateFrom: '2026-09-01',
   *   dateTo: '2026-09-24',
   *   status: 'active',
   *   limit: 1000,
   *   offset: 0,
   *   locale: 'en'
   * });
   * for (const item of pageEn.report) {
   *   console.log(item.srid, item.repaymentMethod, item.trackingNumber);
   * }
   * ```
   */
  async getAnalyticsV1GoodsReturn(
    params: GetAnalyticsV1GoodsReturnParams
  ): Promise<GoodsReturnV1Response> {
    return this.client.get<GoodsReturnV1Response>(
      'https://seller-analytics-api.wildberries.ru/api/analytics/v1/item-returns',
      { params, rateLimitKey: 'reports.analyticsGoodsReturnV1' }
    );
  }

  // ==========================================================================
  // New Deduction Endpoints - EPIC 44
  // ==========================================================================

  /**
   * Занижение габаритов упаковки (штрафы)
   *
   * Метод возвращает отчёт об удержаниях за занижение габаритов упаковки.
   *
   * Rate limit: 1 req/min, 1 min interval, burst 1
   *
   * @param options - Query parameters
   * @param options.dateFrom - Start of reporting period (ISO 8601)
   * @param options.dateTo - End of reporting period (ISO 8601, required)
   * @param options.limit - Number of items in response (max 1000, required)
   * @param options.offset - Number of items to skip (default 0)
   * @returns Penalty reports with total count
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see EPIC 44 - New endpoint replacing tab=penalty on old warehouse-measurements
   * @example
   * const result = await sdk.reports.getMeasurementPenalties({
   *   dateTo: '2026-02-06',
   *   limit: 100
   * });
   * console.log(result.data?.reports);
   */
  async getMeasurementPenalties(
    options: MeasurementPenaltiesParams
  ): Promise<MeasurementPenaltiesResponse> {
    return this.client.get<MeasurementPenaltiesResponse>(
      'https://seller-analytics-api.wildberries.ru/api/analytics/v1/measurement-penalties',
      { params: options, rateLimitKey: 'reports.measurementPenalties' }
    );
  }

  /**
   * Замеры склада
   *
   * Метод возвращает отчёт о замерах склада.
   *
   * Rate limit: 1 req/min, 1 min interval, burst 1
   *
   * @param options - Query parameters
   * @param options.dateFrom - Start of reporting period (ISO 8601)
   * @param options.dateTo - End of reporting period (ISO 8601, required)
   * @param options.limit - Number of items in response (max 1000, required)
   * @param options.offset - Number of items to skip (default 0)
   * @returns Measurement reports with total count
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see EPIC 44 - New endpoint replacing tab=measurement on old warehouse-measurements
   * @example
   * const result = await sdk.reports.getWarehouseMeasurementsV2({
   *   dateTo: '2026-02-06',
   *   limit: 100
   * });
   * console.log(result.data?.reports);
   */
  async getWarehouseMeasurementsV2(
    options: WarehouseMeasurementsV2Params
  ): Promise<WarehouseMeasurementsV2Response> {
    return this.client.get<WarehouseMeasurementsV2Response>(
      'https://seller-analytics-api.wildberries.ru/api/analytics/v1/warehouse-measurements',
      { params: options, rateLimitKey: 'reports.warehouseMeasurementsV2' }
    );
  }

  /**
   * Удержания за подмену и некорректные вложения
   *
   * Метод возвращает отчёт об удержаниях за подмену товара и некорректные вложения.
   * Заменяет удалённый endpoint /api/v1/analytics/incorrect-attachments.
   *
   * Rate limit: 1 req/min, 1 min interval, burst 1
   *
   * @param options - Query parameters
   * @param options.dateFrom - Start of reporting period (ISO 8601)
   * @param options.dateTo - End of reporting period (ISO 8601, required)
   * @param options.sort - Sort field: nmId, dtBonus, bonusSumm (default: dtBonus)
   * @param options.order - Sort order: desc, asc (default: desc)
   * @param options.limit - Number of items in response (max 1000, required)
   * @param options.offset - Number of items to skip (default 0)
   * @returns Deduction reports with total count
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see EPIC 44 - New endpoint replacing removed incorrect-attachments
   * @example
   * const result = await sdk.reports.getDeductions({
   *   dateTo: '2026-02-06',
   *   limit: 100,
   *   sort: 'dtBonus',
   *   order: 'desc'
   * });
   * console.log(result.data?.reports);
   */
  async getDeductions(options: DeductionsParams): Promise<DeductionsResponse> {
    return this.client.get<DeductionsResponse>(
      'https://seller-analytics-api.wildberries.ru/api/analytics/v1/deductions',
      { params: options, rateLimitKey: 'reports.deductions' }
    );
  }
}
// Re-export all reports types from the subpath import 'daytona-wildberries-typescript-sdk/reports'.
// Without these, consumers can import the module class but cannot access type definitions.
// Caught by DX integration test for v3.6.0; generated as explicit list because `export type *`
// did not propagate through the build chain in v3.6.1.
// @since v3.6.1
export type {
  StocksItem,
  OrdersItem,
  SalesItem,
  ResponseErrorStatistics,
  ResponseErrorStatistics2,
  ExciseReportRequest,
  ExciseReportResponse,
  ModelsExciseReportResponse,
  ModelsExciseReportResponseData,
  Penalty,
  Measurement,
  Response400Retentions,
  Response403Retentions,
  ResponsePaidStorage,
  GetTasksResponse,
  GetTasksResponseData,
  ReportTaskStatus,
  CreateTaskResponse,
  CreateTaskResponseData,
  Response4xxResponse,
  AntifraudDetailsItem,
  AntifraudDetailsResponse,
  GoodsLabelingItem,
  GoodsLabelingResponse,
  RegionSaleItem,
  RegionSaleResponse,
  BrandShareBrandsResponse,
  BrandShareParentSubjectsItem,
  BrandShareParentSubjectsResponse,
  BrandShareItem,
  BrandShareResponse,
  WarehouseRemainsDownloadItem,
  WarehouseQuantity,
  AcceptanceReportDownloadItem,
  BannedProductBlockedItem,
  BannedProductsBlockedResponse,
  BannedProductShadowedItem,
  BannedProductsShadowedResponse,
  MeasurementPenaltiesParams,
  WarehouseMeasurementsV2Params,
  DeductionsParams,
  DeductionItem,
  DeductionsResponse,
  MeasurementPenaltiesResponse,
  WarehouseMeasurementsV2Response,
} from '../../types/reports.types';

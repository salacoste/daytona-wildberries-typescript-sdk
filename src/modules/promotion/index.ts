function clusterKeys(
  items: readonly { advert_id: number; nm_id: number; norm_query: string }[]
): PromotionClusterKey[] {
  return items.map(({ advert_id, nm_id, norm_query }) => ({
    advertId: advert_id,
    nmId: nm_id,
    normQuery: norm_query,
  }));
}

function minusClusterKeys(request: {
  advert_id: number;
  nm_id: number;
  norm_queries: readonly string[];
}): PromotionClusterKey[] {
  return request.norm_queries.map((normQuery) => ({
    advertId: request.advert_id,
    nmId: request.nm_id,
    normQuery,
  }));
}

/**
 * Hand-maintained module
 * OpenAPI reference: wildberries_api_doc/08-promotion.yaml
 * Protected from SDK generator writes.
 */

import { BaseClient } from '../../client/base-client';
import { ValidationError } from '../../errors/validation-error';
import { warnOnce } from '../../utils/deprecation';
import type { PromotionClusterKey } from '../../errors/promotion-mutation-error';
import { assertNoMutationFailures } from './mutation-response';
import { decodeNormqueryBids, validateNormqueryBids } from './normquery-contract';
import type {
  AdvAdvertItem,
  AdvAdvertResponse,
  AdvBalanceResponse,
  AdvCountResponse,
  AdvIdParams,
  AdvPaymentsResponse,
  AdvRenameRequest,
  AdvUpdItem,
  BidsMinRequest,
  BidsMinResponse,
  BudgetDepositParams,
  BudgetDepositRequest,
  CampaignProductsUpdate,
  CreateCampaignRequest,
  GetAdvAdvertsParams,
  GetAdvFullstatsParams,
  GetAdvertsV2Response,
  GetAdvPaymentsParams,
  GetAdvUpdParams,
  GetAdvertsV2Params,
  GetCalendarPromotionsParams,
  GetV3AdvertsParams,
  GetBidsRecommendationsParams,
  GetCampaignCountResponse,
  GetMinusPhrasesRequest,
  GetMinusPhrasesResponse,
  GetPromotionsDetailsQuery,
  GetPromotionsNomenclaturesParams,
  GetSearchClusterStatsRequest,
  GetSearchClusterStatsResponse,
  GetSupplierSubjectsParams,
  GetV4FullStatsParams,
  ListRecommendationsRequest,
  ListRecommendationsResponse,
  MediaCampaignsStatsRequest,
  MediaCampaignsStatsResponse,
  MediaCreativesStatsRequest,
  MediaCreativesStatsResponse,
  MediaGroupsStatsRequest,
  MediaGroupsStatsResponse,
  MediaStatsParams,
  PromotionsListResponse,
  PromotionsNomenclaturesResponse,
  PromotionSupplierTaskRequest,
  PromotionUploadResponse,
  PromotionsDetailsResponse,
  RequestWithCampaignID,
  RequestWithDate,
  RequestWithInterval,
  ResponseFullStats,
  ResponseWithReturn,
  SetMinusPhrasesRequest,
  SetRecommendationsRequest,
  SetRecommendationsResponse,
  Stat,
  StatDate,
  StatInterval,
  SupplierNmItem,
  SupplierSubject,
  UpdateAuctionNmRequest,
  UpdateAuctionNmResponse,
  UpdateAuctionPlacementRequest,
  V3GetAdvertsResponse,
  V4FullStatsResponse,
  UpdateBidsRequest,
  UpdateBidsResponse,
  UpdateCampaignProductsRequest,
  UpdateCampaignProductsResponse,
  V0GetDailyLimitsResponse,
  V0GetNormQueryBidsRequest,
  V0GetNormQueryBidsResponse,
  V0GetNormQueryListRequest,
  V0GetNormQueryListWireResponse,
  V0GetNormQueryMinusRequest,
  V0GetNormQueryMinusResponse,
  V0GetNormQueryStatsRequest,
  V0GetNormQueryStatsResponse,
  V0PutDailyLimitsRequest,
  V0PutDailyLimitsResponse,
  V0GetAutobidResponse,
  V0PutAutobidRequest,
  GetV0PositionsParams,
  V0PositionsResponse,
  V0BidsRecommendationsWireResponse,
  V0DeleteNormQueryBidsRequest,
  V0SetMinusNormQueryRequest,
  V0SetNormQueryBidsRequest,
  V1GetNormQueryStatsRequest,
  V1GetNormQueryStatsWireResponse,
  V1SetNormQueryBidsRequest,
  V1SetNormQueryBidsResponse,
  V2BudgetRequest,
  V2BudgetResponse,
  V2GetConfigResponse,
} from '../../types/promotion.types';

export class PromotionModule {
  constructor(private client: BaseClient) {}

  /**
   * Удаление кампании
   *
   * Метод удаляет [кампании](/openapi/promotion#tag/Kampanii/paths/~1adv~1v1~1promotion~1adverts/post) в статусе `4` — готова к запуску.<br><br> После удаления кампания некоторое время будет находиться в статусе `-1` — кампания в процессе удаления. Полное удаление кампании занимает от 3 до 10 минут. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 5 запросов | 200 миллисекунд | 5 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @throws {PromotionMutationError} When a 2xx response explicitly reports rejected items (`failed`/`errors`)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1delete/get}
   * @example
  await sdk.promotion.getAdvDelete({ id: 12345 });
   */
  async getAdvDelete(options?: AdvIdParams): Promise<void> {
    const result = await this.client.get('https://advert-api.wildberries.ru/adv/v0/delete', {
      params: options,
      rateLimitKey: 'promotion.advDelete',
    });
    assertNoMutationFailures(result);
  }

  /**
   * Переименование кампании
   *
   * Метод меняет название [кампании](/openapi/promotion#tag/Kampanii/paths/~1adv~1v1~1promotion~1adverts/post). Это можно сделать в любой момент существования кампании. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 5 запросов | 200 миллисекунд | 5 запросов | </div>
   *
   * @param [data] - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @throws {PromotionMutationError} When a 2xx response explicitly reports rejected items (`failed`/`errors`)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1rename/post}
   * @example
  await sdk.promotion.createAdvRename({ advertId: 12345, name: 'Новое название' });
   */
  async createAdvRename(data?: AdvRenameRequest): Promise<void> {
    const result = await this.client.post('https://advert-api.wildberries.ru/adv/v0/rename', data, {
      rateLimitKey: 'promotion.postAdvRename',
    });
    assertNoMutationFailures(result);
  }

  /**
   * Завершение кампании
   *
   * Метод завершает [кампании](/openapi/promotion#tag/Kampanii/paths/~1adv~1v1~1promotion~1adverts/post) в статусах: - `4` — готово к запуску - `9` — активна - `11` — пауза <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 5 запросов | 200 миллисекунд | 5 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @throws {PromotionMutationError} When a 2xx response explicitly reports rejected items (`failed`/`errors`)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1stop/get}
   * @example
  await sdk.promotion.getAdvStop({ id: 12345 });
   */
  async getAdvStop(options?: AdvIdParams): Promise<void> {
    const result = await this.client.get('https://advert-api.wildberries.ru/adv/v0/stop', {
      params: options,
      rateLimitKey: 'promotion.advStop',
    });
    assertNoMutationFailures(result);
  }

  /**
   * Изменение мест размещения в кампаниях с ручной ставкой
   *
   * Метод меняет места размещения в кампаниях с ручной ставкой. <br><br> Для кампаний в статусах `4`, `9` и `11`. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 1 запрос | 1 секунда | 1 запрос | </div>
   *
   * @param data - Request body data
   * @returns Response data
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @throws {PromotionMutationError} When a 2xx response explicitly reports rejected items (`failed`/`errors`)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1auction~1placements/put}
   * @example
  await sdk.promotion.updateAuctionPlacement({
    placements: [{ advert_id: 12345, placements: { search: true, recommendations: false } }],
  });
   */
  async updateAuctionPlacement(data: UpdateAuctionPlacementRequest): Promise<void> {
    const result = await this.client.put(
      'https://advert-api.wildberries.ru/adv/v0/auction/placements',
      data,
      { rateLimitKey: 'promotion.putAdvAuctionPlacements' }
    );
    assertNoMutationFailures(result);
  }

  /**
   * Баланс
   *
   * Метод возвращает информацию о: - счёте кабинета Продвижения WB. Его пополняет продавец. - балансе — максимальной сумме для оплаты камапнии по взаиморасчету: удержании средств из будущих продаж. Баланс пополнить нельзя, он рассчитывается автоматически на основе отчётов по продвижению. - бонусных начислениях WB. Информацию о бюджете кампаний можно получить в [отдельном методе](/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1budget/get). <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 1 запрос | 1 секунда | 5 запросов | </div>
   *
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1balance/get}
   * @example
  const result = await sdk.promotion.getAdvBalance();
  console.log(result);
   */
  async getAdvBalance(): Promise<AdvBalanceResponse> {
    return this.client.get<AdvBalanceResponse>('https://advert-api.wildberries.ru/adv/v1/balance', {
      rateLimitKey: 'promotion.advBalance',
    });
  }

  /**
   * Бюджеты кампаний (V2)
   *
   * Метод возвращает информацию о бюджетах сразу нескольких
   * [кампаний](https://dev.wildberries.ru/openapi/promotion#tag/Kampanii/operation/getV2Adverts) —
   * максимальной сумме затрат на кампанию.
   *
   * Бюджет возвращается только для кампаний в статусах:
   * - `4` — готова к запуску
   * - `9` — активна
   * - `11` — на паузе
   *
   * Поле `total` указывается в БАЗОВЫХ единицах валюты
   * [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) —
   * НЕ в минорных (не в копейках). Если по кампании нет данных,
   * соответствующий элемент `adverts` — `null`.
   *
   * Rate limit: 20 requests per minute, 3s interval, burst 4 (Personal/Service tokens)
   *
   * @param data - ID кампаний (от 1 до 50 элементов)
   * @returns Бюджеты запрошенных кампаний
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 4.4.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/promotion#tag/finances/operation/postV2Budget}
   * @example
   * ```typescript
   * const result = await sdk.promotion.postV2Budget({
   *   advertIds: [1234567, 63453471]
   * });
   * for (const advert of result.adverts) {
   *   if (advert) console.log(advert.advertId, advert.total, advert.currency);
   * }
   * ```
   */
  async postV2Budget(data: V2BudgetRequest): Promise<V2BudgetResponse> {
    return this.client.post<V2BudgetResponse>(
      'https://advert-api.wildberries.ru/api/advert/v2/budget',
      data,
      { rateLimitKey: 'promotion.v2Budget' }
    );
  }

  /**
   * Пополнение бюджета кампании
   *
   * Метод пополняет [бюджет](/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1budget/get) кампании в статусе `11` — на паузе. <br> Чтобы запустить кампанию после пополнения бюджета, используйте метод [Запуск кампании](/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1start/get). <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 1 запрос | 1 секунда | 5 запросов | </div>
   *
   * @param data - Request body data
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1budget~1deposit/post}
   * @example
   * const result = await sdk.promotion.createBudgetDeposit(
   *   { sum: 1000 },
   *   { id: 12345 }
   * );
   */
  async createBudgetDeposit(
    data: BudgetDepositRequest,
    options?: BudgetDepositParams
  ): Promise<ResponseWithReturn> {
    return this.client.post<ResponseWithReturn>(
      'https://advert-api.wildberries.ru/adv/v1/budget/deposit',
      data,
      { params: options, rateLimitKey: 'promotion.postAdvBudgetDeposit' }
    );
  }

  /**
   * Получение истории затрат
   *
   * Метод формирует список фактических затрат на рекламные кампании за заданный период. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 1 запрос | 1 секунда | 5 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1upd/get}
   * @example
  const result = await sdk.promotion.getAdvUpd({ from: '2026-12-01', to: '2026-12-07' });
  console.log(result);
   */
  async getAdvUpd(options?: GetAdvUpdParams): Promise<AdvUpdItem[]> {
    return this.client.get<AdvUpdItem[]>('https://advert-api.wildberries.ru/adv/v1/upd', {
      params: options,
      rateLimitKey: 'promotion.advUpd',
    });
  }

  /**
   * Получение истории пополнений счёта
   *
   * Метод возвращает историю пополнений счёта **WB Продвижение** за заданный период. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 1 запрос | 1 секунда | 5 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns В Node.js при HTTP 200 приходит массив (в том числе пустой), при HTTP 204 без тела — пустая строка `''`.
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1payments/get}
   * @example
  const result = await sdk.promotion.getAdvPayments({});
  const payments = Array.isArray(result) ? result : [];
   */
  async getAdvPayments(options?: GetAdvPaymentsParams): Promise<AdvPaymentsResponse> {
    return this.client.get<AdvPaymentsResponse>(
      'https://advert-api.wildberries.ru/adv/v1/payments',
      {
        params: options,
        rateLimitKey: 'promotion.advPayments',
      }
    );
  }

  /**
   * Изменение списка карточек товаров в кампаниях
   *
   * Метод добавляет и удаляет карточки товаров в кампаниях. <br><br> Для кампаний в статусах `4`, `9` и `11`. <br><br> Для добавляемых товаров устанавливается текущая минимальная ставка. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 1 запрос | 1 секунда | 1 запрос | </div>
   *
   * @param data - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Parametry-kampanij/paths/~1adv~1v0~1auction~1nms/patch}
   * @example
  const result = await sdk.promotion.updateAuctionNm({
    nms: [{ advert_id: 12345, nms: { add: [11111111, 44444444], delete: [55555555] } }],
  });
  console.log(result);
   */
  async updateAuctionNm(data: UpdateAuctionNmRequest): Promise<UpdateAuctionNmResponse> {
    return this.client.patch<UpdateAuctionNmResponse>(
      'https://advert-api.wildberries.ru/adv/v0/auction/nms',
      data,
      {
        rateLimitKey: 'promotion.patchAdvAuctionNms',
      }
    );
  }

  /**
   * Количество медиакампаний
   *
   * Метод возвращает количество [медиакампаний](/openapi/promotion#tag/Media/paths/~1adv~1v1~1advert/get) продавца с группировкой по статусам. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 10 запросов | 100 миллисекунд | 10 запросов | </div>
   *
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Media/paths/~1adv~1v1~1count/get}
   * @example
  const result = await sdk.promotion.getAdvCount();
  console.log(result);
   */
  async getAdvCount(): Promise<AdvCountResponse> {
    return this.client.get<AdvCountResponse>(
      'https://advert-media-api.wildberries.ru/adv/v1/count',
      {
        rateLimitKey: 'promotion.advCount',
      }
    );
  }

  /**
   * Список медиакампаний
   *
   * Метод возвращает список всех [медиакампаний](/openapi/promotion#tag/Media/paths/~1adv~1v1~1advert/get) продавца по их типам и статусам. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 10 запросов | 100 миллисекунд | 10 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Media/paths/~1adv~1v1~1adverts/get}
   * @example
  const result = await sdk.promotion.getAdvAdverts({});
  console.log(result);
   */
  async getAdvAdverts(options?: GetAdvAdvertsParams): Promise<AdvAdvertItem[]> {
    return this.client.get<AdvAdvertItem[]>(
      'https://advert-media-api.wildberries.ru/adv/v1/adverts',
      {
        params: options,
        rateLimitKey: 'promotion.advAdverts',
      }
    );
  }

  /**
   * Информация о медиакампании
   *
   * Метод возвращает информацию о кампании [WB Медиа](https://cmp.wildberries.ru/cmpf/list). Вместо карточек товаров в медиакампаниях продвигаются рекламные баннеры продавца на сайте и в приложении WB. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 10 запросов | 100 миллисекунд | 10 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Media/paths/~1adv~1v1~1advert/get}
   * @example
  const result = await sdk.promotion.getAdvAdvert({ id: 12345 });
  console.log(result);
   */
  async getAdvAdvert(options?: AdvIdParams): Promise<AdvAdvertResponse> {
    return this.client.get<AdvAdvertResponse>(
      'https://advert-media-api.wildberries.ru/adv/v1/advert',
      {
        params: options,
        rateLimitKey: 'promotion.advAdvert',
      }
    );
  }

  /**
   * Статистика кампаний
   *
   * Метод формирует статистику для кампаний независимо от типа. <br><br> Максимальный период в запросе — 31 день. <br><br> Для кампаний в статусах `7`, `9` и `11`. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 минута | 3 запроса | 20 секунд | 1 запрос | </div>
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @deprecated Wildberries отключает `GET /adv/v3/fullstats` **2027-02-08**.
   * Метод остаётся на месте до этой даты и выводит одно предупреждение о
   * депрекации на процесс; удаление запланировано в следующем мажорном релизе.
   * Переходите на {@link PromotionModule.getAdvV4Fullstats}
   * (`GET /api/advert/v4/fullstats`): `ids` (строка) → `advertIds` (массив),
   * вместо вложенной статистики `days[]` — плоские строки с полями `date`,
   * `placement`, `conversionType`.
   * @example
   * ```typescript
   * // Deprecated: use getAdvV4Fullstats() before 2027-02-08
   * const stats = await sdk.promotion.getAdvFullstats({
   *   ids: '123,456',
   *   beginDate: '2026-12-01',
   *   endDate: '2026-12-21',
   * });
   * console.log(stats);
   * ```
   * @see {@link PromotionModule.getAdvV4Fullstats}
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Statistika/paths/~1adv~1v3~1fullstats/get}
   */
  async getAdvFullstats(options?: GetAdvFullstatsParams): Promise<ResponseFullStats> {
    warnOnce(
      'promotion.getAdvFullstats:deprecated',
      'promotion.getAdvFullstats (GET /adv/v3/fullstats) is deprecated — WB disables the ' +
        'endpoint on 2027-02-08. Migrate to sdk.promotion.getAdvV4Fullstats().'
    );
    return this.client.get<ResponseFullStats>(
      'https://advert-api.wildberries.ru/adv/v3/fullstats',
      { params: options, rateLimitKey: 'promotion.advFullstats' }
    );
  }

  /**
   * Статистика кампаний (V4, плоский формат)
   *
   * Метод формирует статистику для кампаний независимо от типа — по одной строке
   * на комбинацию кампания × артикул × дата × размещение (`placement`) × тип конверсии
   * (`conversionType`). Это цель миграции для {@link PromotionModule.getAdvFullstats}
   * (`GET /adv/v3/fullstats`), который Wildberries отключает 2027-02-08.
   *
   * Отличия от v3 `getAdvFullstats()`:
   * - `ids` (строка) → `advertIds` (массив, 1–50 значений)
   * - вместо вложенной статистики `days[]` — плоские строки с полем `date`
   * - появились `placement`, `conversionType`, `nmId`; `currency` стал обязательным
   * - `sum_price` → `sumPrice`
   *
   * Максимальный период в запросе — 31 день; SDK не проверяет это на клиенте.
   * Ошибки валидации приходят как 400 `StandardizedBatchError`
   * (`title`, `detail`, `request_id`, `origin`, `status`).
   * Для кампаний в статусах `7`, `9` и `11`.
   *
   * Денежные поля `sum`, `cpc`, `sumPrice` приходят числами (double) в валюте `currency`.
   * `clicks` и `sum` заполняются только для `conversionType = 'direct'`;
   * `views = 0` для `multicard` / `associated`, если показ был засчитан на другом товаре;
   * `avgPos` присутствует только для `placement = 'search'` и `conversionType = 'direct'`.
   *
   * Rate limit: 3 requests per minute, 20 second interval, burst 1
   * Для токенов класса Base (без секретного ключа) — 1 request per hour.
   *
   * @param options - Query parameters
   * @param options.advertIds - Campaign IDs, 1–50 values (serialized comma-separated)
   * @param options.beginDate - Start of the period, `YYYY-MM-DD`
   * @param options.endDate - End of the period, `YYYY-MM-DD` (max 31 days per request)
   * @returns Flat statistics rows
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 7.1.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/promotion#tag/Statistika/paths/~1api~1advert~1v4~1fullstats/get}
   * @example
   * ```typescript
   * const { rows } = await sdk.promotion.getAdvV4Fullstats({
   *   advertIds: [1234567, 2345678],
   *   beginDate: '2026-12-01',
   *   endDate: '2026-12-21',
   * });
   * for (const row of rows) {
   *   console.log(row.advertId, row.nmId, row.date, row.placement, row.conversionType, `${row.sum} ${row.currency}`);
   * }
   * ```
   */
  async getAdvV4Fullstats(options: GetV4FullStatsParams): Promise<V4FullStatsResponse> {
    // OpenAPI: style form, explode=false → advertIds=1,2,3 (axios default would send advertIds[]=1&advertIds[]=2)
    const { advertIds, ...rest } = options;
    return this.client.get<V4FullStatsResponse>(
      'https://advert-api.wildberries.ru/api/advert/v4/fullstats',
      {
        params: { ...rest, advertIds: advertIds.join(',') },
        rateLimitKey: 'promotion.advV4Fullstats',
      }
    );
  }

  /**
   * Статистика медиакампаний
   *
   * Метод формирует статистику кампаний сервиса [WB Медиа](https://cmp.wildberries.ru/cmpf/statistics). Статистику можно группировать по датам и/или интервалам. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 10 запросов | 100 миллисекунд | 10 запросов | </div>
   *
   * @deprecated Wildberries отключает `POST /adv/v1/stats` **2027-02-15**.
   * Метод остаётся на месте до этой даты и выводит одно предупреждение о
   * депрекации на процесс; удаление запланировано в следующем мажорном релизе.
   * Переходите на новую статистику WB Медиа:
   * {@link PromotionModule.getMediaCampaignsStats} (кампании),
   * {@link PromotionModule.getMediaGroupsStats} (группы),
   * {@link PromotionModule.getMediaCreativesStats} (креативы).
   * Это POST-запросы с телом `{ dateFrom, dateTo, campaignIds? }` и постраничной
   * выдачей `{ data, next }`; денежные поля приходят строками.
   *
   * @param data - Массив от 1 до 100 запросов; каждый элемент — `{ id, dates }`,
   *   `{ id, interval }` или `{ id }`. Одиночный объект `{ id, dates }` / `{ id, interval }`
   *   принимается типом только для совместимости с прежней сигнатурой: WB ожидает массив.
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Statistika/paths/~1adv~1v1~1stats/post}
   * @example
  const result = await sdk.promotion.createAdvStat([{ id: 12345 }]);
  console.log(result);
   */
  async createAdvStat(
    data:
      | RequestWithDate
      | RequestWithInterval
      | (RequestWithDate | RequestWithInterval | RequestWithCampaignID)[]
  ): Promise<StatInterval | StatDate | Stat[]> {
    warnOnce(
      'promotion.createAdvStat:deprecated',
      'promotion.createAdvStat (POST /adv/v1/stats) is deprecated — WB disables the ' +
        'endpoint on 2027-02-15. Migrate to sdk.promotion.getMediaCampaignsStats(), ' +
        'getMediaGroupsStats() or getMediaCreativesStats().'
    );
    return this.client.post<StatInterval | StatDate | Stat[]>(
      'https://advert-media-api.wildberries.ru/adv/v1/stats',
      data,
      { rateLimitKey: 'promotion.postAdvStats' }
    );
  }

  /**
   * Статистика WB Медиа по кампаниям
   *
   * Метод возвращает статистику [медиакампаний](https://cmp.wildberries.ru/cmpf/statistics)
   * по кампаниям за период. Заменяет устаревший {@link PromotionModule.createAdvStat}
   * (`POST /adv/v1/stats`), который Wildberries отключает 2027-02-15.
   *
   * Ответ постраничный: передавайте курсор `next` из ответа, пока он не станет
   * пустой строкой. В каждом запросе серии передавайте то же тело (`dateFrom`,
   * `dateTo`, `campaignIds`) и тот же `limit`.
   *
   * Денежные поля `sum`, `cpc`, `cpm` — строки в валюте `currency` (`'5000.00'`).
   *
   * Rate limit: 10 requests per minute, 6 second interval, burst 10
   *
   * @param data - Период (`dateFrom`, `dateTo` включительно) и необязательные `campaignIds` (1–100)
   * @param [options] - Query-параметры постраничной выдачи
   * @param [options.next] - Курсор следующей страницы из предыдущего ответа (по умолчанию `''`)
   * @param [options.limit] - Кампаний в ответе, 1–50 (по умолчанию 20)
   * @returns Статистика по кампаниям и курсор `next` (пустая строка — все данные получены)
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 7.1.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/promotion#tag/Media/paths/~1advert~1v1~1media~1campaigns~1stats/post}
   * @example
   * ```typescript
   * const request = { dateFrom: '2026-12-01', dateTo: '2026-12-21', campaignIds: [1234567] };
   * let next = '';
   * do {
   *   const page = await sdk.promotion.getMediaCampaignsStats(request, { next, limit: 50 });
   *   for (const row of page.data) {
   *     console.log(row.campaignId, row.paymentType, row.campaignType, `${row.sum} ${row.currency}`);
   *   }
   *   next = page.next;
   * } while (next !== '');
   * ```
   */
  async getMediaCampaignsStats(
    data: MediaCampaignsStatsRequest,
    options?: MediaStatsParams
  ): Promise<MediaCampaignsStatsResponse> {
    return this.client.post<MediaCampaignsStatsResponse>(
      'https://advert-media-api.wildberries.ru/advert/v1/media/campaigns/stats',
      data,
      {
        params: options ? { ...options } : undefined,
        rateLimitKey: 'promotion.mediaCampaignsStats',
      }
    );
  }

  /**
   * Статистика WB Медиа по группам
   *
   * Метод возвращает статистику [медиакампаний](https://cmp.wildberries.ru/cmpf/statistics)
   * по группам за период. Заменяет устаревший {@link PromotionModule.createAdvStat}
   * (`POST /adv/v1/stats`), который Wildberries отключает 2027-02-15.
   *
   * Ответ постраничный: передавайте курсор `next` из ответа, пока он не станет
   * пустой строкой. В каждом запросе серии передавайте то же тело (`dateFrom`,
   * `dateTo`, `campaignIds`, `groupIds`) и тот же `limit`.
   *
   * `views` заполняется только для кампаний с оплатой `cpm`.
   *
   * Rate limit: 10 requests per minute, 6 second interval, burst 10
   *
   * @param data - Период (`dateFrom`, `dateTo` включительно), необязательные `campaignIds` и `groupIds` (1–100)
   * @param [options] - Query-параметры постраничной выдачи
   * @param [options.next] - Курсор следующей страницы из предыдущего ответа (по умолчанию `''`)
   * @param [options.limit] - Групп в ответе, 1–50 (по умолчанию 20)
   * @returns Статистика по группам и курсор `next` (пустая строка — все данные получены)
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 7.1.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/promotion#tag/Media/paths/~1advert~1v1~1media~1groups~1stats/post}
   * @example
   * ```typescript
   * const page = await sdk.promotion.getMediaGroupsStats(
   *   { dateFrom: '2026-12-01', dateTo: '2026-12-21', groupIds: [987654] },
   *   { limit: 50 }
   * );
   * for (const row of page.data) {
   *   console.log(row.groupId, row.campaignId, row.clicks, row.attribution.postClick.orders);
   * }
   * ```
   */
  async getMediaGroupsStats(
    data: MediaGroupsStatsRequest,
    options?: MediaStatsParams
  ): Promise<MediaGroupsStatsResponse> {
    return this.client.post<MediaGroupsStatsResponse>(
      'https://advert-media-api.wildberries.ru/advert/v1/media/groups/stats',
      data,
      {
        params: options ? { ...options } : undefined,
        rateLimitKey: 'promotion.mediaGroupsStats',
      }
    );
  }

  /**
   * Статистика WB Медиа по креативам
   *
   * Метод возвращает статистику [медиакампаний](https://cmp.wildberries.ru/cmpf/statistics)
   * по креативам за период. Заменяет устаревший {@link PromotionModule.createAdvStat}
   * (`POST /adv/v1/stats`), который Wildberries отключает 2027-02-15.
   *
   * Ответ постраничный: передавайте курсор `next` из ответа, пока он не станет
   * пустой строкой. В каждом запросе серии передавайте то же тело (`dateFrom`,
   * `dateTo`, `campaignIds`, `creativeIds`) и тот же `limit`.
   *
   * `views` заполняется только для кампаний с оплатой `cpm`.
   *
   * Rate limit: 10 requests per minute, 6 second interval, burst 10
   *
   * @param data - Период (`dateFrom`, `dateTo` включительно), необязательные `campaignIds` и `creativeIds` (1–100)
   * @param [options] - Query-параметры постраничной выдачи
   * @param [options.next] - Курсор следующей страницы из предыдущего ответа (по умолчанию `''`)
   * @param [options.limit] - Креативов в ответе, 1–50 (по умолчанию 20)
   * @returns Статистика по креативам и курсор `next` (пустая строка — все данные получены)
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 7.1.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/promotion#tag/Media/paths/~1advert~1v1~1media~1creatives~1stats/post}
   * @example
   * ```typescript
   * const page = await sdk.promotion.getMediaCreativesStats(
   *   { dateFrom: '2026-12-01', dateTo: '2026-12-21', creativeIds: [555] },
   *   { next: '', limit: 50 }
   * );
   * for (const row of page.data) {
   *   console.log(row.creativeId, row.groupId, row.campaignId, row.video?.completionRate);
   * }
   * ```
   */
  async getMediaCreativesStats(
    data: MediaCreativesStatsRequest,
    options?: MediaStatsParams
  ): Promise<MediaCreativesStatsResponse> {
    return this.client.post<MediaCreativesStatsResponse>(
      'https://advert-media-api.wildberries.ru/advert/v1/media/creatives/stats',
      data,
      {
        params: options ? { ...options } : undefined,
        rateLimitKey: 'promotion.mediaCreativesStats',
      }
    );
  }

  /**
   * Список акций
   *
   * Метод возвращает список [акций](/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1details/get) в WB с датами и временем проведения. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца для всех методов категории <strong>Календарь акций</strong>: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 6 секунд | 10 запросов | 600 миллисекунд | 5 запросов | </div>
   *
   * @param [options] - Query parameters. `startDateTime`, `endDateTime` и `allPromo` обязательны
   *   для WB; `limit` (1–1000) и `offset` — необязательны
   * @returns Список акций в `data.promotions` (до task-295 метод возвращал `unknown`)
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions/get}
   * @example
  const result = await sdk.promotion.getCalendarPromotions({
    startDateTime: '2026-12-01T00:00:00Z',
    endDateTime: '2026-12-31T23:59:59Z',
    allPromo: false,
  });
  for (const promotion of result.data?.promotions ?? []) {
    console.log(promotion.id, promotion.name, promotion.type);
  }
   */
  async getCalendarPromotions(
    options?: GetCalendarPromotionsParams
  ): Promise<PromotionsListResponse> {
    return this.client.get<PromotionsListResponse>(
      'https://dp-calendar-api.wildberries.ru/api/v1/calendar/promotions',
      { params: options, rateLimitKey: 'promotion.calendarPromotions' }
    );
  }

  /**
   * Детальная информация об акциях
   *
   * Метод возвращает подробную информацию об [акции](/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1details/get) по ID. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца для всех методов категории <strong>Календарь акций</strong>: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 6 секунд | 10 запросов | 600 миллисекунд | 5 запросов | </div>
   *
   * @param [options] - WB requires 1–100 unique promotion IDs. Arrays use repeated query keys.
   * Legacy strings are sent as a single value without splitting on commas.
   * @returns Response data
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} For invalid ID arrays before dispatch or WB errors (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1details/get}
   * @example
  const result = await sdk.promotion.getPromotionsDetails({ promotionIDs: [123, 456] });
  console.log(result);
   */
  async getPromotionsDetails(
    options?: GetPromotionsDetailsQuery
  ): Promise<PromotionsDetailsResponse> {
    let url = 'https://dp-calendar-api.wildberries.ru/api/v1/calendar/promotions/details';
    let params = options;
    const ids = options?.promotionIDs;
    if (Array.isArray(ids)) {
      if (ids.length < 1 || ids.length > 100 || new Set(ids).size !== ids.length) {
        throw new ValidationError('promotionIDs must contain 1–100 distinct IDs');
      }
      // OpenAPI form + explode uses bare repeated keys. Axios defaults to promotionIDs[].
      const query = new URLSearchParams();
      for (const id of ids) {
        if (!Number.isSafeInteger(id)) {
          throw new ValidationError('promotionIDs must contain only safe integers');
        }
        query.append('promotionIDs', String(id));
      }
      url += `?${query.toString()}`;
      params = undefined;
    }
    return this.client.get<PromotionsDetailsResponse>(url, {
      params,
      rateLimitKey: 'promotion.calendarPromotionsDetails',
    });
  }

  /**
   * Список товаров для участия в акции
   *
   * Метод формирует список товаров, подходящих для участия в [акции](/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1details/get). Эти товары можно добавить в акцию с помощью [отдельного метода](/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1upload/post). <div class="description_important"> Данный метод неприменим для автоакций. </div> <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца для всех методов категории <strong>Календарь акций</strong>: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 6 секунд | 10 запросов | 600 миллисекунд | 5 запросов | </div>
   *
   * @param [options] - Query parameters
   * @returns Response data
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1nomenclatures/get}
   * @example
  const result = await sdk.promotion.getPromotionsNomenclatures({ promotionID: 123, inAction: true });
  console.log(result);
   */
  async getPromotionsNomenclatures(
    options?: GetPromotionsNomenclaturesParams
  ): Promise<PromotionsNomenclaturesResponse> {
    return this.client.get<PromotionsNomenclaturesResponse>(
      'https://dp-calendar-api.wildberries.ru/api/v1/calendar/promotions/nomenclatures',
      { params: options, rateLimitKey: 'promotion.calendarPromotionsNomenclatures' }
    );
  }

  /**
   * Добавить товары в акцию
   *
   * Метод создаёт задание на загрузку товаров в
   * [акцию](https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1details/get)
   * из календаря акций WB. Тело запроса `data` отправляется в WB без изменений:
   *
   * - `data.promotionID` — ID акции (см. {@link PromotionModule.getCalendarPromotions});
   * - `data.nomenclatures` — артикулы WB, от 1 до 1000 уникальных значений; подходящие
   *   товары возвращает {@link PromotionModule.getPromotionsNomenclatures} с `inAction: false`;
   * - `data.uploadNow` — когда установить скидку: `true` — сейчас, `false` — в момент
   *   старта акции. В схеме WB поле необязательное, значение по умолчанию не
   *   документировано — передавайте его явно.
   *
   * Метод меняет цены: акционная скидка применяется к реальным товарам продавца.
   * SDK требует конверт с полем `data`. Значения полей проверяет WB (400/422).
   *
   * Неприменим для автоакций (`type: 'auto'` в ответе `getCalendarPromotions`).
   *
   * В ответе приходит `data.uploadID`. Состояние загрузки проверяется методами раздела
   * «Цены и скидки»: `sdk.products.getHistoryTasks({ uploadID })` — обработанная загрузка,
   * `sdk.products.getBufferTasks({ uploadID })` — загрузка в обработке (скидки календаря
   * акций, которые применятся только в момент старта акции). Ошибки по отдельным товарам:
   * `sdk.products.getGoodsTask()` и `sdk.products.getBufferGoodsTask()`.
   *
   * В 8.x метод требует тело запроса. В 7.x (включая 7.1.0) `createPromotionsUpload()`
   * сохранял сигнатуру 7.0.0 без аргументов; код для 7.1.0 может вызывать
   * {@link PromotionModule.uploadPromotionProducts} с тем же телом.
   * По умолчанию после отправки SDK не повторяет запись при 5xx или сетевом сбое.
   * Повторы в этих случаях можно включить через `retryConfig.retryWrites`.
   * При HTTP 429 повтор возможен независимо от этой настройки.
   *
   * Rate limit: 10 запросов за 6 секунд, интервал 600 мс, всплеск 5 (общий для всех
   * методов календаря акций)
   *
   * @throws {TypeError} Если отсутствует тело запроса или его поле `data`
   * @param data - Тело запроса: `{ data: { promotionID, uploadNow, nomenclatures } }`
   * @returns `data.uploadID` — ID загрузки, `data.alreadyExists` — загрузка с такими данными уже существует
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1upload/post}
   * @example
   * ```typescript
   * const result = await sdk.promotion.createPromotionsUpload({
   *   data: {
   *     promotionID: 1854,
   *     uploadNow: true,
   *     nomenclatures: [75632091, 31322455, 642080796],
   *   },
   * });
   *
   * const uploadID = result.data?.uploadID;
   * if (uploadID !== undefined) {
   *   console.log('alreadyExists:', result.data?.alreadyExists);
   *   const status = await sdk.products.getHistoryTasks({ uploadID });
   *   console.log(status.data);
   * }
   * ```
   */
  async createPromotionsUpload(
    data: PromotionSupplierTaskRequest
  ): Promise<PromotionUploadResponse> {
    return postPromotionUpload(this.client, data, 'createPromotionsUpload');
  }

  /**
   * Добавить товары в акцию — то же, что {@link PromotionModule.createPromotionsUpload}.
   *
   * Добавлен в 7.1.0, чтобы код для 7.x вызывал загрузку с телом запроса.
   * В 8.x оба метода принимают одно и то же тело, используют общий лимит календаря
   * акций и одинаковую политику повторов записи. Метод меняет цены и неприменим
   * для автоакций.
   *
   * @since 7.1.0
   * @param data - Тело запроса: `{ data: { promotionID, uploadNow, nomenclatures } }`
   * @returns `data.uploadID` — ID загрузки, `data.alreadyExists` — загрузка с такими данными уже существует
   * @throws {TypeError} Если отсутствует тело запроса или его поле `data`
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1upload/post}
   * @example
   * ```typescript
   * const result = await sdk.promotion.uploadPromotionProducts({
   *   data: { promotionID: 1854, uploadNow: true, nomenclatures: [75632091] },
   * });
   * console.log(result.data?.uploadID);
   * ```
   */
  async uploadPromotionProducts(
    data: PromotionSupplierTaskRequest
  ): Promise<PromotionUploadResponse> {
    return postPromotionUpload(this.client, data, 'uploadPromotionProducts');
  }

  // ============================================================================
  // Search Clusters (NormQuery) Methods - NEW in Feb 2026
  // ============================================================================

  /**
   * Статистика поисковых кластеров
   *
   * Метод возвращает статистику по поисковым кластерам за указанный период.
   * Можно использовать только для кампаний с моделью оплаты `cpm` — за показы.
   *
   * Rate limit: 10 requests per minute, 6 second interval, burst 20
   *
   * @param data - Request body with date range and campaign/product items
   * @returns Statistics for search clusters
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Statistika/paths/~1adv~1v0~1normquery~1stats/post}
   * @example
   * ```typescript
   * const stats = await sdk.promotion.getNormqueryStats({
   *   from: '2025-10-07',
   *   to: '2025-10-08',
   *   items: [{ advert_id: 1825035, nm_id: 983512347 }]
   * });
   * console.log(stats.stats);
   * ```
   *
   * @remarks Prefer the V1 successor {@link PromotionModule.getNormqueryStatsV1}
   * (`/adv/v1/normquery/stats`), which returns daily-detailed statistics and supports
   * both `cpm` and `cpc` campaigns.
   */
  async getNormqueryStats(data: V0GetNormQueryStatsRequest): Promise<V0GetNormQueryStatsResponse> {
    return this.client.post<V0GetNormQueryStatsResponse>(
      'https://advert-api.wildberries.ru/adv/v0/normquery/stats',
      data,
      { rateLimitKey: 'promotion.normqueryStats' }
    );
  }

  /**
   * Active, Excluded and Archived Search Cluster Lists
   *
   * Метод возвращает списки активных, исключённых и архивных поисковых кластеров
   * с количеством просмотров от 100 по ID кампаний и артикулам WB.
   *
   * Rate limit: 5 requests per second, 200ms interval, burst 10
   *
   * @param data - Request body with campaign/product items (max 100)
   * @returns Active, excluded and archived clusters per campaign/product. Both items and active can be null;
   * every row carries both IDs and all three lists.
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Search-Clusters/paths/~1adv~1v0~1normquery~1list/post}
   * @example
   * ```typescript
   * const result = await sdk.promotion.getNormqueryList({
   *   items: [{ advertId: 123456789, nmId: 987654321 }]
   * });
   * for (const row of result.items ?? []) {
   *   console.log(row.advertId, row.nmId, row.normQueries.active ?? [], row.normQueries.archived);
   * }
   * ```
   */
  async getNormqueryList(data: V0GetNormQueryListRequest): Promise<V0GetNormQueryListWireResponse> {
    return this.client.post<V0GetNormQueryListWireResponse>(
      'https://advert-api.wildberries.ru/adv/v0/normquery/list',
      data,
      { rateLimitKey: 'promotion.getNormqueryList' }
    );
  }

  /**
   * Daily Search Clusters Statistics (v1)
   *
   * Метод возвращает статистику (просмотры, клики, добавления в корзину, заказы,
   * CTR, CPC, CPM и т.д.) по поисковым кластерам за указанный период с детализацией
   * по дням. Применимо для кампаний с моделью оплаты `cpm` — за показы, и `cpc` —
   * за клики.
   *
   * V1-преемник метода {@link PromotionModule.getNormqueryStats} (`/adv/v0/normquery/stats`).
   *
   * Rate limit: 10 requests per minute, 6 second interval, burst 20
   *
   * @param data - Request body with date range and campaign/product items (max 100)
   * @returns Daily-detailed statistics for search clusters
   * @remarks WB can omit dailyStats or stat and return null for CPC views, ctr and cpm.
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Statistics/paths/~1adv~1v1~1normquery~1stats/post}
   * @example
   * ```typescript
   * const stats = await sdk.promotion.getNormqueryStatsV1({
   *   from: '2026-01-01',
   *   to: '2026-01-30',
   *   items: [{ advertId: 123456789, nmId: 987654321 }]
   * });
   * for (const item of stats.items) {
   *   for (const { date, stat } of item.dailyStats ?? []) {
   *     if (stat) console.log(date, stat.views ?? 'N/A', stat.ctr ?? 'N/A', stat.cpm ?? 'N/A');
   *   }
   * }
   * ```
   */
  async getNormqueryStatsV1(
    data: V1GetNormQueryStatsRequest
  ): Promise<V1GetNormQueryStatsWireResponse> {
    return this.client.post<V1GetNormQueryStatsWireResponse>(
      'https://advert-api.wildberries.ru/adv/v1/normquery/stats',
      data,
      { rateLimitKey: 'promotion.getNormqueryStatsV1' }
    );
  }

  /**
   * Список ставок поисковых кластеров
   *
   * Метод возвращает список поисковых кластеров со ставками по ID кампаний и артикулам WB.
   *
   * Rate limit: 5 requests per second, 200ms interval, burst 10
   *
   * @param data - Request body with campaign/product items
   * @returns List of search cluster bids
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1get-bids/post}
   * @example
   * ```typescript
   * const bids = await sdk.promotion.getNormqueryBids({
   *   items: [{ advert_id: 1825035, nm_id: 983512347 }]
   * });
   * console.log(bids.bids);
   * ```
   */
  async getNormqueryBids(data: V0GetNormQueryBidsRequest): Promise<V0GetNormQueryBidsResponse> {
    const result = await this.client.post<unknown>(
      'https://advert-api.wildberries.ru/adv/v0/normquery/get-bids',
      data,
      { rateLimitKey: 'promotion.normqueryGetBids' }
    );
    return decodeNormqueryBids(result);
  }

  /**
   * Установить ставки для поисковых кластеров
   *
   * Метод устанавливает ставки на поисковые кластеры.
   * Можно использовать только для кампаний с ручной ставкой и моделью оплаты `cpm` — за показы.
   *
   * **Единицы**: `bid` указывается в **целых рублях (₽)**, а НЕ в копейках — это
   *   ставка CPM (цена за 1000 показов) для конкретного поискового кластера
   *   (`norm_query`). В отличие от {@link PromotionModule.updateBids}, где
   *   `bid_kopecks` — в копейках и применяется к кампании/артикулу, а не к кластеру.
   *   Не путайте единицы — частый footgun.
   *
   * **Модель**: это устаревшая поверхность биддинга normquery/catalog (`/adv/v0/...`).
   *   Для нового кода предпочитайте {@link PromotionModule.updateBids} (V1, копейки);
   *   этот метод — только если нужен CPM-контроль per search-cluster в ручной
   *   `cpm`-кампании.
   *
   * Rate limit: 2 requests per second, 500ms interval, burst 4
   *
   * @param data - Request body with bids to set
   * @returns void on success
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @throws {ValidationError} Before sending, when more than 100 items are given, a key is missing, or a bid is not a positive whole number of rubles
   * @throws {PromotionMutationError} When a 2xx response explicitly reports rejected items (`failed`/`errors`)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1bids/post}
   * @example
   * ```typescript
   * await sdk.promotion.setNormqueryBids({
   *   bids: [{
   *     advert_id: 1825035,
   *     nm_id: 983512347,
   *     norm_query: 'Фраза 1',
   *     bid: 1000
   *   }]
   * });
   * ```
   */
  async setNormqueryBids(data: V0SetNormQueryBidsRequest): Promise<void> {
    validateNormqueryBids(data);
    const bids = data.bids.map(({ advert_id, nm_id, norm_query, bid }) => ({
      advert_id,
      nm_id,
      norm_query,
      bid,
    }));
    const result = await this.client.post(
      'https://advert-api.wildberries.ru/adv/v0/normquery/bids',
      { bids },
      { rateLimitKey: 'promotion.normquerySetBids' }
    );
    assertNoMutationFailures(result, clusterKeys(bids));
  }

  /**
   * Удалить ставки поисковых кластеров
   *
   * Метод удаляет ставки с поисковых кластеров.
   * Можно использовать только для кампаний с ручной ставкой и моделью оплаты `cpm` — за показы.
   *
   * Rate limit: 5 requests per second, 200ms interval, burst 10
   *
   * @param data - Clusters whose bids are removed (up to 100); a `bid` field, if present, is not sent
   * @returns void on success
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @throws {ValidationError} Before sending, when more than 100 items are given or a cluster key is missing
   * @throws {PromotionMutationError} When a 2xx response explicitly reports rejected items (`failed`/`errors`)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1bids/delete}
   * @example
   * ```typescript
   * await sdk.promotion.deleteNormqueryBids({
   *   bids: [{
   *     advert_id: 1825035,
   *     nm_id: 983512347,
   *     norm_query: 'Фраза 1'
   *   }]
   * });
   * ```
   */
  async deleteNormqueryBids(
    data: V0DeleteNormQueryBidsRequest | V0SetNormQueryBidsRequest
  ): Promise<void> {
    validateNormqueryBids(data, false);
    // The delete body identifies clusters only; a `bid` from a set-bids payload is dropped.
    const bids = data.bids.map(({ advert_id, nm_id, norm_query }) => ({
      advert_id,
      nm_id,
      norm_query,
    }));
    const result = await this.client.delete(
      'https://advert-api.wildberries.ru/adv/v0/normquery/bids',
      { bids },
      { rateLimitKey: 'promotion.normqueryDeleteBids' }
    );
    assertNoMutationFailures(result, clusterKeys(bids));
  }

  /**
   * Конфигурация кабинета продвижения (V1)
   *
   * Возвращает валюту, код валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances)
   * и допустимые шаги ставок (`cpmStep`, `cpcStep`) для метода
   * {@link PromotionModule.postV1NormqueryBids}.
   *
   * Rate limit: 1 request per minute, 1 min interval, burst 10
   *
   * @returns Account currency, currency code and allowed bid steps (CPM and CPC)
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 4.0.0
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Kampanii/operation/getV1Config}
   * @example
   * ```typescript
   * const config = await sdk.promotion.getV1Config();
   * console.log(config.currency, config.currencyCode, config.cpmStep, config.cpcStep);
   * ```
   */
  async getV1Config(): Promise<V2GetConfigResponse> {
    return this.client.get<V2GetConfigResponse>(
      'https://advert-api.wildberries.ru/api/advert/v1/config',
      {
        rateLimitKey: 'promotion.v1Config',
      }
    );
  }

  /**
   * Установить ставки для поисковых кластеров в валюте кабинета (V1)
   *
   * Устанавливает ставки для поисковых кластеров в валюте [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   * Доступно только для кампаний с ручной ставкой и моделью оплаты `cpm` — за показы.
   * Допустимый шаг ставки возвращается методом {@link PromotionModule.getV1Config}.
   *
   * Отличается от {@link PromotionModule.setNormqueryBids} (v0, `/adv/v0/normquery/bids`):
   * v1 принимает ставку в `bidMinorUnits` и работает в валюте кабинета продавца.
   *
   * Rate limit: 2 requests per second, 500ms interval, burst 4
   *
   * @param data - Request body with bids in minor currency units (max 100 items)
   * @returns Result with successfully applied bids and failed bids (with reasons)
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 4.0.0
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/operation/postV1NormqueryBids}
   * @example
   * ```typescript
   * const result = await sdk.promotion.postV1NormqueryBids({
   *   bids: [{
   *     advertId: 1825035,
   *     nmId: 983512347,
   *     normQuery: 'Фраза 1',
   *     bidMinorUnits: 1000
   *   }]
   * });
   * console.log(result.success, result.failed);
   * ```
   */
  async postV1NormqueryBids(data: V1SetNormQueryBidsRequest): Promise<V1SetNormQueryBidsResponse> {
    return this.client.post<V1SetNormQueryBidsResponse>(
      'https://advert-api.wildberries.ru/api/advert/v1/normquery/bids',
      data,
      { rateLimitKey: 'promotion.v1NormqueryBids' }
    );
  }

  /**
   * Список минус-фраз кампаний
   *
   * Метод возвращает список минус-фраз по ID кампаний и артикулам WB.
   *
   * Rate limit: 5 requests per second, 200ms interval, burst 10
   *
   * @param data - Request body with campaign/product items
   * @returns List of minus-phrases
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1get-minus/post}
   * @example
   * ```typescript
   * const minusPhrases = await sdk.promotion.getNormqueryMinus({
   *   items: [{ advert_id: 1825035, nm_id: 983512347 }]
   * });
   * console.log(minusPhrases.items);
   * ```
   */
  async getNormqueryMinus(data: V0GetNormQueryMinusRequest): Promise<V0GetNormQueryMinusResponse> {
    return this.client.post<V0GetNormQueryMinusResponse>(
      'https://advert-api.wildberries.ru/adv/v0/normquery/get-minus',
      data,
      { rateLimitKey: 'promotion.normqueryGetMinus' }
    );
  }

  /**
   * Установка и удаление минус-фраз
   *
   * Метод устанавливает и удаляет минус-фразы в кампаниях с ручной ставкой и моделью оплаты `cpm` — за показы.
   * Отправка пустого массива удаляет все минус-фразы.
   *
   * Rate limit: 5 requests per second, 200ms interval, burst 10
   *
   * @param data - Request body with minus-phrases to set
   * @returns void on success
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @throws {PromotionMutationError} When a 2xx response explicitly reports rejected items (`failed`/`errors`)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1set-minus/post}
   * @example
   * ```typescript
   * await sdk.promotion.setNormqueryMinus({
   *   advert_id: 1825035,
   *   nm_id: 983512347,
   *   norm_queries: ['Фраза 1', 'Фраза 2']
   * });
   * ```
   */
  async setNormqueryMinus(data: V0SetMinusNormQueryRequest): Promise<void> {
    const result = await this.client.post(
      'https://advert-api.wildberries.ru/adv/v0/normquery/set-minus',
      data,
      { rateLimitKey: 'promotion.normquerySetMinus' }
    );
    assertNoMutationFailures(result, minusClusterKeys(data));
  }

  // ============================================================================
  // V2 Replacement Methods - NEW in Feb 2026
  // ============================================================================

  /**
   * Информация о кампаниях (V3)
   *
   * Метод возвращает информацию о рекламных кампаниях по их ID, статусам и типу оплаты.
   * Заменяет `getAdvertsV2()`, который Wildberries отключает 2027-01-10.
   *
   * Данные синхронизируются с базой раз в 3 минуты. Статусы кампаний меняются раз в минуту.
   * Ставки кампаний меняются раз в 30 секунд.
   *
   * Пагинация: ответ содержит не более `limit` кампаний и курсор `next`. Передайте его
   * в следующем вызове, пока `next` не станет пустой строкой — значит получены все кампании.
   *
   * Rate limit: 5 requests per second, 200ms interval, burst 5.
   * Для токенов класса Base (без секретного ключа) — 1 request per hour.
   *
   * Миграция с `getAdvertsV2()`:
   * - `ids` → `advertIds`
   * - `payment_type` → `paymentType` (camelCase)
   * - `adverts[].id` → `advertId`, поля ответа в camelCase
   * - статусы `-1` (удалена) и `8` (отменена) больше не возвращаются и не принимаются
   * - `nm_settings[].bids_kopecks { search, recommendations }` → `nms[].bids[]` — по элементу
   *   `{ type: 'search' | 'recommendations' | 'combined', value }` на место размещения
   * - появилась пагинация `limit` / `next`
   *
   * @param options - Query parameters for filtering and pagination
   * @param options.advertIds - Campaign IDs, comma-separated. Cannot be combined with other filters (400 `ConflictingModes`)
   * @param options.statuses - Campaign statuses, comma-separated: `4` (ready), `7` (finished), `9` (active), `11` (paused)
   * @param options.paymentType - Payment type: `cpm` (per impressions) or `cpc` (per click)
   * @param options.next - Pagination cursor from the previous response. Empty string starts from the beginning
   * @param options.limit - Campaigns per response, 1–50 (default 50)
   * @returns Page of campaigns and the `next` cursor (empty string = all campaigns received)
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 7.1.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/promotion#tag/Kampanii/paths/~1api~1advert~1v3~1adverts/get}
   * @example
   * ```typescript
   * let next = '';
   * do {
   *   const page = await sdk.promotion.getAdvertsV3({ statuses: '9,11', paymentType: 'cpm', next, limit: 50 });
   *   for (const advert of page.adverts) {
   *     console.log(advert.advertId, advert.status, advert.settings.name);
   *     for (const nm of advert.nms) {
   *       for (const bid of nm.bids) {
   *         console.log(`  nmId=${nm.nmId} ${bid.type}=${bid.value} kop`);
   *       }
   *     }
   *   }
   *   next = page.next;
   * } while (next !== '');
   * ```
   */
  async getAdvertsV3(options?: GetV3AdvertsParams): Promise<V3GetAdvertsResponse> {
    return this.client.get<V3GetAdvertsResponse>(
      'https://advert-api.wildberries.ru/api/advert/v3/adverts',
      {
        params: options ? { ...options } : undefined,
        rateLimitKey: 'promotion.advertsV3',
      }
    );
  }

  /**
   * Информация о кампаниях (V2)
   *
   * @deprecated Wildberries отключает `GET /api/advert/v2/adverts` 2027-01-10
   * ([release-notes id 597](https://dev.wildberries.ru/en/release-notes?id=597)).
   * Используйте `getAdvertsV3()`: `ids` → `advertIds`, `payment_type` → `paymentType`,
   * `adverts[].id` → `advertId`, статусы `-1`/`8` больше не возвращаются,
   * `nm_settings[].bids_kopecks` → `nms[].bids`, добавлена пагинация `limit`/`next`.
   *
   * Метод возвращает информацию о рекламных кампаниях с единой или ручной ставкой
   * по их статусам, типам оплаты и ID. Replaces deprecated v1 endpoints.
   *
   * Данные синхронизируются с базой раз в 3 минуты. Статусы кампаний меняются раз в минуту.
   * Ставки кампаний меняются раз в 30 секунд.
   *
   * Rate limit: 5 requests per second, 200ms interval, burst 5
   *
   * @param options - Query parameters for filtering campaigns
   * @param options.ids - Campaign IDs, comma-separated (max 50)
   * @param options.statuses - Campaign statuses: -1 (deleted), 4 (ready), 7 (finished), 8 (cancelled), 9 (active), 11 (paused)
   * @param options.payment_type - Payment type: cpm (per impressions) or cpc (per click)
   * @returns List of campaigns with bid_type (unified/manual) and bids in kopecks
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.4.0 — Return type changed from GetAdverts to GetAdvertsV2Response
   * @see {@link https://dev.wildberries.ru/docs/openapi/promotion#tag/Kampanii/paths/~1api~1advert~1v2~1adverts/get}
   * @example
   * ```typescript
   * // Deprecated: use getAdvertsV3() before 2027-01-10
   * const campaigns = await sdk.promotion.getAdvertsV2({
   *   ids: '12345,23456',
   *   statuses: '9,11',
   *   payment_type: 'cpm',
   * });
   * for (const advert of campaigns.adverts) {
   *   console.log(advert.id, advert.bid_type, advert.status);
   *   for (const nm of advert.nm_settings) {
   *     console.log(`  nmId=${nm.nm_id} search=${nm.bids_kopecks.search} reco=${nm.bids_kopecks.recommendations}`);
   *   }
   * }
   * ```
   */
  async getAdvertsV2(options?: GetAdvertsV2Params): Promise<GetAdvertsV2Response> {
    warnOnce(
      'promotion.getAdvertsV2:deprecated',
      'promotion.getAdvertsV2 (GET /api/advert/v2/adverts) is deprecated — WB disables the ' +
        'endpoint on 2027-01-10. Migrate to sdk.promotion.getAdvertsV3().'
    );
    return this.client.get<GetAdvertsV2Response>(
      'https://advert-api.wildberries.ru/api/advert/v2/adverts',
      {
        params: options,
        rateLimitKey: 'promotion.advertsV2',
      }
    );
  }

  /**
   * Минимальные ставки для карточек товаров (V1 API)
   *
   * Метод возвращает минимальные ставки для карточек товаров в копейках
   * по типу оплаты и местам размещения. Replaces deprecated v0 endpoint.
   *
   * Rate limit: 20 requests per minute, 3 second interval, burst 5
   *
   * @param data - Request body with campaign ID, product IDs, payment type, and placement types
   * @returns Minimum bids for products by placement type (in kopecks)
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Sozdanie-kampanij/paths/~1api~1advert~1v1~1bids~1min/post}
   * @example
   * ```typescript
   * const minBids = await sdk.promotion.getBidsMinV2({
   *   advert_id: 98765432,
   *   nm_ids: [12345678, 87654321],
   *   payment_type: 'cpm',
   *   placement_types: ['combined', 'search', 'recommendation']
   * });
   * console.log(minBids.bids);
   * ```
   */
  async getBidsMinV2(data: BidsMinRequest): Promise<BidsMinResponse> {
    return this.client.post<BidsMinResponse>(
      'https://advert-api.wildberries.ru/api/advert/v1/bids/min',
      data,
      { rateLimitKey: 'promotion.bidsMinV1' }
    );
  }

  /**
   * Рекомендуемые ставки для карточек товаров и поисковых кластеров
   *
   * Метод возвращает рекомендуемые ставки для кампаний с оплатой за показы (`cpm`)
   * и за клики (`cpc`). Для CPM доступны рекомендации по карточке и поисковым
   * кластерам, для CPC — по диапазонам позиций выдачи.
   *
   * Данные синхронизируются с базой раз в 3 минуты.
   * Для приостановленных кампаний `normQueries` может быть пустым массивом.
   *
   * **Кэширование**: данные обновляются на стороне WB раз в ~3 минуты, поэтому
   *   кэшируйте ответ на стороне клиента с TTL ~180 с. Это удержит вас в рамках
   *   лимита 5 запросов/мин (и спасёт от 429) — более частые вызовы всё равно
   *   вернут устаревшие данные.
   *
   * Rate limit: 5 requests per minute, 12-second interval, burst 5
   *
   * @param params - Campaign ID and WB article ID
   * @param params.advertId - Campaign ID
   * @param params.nmId - WB article ID (must belong to the campaign)
   * @returns Recommended bids. For CPM campaigns (pay per impression): optional `base` (card-level)
   * and `normQueries` (per search cluster). For CPC campaigns (pay per click, supported
   * since WB news 2026-09): `levels` — recommended bids per listing position range
   * (1-2 / 3-10 / 11-34). The variant is discriminated by `paymentType`.
   * In 8.x, narrow the response by paymentType before reading the required
   * array for that model. WB can omit CPM reach objects and individual bid
   * amounts in either model. Use nullish checks to preserve zero.
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When nmId does not belong to campaign or params invalid (400)
   * @throws {NetworkError} When network request fails or times out
   * @since 3.4.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1api~1advert~1v0~1bids~1recommendations/get}
   * @example
   * ```typescript
   * const reco = await sdk.promotion.getBidsRecommendations({
   *   advertId: 29081652,
   *   nmId: 148190095,
   * });
   * if (reco.paymentType === 'cpc') {
   *   for (const level of reco.levels) {
   *     console.log('1-2', level.range1To2.bidKopecks ?? 'N/A');
   *     console.log('3-10', level.range3To10.bidKopecks ?? 'N/A');
   *     console.log('11-34', level.range11To34.bidKopecks ?? 'N/A');
   *   }
   * } else if (reco.paymentType === 'cpm') {
   *   for (const nq of reco.normQueries) {
   *     console.log(nq.normQuery, nq.reachMin?.bidKopecks ?? 'N/A',
   *       nq.reachMedium?.bidKopecks ?? 'N/A', nq.reachMax?.bidKopecks ?? 'N/A');
   *   }
   * }
   * ```
   */
  async getBidsRecommendations(
    params: GetBidsRecommendationsParams
  ): Promise<V0BidsRecommendationsWireResponse> {
    return this.client.get<V0BidsRecommendationsWireResponse>(
      'https://advert-api.wildberries.ru/api/advert/v0/bids/recommendations',
      {
        params: { advertId: params.advertId, nmId: params.nmId },
        rateLimitKey: 'promotion.getBidsRecommendations',
      }
    );
  }

  // ============================================================================
  // Campaign Management Methods - NEW
  // ============================================================================

  /**
   * Получение списков кампаний
   *
   * Возвращает списки всех рекламных кампаний продавца с их ID.
   * Кампании сгруппированы по типу и статусу, у каждой указана дата последнего изменения.
   *
   * Rate limit:
   * | Период | Лимит | Интервал | Всплеск |
   * | --- | --- | --- | --- |
   * | 1 сек | 5 запросов | 200 мс | 5 запросов |
   *
   * @readonly
   * @returns Списки кампаний по типам и статусам
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Kampanii}
   * @example
   * ```typescript
   * const campaigns = await sdk.promotion.getCampaignCount();
   * console.log(`Total campaigns: ${campaigns.all}`);
   * for (const group of campaigns.adverts || []) {
   *   console.log(`Type ${group.type}, Status ${group.status}: ${group.count} campaigns`);
   * }
   * ```
   */
  async getCampaignCount(): Promise<GetCampaignCountResponse> {
    return this.client.get<GetCampaignCountResponse>(
      'https://advert-api.wildberries.ru/adv/v1/promotion/count',
      { rateLimitKey: 'promotion.getCampaignCount' }
    );
  }

  /**
   * Создание кампании
   *
   * Метод создаёт рекламную кампанию с единой или ручной ставкой.
   * Возвращает ID созданной кампании.
   *
   * Rate limit:
   * | Период | Лимит | Интервал | Всплеск |
   * | --- | --- | --- | --- |
   * | 1 мин | 5 запросов | 12 сек | 5 запросов |
   *
   * @param data - Данные для создания кампании
   * @returns ID созданной кампании
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Sozdanie-kampanij}
   * @example
   * ```typescript
   * const campaignId = await sdk.promotion.createCampaign({
   *   name: 'My Campaign',
   *   nms: [12345678, 87654321],
   *   bid_type: 'manual',
   *   payment_type: 'cpm',
   *   placement_types: ['search', 'recommendation']
   * });
   * console.log(`Created campaign with ID: ${campaignId}`);
   * ```
   */
  async createCampaign(data: CreateCampaignRequest): Promise<number> {
    return this.client.post<number>(
      'https://advert-api.wildberries.ru/adv/v2/seacat/save-ad',
      data,
      { rateLimitKey: 'promotion.createCampaign' }
    );
  }

  /**
   * Список предметов продавца
   *
   * Метод возвращает список предметов, для которых можно создать кампанию.
   * Возвращает null, если нет товаров для создания кампаний.
   *
   * Rate limit:
   * | Период | Лимит | Интервал | Всплеск |
   * | --- | --- | --- | --- |
   * | 1 мин | 5 запросов | 12 сек | 5 запросов |
   *
   * @param params - Параметры фильтрации
   * @returns Список предметов или null
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Sozdanie-kampanij}
   * @example
   * ```typescript
   * const subjects = await sdk.promotion.getSupplierSubjects({ payment_type: 'cpm' });
   * if (subjects) {
   *   for (const subject of subjects) {
   *     console.log(`${subject.name}: ${subject.count} products`);
   *   }
   * }
   * ```
   */
  async getSupplierSubjects(params?: GetSupplierSubjectsParams): Promise<SupplierSubject[] | null> {
    return this.client.get<SupplierSubject[] | null>(
      'https://advert-api.wildberries.ru/adv/v1/supplier/subjects',
      { params: params ? { ...params } : undefined, rateLimitKey: 'promotion.getSupplierSubjects' }
    );
  }

  /**
   * Список карточек товаров продавца
   *
   * Метод возвращает список карточек товаров по указанным предметам.
   * Используется для получения артикулов WB для добавления в кампанию.
   *
   * Rate limit:
   * | Период | Лимит | Интервал | Всплеск |
   * | --- | --- | --- | --- |
   * | 1 мин | 5 запросов | 12 сек | 5 запросов |
   *
   * @param subjectIds - Массив ID предметов
   * @returns Список карточек товаров
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Sozdanie-kampanij}
   * @example
   * ```typescript
   * const products = await sdk.promotion.getSupplierNms([123, 456]);
   * for (const product of products) {
   *   console.log(`${product.title} (nmId: ${product.nm})`);
   * }
   * ```
   */
  async getSupplierNms(subjectIds: number[]): Promise<SupplierNmItem[]> {
    return this.client.post<SupplierNmItem[]>(
      'https://advert-api.wildberries.ru/adv/v2/supplier/nms',
      subjectIds,
      { rateLimitKey: 'promotion.getSupplierNms' }
    );
  }

  /**
   * Запуск кампании
   *
   * Метод запускает кампании в статусах:
   * - `4` — готова к запуску
   * - `11` — на паузе
   *
   * Rate limit:
   * | Период | Лимит | Интервал | Всплеск |
   * | --- | --- | --- | --- |
   * | 1 сек | 5 запросов | 200 мс | 5 запросов |
   *
   * @param id - ID кампании
   * @returns void
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When campaign is in wrong status (400)
   * @throws {PromotionMutationError} When a 2xx response explicitly reports rejected items (`failed`/`errors`)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami}
   * @example
   * ```typescript
   * await sdk.promotion.startCampaign(12345);
   * console.log('Campaign started successfully');
   * ```
   */
  async startCampaign(id: number): Promise<void> {
    const result = await this.client.get('https://advert-api.wildberries.ru/adv/v0/start', {
      params: { id },
      rateLimitKey: 'promotion.startCampaign',
    });
    assertNoMutationFailures(result);
  }

  /**
   * Пауза кампании
   *
   * Метод ставит кампании на паузу. Работает только для кампаний в статусе:
   * - `9` — активна
   *
   * Rate limit:
   * | Период | Лимит | Интервал | Всплеск |
   * | --- | --- | --- | --- |
   * | 1 сек | 5 запросов | 200 мс | 5 запросов |
   *
   * @param id - ID кампании
   * @returns void
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When campaign is in wrong status (400)
   * @throws {PromotionMutationError} When a 2xx response explicitly reports rejected items (`failed`/`errors`)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami}
   * @example
   * ```typescript
   * await sdk.promotion.pauseCampaign(12345);
   * console.log('Campaign paused successfully');
   * ```
   */
  async pauseCampaign(id: number): Promise<void> {
    const result = await this.client.get('https://advert-api.wildberries.ru/adv/v0/pause', {
      params: { id },
      rateLimitKey: 'promotion.pauseCampaign',
    });
    assertNoMutationFailures(result);
  }

  // ============================================================================
  // Minus Phrases Methods (task-54) - New naming convention
  // ============================================================================

  /**
   * Получить минус-фразы для кампаний
   *
   * Возвращает список минус-фраз по ID кампаний и артикулам WB.
   *
   * **nm_id по типу кампании:**
   * - Type 8 (устаревший): nm_id=0 для всей кампании
   * - Type 9 (актуальный): nm_id = реальный артикул WB
   *
   * Rate limit: 5 requests per second, 200ms interval, burst 10
   *
   * @param request - Запрос с массивом items (max 100)
   * @returns Promise<GetMinusPhrasesResponse>
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1get-minus/post}
   * @example
   * ```typescript
   * const result = await sdk.promotion.getMinusPhrases({
   *   items: [{ advert_id: 123456, nm_id: 789012 }]
   * });
   * console.log(result.items[0].norm_queries); // ['фраза1', 'фраза2']
   * ```
   */
  async getMinusPhrases(request: GetMinusPhrasesRequest): Promise<GetMinusPhrasesResponse> {
    return this.client.post<GetMinusPhrasesResponse>(
      'https://advert-api.wildberries.ru/adv/v0/normquery/get-minus',
      request,
      { rateLimitKey: 'promotion.getMinusPhrases' }
    );
  }

  /**
   * Установить минус-фразы для кампании
   *
   * Устанавливает минус-фразы в кампаниях с ручной ставкой и CPM.
   *
   * **ВАЖНО:** Отправка пустого массива norm_queries УДАЛЯЕТ ВСЕ минус-фразы!
   *
   * **nm_id по типу кампании:**
   * - Type 8: nm_id=0 для настроек всей кампании
   * - Type 9: nm_id = реальный артикул WB
   *
   * Rate limit: 5 requests per second, 200ms interval, burst 10
   *
   * @param request - Запрос (max 1000 norm_queries)
   * @returns Promise<void>
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @throws {PromotionMutationError} When a 2xx response explicitly reports rejected items (`failed`/`errors`)
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1set-minus/post}
   * @example
   * ```typescript
   * // Установить минус-фразы
   * await sdk.promotion.setMinusPhrases({
   *   advert_id: 123456,
   *   nm_id: 789012,
   *   norm_queries: ['нежелательная фраза', 'другая фраза']
   * });
   *
   * // Удалить ВСЕ минус-фразы
   * await sdk.promotion.setMinusPhrases({
   *   advert_id: 123456,
   *   nm_id: 789012,
   *   norm_queries: []  // УДАЛЯЕТ ВСЕ!
   * });
   * ```
   */
  async setMinusPhrases(request: SetMinusPhrasesRequest): Promise<void> {
    const result = await this.client.post(
      'https://advert-api.wildberries.ru/adv/v0/normquery/set-minus',
      request,
      { rateLimitKey: 'promotion.setMinusPhrases' }
    );
    assertNoMutationFailures(result, minusClusterKeys(request));
  }

  // ============================================================================
  // Search Cluster Statistics (task-55) - New naming convention
  // ============================================================================

  /**
   * Получить статистику поисковых кластеров
   *
   * Возвращает статистику по поисковым кластерам за период.
   *
   * Поддерживает кампании cpm и cpc. Для cpc-кампаний поля `views`, `ctr`, `cpm` отсутствуют в ответе.
   *
   * **nm_id по типу кампании:**
   * - Type 8: nm_id=0 для агрегированной статистики
   * - Type 9: nm_id = реальный артикул WB
   *
   * Rate limit: 10 requests per minute, 6 second interval, burst 20
   *
   * @param request - Запрос с периодом и items (max 100)
   * @returns Promise<GetSearchClusterStatsResponse>
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Statistika/paths/~1adv~1v0~1normquery~1stats/post}
   * @example
   * ```typescript
   * const stats = await sdk.promotion.getSearchClusterStats({
   *   from: '2026-02-01',
   *   to: '2026-02-09',
   *   items: [{ advert_id: 123456, nm_id: 789012 }]
   * });
   * // stats.stats[0].stats[0].norm_query = "фраза"
   * // stats.stats[0].stats[0].views = 1949
   * ```
   */
  async getSearchClusterStats(
    request: GetSearchClusterStatsRequest
  ): Promise<GetSearchClusterStatsResponse> {
    return this.client.post<GetSearchClusterStatsResponse>(
      'https://advert-api.wildberries.ru/adv/v0/normquery/stats',
      request,
      { rateLimitKey: 'promotion.getSearchClusterStats' }
    );
  }

  // ============================================================================
  // V1 API Methods with kopecks (bid_kopecks)
  // ============================================================================

  /**
   * Изменение ставок в кампаниях (V1 API с копейками)
   *
   * Меняет ставки карточек товаров по артикулам WB в кампаниях с единой или ручной ставкой.
   * Для кампаний в статусах 4, 9 и 11.
   *
   * **ВАЖНО**: Ставки указываются в КОПЕЙКАХ (bid_kopecks), не в рублях!
   *
   * **Семантика placement** (поле `placement` каждой ставки):
   * - `combined` — поиск и рекомендации вместе (кампании с **единой** ставкой,
   *   `bid_type: unified` / Type 8)
   * - `search` / `recommendations` — одно место размещения (кампании с **ручной**
   *   ставкой, `bid_type: manual` / Type 9)
   *
   * **Идемпотентность**: повторная установка той же ставки не списывает средства
   *   дважды, но каждый вызов всё равно расходует слот rate-limit (300/мин,
   *   интервал 200 мс) — избегайте no-op обновлений.
   *
   * **Ошибки диапазона**: выход ставки за пределы допустимого диапазона возвращает
   *   HTTP 400 с телом `wrong bid value: <received>; min: <floor>` — BaseClient
   *   парсит его в {@link BidOutOfRangeError} (поля `received` / `min` / `max?`),
   *   поэтому канонический минимальный bid доступен сразу, без отдельного запроса
   *   {@link PromotionModule.getBidsRecommendations} (5/мин).
   *
   * Rate limit: 5 requests per second, 200ms interval, burst 5
   *
   * @param data - Request body with bids in kopecks
   * @returns Updated bids
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1api~1advert~1v1~1bids/patch}
   * @example
   * ```typescript
   * const result = await sdk.promotion.updateBids({
   *   bids: [{
   *     advert_id: 12345,
   *     nm_bids: [{
   *       nm_id: 13335157,
   *       bid_kopecks: 250, // = 2.50 RUB
   *       placement: 'recommendations'
   *     }]
   *   }]
   * });
   * ```
   */
  async updateBids(data: UpdateBidsRequest): Promise<UpdateBidsResponse> {
    return this.client.patch<UpdateBidsResponse>(
      'https://advert-api.wildberries.ru/api/advert/v1/bids',
      data,
      { rateLimitKey: 'promotion.updateBids' }
    );
  }

  /**
   * Управление товарами в кампаниях
   *
   * Добавляет и удаляет карточки товаров в кампаниях типа 9.
   * Для кампаний в статусах 4, 9 и 11.
   * Для добавляемых товаров устанавливается текущая минимальная ставка.
   *
   * Rate limit: 1 request per second, 1000ms interval, burst 1
   *
   * @param data - Request body with campaigns and products to add/delete
   * @returns Results of product updates
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1auction~1nms/patch}
   * @example
   * ```typescript
   * const result = await sdk.promotion.updateCampaignProducts({
   *   campaigns: [{
   *     advert_id: 12345,
   *     add_nms: [111, 222],
   *     delete_nms: [333]
   *   }]
   * });
   * ```
   */
  async updateCampaignProducts(
    data: UpdateCampaignProductsRequest
  ): Promise<UpdateCampaignProductsResponse> {
    return this.client.patch<UpdateCampaignProductsResponse>(
      'https://advert-api.wildberries.ru/adv/v0/auction/nms',
      {
        nms: data.campaigns.map((c: CampaignProductsUpdate) => ({
          advert_id: c.advert_id,
          nms: { add: c.add_nms, delete: c.delete_nms },
        })),
      },
      { rateLimitKey: 'promotion.updateCampaignProducts' }
    );
  }

  /**
   * Get Seller Recommendations list (item recommendations in product cards)
   *
   * Returns the current seller-recommendation assignments for product cards
   * (the "Seller Recommendations" block shown in product listings).
   *
   * Lives on the **content-api** domain (Content-category methods), although
   * documented under the promotion tag. Auth: Personal or Service token
   * (Content category). Gating: Jam subscription (Advanced/Premium) OR the
   * "Seller Recommendations in listings" Tariff-Builder option.
   *
   * Rate limit: 100 requests per minute
   *
   * @param data - Optional filter (WB item numbers). The exact filter shape is
   *   INFERRED — verify against the live spec (task-156 AC#9).
   * @returns Recommendation entries per item in `data`; per-item `errors` on partial success (HTTP 200)
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/docs/openapi/work-with-products}
   * @example
   * ```typescript
   * const result = await sdk.promotion.getRecommendationsList({ nmIDs: [12345678] });
   * for (const entry of result.data ?? []) {
   *   console.log(`${entry.nmID}: ${entry.tagsIDs.join(', ')}`);
   * }
   * ```
   */
  async getRecommendationsList(
    data: ListRecommendationsRequest
  ): Promise<ListRecommendationsResponse> {
    return this.client.post<ListRecommendationsResponse>(
      'https://content-api.wildberries.ru/api/content/v1/recommendations/list',
      data,
      { rateLimitKey: 'promotion.getRecommendationsList' }
    );
  }

  /**
   * Set Seller Recommendations (item recommendations in product cards)
   *
   * Sets, updates, or removes seller recommendations for product cards.
   * Send an empty `tagsIDs` array to clear a product's recommendations.
   *
   * PARTIAL SUCCESS: WB returns HTTP **200** even when some items fail — the
   * per-item failures are listed in the `errors` array of the response body
   * (each `{ nmID, error }`). Always inspect `result.errors` instead of relying
   * on the status code.
   *
   * Lives on the **content-api** domain. Auth: Personal or Service token
   * (Content category). Gating: Jam subscription (Advanced/Premium) OR the
   * "Seller Recommendations in listings" Tariff-Builder option.
   *
   * Rate limit: 100 requests per minute
   *
   * @param data - Per-product recommendation assignments
   * @returns Response envelope; `data` is `null`. Check `errors` for partial failures.
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400)
   * @throws {NetworkError} When network request fails or times out
   * @see {@link https://dev.wildberries.ru/docs/openapi/work-with-products}
   * @example
   * ```typescript
   * const result = await sdk.promotion.setRecommendations([
   *   { nmID: 12345678, tagsIDs: [11111111, 22222222] },
   * ]);
   * if (result.errors.length) {
   *   console.warn('Partial failure:', result.errors);
   * }
   * ```
   */
  async setRecommendations(data: SetRecommendationsRequest): Promise<SetRecommendationsResponse> {
    return this.client.post<SetRecommendationsResponse>(
      'https://content-api.wildberries.ru/api/content/v1/recommendations/set',
      data,
      { rateLimitKey: 'promotion.setRecommendations' }
    );
  }

  // ============================================================================
  // V0 Daily Limits - NEW in task-186
  // ============================================================================

  /**
   * Настройки дневных лимитов CPC-кампаний (V0)
   *
   * Метод возвращает текущие настройки дневных лимитов CPC-кампаний —
   * максимальных сумм, которые кампании могут потратить на продвижение за день.
   *
   * **Единицы**: `dailyLimit`, `spentToday` и `requiredLimit` указываются
   * в минорных единицах валюты — 0.01 базовой единицы валюты
   * [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   *
   * Доступен по токенам **Personal** и **Service** (Продвижение).
   *
   * Rate limit: 5 requests per minute, 12s interval, burst 5 (Personal/Service tokens)
   *
   * @param advertIds - ID кампаний (макс. 100); массив объединяется в строку
   *   через запятую, можно передать и готовую строку (`'12346567,987654321'`)
   * @returns Текущие настройки дневных лимитов запрошенных кампаний
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400)
   * @throws {NetworkError} When network request fails or times out
   * @since 4.4.0
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/campaignManagement/operation/getV0DailyLimits}
   * @example
   * ```typescript
   * const result = await sdk.promotion.getV0DailyLimits([12346, 987654321]);
   * for (const advert of result.adverts) {
   *   console.log(advert.advertId, advert.enabled, advert.dailyLimit, advert.valid);
   * }
   * ```
   */
  async getV0DailyLimits(advertIds: number[] | string): Promise<V0GetDailyLimitsResponse> {
    const ids = Array.isArray(advertIds) ? advertIds.join(',') : advertIds;
    return this.client.get<V0GetDailyLimitsResponse>(
      'https://advert-api.wildberries.ru/api/advert/v0/daily-limits',
      {
        params: { advertIds: ids },
        rateLimitKey: 'promotion.getV0DailyLimits',
      }
    );
  }

  /**
   * Установка дневных лимитов CPC-кампаний (V0)
   *
   * Метод включает, обновляет или отключает дневной лимит бюджета кампаний.
   *
   * **Write-метод**: изменяет лимиты реальных кампаний — не вызывать
   * в live-кабинете без явного одобрения пользователя.
   *
   * **Единицы**: `dailyLimit` указывается в минорных единицах валюты —
   * 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   * Минимально допустимая сумма возвращается полем `minDailyLimit` метода
   * {@link PromotionModule.getV1Config}.
   *
   * При `enabled: true` поля `dailyLimit` и `carryOverEnabled` обязательны.
   * Если установленный лимит ниже рекомендованного минимума (`requiredLimit`
   * в ответе), бюджет может расходоваться неравномерно и возможны ошибки
   * в кампании.
   *
   * Доступен по токенам **Personal** и **Service** (Продвижение).
   *
   * Rate limit: 5 requests per minute, 12s interval, burst 5 (Personal/Service tokens)
   *
   * @param data - ID кампаний (1–100) и новые настройки лимита
   * @returns Результат по каждой кампании: `belowMinLimit` и рекомендованный
   *   минимум `requiredLimit` (в минорных единицах валюты)
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400)
   * @throws {NetworkError} When network request fails or times out
   * @since 4.4.0
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/campaignManagement/operation/putV0DailyLimits}
   * @example
   * ```typescript
   * const result = await sdk.promotion.putV0DailyLimits({
   *   advertIds: [1234, 5603],
   *   enabled: true,
   *   dailyLimit: 100000,
   *   carryOverEnabled: true
   * });
   * for (const advert of result.adverts) {
   *   if (advert.belowMinLimit) {
   *     console.warn(`Лимит кампании ${advert.advertId} ниже минимума:`, advert.requiredLimit);
   *   }
   * }
   * ```
   */
  async putV0DailyLimits(data: V0PutDailyLimitsRequest): Promise<V0PutDailyLimitsResponse> {
    return this.client.put<V0PutDailyLimitsResponse>(
      'https://advert-api.wildberries.ru/api/advert/v0/daily-limits',
      data,
      { rateLimitKey: 'promotion.putV0DailyLimits' }
    );
  }

  /**
   * Настройки автобиддера CPC-кампаний (V0)
   *
   * Метод возвращает текущие настройки автобиддера — максимальные ставки за клик
   * (`maxBid`) и диапазоны поисковых позиций (`positionRange`), которые он
   * поддерживает для связок кампания + артикул.
   *
   * **Единицы**: `maxBid` указывается в минорных единицах валюты — 0.01 базовой
   * единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   *
   * **Токены**: Personal, Service и Base-with-secret — токен Base без секрета
   * не подходит.
   *
   * **Предусловие**: автобиддер должен быть активирован для продавца на портале
   * (WB включает его для каждого продавца отдельно) — иначе метод вернёт `403`.
   *
   * Для проверки операции чтения через `isOperationReadonly()` используйте ключ
   * `promotion.getV0Autobid`. Имя метода `promotion.getAutobidSettings` в реестре отсутствует.
   *
   * Rate limit: 5 requests per second, 200ms interval, burst 1 (Personal/Service/Base-with-secret tokens)
   *
   * @param advertIds - ID кампаний через запятую, одной строкой (макс. 100),
   *   напр. `'123456789,9876543231'`
   * @returns Настройки автобиддера по каждой запрошенной связке кампания + артикул
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400)
   * @throws {NetworkError} When network request fails or times out
   * @since 7.1.0
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/campaignManagement/operation/getV0Autobid}
   * @example
   * ```typescript
   * const result = await sdk.promotion.getAutobidSettings('123456789,9876543231');
   * for (const setting of result.settings) {
   *   console.log(setting.advertId, setting.nmId, setting.enabled, setting.maxBid);
   * }
   * ```
   */
  async getAutobidSettings(advertIds: string): Promise<V0GetAutobidResponse> {
    return this.client.get<V0GetAutobidResponse>(
      'https://advert-api.wildberries.ru/api/advert/v0/autobid',
      {
        params: { advertIds },
        rateLimitKey: 'promotion.getV0Autobid',
      }
    );
  }

  /**
   * Настройка автобиддера CPC-кампаний (V0)
   *
   * Метод включает, обновляет или выключает автобиддер для артикулов кампании.
   * Автобиддер автоматически поддерживает заданный диапазон поисковых позиций
   * (`positionRange`), не превышая максимальную ставку за клик (`maxBid`).
   *
   * **Write-метод, влияет на ставки**: автобиддер тратит реальный бюджет кампании —
   * не вызывать в live-кабинете без явного одобрения пользователя.
   *
   * **Статусы кампании**: метод доступен только для кампаний в статусах
   * `4` (готова к запуску), `9` (активна) и `11` (на паузе).
   *
   * **Правила**:
   * - при `enabled: true` поля `positionRange` и `maxBid` обязательны;
   * - при `enabled: false` текущие настройки сохраняются — автобиддер можно
   *   включить повторно;
   * - допустимые диапазоны `positionRange`: `{ from: 1, to: 2 }`,
   *   `{ from: 3, to: 10 }`, `{ from: 11, to: 34 }`;
   * - `maxBid` указывается в минорных единицах валюты — 0.01 базовой единицы
   *   валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances),
   *   должен быть кратным шагу ставки и не превышать максимум — оба значения
   *   возвращаются полями `cpcStep` / `cpcMaxBid` метода
   *   {@link PromotionModule.getV1Config}. Минимальная ставка — ответ метода
   *   {@link PromotionModule.getBidsMinV2} (`type: 'search'`).
   *
   * **Токены**: Personal, Service и Base-with-secret — токен Base без секрета
   * не подходит.
   *
   * **Предусловие**: автобиддер должен быть активирован для продавца на портале
   * (WB включает его для каждого продавца отдельно) — иначе метод вернёт `403`.
   *
   * Для проверки операции записи через `isOperationReadonly()` используйте ключ
   * `promotion.putV0Autobid`. Имя метода `promotion.manageAutobidder` в реестре отсутствует.
   *
   * Rate limit: 1 request per second, 1s interval, burst 1 (Personal/Service/Base-with-secret tokens)
   *
   * @param data - ID кампании и настройки автобиддера по артикулам (минимум 1 элемент)
   * @returns Пустой ответ — WB не возвращает тело при успехе
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400): неверный диапазон
   *   позиций, тело запроса, `nmId`, `maxBid` или ID кампании
   * @throws {NetworkError} When network request fails or times out
   * @since 7.1.0
   * @see {@link https://dev.wildberries.ru/openapi/promotion#tag/campaignManagement/operation/putV0Autobid}
   * @example
   * ```typescript
   * await sdk.promotion.manageAutobidder({
   *   advertId: 123456789,
   *   settings: [{
   *     nmId: 9876543231,
   *     enabled: true,
   *     positionRange: { from: 3, to: 10 },
   *     maxBid: 350
   *   }]
   * });
   * ```
   */
  async manageAutobidder(data: V0PutAutobidRequest): Promise<void> {
    await this.client.put('https://advert-api.wildberries.ru/api/advert/v0/autobid', data, {
      rateLimitKey: 'promotion.putV0Autobid',
    });
  }

  /**
   * Позиции в поисковой выдаче (V0)
   *
   * Метод возвращает позиции товаров в поисковой выдаче за период: медианные
   * позиции с бустом (`posMedian`) и без него (`posNoboostMedian`) и распределение
   * показов по фиксированным диапазонам позиций (`ranges`: `1-2`, `3-10`, `11-34`,
   * `35-50`, `51-100`, `101-300`, `301+`). По одной строке на комбинацию
   * кампания × артикул × дата.
   *
   * `posMedianDiff = posNoboostMedian - posMedian` — насколько позиция без буста
   * ниже позиции с бустом.
   *
   * Поля показов в `ranges` (`views`, `viewsShare`, `viewsNoBoost`) заполняются
   * только для CPM-кампаний (оплата за показы); для CPC-кампаний они отсутствуют.
   * Процентные поля (`clicksShare`, `ctr`, `viewsShare`) приходят числами.
   *
   * **Токены**: только Personal и Service. Токены класса Base (в том числе
   * Base с секретом) не подходят — метод вернёт `403`.
   *
   * Ошибки валидации приходят как 400 `StandardizedBatchError`
   * (`title`, `detail`, `request_id`, `origin`, `status`).
   *
   * Rate limit: 10 requests per minute, 6 second interval, burst 1
   *
   * @param options - Query parameters
   * @param options.advertIds - Campaign IDs, 1–50 values (serialized comma-separated)
   * @param options.nmIds - Optional item IDs filter (serialized comma-separated)
   * @param options.beginDate - Start of the period, `YYYY-MM-DD`
   * @param options.endDate - End of the period, `YYYY-MM-DD`
   * @returns Position rows per campaign × item × date
   * @throws {AuthenticationError} When API key is invalid or the token category is not allowed (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400)
   * @throws {NetworkError} When network request fails or times out
   * @since 7.1.0
   * @see {@link https://dev.wildberries.ru/docs/openapi/promotion#tag/Statistika/paths/~1api~1advert~1v0~1positions/get}
   * @example
   * ```typescript
   * const { rows } = await sdk.promotion.getV0Positions({
   *   advertIds: [1234567],
   *   beginDate: '2026-12-01',
   *   endDate: '2026-12-07',
   * });
   * for (const row of rows) {
   *   console.log(row.date, row.nmId, `с бустом: ${row.posMedian}`, `без буста: ${row.posNoboostMedian}`);
   * }
   * ```
   */
  async getV0Positions(options: GetV0PositionsParams): Promise<V0PositionsResponse> {
    // OpenAPI: style form, explode=false → advertIds=1,2,3 (axios default would send advertIds[]=1&advertIds[]=2)
    const { advertIds, nmIds, ...rest } = options;
    return this.client.get<V0PositionsResponse>(
      'https://advert-api.wildberries.ru/api/advert/v0/positions',
      {
        params: {
          ...rest,
          advertIds: advertIds.join(','),
          ...(nmIds ? { nmIds: nmIds.join(',') } : {}),
        },
        rateLimitKey: 'promotion.getV0Positions',
      }
    );
  }
}

function postPromotionUpload(
  client: BaseClient,
  body: PromotionSupplierTaskRequest,
  method: 'createPromotionsUpload' | 'uploadPromotionProducts'
): Promise<PromotionUploadResponse> {
  // Untyped JavaScript callers can omit the required envelope.
  if (!(body as Partial<PromotionSupplierTaskRequest> | undefined)?.data) {
    throw new TypeError(`${method} requires a request body with data`);
  }
  return client.post<PromotionUploadResponse>(
    'https://dp-calendar-api.wildberries.ru/api/v1/calendar/promotions/upload',
    body,
    { rateLimitKey: 'promotion.postCalendarPromotionsUpload' }
  );
}

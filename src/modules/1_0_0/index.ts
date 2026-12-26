/**
 * Hand-maintained module
 * OpenAPI reference: wildberries_api_doc/99-supplemental.yaml
 * Protected from SDK generator writes.
 *
 * 9.0.0 removed `getAdvFullstats` (GET /adv/v3/fullstats, disabled by WB on 2027-02-08;
 * task-416). Do not regenerate it. Preserve the four remaining supplemental rateLimitKey
 * options when updating this module (task-305).
 */

import { BaseClient } from '../../client/base-client';

/**
 * Supplemental legacy module (based on `wildberries_api_doc/99-supplemental.yaml`).
 *
 * It is not a public `sdk.*` property — none of these methods exist on `sdk.general`.
 * Instantiate it directly with a {@link BaseClient}:
 *
 * ```typescript
 * import { BaseClient } from '../../client/base-client';
 * import { Type100Module } from '../../modules/1_0_0';
 *
 * const legacy = new Type100Module(new BaseClient({ apiKey: process.env.WB_API_KEY! }));
 * ```
 *
 * The `@example` blocks below use this `legacy` binding.
 */
export class Type100Module {
  constructor(private client: BaseClient) {}

  /**
   * Список тегов (v2)
   *
   * Получение списка тегов продавца.
   *
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
  const result = await legacy.getContentTags();
  console.log(result);
   */
  async getContentTags(): Promise<unknown> {
    return this.client.get<unknown>('https://api.wildberries.ru/content/v2/tags', {
      rateLimitKey: '1_0_0.contentTags',
    });
  }

  /**
   * Информация о медиакампании (v1)
   *
   * Получение информации о медиакампании по ID.
   *
   * @param [options] - Query parameters
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
  const result = await legacy.getAdvAdvert({});
  console.log(result);
   */
  async getAdvAdvert(options?: { id: number }): Promise<unknown> {
    return this.client.get<unknown>('https://api.wildberries.ru/adv/v1/advert', {
      params: options,
      rateLimitKey: '1_0_0.advAdvert',
    });
  }

  /**
   * Статистика кампаний (v2 POST)
   *
   * Получение полной статистики по кампаниям (POST метод).
   *
   * @param [data] - Request body data
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
  const result = await legacy.createAdvFullstat({});
  console.log(result);
   */
  async createAdvFullstat(data?: Record<string, never>[]): Promise<unknown> {
    return this.client.post<unknown>('https://api.wildberries.ru/adv/v2/fullstats', data, {
      rateLimitKey: '1_0_0.postAdvFullstats',
    });
  }

  /**
   * Список акций
   *
   * Получение списка доступных акций календаря.
   *
   * @returns Успешно
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @example
  const result = await legacy.getCalendarPromotions();
  console.log(result);
   */
  async getCalendarPromotions(): Promise<unknown> {
    return this.client.get<unknown>('https://api.wildberries.ru/api/v1/calendar/promotions', {
      rateLimitKey: '1_0_0.calendarPromotions',
    });
  }
}

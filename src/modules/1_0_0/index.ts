/**
 * Auto-generated module
 * Generated from: wildberries_api_doc/99-supplemental.yaml
 * DO NOT EDIT MANUALLY - Changes will be overwritten on next generation
 *
 * Hand-maintained exception (task-271): `getAdvFullstats` carries a `@deprecated` JSDoc and a
 * `warnOnce()` call that the generator does not emit. Re-apply them after regenerating this file.
 * Preserve all five supplemental rateLimitKey options when regenerating (task-305).
 */

import { BaseClient } from '../../client/base-client';
import type { ResponseFullStats } from '../../types/promotion.types';
import { warnOnce } from '../../utils/deprecation';

/**
 * Supplemental legacy module (generated from `wildberries_api_doc/99-supplemental.yaml`).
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
   * Статистика кампаний (v3)
   *
   * Получение полной статистики по кампаниям (v3).
   *
   * Rate limit: 3 requests per minute, 20 second interval, burst 1 (own SDK bucket, key
   * `1_0_0.advFullstats`). Wildberries applies one per-seller quota to this endpoint, shared
   * with `sdk.promotion.getAdvFullstats()`.
   * Для токенов класса Base (без секретного ключа) — 1 request per hour.
   *
   * @param options - Query parameters
   * @param options.ids - Campaign IDs, comma-separated (max 50)
   * @param options.beginDate - Start of the period, `YYYY-MM-DD`
   * @param options.endDate - End of the period, `YYYY-MM-DD` (max 31 days per request)
   * @returns Campaign statistics with nested `days` / `boosterStats`
   * @throws {AuthenticationError} When API key is invalid (401/403)
   * @throws {RateLimitError} When rate limit exceeded (429)
   * @throws {ValidationError} When request data is invalid (400/422)
   * @throws {NetworkError} When network request fails or times out
   * @deprecated Wildberries отключает `GET /adv/v3/fullstats` **2027-02-08**.
   * Метод остаётся на месте до этой даты и выводит одно предупреждение о
   * депрекации на процесс. Переходите на `sdk.promotion.getAdvV4Fullstats()`
   * (`GET /api/advert/v4/fullstats`): `ids` (строка) → `advertIds` (массив),
   * вместо вложенной статистики `days[]` — плоские строки с полями `date`,
   * `placement`, `conversionType`.
   * @example
   * ```typescript
   * // Deprecated: use sdk.promotion.getAdvV4Fullstats() before 2027-02-08
  const stats = await legacy.getAdvFullstats({
    ids: '123,456',
    beginDate: '2026-12-01',
    endDate: '2026-12-21',
  });
  console.log(stats);
   * ```
   */
  async getAdvFullstats(options: {
    ids: string;
    beginDate: string;
    endDate: string;
  }): Promise<ResponseFullStats> {
    warnOnce(
      '1_0_0.getAdvFullstats:deprecated',
      'Type100Module.getAdvFullstats (GET /adv/v3/fullstats) is deprecated — WB disables the ' +
        'endpoint on 2027-02-08. Migrate to sdk.promotion.getAdvV4Fullstats().'
    );
    return this.client.get<ResponseFullStats>('https://api.wildberries.ru/adv/v3/fullstats', {
      params: options,
      rateLimitKey: '1_0_0.advFullstats',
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

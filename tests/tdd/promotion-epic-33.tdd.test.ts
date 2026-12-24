/**
 * Regression tests for EPIC 33: Promotion Type Expansion
 *
 * Tests verify: All 62 Swagger schemas have corresponding TypeScript types,
 * no inline anonymous types in method signatures, and type exports are complete.
 *
 * Re-aligned to the current surface (task-294). The RED phase guessed both the type names and
 * the method names; neither guess matches what shipped:
 * - TypeScript types are erased at runtime (a namespace import of promotion.types is an empty
 *   object), so `toHaveProperty('SomeType')` could never pass. "Type X is exported" is now
 *   verified against the declarations in the source text plus a typed object literal.
 * - The guessed names (`PromotionCountResponse`, `AdvConfigResponse`, ...) were never declared.
 *   Where the endpoint has a named type today, the test pins that type:
 *     PromotionCountResponse     -> GetCampaignCountResponse
 *     AdvConfigResponse          -> V2GetConfigResponse   (GET /api/advert/v1/config)
 *     SeacatSaveAdRequest        -> CreateCampaignRequest
 *     AdvBudgetResponse          -> V2BudgetResponse      (POST /api/advert/v2/budget)
 *     CalendarPromotionsResponse -> PromotionsListResponse ({ data?: PromotionsListResponseData })
 * - getBidsMinV2, getAdvBalance, createBudgetDeposit, getAdvUpd, getAdvPayments and
 *   getCalendarPromotions declared their request/response types inline until task-295. They now
 *   use named types (BidsMinRequest / BidsMinResponse, AdvBalanceResponse, BudgetDepositRequest /
 *   BudgetDepositParams, GetAdvUpdParams / AdvUpdItem, GetAdvPaymentsParams / AdvPaymentsResponse,
 *   GetCalendarPromotionsParams / PromotionsListResponse). Those tests pin the named type (its
 *   fields in the source text plus a typed literal) and the endpoint contract: the exact
 *   URL / body / rateLimitKey handed to the client, and the response passed through unchanged.
 * - Removed methods are re-pointed to their successors: getPromotionCount -> getCampaignCount,
 *   getAdvConfig -> getV1Config, createBidsMin -> getBidsMinV2, getAdvBudget -> postV2Budget.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PromotionModule } from '../../src/modules/promotion';
import type { BaseClient } from '../../src/client/base-client';
import type {
  AdvBalanceResponse,
  AdvPaymentItem,
  AdvUpdItem,
  BidsMinRequest,
  BidsMinResponse,
  BudgetDepositParams,
  BudgetDepositRequest,
  CreateCampaignRequest,
  GetAdvPaymentsParams,
  GetAdvUpdParams,
  GetCalendarPromotionsParams,
  GetCampaignCountResponse,
  PromotionItem,
  PromotionsListResponse,
  PromotionsListResponseData,
  ResponseWithReturn,
  V2BudgetAdvert,
  V2BudgetRequest,
  V2BudgetResponse,
  V2GetConfigResponse,
} from '../../src/types/promotion.types';

const TYPES_PATH = resolve(__dirname, '../../src/types/promotion.types.ts');
const typesSource = readFileSync(TYPES_PATH, 'utf8');

const MODULE_PATH = resolve(__dirname, '../../src/modules/promotion/index.ts');
const moduleSource = readFileSync(MODULE_PATH, 'utf8');

/** Names of every `export interface` / `export type` declared in promotion.types.ts. */
const declaredTypeNames: string[] = Array.from(
  typesSource.matchAll(/^export (?:interface|type) (\w+)/gm),
  (match) => match[1]
);

/**
 * Top-level field names of `export interface <name> { ... }` or `export type <name> = { ... }`,
 * read from the source text.
 */
function interfaceFields(name: string): string[] {
  const start = typesSource.search(
    new RegExp(`^export (?:interface ${name}\\b[^{]*|type ${name} = )\\{$`, 'm')
  );
  if (start === -1) {
    throw new Error(`Type ${name} is not declared in src/types/promotion.types.ts`);
  }
  const rest = typesSource.slice(start);
  const body = rest.slice(0, rest.search(/^\}/m));
  return Array.from(body.matchAll(/^ {2}(\w+)\??:/gm), (match) => match[1]);
}

/**
 * Signature of `async <name>(...)` as written in the module source, up to the opening brace of
 * the method body, with line breaks collapsed. An inline object type in the signature cuts the
 * result short, so comparing it with the expected text also proves the signature has none.
 */
function methodSignature(name: string): string {
  const start = moduleSource.indexOf(`  async ${name}(`);
  if (start === -1) {
    throw new Error(`Method ${name} is not declared in src/modules/promotion/index.ts`);
  }
  const end = moduleSource.indexOf(' {\n', start);
  return moduleSource
    .slice(start, end)
    .replace(/\s+/g, ' ')
    .replace(/\( /g, '(')
    .replace(/ \)/g, ')')
    .trim();
}

describe('EPIC 33: Promotion Type Expansion', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let module: PromotionModule;

  beforeEach(() => {
    mockClient = {
      get: vi.fn().mockResolvedValue({}),
      post: vi.fn().mockResolvedValue({}),
      put: vi.fn().mockResolvedValue({}),
      patch: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({}),
    };
    module = new PromotionModule(mockClient as unknown as BaseClient);
  });

  describe('AC #1: All 62 Swagger schemas have TypeScript types', () => {
    it('types file should export at least 62 named types', () => {
      // Count the distinct exported type/interface names declared in the promotion types module
      const exportedNames = new Set(declaredTypeNames);
      expect(exportedNames.size).toBeGreaterThanOrEqual(62);
    });

    it('should export PromotionCount response type (GetCampaignCountResponse)', () => {
      expect(interfaceFields('GetCampaignCountResponse')).toEqual(['adverts', 'all']);
      expect(interfaceFields('CampaignGroup')).toEqual(['type', 'status', 'count', 'advert_list']);

      const response: GetCampaignCountResponse = {
        adverts: [
          {
            type: 9,
            status: 9,
            count: 1,
            advert_list: [{ advertId: 1234567, changeTime: '2026-02-01T10:00:00+03:00' }],
          },
        ],
        all: 1,
      };
      const empty: GetCampaignCountResponse = { adverts: null, all: 0 };

      expect(response.adverts?.[0].advert_list[0].advertId).toBe(1234567);
      expect(response.all).toBe(1);
      expect(empty.adverts).toBeNull();
    });

    it('should export AdvConfig response type (V2GetConfigResponse)', () => {
      expect(interfaceFields('V2GetConfigResponse')).toEqual(
        expect.arrayContaining([
          'currency',
          'currencyCode',
          'cpmStep',
          'cpcStep',
          'minTopUp',
          'minDailyLimit',
        ])
      );

      const config: V2GetConfigResponse = {
        currency: 'RUB',
        currencyCode: 643,
        cpmStep: 100,
        cpcStep: 10,
        minTopUp: 100000,
        minDailyLimit: 100000,
      };

      expect(config.currency).toBe('RUB');
      expect(config.cpmStep).toBe(100);
      expect(config.cpcStep).toBe(10);
    });

    it('should export BidsMin request type (BidsMinRequest)', async () => {
      expect(interfaceFields('BidsMinRequest')).toEqual([
        'advert_id',
        'nm_ids',
        'payment_type',
        'placement_types',
      ]);

      const request: BidsMinRequest = {
        advert_id: 1234567,
        nm_ids: [12345678, 87654321],
        payment_type: 'cpm',
        placement_types: ['search', 'recommendation'],
      };

      await module.getBidsMinV2(request);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/api/advert/v1/bids/min',
        request,
        { rateLimitKey: 'promotion.bidsMinV1' }
      );
    });

    it('should export BidsMin response type (BidsMinResponse)', async () => {
      expect(interfaceFields('BidsMinResponse')).toEqual(['bids']);
      expect(interfaceFields('BidsMinItem')).toEqual(['nm_id', 'bids']);
      expect(interfaceFields('BidsMinPlacementBid')).toEqual(['type', 'value', 'currency']);

      const response: BidsMinResponse = {
        bids: [
          {
            nm_id: 12345678,
            bids: [
              { type: 'search', value: 15000 },
              { type: 'recommendation', value: 12000, currency: 'RUB' },
            ],
          },
        ],
      };
      mockClient.post.mockResolvedValue(response);

      const result = await module.getBidsMinV2({
        advert_id: 1234567,
        nm_ids: [12345678],
        payment_type: 'cpm',
        placement_types: ['search', 'recommendation'],
      });

      expect(result).toEqual(response);
      expect(result.bids[0].bids[0]).toEqual({ type: 'search', value: 15000 });
    });

    it('should export SeacatSaveAd request type (CreateCampaignRequest)', () => {
      expect(interfaceFields('CreateCampaignRequest')).toEqual([
        'name',
        'nms',
        'bid_type',
        'payment_type',
        'placement_types',
      ]);

      const request: CreateCampaignRequest = {
        name: 'My Campaign',
        nms: [12345678, 87654321],
        bid_type: 'manual',
        payment_type: 'cpm',
        placement_types: ['search', 'recommendation'],
      };
      const minimal: CreateCampaignRequest = { name: 'My Campaign', nms: [12345678] };

      expect(request.bid_type).toBe('manual');
      expect(request.placement_types).toEqual(['search', 'recommendation']);
      expect(minimal.nms).toEqual([12345678]);
    });

    it('should export AdvBalance response type (AdvBalanceResponse)', async () => {
      expect(interfaceFields('AdvBalanceResponse')).toEqual([
        'balance',
        'net',
        'bonus',
        'currency',
        'cashbacks',
      ]);
      expect(interfaceFields('AdvBalanceCashback')).toEqual(['sum', 'percent', 'expiration_date']);

      const response: AdvBalanceResponse = {
        balance: 11083,
        net: 0,
        bonus: 15187,
        currency: 'RUB',
        cashbacks: [{ sum: 1000, percent: 5, expiration_date: '2026-03-01T00:00:00Z' }],
      };
      mockClient.get.mockResolvedValue(response);

      const result = await module.getAdvBalance();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v1/balance',
        { rateLimitKey: 'promotion.advBalance' }
      );
      expect(result).toEqual(response);
      expect(result.cashbacks?.[0].percent).toBe(5);
    });

    it('should export AdvBudget response type (V2BudgetResponse)', () => {
      expect(interfaceFields('V2BudgetRequest')).toEqual(['advertIds']);
      expect(interfaceFields('V2BudgetResponse')).toEqual(['adverts']);
      expect(interfaceFields('V2BudgetAdvert')).toEqual(['advertId', 'currency', 'total']);

      const request: V2BudgetRequest = { advertIds: [1234567, 7654321] };
      const advert: V2BudgetAdvert = { advertId: 1234567, currency: 'RUB', total: 5000 };
      // a campaign the seller has no access to comes back as null in its position
      const response: V2BudgetResponse = { adverts: [advert, null] };

      expect(request.advertIds).toHaveLength(2);
      expect(response.adverts[0]).toEqual({ advertId: 1234567, currency: 'RUB', total: 5000 });
      expect(response.adverts[1]).toBeNull();
    });

    it('should export BudgetDeposit request types (BudgetDepositRequest, BudgetDepositParams)', async () => {
      expect(interfaceFields('BudgetDepositRequest')).toEqual([
        'sum',
        'cashback_sum',
        'cashback_percent',
        'type',
        'return',
      ]);
      expect(interfaceFields('BudgetDepositParams')).toEqual(['id']);

      const request: BudgetDepositRequest = {
        sum: 5000,
        cashback_sum: 500,
        cashback_percent: 10,
        type: 1,
        return: true,
      };
      const params: BudgetDepositParams = { id: 1234567 };
      const response: ResponseWithReturn = { total: 10500, currency: 'RUB' };
      mockClient.post.mockResolvedValue(response);

      const result = await module.createBudgetDeposit(request, params);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v1/budget/deposit',
        request,
        { params: { id: 1234567 }, rateLimitKey: 'promotion.postAdvBudgetDeposit' }
      );
      // the response side of this endpoint had a named type before task-295
      expect(interfaceFields('ResponseWithReturn')).toEqual(['total', 'currency']);
      expect(result).toEqual({ total: 10500, currency: 'RUB' });
    });

    it('should export AdvUpd types (GetAdvUpdParams, AdvUpdItem)', async () => {
      expect(interfaceFields('GetAdvUpdParams')).toEqual(['from', 'to']);
      expect(interfaceFields('AdvUpdItem')).toEqual([
        'updNum',
        'updTime',
        'updSum',
        'advertId',
        'campName',
        'advertType',
        'paymentType',
        'advertStatus',
      ]);

      const params: GetAdvUpdParams = { from: '2026-02-01', to: '2026-02-09' };
      const response: AdvUpdItem[] = [
        {
          updNum: 0,
          updTime: '2026-02-01T10:00:00+03:00',
          updSum: 24,
          advertId: 1234567,
          campName: 'My Campaign',
          advertType: 9,
          paymentType: 'Баланс',
          advertStatus: 9,
        },
      ];
      mockClient.get.mockResolvedValue(response);

      const result = await module.getAdvUpd(params);

      expect(mockClient.get).toHaveBeenCalledWith('https://advert-api.wildberries.ru/adv/v1/upd', {
        params: { from: '2026-02-01', to: '2026-02-09' },
        rateLimitKey: 'promotion.advUpd',
      });
      expect(result).toEqual(response);
      expect(result[0].updSum).toBe(24);
    });

    it('should export AdvPayments types (GetAdvPaymentsParams, AdvPaymentItem)', async () => {
      expect(interfaceFields('GetAdvPaymentsParams')).toEqual(['from', 'to']);
      expect(interfaceFields('AdvPaymentItem')).toEqual([
        'id',
        'date',
        'sum',
        'type',
        'statusId',
        'cardStatus',
        'currency',
      ]);

      const params: GetAdvPaymentsParams = { from: '2026-02-01', to: '2026-02-09' };
      const response: AdvPaymentItem[] = [
        {
          id: 3713,
          date: '2026-02-01T10:00:00+03:00',
          sum: 500,
          type: 0,
          statusId: 1,
          cardStatus: 'success',
          currency: 'RUB',
        },
      ];
      mockClient.get.mockResolvedValue(response);

      const result = await module.getAdvPayments(params);

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://advert-api.wildberries.ru/adv/v1/payments',
        {
          params: { from: '2026-02-01', to: '2026-02-09' },
          rateLimitKey: 'promotion.advPayments',
        }
      );
      expect(result).toEqual(response);
      if (!Array.isArray(result)) throw new Error('Expected payment history');
      expect(result[0].cardStatus).toBe('success');
    });

    it('should export CalendarPromotions response type (PromotionsListResponse)', async () => {
      expect(interfaceFields('GetCalendarPromotionsParams')).toEqual([
        'startDateTime',
        'endDateTime',
        'allPromo',
        'limit',
        'offset',
      ]);
      // WB wraps the list in `data`; PromotionsListResponseData is the content of that field
      expect(interfaceFields('PromotionsListResponse')).toEqual(['data']);
      expect(interfaceFields('PromotionsListResponseData')).toEqual(['promotions']);
      expect(interfaceFields('PromotionItem')).toEqual([
        'id',
        'name',
        'startDateTime',
        'endDateTime',
        'type',
      ]);

      const promotion: PromotionItem = {
        id: 123,
        name: 'Скидки',
        startDateTime: '2026-02-01T00:00:00Z',
        endDateTime: '2026-02-09T23:59:59Z',
        type: 'auto',
      };
      const data: PromotionsListResponseData = { promotions: [promotion] };
      const response: PromotionsListResponse = { data };
      const params: GetCalendarPromotionsParams = {
        startDateTime: '2026-02-01T00:00:00Z',
        endDateTime: '2026-02-09T23:59:59Z',
        allPromo: false,
      };
      mockClient.get.mockResolvedValue(response);

      const result = await module.getCalendarPromotions(params);

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://dp-calendar-api.wildberries.ru/api/v1/calendar/promotions',
        { params, rateLimitKey: 'promotion.calendarPromotions' }
      );
      expect(result).toEqual(response);
      // typed access: the result was `unknown` before task-295
      expect(result.data?.promotions[0].id).toBe(123);
      expect(result.data?.promotions[0].type).toBe('auto');
    });
  });

  describe('AC #2: No inline anonymous types in method signatures', () => {
    it('getCampaignCount should return a named type not inline object', () => {
      expect(typeof module.getCampaignCount).toBe('function');
      expect(moduleSource).toContain(
        'async getCampaignCount(): Promise<GetCampaignCountResponse> {'
      );
    });

    it('getV1Config should return a named type not inline object', () => {
      expect(typeof module.getV1Config).toBe('function');
      expect(moduleSource).toContain('async getV1Config(): Promise<V2GetConfigResponse> {');
    });

    it('getBidsMinV2 is the min-bids method (successor of createBidsMin)', () => {
      expect(typeof module.getBidsMinV2).toBe('function');
      expect((module as unknown as Record<string, unknown>).createBidsMin).toBeUndefined();
    });

    it('getBidsMinV2 should accept and return named types', () => {
      expect(methodSignature('getBidsMinV2')).toBe(
        'async getBidsMinV2(data: BidsMinRequest): Promise<BidsMinResponse>'
      );
    });

    it('getAdvBalance should return a named type not inline object', () => {
      expect(typeof module.getAdvBalance).toBe('function');
      expect(methodSignature('getAdvBalance')).toBe(
        'async getAdvBalance(): Promise<AdvBalanceResponse>'
      );
    });

    it('createBudgetDeposit should accept and return named types', () => {
      expect(typeof module.createBudgetDeposit).toBe('function');
      expect(methodSignature('createBudgetDeposit')).toBe(
        'async createBudgetDeposit(data: BudgetDepositRequest, options?: BudgetDepositParams): Promise<ResponseWithReturn>'
      );
    });

    it('postV2Budget should accept and return named types', () => {
      expect(typeof module.postV2Budget).toBe('function');
      expect(moduleSource).toContain(
        'async postV2Budget(data: V2BudgetRequest): Promise<V2BudgetResponse> {'
      );
    });

    it('getAdvUpd should accept and return named types', () => {
      expect(typeof module.getAdvUpd).toBe('function');
      expect(methodSignature('getAdvUpd')).toBe(
        'async getAdvUpd(options?: GetAdvUpdParams): Promise<AdvUpdItem[]>'
      );
    });

    it('getAdvPayments should accept and return named types', () => {
      expect(typeof module.getAdvPayments).toBe('function');
      expect(methodSignature('getAdvPayments')).toBe(
        'async getAdvPayments(options?: GetAdvPaymentsParams): Promise<AdvPaymentsResponse>'
      );
    });

    it('getCalendarPromotions should accept and return named types (was Promise<unknown>)', () => {
      expect(typeof module.getCalendarPromotions).toBe('function');
      expect(methodSignature('getCalendarPromotions')).toBe(
        'async getCalendarPromotions(options?: GetCalendarPromotionsParams): Promise<PromotionsListResponse>'
      );
    });

    it('uses named object types and concrete results on every promotion method', () => {
      const source = ts.createSourceFile(MODULE_PATH, moduleSource, ts.ScriptTarget.Latest);
      const promotion = source.statements
        .filter(ts.isClassDeclaration)
        .find((declaration) => declaration.name?.text === 'PromotionModule');
      const methods = promotion!.members.filter(ts.isMethodDeclaration);
      expect(methods.length).toBeGreaterThan(0);
      for (const method of methods) {
        const name = method.name.getText(source);
        function checkType(node: ts.Node) {
          expect(ts.isTypeLiteralNode(node), name).toBe(false);
          expect(node.kind, name).not.toBe(ts.SyntaxKind.UnknownKeyword);
          expect(node.kind, name).not.toBe(ts.SyntaxKind.AnyKeyword);
          ts.forEachChild(node, checkType);
        }
        method.parameters.forEach((parameter) => {
          checkType(parameter.type!);
        });
        checkType(method.type!);
      }
    });
  });
});

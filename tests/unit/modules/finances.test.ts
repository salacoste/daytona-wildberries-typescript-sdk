/**
 * Unit tests for FinancesModule
 *
 * Tests the FinancesModule class with mocked BaseClient to verify:
 * - Method signatures and return types
 * - Correct delegation to BaseClient
 * - Parameter passing and URL construction
 * - Rate limit key assignment
 * - Type safety and error handling
 *
 * @see {@link ../../../src/modules/finances/index FinancesModule}
 */

import { describe, it, expect, expectTypeOf, vi, beforeEach, afterEach } from 'vitest';
import { FinancesModule } from '../../../src/modules/finances';
import type { BaseClient } from '../../../src/client/base-client';
import { AuthenticationError } from '../../../src/errors/auth-error';
import { RateLimitError } from '../../../src/errors/rate-limit-error';
import { ValidationError } from '../../../src/errors/validation-error';
import { parseMoneyAmount } from '../../../src/utils/parseMoneyAmount';
import type {
  SalesReportDetailedField,
  SalesReportDetailedItem,
  SalesReportListItem,
} from '../../../src/types/finances.types';

describe('FinancesModule', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  let module: FinancesModule;

  beforeEach(() => {
    mockClient = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    };

    module = new FinancesModule(mockClient as unknown as BaseClient);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ──────────────────────────────────────────────────
  // Test Fixtures
  // ──────────────────────────────────────────────────

  const mockAccountBalanceResponse = {
    currency: 'RUB',
    current: 150000.5,
    for_withdraw: 120000.0,
  };

  const mockGetCategoriesResponse = {
    data: {
      categories: [
        { name: 'acts', title: 'Акты' },
        { name: 'invoices', title: 'Счета-фактуры' },
      ],
    },
  };

  const mockGetListResponse = {
    data: {
      documents: [
        {
          serviceName: 'act-2024-01',
          name: 'Акт за январь 2024',
          category: 'Акты',
          extensions: ['pdf', 'xlsx'],
          creationTime: '2024-02-01T00:00:00Z',
          viewed: false,
        },
      ],
    },
  };

  const mockGetDocResponse = {
    data: {
      fileName: 'act-2024-01.pdf',
      extension: 'pdf',
      document: 'base64encodedcontent==',
    },
  };

  const mockGetDocsResponse = {
    data: {
      fileName: 'documents-archive.zip',
      extension: 'zip',
      document: 'base64encodedarchive==',
    },
  };

  // ──────────────────────────────────────────────────
  // getAccountBalance()
  // ──────────────────────────────────────────────────

  describe('getAccountBalance()', () => {
    it('should call BaseClient.get with correct URL', async () => {
      mockClient.get.mockResolvedValue(mockAccountBalanceResponse);

      await module.getAccountBalance();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/v1/account/balance',
        expect.any(Object)
      );
      expect(mockClient.get).toHaveBeenCalledTimes(1);
    });

    it('should use GET method', async () => {
      mockClient.get.mockResolvedValue(mockAccountBalanceResponse);

      await module.getAccountBalance();

      expect(mockClient.get).toHaveBeenCalled();
      expect(mockClient.post).not.toHaveBeenCalled();
    });

    it('should pass rateLimitKey finances.accountBalance', async () => {
      mockClient.get.mockResolvedValue(mockAccountBalanceResponse);

      await module.getAccountBalance();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/v1/account/balance',
        expect.objectContaining({ rateLimitKey: 'finances.accountBalance' })
      );
    });

    it('should return AccountBalanceResponse shape', async () => {
      mockClient.get.mockResolvedValue(mockAccountBalanceResponse);

      const result = await module.getAccountBalance();

      expect(result).toEqual(mockAccountBalanceResponse);
      expect(result.currency).toBe('RUB');
      expect(result.current).toBe(150000.5);
      expect(result.for_withdraw).toBe(120000.0);
    });

    it('should propagate AuthenticationError (401)', async () => {
      const error = new AuthenticationError('Invalid API key');
      mockClient.get.mockRejectedValue(error);

      await expect(module.getAccountBalance()).rejects.toThrow(AuthenticationError);
      await expect(module.getAccountBalance()).rejects.toThrow('Invalid API key');
    });

    it('should propagate RateLimitError (429)', async () => {
      const error = new RateLimitError('Rate limit exceeded', 60000);
      mockClient.get.mockRejectedValue(error);

      await expect(module.getAccountBalance()).rejects.toThrow(RateLimitError);
    });
  });

  // ──────────────────────────────────────────────────
  // getDocumentsCategories()
  // ──────────────────────────────────────────────────

  describe('getDocumentsCategories()', () => {
    it('should call BaseClient.get with correct URL', async () => {
      mockClient.get.mockResolvedValue(mockGetCategoriesResponse);

      await module.getDocumentsCategories();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://documents-api.wildberries.ru/api/v1/documents/categories',
        expect.any(Object)
      );
      expect(mockClient.get).toHaveBeenCalledTimes(1);
    });

    it('should use GET method', async () => {
      mockClient.get.mockResolvedValue(mockGetCategoriesResponse);

      await module.getDocumentsCategories();

      expect(mockClient.get).toHaveBeenCalled();
      expect(mockClient.post).not.toHaveBeenCalled();
    });

    it('should forward locale param', async () => {
      mockClient.get.mockResolvedValue(mockGetCategoriesResponse);

      await module.getDocumentsCategories({ locale: 'ru' });

      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          params: expect.objectContaining({ locale: 'ru' }),
        })
      );
    });

    it('should work without parameters', async () => {
      mockClient.get.mockResolvedValue(mockGetCategoriesResponse);

      await module.getDocumentsCategories();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://documents-api.wildberries.ru/api/v1/documents/categories',
        expect.objectContaining({
          params: undefined,
          rateLimitKey: 'finances.documentsCategories',
        })
      );
    });

    it('should pass rateLimitKey finances.documentsCategories', async () => {
      mockClient.get.mockResolvedValue(mockGetCategoriesResponse);

      await module.getDocumentsCategories();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://documents-api.wildberries.ru/api/v1/documents/categories',
        expect.objectContaining({ rateLimitKey: 'finances.documentsCategories' })
      );
    });

    it('should return GetCategories shape', async () => {
      mockClient.get.mockResolvedValue(mockGetCategoriesResponse);

      const result = await module.getDocumentsCategories();

      expect(result).toEqual(mockGetCategoriesResponse);
      expect(result.data?.categories).toHaveLength(2);
      expect(result.data?.categories?.[0].name).toBe('acts');
      expect(result.data?.categories?.[0].title).toBe('Акты');
    });

    it('should propagate AuthenticationError (401)', async () => {
      const error = new AuthenticationError('Invalid API key');
      mockClient.get.mockRejectedValue(error);

      await expect(module.getDocumentsCategories()).rejects.toThrow(AuthenticationError);
    });

    it('should propagate RateLimitError (429)', async () => {
      const error = new RateLimitError('Rate limit exceeded', 10000);
      mockClient.get.mockRejectedValue(error);

      await expect(module.getDocumentsCategories()).rejects.toThrow(RateLimitError);
    });
  });

  // ──────────────────────────────────────────────────
  // getDocumentsList()
  // ──────────────────────────────────────────────────

  describe('getDocumentsList()', () => {
    it('should call BaseClient.get with correct URL', async () => {
      mockClient.get.mockResolvedValue(mockGetListResponse);

      await module.getDocumentsList();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://documents-api.wildberries.ru/api/v1/documents/list',
        expect.any(Object)
      );
      expect(mockClient.get).toHaveBeenCalledTimes(1);
    });

    it('should use GET method', async () => {
      mockClient.get.mockResolvedValue(mockGetListResponse);

      await module.getDocumentsList();

      expect(mockClient.get).toHaveBeenCalled();
      expect(mockClient.post).not.toHaveBeenCalled();
    });

    it('should forward all params', async () => {
      mockClient.get.mockResolvedValue(mockGetListResponse);

      const params = {
        locale: 'ru' as const,
        beginTime: '2024-01-01T00:00:00Z',
        endTime: '2024-12-31T23:59:59Z',
        sort: 'date' as const,
        order: 'desc' as const,
        category: 'acts',
        serviceName: 'act-2024-01',
        limit: 20,
        offset: 0,
      };

      await module.getDocumentsList(params);

      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          params: expect.objectContaining(params),
        })
      );
    });

    it('should work without parameters', async () => {
      mockClient.get.mockResolvedValue(mockGetListResponse);

      await module.getDocumentsList();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://documents-api.wildberries.ru/api/v1/documents/list',
        expect.objectContaining({
          params: undefined,
          rateLimitKey: 'finances.documentsList',
        })
      );
    });

    it('should pass rateLimitKey finances.documentsList', async () => {
      mockClient.get.mockResolvedValue(mockGetListResponse);

      await module.getDocumentsList();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://documents-api.wildberries.ru/api/v1/documents/list',
        expect.objectContaining({ rateLimitKey: 'finances.documentsList' })
      );
    });

    it('should return GetList shape', async () => {
      mockClient.get.mockResolvedValue(mockGetListResponse);

      const result = await module.getDocumentsList();

      expect(result).toEqual(mockGetListResponse);
      expect(result.data?.documents).toHaveLength(1);
      expect(result.data?.documents?.[0].serviceName).toBe('act-2024-01');
      expect(result.data?.documents?.[0].extensions).toContain('pdf');
    });

    it('should propagate AuthenticationError (401)', async () => {
      const error = new AuthenticationError('Invalid API key');
      mockClient.get.mockRejectedValue(error);

      await expect(module.getDocumentsList()).rejects.toThrow(AuthenticationError);
    });

    it('should propagate RateLimitError (429)', async () => {
      const error = new RateLimitError('Rate limit exceeded', 10000);
      mockClient.get.mockRejectedValue(error);

      await expect(module.getDocumentsList()).rejects.toThrow(RateLimitError);
    });

    it('should propagate ValidationError (400)', async () => {
      const error = new ValidationError('Invalid date range', {
        beginTime: 'Must be a valid ISO date',
      });
      mockClient.get.mockRejectedValue(error);

      await expect(module.getDocumentsList()).rejects.toThrow(ValidationError);
    });
  });

  // ──────────────────────────────────────────────────
  // getDocumentsDownload()
  // ──────────────────────────────────────────────────

  describe('getDocumentsDownload()', () => {
    const downloadParams = { serviceName: 'act-2024-01', extension: 'pdf' };

    it('should call BaseClient.get with correct URL', async () => {
      mockClient.get.mockResolvedValue(mockGetDocResponse);

      await module.getDocumentsDownload(downloadParams);

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://documents-api.wildberries.ru/api/v1/documents/download',
        expect.any(Object)
      );
      expect(mockClient.get).toHaveBeenCalledTimes(1);
    });

    it('should use GET method', async () => {
      mockClient.get.mockResolvedValue(mockGetDocResponse);

      await module.getDocumentsDownload(downloadParams);

      expect(mockClient.get).toHaveBeenCalled();
      expect(mockClient.post).not.toHaveBeenCalled();
    });

    it('should forward serviceName and extension params', async () => {
      mockClient.get.mockResolvedValue(mockGetDocResponse);

      await module.getDocumentsDownload(downloadParams);

      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          params: expect.objectContaining({
            serviceName: 'act-2024-01',
            extension: 'pdf',
          }),
        })
      );
    });

    it('should pass rateLimitKey finances.documentsDownload', async () => {
      mockClient.get.mockResolvedValue(mockGetDocResponse);

      await module.getDocumentsDownload(downloadParams);

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://documents-api.wildberries.ru/api/v1/documents/download',
        expect.objectContaining({ rateLimitKey: 'finances.documentsDownload' })
      );
    });

    it('should return GetDoc shape', async () => {
      mockClient.get.mockResolvedValue(mockGetDocResponse);

      const result = await module.getDocumentsDownload(downloadParams);

      expect(result).toEqual(mockGetDocResponse);
      expect(result.data?.fileName).toBe('act-2024-01.pdf');
      expect(result.data?.extension).toBe('pdf');
      expect(result.data?.document).toBe('base64encodedcontent==');
    });

    it('should propagate AuthenticationError (401)', async () => {
      const error = new AuthenticationError('Invalid API key');
      mockClient.get.mockRejectedValue(error);

      await expect(module.getDocumentsDownload(downloadParams)).rejects.toThrow(
        AuthenticationError
      );
    });

    it('should propagate RateLimitError (429)', async () => {
      const error = new RateLimitError('Rate limit exceeded', 10000);
      mockClient.get.mockRejectedValue(error);

      await expect(module.getDocumentsDownload(downloadParams)).rejects.toThrow(RateLimitError);
    });

    it('should propagate ValidationError (400)', async () => {
      const error = new ValidationError('Document not found', {
        serviceName: 'Invalid service name',
      });
      mockClient.get.mockRejectedValue(error);

      await expect(module.getDocumentsDownload(downloadParams)).rejects.toThrow(ValidationError);
      await expect(module.getDocumentsDownload(downloadParams)).rejects.toThrow(
        'Document not found'
      );
    });
  });

  // ──────────────────────────────────────────────────
  // createDownloadAll()
  // ──────────────────────────────────────────────────

  describe('createDownloadAll()', () => {
    const requestBody = {
      params: [
        { extension: 'pdf', serviceName: 'act-2024-01' },
        { extension: 'xlsx', serviceName: 'invoice-2024-01' },
      ],
    };

    it('should call BaseClient.post with correct URL', async () => {
      mockClient.post.mockResolvedValue(mockGetDocsResponse);

      await module.createDownloadAll(requestBody);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://documents-api.wildberries.ru/api/v1/documents/download/all',
        expect.anything(),
        expect.any(Object)
      );
      expect(mockClient.post).toHaveBeenCalledTimes(1);
    });

    it('should use POST method', async () => {
      mockClient.post.mockResolvedValue(mockGetDocsResponse);

      await module.createDownloadAll(requestBody);

      expect(mockClient.post).toHaveBeenCalled();
      expect(mockClient.get).not.toHaveBeenCalled();
    });

    it('should pass request body', async () => {
      mockClient.post.mockResolvedValue(mockGetDocsResponse);

      await module.createDownloadAll(requestBody);

      expect(mockClient.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          params: expect.arrayContaining([
            expect.objectContaining({ extension: 'pdf', serviceName: 'act-2024-01' }),
            expect.objectContaining({ extension: 'xlsx', serviceName: 'invoice-2024-01' }),
          ]),
        }),
        expect.any(Object)
      );
    });

    it('should pass rateLimitKey finances.createDownloadAll', async () => {
      mockClient.post.mockResolvedValue(mockGetDocsResponse);

      await module.createDownloadAll(requestBody);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://documents-api.wildberries.ru/api/v1/documents/download/all',
        expect.anything(),
        expect.objectContaining({ rateLimitKey: 'finances.createDownloadAll' })
      );
    });

    it('should work with undefined body', async () => {
      mockClient.post.mockResolvedValue(mockGetDocsResponse);

      await module.createDownloadAll();

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://documents-api.wildberries.ru/api/v1/documents/download/all',
        undefined,
        { rateLimitKey: 'finances.createDownloadAll' }
      );
    });

    it('should return GetDocs shape', async () => {
      mockClient.post.mockResolvedValue(mockGetDocsResponse);

      const result = await module.createDownloadAll(requestBody);

      expect(result).toEqual(mockGetDocsResponse);
      expect(result.data?.fileName).toBe('documents-archive.zip');
      expect(result.data?.extension).toBe('zip');
      expect(result.data?.document).toBe('base64encodedarchive==');
    });

    it('should propagate AuthenticationError (401)', async () => {
      const error = new AuthenticationError('Invalid API key');
      mockClient.post.mockRejectedValue(error);

      await expect(module.createDownloadAll(requestBody)).rejects.toThrow(AuthenticationError);
    });

    it('should propagate RateLimitError (429)', async () => {
      const error = new RateLimitError('Rate limit exceeded', 300000);
      mockClient.post.mockRejectedValue(error);

      await expect(module.createDownloadAll(requestBody)).rejects.toThrow(RateLimitError);
    });

    it('should propagate ValidationError (400)', async () => {
      const error = new ValidationError('Invalid request body', {
        params: 'Must contain at least one document',
      });
      mockClient.post.mockRejectedValue(error);

      await expect(module.createDownloadAll(requestBody)).rejects.toThrow(ValidationError);
      await expect(module.createDownloadAll(requestBody)).rejects.toThrow('Invalid request body');
    });
  });

  // ──────────────────────────────────────────────────
  // v1 Sales Reports (since v3.7.0) — regression tests
  // Replaces deprecated v5 method, uses POST + camelCase + string money amounts
  // ──────────────────────────────────────────────────

  describe('getSalesReportsList() (v1)', () => {
    it('should POST to finance-api with correct URL, body, and rateLimitKey', async () => {
      const mockResponse = [
        {
          reportId: 307401554,
          sellerFinanceName: 'ИП Кружинин В. Р.',
          currency: 'RUB',
          forPaySum: '183.79',
          retailAmountSum: '258',
        },
      ];
      mockClient.post.mockResolvedValue(mockResponse);

      const result = await module.getSalesReportsList({
        dateFrom: '2026-03-17',
        dateTo: '2026-03-20',
        limit: 100,
        period: 'weekly',
      });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/sales-reports/list',
        expect.objectContaining({
          dateFrom: '2026-03-17',
          dateTo: '2026-03-20',
          limit: 100,
          period: 'weekly',
        }),
        { rateLimitKey: 'finances.salesReportsList' }
      );
      expect(result[0].forPaySum).toBe('183.79');
      expect(typeof result[0].forPaySum).toBe('string');
    });

    it('passes agencyVatSum through and reads a row without it as undefined / 0 (task-425)', async () => {
      mockClient.post.mockResolvedValue([{ reportId: 1, agencyVatSum: '12.34' }, { reportId: 2 }]);

      const result = await module.getSalesReportsList({
        dateFrom: '2027-01-01',
        dateTo: '2027-01-03',
        period: 'weekly',
      });

      expect(result[0].agencyVatSum).toBe('12.34');
      expect(parseMoneyAmount(result[0].agencyVatSum)).toBe(12.34);
      expect(result[1].agencyVatSum).toBeUndefined();
      expect(parseMoneyAmount(result[1].agencyVatSum)).toBe(0);
    });
  });

  describe('getSalesReportsDetailed() (v1)', () => {
    it('should POST to finance-api with fields array and preserve string money amounts', async () => {
      const mockResponse = [
        {
          reportId: 1234567,
          rrdId: 1232610467,
          nmId: 1234567,
          vendorCode: 'MAB123',
          forPay: '376.99',
          retailAmount: '367',
          paidStorage: '12647.29',
          buyerTaxRegistrationReasonCode: '770101001',
          utdUcdNumber: 'UPD-2026-0001',
          utdUcdDate: '2026-10-11',
        },
      ];
      mockClient.post.mockResolvedValue(mockResponse);

      const result = await module.getSalesReportsDetailed({
        dateFrom: '2026-03-17',
        dateTo: '2026-03-20',
        limit: 100000,
        rrdId: 0,
        period: 'daily',
        fields: ['rrdId', 'nmId', 'forPay'],
      });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/sales-reports/detailed',
        expect.objectContaining({
          fields: ['rrdId', 'nmId', 'forPay'],
        }),
        { rateLimitKey: 'finances.salesReportsDetailed' }
      );
      expect(result[0].forPay).toBe('376.99');
      expect(result[0].paidStorage).toBe('12647.29');
      expect(result[0].buyerTaxRegistrationReasonCode).toBe('770101001');
      expect(result[0].utdUcdNumber).toBe('UPD-2026-0001');
      expect(result[0].utdUcdDate).toBe('2026-10-11');
      expect(typeof result[0].forPay).toBe('string');
    });

    it('selects agencyVatAmount via fields without a cast and passes it through (task-425)', async () => {
      mockClient.post.mockResolvedValue([{ rrdId: 1, agencyVatAmount: '5.5' }, { rrdId: 2 }]);

      const result = await module.getSalesReportsDetailed({
        dateFrom: '2027-01-01',
        dateTo: '2027-01-03',
        fields: ['rrdId', 'agencyVatAmount'],
      });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/sales-reports/detailed',
        expect.objectContaining({ fields: ['rrdId', 'agencyVatAmount'] }),
        { rateLimitKey: 'finances.salesReportsDetailed' }
      );
      expect(result[0].agencyVatAmount).toBe('5.5');
      expect(parseMoneyAmount(result[0].agencyVatAmount)).toBe(5.5);
      expect(result[1].agencyVatAmount).toBeUndefined();
      expect(parseMoneyAmount(result[1].agencyVatAmount)).toBe(0);
    });
  });

  describe('getSalesReportsDetailedByReportId() (v1)', () => {
    it('should interpolate reportId into URL and accept number/bigint/string', async () => {
      mockClient.post.mockResolvedValue([]);

      // Typical number reportId — default body is {} (not undefined) since WB requires a body
      await module.getSalesReportsDetailedByReportId(307401554);
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/sales-reports/detailed/307401554',
        {},
        { rateLimitKey: 'finances.salesReportsDetailedByReportId' }
      );

      // String reportId (BigInt-safe for daily reports)
      await module.getSalesReportsDetailedByReportId('9007199254740993', {
        fields: ['rrdId', 'nmId'],
      });
      expect(mockClient.post).toHaveBeenLastCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/sales-reports/detailed/9007199254740993',
        expect.objectContaining({ fields: ['rrdId', 'nmId'] }),
        { rateLimitKey: 'finances.salesReportsDetailedByReportId' }
      );

      // bigint reportId — default body {}
      await module.getSalesReportsDetailedByReportId(9007199254740993n);
      expect(mockClient.post).toHaveBeenLastCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/sales-reports/detailed/9007199254740993',
        {},
        { rateLimitKey: 'finances.salesReportsDetailedByReportId' }
      );
    });

    it('selects agencyVatAmount via fields and passes it through (task-425)', async () => {
      mockClient.post.mockResolvedValue([{ agencyVatAmount: '7.25' }]);

      const result = await module.getSalesReportsDetailedByReportId(307401554, {
        fields: ['agencyVatAmount'],
      });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/sales-reports/detailed/307401554',
        expect.objectContaining({ fields: ['agencyVatAmount'] }),
        { rateLimitKey: 'finances.salesReportsDetailedByReportId' }
      );
      expect(result[0].agencyVatAmount).toBe('7.25');
      expect(parseMoneyAmount(result[0].agencyVatAmount)).toBe(7.25);
    });
  });

  // ──────────────────────────────────────────────────
  // v1 Acquiring Reports (since v3.7.0) — RU-only regression tests
  // ──────────────────────────────────────────────────

  describe('getAcquiringReportsList() (v1)', () => {
    it('should POST to finance-api with correct URL, body, and rateLimitKey', async () => {
      const mockResponse = [
        {
          reportId: 307401554,
          sellerFinanceName: 'ИП Кружинин В. Р.',
          currency: 'RUB',
          acquiringFeeSum: '258',
          acquiringFeeVatSum: '83.79',
        },
      ];
      mockClient.post.mockResolvedValue(mockResponse);

      const result = await module.getAcquiringReportsList({
        dateFrom: '2026-03-17',
        dateTo: '2026-03-20',
        limit: 100,
      });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/acquiring/list',
        expect.objectContaining({
          dateFrom: '2026-03-17',
          dateTo: '2026-03-20',
          limit: 100,
        }),
        { rateLimitKey: 'finances.acquiringReportsList' }
      );
      expect(result[0].acquiringFeeSum).toBe('258');
      expect(typeof result[0].acquiringFeeSum).toBe('string');
    });
  });

  describe('getAcquiringReportsDetailed() (v1)', () => {
    it('should POST to finance-api with fields array and preserve string money amounts', async () => {
      const mockResponse = [
        {
          rrdId: 1232610467,
          reportId: 1234567,
          acquiringBank: 'Тинькофф',
          tin: '010101010101',
          retailAmount: '367',
          acquiringFee: '14.89',
          acquiringFeeVat: '4.06',
        },
      ];
      mockClient.post.mockResolvedValue(mockResponse);

      const result = await module.getAcquiringReportsDetailed({
        dateFrom: '2026-03-17',
        dateTo: '2026-03-20',
        limit: 100000,
        rrdId: 0,
        fields: ['rrdId', 'nmId', 'acquiringFee'],
      });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/acquiring/detailed',
        expect.objectContaining({
          fields: ['rrdId', 'nmId', 'acquiringFee'],
        }),
        { rateLimitKey: 'finances.acquiringReportsDetailed' }
      );
      expect(result[0].acquiringFee).toBe('14.89');
      expect(typeof result[0].acquiringFeeVat).toBe('string');
    });
  });

  describe('getAcquiringReportsDetailedByReportId() (v1)', () => {
    it('should interpolate reportId into URL and accept number/bigint/string', async () => {
      mockClient.post.mockResolvedValue([]);

      await module.getAcquiringReportsDetailedByReportId(307401554);
      expect(mockClient.post).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/acquiring/detailed/307401554',
        {},
        { rateLimitKey: 'finances.acquiringReportsDetailedByReportId' }
      );

      await module.getAcquiringReportsDetailedByReportId('9007199254740993', {
        fields: ['rrdId', 'acquiringFee'],
      });
      expect(mockClient.post).toHaveBeenLastCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/acquiring/detailed/9007199254740993',
        expect.objectContaining({ fields: ['rrdId', 'acquiringFee'] }),
        { rateLimitKey: 'finances.acquiringReportsDetailedByReportId' }
      );
    });
  });

  // ──────────────────────────────────────────────────
  // v1 Field Union Types (since v3.8.0)
  // ──────────────────────────────────────────────────

  describe('v1 Field Union Types (since v3.8.0)', () => {
    it('SalesReportDetailedField should accept valid field names from SalesReportDetailedItem', () => {
      // These compile-time type assertions verify the union type is correctly derived
      // from keyof SalesReportDetailedItem. If any field name is wrong, TypeScript will
      // report a compile error before the test even runs.
      const validFields: import('../../../src/types/finances.types').SalesReportDetailedField[] = [
        'rrdId',
        'dateFrom',
        'dateTo',
        'reportId',
        'nmId',
        'forPay',
        'retailAmount',
        'brandName',
        'subjectName',
        'currency',
        'srid',
        'orderUid',
        'buyerTaxRegistrationReasonCode',
        'utdUcdNumber',
        'utdUcdDate',
        'agencyVatAmount',
      ];
      expect(validFields).toHaveLength(16);
      expect(validFields).toContain('rrdId');
      expect(validFields).toContain('forPay');
      expect(validFields).toContain('buyerTaxRegistrationReasonCode');
    });

    it('pins the agency VAT field types and keeps agencyVatSum out of the detail fields (task-425)', () => {
      // Type-level pins, enforced by `npm run type-check` (tsconfig includes tests/**).
      expectTypeOf<SalesReportListItem['agencyVatSum']>().toEqualTypeOf<string | undefined>();
      expectTypeOf<SalesReportDetailedItem['agencyVatAmount']>().toEqualTypeOf<
        string | undefined
      >();

      // @ts-expect-error agencyVatSum is a list-report field, not a detail field
      const notADetailField: SalesReportDetailedField = 'agencyVatSum';
      const detailField: SalesReportDetailedField = 'agencyVatAmount';

      expect(notADetailField).toBe('agencyVatSum');
      expect(detailField).toBe('agencyVatAmount');
    });

    it('keeps deprecated agencyVat selectable in fields until 9.0.0 (task-426)', async () => {
      mockClient.post.mockResolvedValue([{ agencyVat: 12 }]);

      const rows = await module.getSalesReportsDetailed({
        dateFrom: '2026-03-17',
        dateTo: '2026-03-20',
        fields: ['agencyVat'],
      });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/sales-reports/detailed',
        expect.objectContaining({ fields: ['agencyVat'] }),
        { rateLimitKey: 'finances.salesReportsDetailed' }
      );
      // eslint-disable-next-line @typescript-eslint/no-deprecated -- deprecated field kept until 9.0.0
      expect(rows[0].agencyVat).toBe(12);
    });

    it('keeps new sales-report fields optional and the acquiring KPP field distinct', () => {
      const selectedFieldsRow: import('../../../src/types/finances.types').SalesReportDetailedItem =
        {
          rrdId: 1,
        };
      const acquiringRow: import('../../../src/types/finances.types').AcquiringReportDetailedItem =
        {
          taxRegistrationReasonCode: '770101001',
        };

      expect(selectedFieldsRow.buyerTaxRegistrationReasonCode).toBeUndefined();
      expect(selectedFieldsRow.utdUcdNumber).toBeUndefined();
      expect(selectedFieldsRow.utdUcdDate).toBeUndefined();
      expect(acquiringRow.taxRegistrationReasonCode).toBe('770101001');
    });

    it('AcquiringReportDetailedField should accept valid field names from AcquiringReportDetailedItem', () => {
      const validFields: import('../../../src/types/finances.types').AcquiringReportDetailedField[] =
        [
          'rrdId',
          'reportId',
          'acquiringBank',
          'acquiringFee',
          'acquiringFeeVat',
          'nmId',
          'retailAmount',
          'srid',
          'currency',
        ];
      expect(validFields).toHaveLength(9);
      expect(validFields).toContain('acquiringBank');
      expect(validFields).toContain('acquiringFee');
    });

    it('SalesReportDetailedRequest.fields should accept SalesReportDetailedField values', async () => {
      mockClient.post.mockResolvedValue([]);

      // Build a request using the typed fields parameter
      const request: import('../../../src/types/finances.types').SalesReportDetailedRequest = {
        dateFrom: '2026-03-17',
        dateTo: '2026-03-20',
        limit: 100000,
        rrdId: 0,
        fields: ['rrdId', 'nmId', 'forPay', 'retailAmount'],
      };

      await module.getSalesReportsDetailed(request);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/sales-reports/detailed',
        expect.objectContaining({
          fields: ['rrdId', 'nmId', 'forPay', 'retailAmount'],
        }),
        { rateLimitKey: 'finances.salesReportsDetailed' }
      );
    });

    it('AcquiringReportDetailedRequest.fields should accept AcquiringReportDetailedField values', async () => {
      mockClient.post.mockResolvedValue([]);

      const request: import('../../../src/types/finances.types').AcquiringReportDetailedRequest = {
        dateFrom: '2026-03-17',
        dateTo: '2026-03-20',
        limit: 100000,
        rrdId: 0,
        fields: ['rrdId', 'acquiringBank', 'acquiringFee'],
      };

      await module.getAcquiringReportsDetailed(request);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/acquiring/detailed',
        expect.objectContaining({
          fields: ['rrdId', 'acquiringBank', 'acquiringFee'],
        }),
        { rateLimitKey: 'finances.acquiringReportsDetailed' }
      );
    });

    it('SalesReportDetailedByIdRequest.fields should accept SalesReportDetailedField values', async () => {
      mockClient.post.mockResolvedValue([]);

      const request: import('../../../src/types/finances.types').SalesReportDetailedByIdRequest = {
        fields: ['rrdId', 'nmId', 'retailPrice'],
      };

      await module.getSalesReportsDetailedByReportId(307401554, request);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/sales-reports/detailed/307401554',
        expect.objectContaining({
          fields: ['rrdId', 'nmId', 'retailPrice'],
        }),
        { rateLimitKey: 'finances.salesReportsDetailedByReportId' }
      );
    });

    it('AcquiringReportDetailedByIdRequest.fields should accept AcquiringReportDetailedField values', async () => {
      mockClient.post.mockResolvedValue([]);

      const request: import('../../../src/types/finances.types').AcquiringReportDetailedByIdRequest =
        {
          fields: ['rrdId', 'acquiringFee', 'currency'],
        };

      await module.getAcquiringReportsDetailedByReportId(307401554, request);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://finance-api.wildberries.ru/api/finance/v1/acquiring/detailed/307401554',
        expect.objectContaining({
          fields: ['rrdId', 'acquiringFee', 'currency'],
        }),
        { rateLimitKey: 'finances.acquiringReportsDetailedByReportId' }
      );
    });
  });
});

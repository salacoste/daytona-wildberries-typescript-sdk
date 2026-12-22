/**
 * Unit tests for ProductsModule - Cards & Media methods
 *
 * Tests 14 methods covering card operations, card management, upload, and media.
 * Verifies correct URL, HTTP method, rateLimitKey, parameter passing, and error propagation.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ProductsModule, WITH_PHOTO_FILTER } from '../../../src/modules/products';
import { resetDeprecationWarnings } from '../../../src/utils/deprecation';
import { productsRateLimits } from '../../../src/config/products-rate-limits';
import {
  operationMetadata,
  getOperationMetadata,
  isOperationReadonly,
  getOperationCategory,
  getOperationRateLimitKey,
} from '../../../src/config/operation-metadata';
import type { BaseClient } from '../../../src/client/base-client';
import { AuthenticationError } from '../../../src/errors/auth-error';
import { RateLimitError } from '../../../src/errors/rate-limit-error';
import { NetworkError } from '../../../src/errors/network-error';
import { WBAPIError } from '../../../src/errors/base-error';
import type {
  RequestPublicViewerPublicErrorsTableListV2,
  RequestMoveNmsImtConn,
  CardDocumentsRequest,
  CardDocumentsResponse,
  CardUpdateDocumentsRequest,
  MediaFilesUploadResponse,
  MediaUploadStatusResponse,
} from '../../../src/types/products.types';

const TASK_ID = '3fa85f64-5717-4562-b3fc-2c963f66afa6';

describe('ProductsModule - Cards & Media', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let productsModule: ProductsModule;

  beforeEach(() => {
    mockClient = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    productsModule = new ProductsModule(mockClient as unknown as BaseClient);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ---------------------------------------------------------------------------
  // 1. getCardsList
  // ---------------------------------------------------------------------------
  describe('getCardsList()', () => {
    const mockCardsResponse = {
      cards: [
        {
          nmID: 12345,
          imtID: 67890,
          vendorCode: 'VC-001',
          brand: 'TestBrand',
          title: 'Test Product',
          sizes: [{ chrtID: 111, techSize: 'M', wbSize: 'M', skus: ['SKU001'] }],
          documents: {
            items: [
              {
                id: 'doc-001',
                type: 1,
                number: 'RU D-RU.АГ01.В.12345',
                tradeName: 'Test Product',
                startDate: '2025-01-15T00:00:00Z',
                endDate: '2028-01-14T23:59:59Z',
                isEndless: false,
                verdict: {
                  verified: false,
                  status: 2,
                  reason: 'document_expired',
                  additionalData: null,
                  createdAt: '2026-09-01T08:00:00Z',
                },
                createdAt: '2026-08-01T08:00:00Z',
              },
            ],
            overallVerdict: {
              isFullyChecked: false,
              status: 2,
              reason: 'kiz_certificate_missing',
              createdAt: '2026-09-01T08:00:00Z',
            },
            excludeDocuments: false,
          } satisfies CardDocumentsResponse,
          createdAt: '2024-01-15T10:00:00Z',
          updatedAt: '2024-06-20T12:30:00Z',
        },
      ],
      cursor: { updatedAt: '2024-06-20T12:30:00Z', nmID: 12345, total: 1 },
    };

    it('should POST to correct URL with data and options', async () => {
      mockClient.post.mockResolvedValue(mockCardsResponse);
      const data = {
        settings: {
          sort: { ascending: true },
          filter: { textSearch: 'shoes', brands: ['Nike'] },
          cursor: { limit: 10 },
        },
      };

      await productsModule.getCardsList(data, { locale: 'ru' });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/get/cards/list',
        data,
        expect.objectContaining({
          params: { locale: 'ru' },
          rateLimitKey: 'products.postContentGetCardsList',
        })
      );
    });

    it('should include rateLimitKey products.postContentGetCardsList', async () => {
      mockClient.post.mockResolvedValue(mockCardsResponse);

      await productsModule.getCardsList({ settings: { cursor: { limit: 50 } } });

      const callArgs = mockClient.post.mock.calls[0][2];
      expect(callArgs.rateLimitKey).toBe('products.postContentGetCardsList');
    });

    it('should return cards and cursor from response', async () => {
      mockClient.post.mockResolvedValue(mockCardsResponse);

      const result = await productsModule.getCardsList({});

      expect(result.cards).toHaveLength(1);
      expect(result.cards![0].nmID).toBe(12345);
      expect(result.cursor).toEqual(expect.objectContaining({ total: 1 }));
    });

    it('should return card documents with validation verdicts from response', async () => {
      mockClient.post.mockResolvedValue(mockCardsResponse);

      const result = await productsModule.getCardsList({});

      const documents = result.cards![0].documents;
      expect(documents).toBeDefined();
      expect(documents!.items).toHaveLength(1);
      expect(documents!.items![0]).toEqual(
        expect.objectContaining({ id: 'doc-001', type: 1, number: 'RU D-RU.АГ01.В.12345' })
      );
      expect(documents!.items![0].verdict).toEqual(
        expect.objectContaining({ status: 2, reason: 'document_expired' })
      );
      expect(documents!.overallVerdict).toEqual(
        expect.objectContaining({ status: 2, reason: 'kiz_certificate_missing' })
      );
      expect(documents!.excludeDocuments).toBe(false);
    });

    it('should throw when cursor limit exceeds 100', async () => {
      await expect(
        productsModule.getCardsList({ settings: { cursor: { limit: 150 } } })
      ).rejects.toThrow(/Invalid cursor limit: 150/);
    });

    it('should throw when cursor limit is negative', async () => {
      await expect(
        productsModule.getCardsList({ settings: { cursor: { limit: -5 } } })
      ).rejects.toThrow(/Invalid cursor limit: -5/);
    });

    it('should propagate AuthenticationError', async () => {
      mockClient.post.mockRejectedValue(new AuthenticationError('Invalid API key'));

      await expect(productsModule.getCardsList({})).rejects.toThrow(AuthenticationError);
    });

    it('should propagate RateLimitError', async () => {
      mockClient.post.mockRejectedValue(new RateLimitError('Rate limit exceeded', 429));

      await expect(productsModule.getCardsList({})).rejects.toThrow(RateLimitError);
    });
  });

  // ---------------------------------------------------------------------------
  // 1b. getCardsList() — withPhoto migration (Sprint 19 / AC-12)
  // ---------------------------------------------------------------------------
  describe('getCardsList() — withPhoto migration', () => {
    beforeEach(() => {
      // Sprint 15.7 pattern: reset warn-once state so each test starts clean
      resetDeprecationWarnings();
      mockClient.post.mockResolvedValue({ cards: [], cursor: {} });
    });

    it('withPhoto: 2 (NEW value) — no warning emitted', async () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      await productsModule.getCardsList({ settings: { filter: { withPhoto: 2 } } });
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    });

    it('withPhoto: 1 — no warning emitted', async () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      await productsModule.getCardsList({ settings: { filter: { withPhoto: 1 } } });
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    });

    it('withPhoto: -1 — no warning emitted', async () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      await productsModule.getCardsList({ settings: { filter: { withPhoto: -1 } } });
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    });

    it('no filter — no warning emitted', async () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      await productsModule.getCardsList({});
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    });

    it('does not emit warning when withPhoto is absent (any intermediate path)', async () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      try {
        mockClient.post.mockResolvedValue({ cards: [], cursor: { total: 0 } });

        // Path 1: empty data
        await productsModule.getCardsList({});
        // Path 2: settings present, filter absent
        await productsModule.getCardsList({ settings: {} });
        // Path 3: filter present, withPhoto absent
        await productsModule.getCardsList({ settings: { filter: {} } });

        expect(spy).not.toHaveBeenCalled();
      } finally {
        spy.mockRestore();
      }
    });

    it('withPhoto: 0 — warn-once fires once, second call muted', async () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

      // First call: warning fires
      await productsModule.getCardsList({ settings: { filter: { withPhoto: 0 } } });
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy.mock.calls[0][0]).toMatch(/withPhoto: 0.*2026-06-16/);
      expect(spy.mock.calls[0][0]).toMatch(/WITH_PHOTO_FILTER\.NO_PHOTO/);
      expect(spy.mock.calls[0][0]).toMatch(/withphoto-semantic-migration\.md/);

      // Second call: muted by warnOnce
      await productsModule.getCardsList({ settings: { filter: { withPhoto: 0 } } });
      expect(spy).toHaveBeenCalledTimes(1); // still 1

      spy.mockRestore();
    });

    it('WITH_PHOTO_FILTER.NO_PHOTO === 2 (regression guard)', () => {
      expect(WITH_PHOTO_FILTER.NO_PHOTO).toBe(2);
      expect(WITH_PHOTO_FILTER.ALL).toBe(-1);
      expect(WITH_PHOTO_FILTER.WITH_PHOTO).toBe(1);
    });
  });

  // ---------------------------------------------------------------------------
  // 2. createErrorList
  // ---------------------------------------------------------------------------
  describe('createErrorList()', () => {
    const mockErrorListResponse = {
      data: [{ nmID: 999, error: 'Missing required field' }],
    };

    it('should POST to correct URL with data and locale option', async () => {
      mockClient.post.mockResolvedValue(mockErrorListResponse);
      const data = { locale: 'ru' } as unknown as RequestPublicViewerPublicErrorsTableListV2;

      await productsModule.createErrorList(data, { locale: 'en' });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/cards/error/list',
        data,
        expect.objectContaining({
          params: { locale: 'en' },
          rateLimitKey: 'products.postContentCardsErrorList',
        })
      );
    });

    it('should include rateLimitKey products.postContentCardsErrorList', async () => {
      mockClient.post.mockResolvedValue(mockErrorListResponse);

      await productsModule.createErrorList({});

      const callArgs = mockClient.post.mock.calls[0][2];
      expect(callArgs.rateLimitKey).toBe('products.postContentCardsErrorList');
    });

    it('should return error list response', async () => {
      mockClient.post.mockResolvedValue(mockErrorListResponse);

      const result = await productsModule.createErrorList({});

      expect(result).toEqual(mockErrorListResponse);
    });

    it('should propagate NetworkError', async () => {
      mockClient.post.mockRejectedValue(new NetworkError('Connection timeout'));

      await expect(productsModule.createErrorList({})).rejects.toThrow(NetworkError);
    });
  });

  // ---------------------------------------------------------------------------
  // 3. createCardsUpdate
  // ---------------------------------------------------------------------------
  describe('createCardsUpdate()', () => {
    const mockUpdateResponse = { error: false, errorText: '', additionalErrors: {} };

    const updateData = [
      {
        nmID: 12345,
        vendorCode: 'VC-001',
        brand: 'UpdatedBrand',
        title: 'Updated Product',
        description: 'Updated description',
        dimensions: { length: 10, width: 5, height: 3, weightBrutto: 0.5 },
        characteristics: [{ id: 1, value: 'red' }],
        sizes: [{ chrtID: 111, techSize: 'L', wbSize: 'L', skus: ['SKU002'] }],
        // Update overwrites the card — pass ALL documents, including unchanged ones
        documents: {
          items: [
            {
              id: 'doc-001', // reuse id from getCardsList() to keep the document
              type: 1,
              number: 'RU D-RU.АГ01.В.12345',
              tradeName: 'Updated Product',
              startDate: '2025-01-15T00:00:00Z',
              endDate: '2028-01-14T23:59:59Z',
              isEndless: false,
            },
          ],
          excludeDocuments: false,
        } satisfies CardUpdateDocumentsRequest,
      },
    ];

    it('should POST to correct URL with update data', async () => {
      mockClient.post.mockResolvedValue(mockUpdateResponse);

      await productsModule.createCardsUpdate(updateData);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/cards/update',
        updateData,
        expect.objectContaining({ rateLimitKey: 'products.postContentCardsUpdate' })
      );
    });

    it('should include rateLimitKey products.postContentCardsUpdate', async () => {
      mockClient.post.mockResolvedValue(mockUpdateResponse);

      await productsModule.createCardsUpdate(updateData);

      const callArgs = mockClient.post.mock.calls[0][2];
      expect(callArgs.rateLimitKey).toBe('products.postContentCardsUpdate');
    });

    it('should pass undefined data when called without arguments', async () => {
      mockClient.post.mockResolvedValue(mockUpdateResponse);

      await productsModule.createCardsUpdate();

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/cards/update',
        undefined,
        expect.any(Object)
      );
    });

    it('should propagate AuthenticationError', async () => {
      mockClient.post.mockRejectedValue(new AuthenticationError('Forbidden'));

      await expect(productsModule.createCardsUpdate(updateData)).rejects.toThrow(
        AuthenticationError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // 4. createCardsMovenm
  // ---------------------------------------------------------------------------
  describe('createCardsMovenm()', () => {
    const mockMoveResponse = { error: false, errorText: '', additionalErrors: {} };

    it('should POST to correct URL with data', async () => {
      mockClient.post.mockResolvedValue(mockMoveResponse);
      const data: RequestMoveNmsImtConn = { targetIMT: 100, nmIDs: [1, 2, 3] };

      await productsModule.createCardsMovenm(data);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/cards/moveNm',
        data,
        expect.objectContaining({ rateLimitKey: 'products.postContentCardsMoveNm' })
      );
    });

    it('should include rateLimitKey products.postContentCardsMoveNm', async () => {
      mockClient.post.mockResolvedValue(mockMoveResponse);

      await productsModule.createCardsMovenm();

      const callArgs = mockClient.post.mock.calls[0][2];
      expect(callArgs.rateLimitKey).toBe('products.postContentCardsMoveNm');
    });

    it('should pass undefined data when called without arguments', async () => {
      mockClient.post.mockResolvedValue(mockMoveResponse);

      await productsModule.createCardsMovenm();

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/cards/moveNm',
        undefined,
        expect.any(Object)
      );
    });

    it('should propagate RateLimitError', async () => {
      mockClient.post.mockRejectedValue(new RateLimitError('Too many requests', 429));

      await expect(productsModule.createCardsMovenm()).rejects.toThrow(RateLimitError);
    });
  });

  // ---------------------------------------------------------------------------
  // 5. createDeleteTrash
  // ---------------------------------------------------------------------------
  describe('createDeleteTrash()', () => {
    const mockDeleteResponse = { data: {}, error: false, errorText: '', additionalErrors: {} };

    it('should POST to correct URL with nmIDs', async () => {
      mockClient.post.mockResolvedValue(mockDeleteResponse);
      const data = { nmIDs: [111, 222, 333] };

      await productsModule.createDeleteTrash(data);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/cards/delete/trash',
        data,
        expect.objectContaining({ rateLimitKey: 'products.postContentCardsDeleteTrash' })
      );
    });

    it('should include rateLimitKey products.postContentCardsDeleteTrash', async () => {
      mockClient.post.mockResolvedValue(mockDeleteResponse);

      await productsModule.createDeleteTrash({ nmIDs: [1] });

      const callArgs = mockClient.post.mock.calls[0][2];
      expect(callArgs.rateLimitKey).toBe('products.postContentCardsDeleteTrash');
    });

    it('should accept empty nmIDs array', async () => {
      mockClient.post.mockResolvedValue(mockDeleteResponse);

      await productsModule.createDeleteTrash({ nmIDs: [] });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/cards/delete/trash',
        { nmIDs: [] },
        expect.any(Object)
      );
    });

    it('should propagate NetworkError', async () => {
      mockClient.post.mockRejectedValue(new NetworkError('Request timeout'));

      await expect(productsModule.createDeleteTrash({ nmIDs: [1] })).rejects.toThrow(NetworkError);
    });
  });

  // ---------------------------------------------------------------------------
  // 6. createCardsRecover
  // ---------------------------------------------------------------------------
  describe('createCardsRecover()', () => {
    const mockRecoverResponse = { data: {}, error: false, errorText: '', additionalErrors: {} };

    it('should POST to correct URL with nmIDs', async () => {
      mockClient.post.mockResolvedValue(mockRecoverResponse);
      const data = { nmIDs: [444, 555] };

      await productsModule.createCardsRecover(data);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/cards/recover',
        data,
        expect.objectContaining({ rateLimitKey: 'products.postContentCardsRecover' })
      );
    });

    it('should include rateLimitKey products.postContentCardsRecover', async () => {
      mockClient.post.mockResolvedValue(mockRecoverResponse);

      await productsModule.createCardsRecover({ nmIDs: [1] });

      const callArgs = mockClient.post.mock.calls[0][2];
      expect(callArgs.rateLimitKey).toBe('products.postContentCardsRecover');
    });

    it('should return response with error fields', async () => {
      const errorResponse = { error: true, errorText: 'Card not found', additionalErrors: {} };
      mockClient.post.mockResolvedValue(errorResponse);

      const result = await productsModule.createCardsRecover({ nmIDs: [999] });

      expect(result.error).toBe(true);
      expect(result.errorText).toBe('Card not found');
    });

    it('should propagate AuthenticationError', async () => {
      mockClient.post.mockRejectedValue(new AuthenticationError('Invalid API key'));

      await expect(productsModule.createCardsRecover({ nmIDs: [1] })).rejects.toThrow(
        AuthenticationError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // 7. getTrashedCards
  // ---------------------------------------------------------------------------
  describe('getTrashedCards()', () => {
    const mockTrashResponse = {
      cards: [
        {
          nmID: 77777,
          vendorCode: 'TRASHED-001',
          subjectID: 42,
          subjectName: 'T-Shirts',
          trashedAt: '2024-05-10T08:00:00Z',
        },
      ],
      cursor: { trashedAt: '2024-05-10T08:00:00Z', nmID: 77777, total: 1 },
    };

    it('should POST to correct URL with data and locale option', async () => {
      mockClient.post.mockResolvedValue(mockTrashResponse);
      const data = {
        settings: {
          sort: { ascending: false },
          cursor: { limit: 20 },
          filter: { textSearch: 'shirt' },
        },
      };

      await productsModule.getTrashedCards(data, { locale: 'en' });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/get/cards/trash',
        data,
        expect.objectContaining({
          params: { locale: 'en' },
          rateLimitKey: 'products.postContentGetCardsTrash',
        })
      );
    });

    it('should include rateLimitKey products.postContentGetCardsTrash', async () => {
      mockClient.post.mockResolvedValue(mockTrashResponse);

      await productsModule.getTrashedCards({});

      const callArgs = mockClient.post.mock.calls[0][2];
      expect(callArgs.rateLimitKey).toBe('products.postContentGetCardsTrash');
    });

    it('should return trashed cards with cursor', async () => {
      mockClient.post.mockResolvedValue(mockTrashResponse);

      const result = await productsModule.getTrashedCards({});

      expect(result.cards).toHaveLength(1);
      expect(result.cards![0].vendorCode).toBe('TRASHED-001');
      expect(result.cursor!.total).toBe(1);
    });

    it('should work without options parameter', async () => {
      mockClient.post.mockResolvedValue(mockTrashResponse);

      await productsModule.getTrashedCards({});

      expect(mockClient.post).toHaveBeenCalledTimes(1);
    });

    it('should propagate RateLimitError', async () => {
      mockClient.post.mockRejectedValue(new RateLimitError('Rate limit', 429));

      await expect(productsModule.getTrashedCards({})).rejects.toThrow(RateLimitError);
    });
  });

  // ---------------------------------------------------------------------------
  // 8. getCardsLimits
  // ---------------------------------------------------------------------------
  describe('getCardsLimits()', () => {
    const mockLimitsResponse = {
      data: { freeLimits: 500, paidLimits: 10000 },
      error: false,
      errorText: '',
      additionalErrors: '',
    };

    it('should GET from correct URL', async () => {
      mockClient.get.mockResolvedValue(mockLimitsResponse);

      await productsModule.getCardsLimits();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/cards/limits',
        expect.objectContaining({ rateLimitKey: 'products.contentCardsLimits' })
      );
    });

    it('should include rateLimitKey products.contentCardsLimits', async () => {
      mockClient.get.mockResolvedValue(mockLimitsResponse);

      await productsModule.getCardsLimits();

      const callArgs = mockClient.get.mock.calls[0][1];
      expect(callArgs.rateLimitKey).toBe('products.contentCardsLimits');
    });

    it('should return freeLimits and paidLimits', async () => {
      mockClient.get.mockResolvedValue(mockLimitsResponse);

      const result = await productsModule.getCardsLimits();

      expect(result.data!.freeLimits).toBe(500);
      expect(result.data!.paidLimits).toBe(10000);
    });

    it('should propagate AuthenticationError', async () => {
      mockClient.get.mockRejectedValue(new AuthenticationError('Unauthorized'));

      await expect(productsModule.getCardsLimits()).rejects.toThrow(AuthenticationError);
    });
  });

  // ---------------------------------------------------------------------------
  // 9. createContentBarcode
  // ---------------------------------------------------------------------------
  describe('createContentBarcode()', () => {
    const mockBarcodeResponse = {
      data: ['4600000000001', '4600000000002', '4600000000003'],
      error: false,
      errorText: '',
      additionalErrors: '',
    };

    it('should POST to correct URL with count', async () => {
      mockClient.post.mockResolvedValue(mockBarcodeResponse);
      const data = { count: 3 };

      await productsModule.createContentBarcode(data);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/barcodes',
        data,
        expect.objectContaining({ rateLimitKey: 'products.postContentBarcodes' })
      );
    });

    it('should include rateLimitKey products.postContentBarcodes', async () => {
      mockClient.post.mockResolvedValue(mockBarcodeResponse);

      await productsModule.createContentBarcode({ count: 1 });

      const callArgs = mockClient.post.mock.calls[0][2];
      expect(callArgs.rateLimitKey).toBe('products.postContentBarcodes');
    });

    it('should return array of barcode strings', async () => {
      mockClient.post.mockResolvedValue(mockBarcodeResponse);

      const result = await productsModule.createContentBarcode({ count: 3 });

      expect(result.data).toHaveLength(3);
      expect(result.data![0]).toBe('4600000000001');
    });

    it('should propagate NetworkError', async () => {
      mockClient.post.mockRejectedValue(new NetworkError('DNS resolution failed'));

      await expect(productsModule.createContentBarcode({ count: 1 })).rejects.toThrow(NetworkError);
    });
  });

  // ---------------------------------------------------------------------------
  // 10. createCardsUpload
  // ---------------------------------------------------------------------------
  describe('createCardsUpload()', () => {
    const mockUploadResponse = { error: false, errorText: '', additionalErrors: {} };

    const uploadData = [
      {
        subjectID: 42,
        variants: [
          {
            vendorCode: 'NEW-001',
            brand: 'NewBrand',
            title: 'New Product',
            description: 'A new product',
            dimensions: { length: 15, width: 10, height: 5, weightBrutto: 0.3 },
            sizes: [{ techSize: 'M', wbSize: 'M', price: 1500, skus: ['SKU-NEW-001'] }],
            characteristics: [{ id: 10, value: 'blue' }],
            documents: {
              items: [
                {
                  type: 3, // SGR registration certificate
                  number: 'RU.77.99.88.001.E.002000.01.20',
                  tradeName: 'New Product',
                  applicant: 'Manufacturer LLC',
                  startDate: '2025-02-01T00:00:00Z',
                  isEndless: true,
                },
              ],
              excludeDocuments: false,
            } satisfies CardDocumentsRequest,
          },
        ],
      },
    ];

    it('should POST to correct URL with upload data', async () => {
      mockClient.post.mockResolvedValue(mockUploadResponse);

      await productsModule.createCardsUpload(uploadData);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/cards/upload',
        uploadData,
        expect.objectContaining({ rateLimitKey: 'products.postContentCardsUpload' })
      );
    });

    it('should include rateLimitKey products.postContentCardsUpload', async () => {
      mockClient.post.mockResolvedValue(mockUploadResponse);

      await productsModule.createCardsUpload(uploadData);

      const callArgs = mockClient.post.mock.calls[0][2];
      expect(callArgs.rateLimitKey).toBe('products.postContentCardsUpload');
    });

    it('should pass undefined data when called without arguments', async () => {
      mockClient.post.mockResolvedValue(mockUploadResponse);

      await productsModule.createCardsUpload();

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/cards/upload',
        undefined,
        expect.any(Object)
      );
    });

    it('should propagate RateLimitError', async () => {
      mockClient.post.mockRejectedValue(new RateLimitError('Throttled', 429));

      await expect(productsModule.createCardsUpload(uploadData)).rejects.toThrow(RateLimitError);
    });
  });

  // ---------------------------------------------------------------------------
  // 11. createUploadAdd
  // ---------------------------------------------------------------------------
  describe('createUploadAdd()', () => {
    const mockUploadAddResponse = { error: false, errorText: '', additionalErrors: {} };

    const uploadAddData = {
      imtID: 67890,
      cardsToAdd: [
        {
          vendorCode: 'ADD-001',
          brand: 'ExistingBrand',
          title: 'Added Variant',
          sizes: [{ techSize: 'XL', wbSize: 'XL', price: 2000, skus: ['SKU-ADD-001'] }],
          characteristics: [{ id: 5, value: 'green' }],
          documents: {
            items: [{ type: 9, number: 'ЛП-001234', isEndless: true }],
            excludeDocuments: false,
          } satisfies CardDocumentsRequest,
        },
      ],
    };

    it('should POST to correct URL with data', async () => {
      mockClient.post.mockResolvedValue(mockUploadAddResponse);

      await productsModule.createUploadAdd(uploadAddData);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/cards/upload/add',
        uploadAddData,
        expect.objectContaining({ rateLimitKey: 'products.postContentCardsUploadAdd' })
      );
    });

    it('should include rateLimitKey products.postContentCardsUploadAdd', async () => {
      mockClient.post.mockResolvedValue(mockUploadAddResponse);

      await productsModule.createUploadAdd(uploadAddData);

      const callArgs = mockClient.post.mock.calls[0][2];
      expect(callArgs.rateLimitKey).toBe('products.postContentCardsUploadAdd');
    });

    it('should pass undefined data when called without arguments', async () => {
      mockClient.post.mockResolvedValue(mockUploadAddResponse);

      await productsModule.createUploadAdd();

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/content/v2/cards/upload/add',
        undefined,
        expect.any(Object)
      );
    });

    it('should propagate AuthenticationError', async () => {
      mockClient.post.mockRejectedValue(new AuthenticationError('API key expired'));

      await expect(productsModule.createUploadAdd(uploadAddData)).rejects.toThrow(
        AuthenticationError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // 12. createMediaFile
  // ---------------------------------------------------------------------------
  describe('createMediaFile()', () => {
    const mockMediaFileResponse: MediaFilesUploadResponse = {
      data: { taskId: TASK_ID },
      error: false,
      errorText: '',
      additionalErrors: null,
    };
    const mockFormData = new FormData();
    mockFormData.append('uploadfile', new Blob(['fake-image-bytes']), 'photo.jpg');

    it('should POST to correct URL with FormData body, X-Nm-Id and X-Photo-Number headers, and rateLimitKey', async () => {
      mockClient.post.mockResolvedValue(mockMediaFileResponse);

      await productsModule.createMediaFile(213864079, 2, mockFormData);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/api/content/v3/media/file',
        mockFormData,
        {
          rateLimitKey: 'products.postContentMediaFile',
          headers: { 'X-Nm-Id': '213864079', 'X-Photo-Number': '2' },
        }
      );
    });

    it('should include rateLimitKey products.postContentMediaFile', async () => {
      mockClient.post.mockResolvedValue(mockMediaFileResponse);

      await productsModule.createMediaFile(213864079, 1, mockFormData);

      const callArgs = mockClient.post.mock.calls[0][2];
      expect(callArgs.rateLimitKey).toBe('products.postContentMediaFile');
    });

    it('should stringify nmId and photoNumber into headers', async () => {
      mockClient.post.mockResolvedValue(mockMediaFileResponse);

      await productsModule.createMediaFile(213864079, 3, mockFormData);

      const callArgs = mockClient.post.mock.calls[0][2];
      expect(callArgs.headers).toEqual({ 'X-Nm-Id': '213864079', 'X-Photo-Number': '3' });
    });

    it('should expose the upload task id (data.taskId) in the response', async () => {
      mockClient.post.mockResolvedValue(mockMediaFileResponse);

      const result: MediaFilesUploadResponse = await productsModule.createMediaFile(
        213864079,
        1,
        mockFormData
      );

      // WB news 2026-12-21: `data` is no longer an empty object — it carries the task id
      expect(result.data).toEqual({ taskId: TASK_ID });
      expect(result.data.taskId).toBe(TASK_ID);
      expect(mockClient.post.mock.calls[0][1]).toBe(mockFormData);
    });

    it('should forward the FormData payload as the request body', async () => {
      mockClient.post.mockResolvedValue(mockMediaFileResponse);

      await productsModule.createMediaFile(213864079, 1, mockFormData);

      expect(mockClient.post).toHaveBeenCalledTimes(1);
      expect(mockClient.post.mock.calls[0][1]).toBe(mockFormData);
    });

    it('should propagate NetworkError', async () => {
      mockClient.post.mockRejectedValue(new NetworkError('Connection refused'));

      await expect(productsModule.createMediaFile(213864079, 1, mockFormData)).rejects.toThrow(
        NetworkError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // 13. createMediaSave
  // ---------------------------------------------------------------------------
  describe('createMediaSave()', () => {
    const mockMediaSaveResponse: MediaFilesUploadResponse = {
      data: { taskId: TASK_ID },
      error: false,
      errorText: '',
      additionalErrors: null,
    };

    it('should POST to correct URL with media data', async () => {
      mockClient.post.mockResolvedValue(mockMediaSaveResponse);
      const data = {
        nmId: 12345,
        data: ['https://images.example.com/photo1.jpg', 'https://images.example.com/photo2.jpg'],
      };

      await productsModule.createMediaSave(data);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://content-api.wildberries.ru/api/content/v3/media/save',
        data,
        expect.objectContaining({ rateLimitKey: 'products.postContentMediaSave' })
      );
    });

    it('should include rateLimitKey products.postContentMediaSave', async () => {
      mockClient.post.mockResolvedValue(mockMediaSaveResponse);

      await productsModule.createMediaSave({ nmId: 1, data: [] });

      const callArgs = mockClient.post.mock.calls[0][2];
      expect(callArgs.rateLimitKey).toBe('products.postContentMediaSave');
    });

    it('should expose the upload task id (data.taskId) in the response', async () => {
      mockClient.post.mockResolvedValue(mockMediaSaveResponse);

      const result: MediaFilesUploadResponse = await productsModule.createMediaSave({
        nmId: 1,
        data: [],
      });

      // WB news 2026-12-21: `data` is no longer an empty object — it carries the task id
      expect(result.data).toEqual({ taskId: TASK_ID });
      expect(result.data.taskId).toBe(TASK_ID);
    });

    it('should pass nmId and data array in request body', async () => {
      mockClient.post.mockResolvedValue(mockMediaSaveResponse);
      const data = { nmId: 99999, data: ['https://cdn.example.com/img.png'] };

      await productsModule.createMediaSave(data);

      const passedBody = mockClient.post.mock.calls[0][1];
      expect(passedBody.nmId).toBe(99999);
      expect(passedBody.data).toEqual(['https://cdn.example.com/img.png']);
    });

    it('should propagate RateLimitError', async () => {
      mockClient.post.mockRejectedValue(new RateLimitError('Throttled', 429));

      await expect(productsModule.createMediaSave({ nmId: 1, data: [] })).rejects.toThrow(
        RateLimitError
      );
    });

    it('should propagate AuthenticationError', async () => {
      mockClient.post.mockRejectedValue(new AuthenticationError('Invalid key'));

      await expect(productsModule.createMediaSave({ nmId: 1, data: [] })).rejects.toThrow(
        AuthenticationError
      );
    });
  });

  // ---------------------------------------------------------------------------
  // 14. getMediaUploadStatus (WB news 2026-12-21)
  // ---------------------------------------------------------------------------
  describe('getMediaUploadStatus()', () => {
    const mockStatusResponse: MediaUploadStatusResponse = {
      data: { status: 'success' },
      error: false,
      errorText: '',
      additionalErrors: null,
    };

    beforeEach(() => {
      mockClient.get.mockResolvedValue(mockStatusResponse);
    });

    it('should GET /api/content/v3/media/{taskId}/status with the rateLimitKey only', async () => {
      await productsModule.getMediaUploadStatus(TASK_ID);

      // GET: (url, options) — no request body
      expect(mockClient.get).toHaveBeenCalledTimes(1);
      expect(mockClient.get).toHaveBeenCalledWith(
        `https://content-api.wildberries.ru/api/content/v3/media/${TASK_ID}/status`,
        { rateLimitKey: 'products.getMediaUploadStatus' }
      );
      expect(mockClient.post).not.toHaveBeenCalled();
    });

    it('should not send query params', async () => {
      await productsModule.getMediaUploadStatus(TASK_ID);

      const options = mockClient.get.mock.calls[0][1];
      expect(options).not.toHaveProperty('params');
      expect(options).not.toHaveProperty('headers');
    });

    it('should URL-encode the taskId path segment', async () => {
      await productsModule.getMediaUploadStatus('a/b c');

      expect(mockClient.get.mock.calls[0][0]).toBe(
        'https://content-api.wildberries.ru/api/content/v3/media/a%2Fb%20c/status'
      );
    });

    it('should pass the taskId unencoded when it is a plain UUID', async () => {
      await productsModule.getMediaUploadStatus(TASK_ID);

      expect(mockClient.get.mock.calls[0][0]).toContain(`/media/${TASK_ID}/status`);
    });

    it('should resolve with the typed status response (data.status === "success")', async () => {
      const result: MediaUploadStatusResponse = await productsModule.getMediaUploadStatus(TASK_ID);

      expect(result).toEqual({
        data: { status: 'success' },
        error: false,
        errorText: '',
        additionalErrors: null,
      });
      expect(result.data.status).toBe('success');
    });

    it('should include rateLimitKey products.getMediaUploadStatus', async () => {
      await productsModule.getMediaUploadStatus(TASK_ID);

      expect(mockClient.get.mock.calls[0][1].rateLimitKey).toBe('products.getMediaUploadStatus');
    });

    it('should have a 200 req/min, 300ms interval, burst 5 rate limit config', () => {
      expect(productsRateLimits['products.getMediaUploadStatus']).toEqual({
        requestsPerMinute: 200,
        intervalSeconds: 0.3,
        burstLimit: 5,
      });
    });

    it('should be registered as a read-only content operation in operation metadata', () => {
      const expected = {
        readonly: true,
        category: 'content',
        rateLimitKey: 'products.getMediaUploadStatus',
      };

      expect(operationMetadata['products.getMediaUploadStatus']).toEqual(expected);
      expect(getOperationMetadata('products.getMediaUploadStatus')).toEqual(expected);
      expect(isOperationReadonly('products.getMediaUploadStatus')).toBe(true);
      expect(getOperationCategory('products.getMediaUploadStatus')).toBe('content');
      expect(getOperationRateLimitKey('products.getMediaUploadStatus')).toBe(
        'products.getMediaUploadStatus'
      );
    });

    it('should propagate WBAPIError for a 404 (InvalidTaskId / RequestedEntityNotFound)', async () => {
      mockClient.get.mockRejectedValue(
        new WBAPIError('InvalidTaskId', 404, { errorText: 'InvalidTaskId' })
      );

      await expect(productsModule.getMediaUploadStatus(TASK_ID)).rejects.toThrow(WBAPIError);
    });

    // Verbatim body of the WB spec example (2026-12-21): answered while the upload is not
    // complete, 24 hours after it is complete, or for a well-formed unknown taskId
    it.each([
      ['RequestedEntityNotFound', 'requested entity not found'],
      ['InvalidTaskId', 'invalid task id'],
    ])('should surface the verbatim 404 %s body on the thrown error', async (name, errorText) => {
      const body = { data: null, error: true, errorText, additionalErrors: null };
      mockClient.get.mockRejectedValue(new WBAPIError(name, 404, body));

      const error: unknown = await productsModule
        .getMediaUploadStatus(TASK_ID)
        .catch((reason: unknown) => reason);

      expect(error).toBeInstanceOf(WBAPIError);
      const apiError = error as WBAPIError;
      expect(apiError.statusCode).toBe(404);
      expect(apiError.response).toEqual(body);
    });

    it('should propagate RateLimitError', async () => {
      mockClient.get.mockRejectedValue(new RateLimitError('Throttled', 429));

      await expect(productsModule.getMediaUploadStatus(TASK_ID)).rejects.toThrow(RateLimitError);
    });

    it('should propagate NetworkError', async () => {
      mockClient.get.mockRejectedValue(new NetworkError('Connection refused'));

      await expect(productsModule.getMediaUploadStatus(TASK_ID)).rejects.toThrow(NetworkError);
    });
  });
});

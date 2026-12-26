/**
 * TDD RED-PHASE Tests - EPIC 21: Products Test Coverage 80%
 *
 * These tests are expected to FAIL until the feature is implemented.
 *
 * Acceptance Criteria:
 * - All critical CRUD methods are defined and testable
 * - Card create/update/trash/list methods exist (createCardsUpload, createCardsUpdate,
 *   createDeleteTrash, getCardsList -- the spec's createProduct/... names were not kept)
 * - Each method calls the correct HTTP method on BaseClient
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ProductsModule } from '../../src/modules/products';
import type { BaseClient } from '../../src/client/base-client';

describe('EPIC 21: Products Test Coverage - Critical CRUD Methods', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let module: ProductsModule;

  beforeEach(() => {
    mockClient = {
      get: vi.fn().mockResolvedValue({ data: [] }),
      post: vi.fn().mockResolvedValue({ data: null }),
      put: vi.fn().mockResolvedValue(undefined),
      patch: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn().mockResolvedValue(undefined),
    };
    module = new ProductsModule(mockClient as unknown as BaseClient);
  });

  // TASK-421: the spec's hand-written CRUD names (createProduct / updateProduct / deleteProduct /
  // getProductList) existed only in v1.0.0 and were replaced by the swagger-generated methods in
  // 4ab840a712 (Epic 8 generator, 2025-12-15). The cases below check those current equivalents.
  describe('Spec CRUD names no longer exist', () => {
    it.each(['createProduct', 'updateProduct', 'deleteProduct', 'getProductList'])(
      '%s does not exist',
      (name) => {
        expect((module as unknown as Record<string, unknown>)[name]).toBeUndefined();
      }
    );
  });

  describe('createCardsUpload (create cards)', () => {
    it('should POST the cards to content-api /content/v2/cards/upload', async () => {
      const cards = [
        {
          subjectID: 456,
          variants: [{ vendorCode: 'NEW-002', sizes: [{ techSize: 'M', price: 1000 }] }],
        },
      ];

      await module.createCardsUpload(cards as any);

      expect(mockClient.post).toHaveBeenCalledTimes(1);
      expect(mockClient.post).toHaveBeenCalledWith(
        expect.stringContaining('content-api.wildberries.ru/content/v2/cards/upload'),
        cards,
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });
  });

  describe('createCardsUpdate (update cards)', () => {
    it('should POST the updates to content-api /content/v2/cards/update', async () => {
      const updates = [{ nmID: 101, vendorCode: 'UPD-002', sizes: [{}] }];

      await module.createCardsUpdate(updates as any);

      expect(mockClient.post).toHaveBeenCalledWith(
        expect.stringContaining('content-api.wildberries.ru/content/v2/cards/update'),
        updates,
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });
  });

  describe('createDeleteTrash (move cards to trash)', () => {
    it('should POST the nmIDs to content-api /content/v2/cards/delete/trash', async () => {
      await module.createDeleteTrash({ nmIDs: [111, 222, 333] });

      expect(mockClient.post).toHaveBeenCalledWith(
        expect.stringContaining('content-api.wildberries.ru/content/v2/cards/delete/trash'),
        { nmIDs: [111, 222, 333] },
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });
  });

  describe('getCardsList (list cards)', () => {
    it('should POST the cursor settings and return the response', async () => {
      const response = {
        cards: [
          { nmID: 1, vendorCode: 'PROD-001' },
          { nmID: 2, vendorCode: 'PROD-002' },
        ],
        cursor: { total: 2 },
      };
      mockClient.post.mockResolvedValue(response);
      const request = { settings: { cursor: { limit: 20 } } };

      const result = await module.getCardsList(request);

      expect(mockClient.post).toHaveBeenCalledWith(
        expect.stringContaining('content-api.wildberries.ru/content/v2/get/cards/list'),
        request,
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
      expect(result).toEqual(response);
    });
  });

  describe('Core existing methods are testable', () => {
    it('getParentAll is callable and returns data', async () => {
      mockClient.get.mockResolvedValue({ data: [{ id: 1, name: 'Electronics' }] });
      const result = await module.getParentAll();
      expect(result).toHaveProperty('data');
    });

    it('getObjectAll is callable and returns data', async () => {
      mockClient.get.mockResolvedValue({ data: [{ subjectID: 1, subjectName: 'Toys' }] });
      const result = await module.getObjectAll();
      expect(result).toHaveProperty('data');
    });

    it('createContentTag is callable with correct parameters', async () => {
      mockClient.post.mockResolvedValue({});
      await module.createContentTag({ color: '#ff0000', name: 'Sale' });
      expect(mockClient.post).toHaveBeenCalledTimes(1);
    });

    it('deleteContentTag is callable with tag ID', async () => {
      mockClient.delete.mockResolvedValue({});
      await module.deleteContentTag(42);
      expect(mockClient.delete).toHaveBeenCalledTimes(1);
    });
  });
});

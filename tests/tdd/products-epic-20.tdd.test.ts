/**
 * TDD RED-PHASE Tests - EPIC 20: Products Naming
 *
 * These tests are expected to FAIL until the feature is implemented.
 *
 * Acceptance Criteria:
 * - Method naming follows consistent convention (verb + noun pattern)
 * - Deprecated wrappers exist for renamed methods
 * - Method names are intuitive and match SDK conventions
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ProductsModule } from '../../src/modules/products';
import type { BaseClient } from '../../src/client/base-client';

describe('EPIC 20: Products Naming Conventions', () => {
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
      get: vi.fn().mockResolvedValue({}),
      post: vi.fn().mockResolvedValue({}),
      put: vi.fn().mockResolvedValue({}),
      patch: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({}),
    };
    module = new ProductsModule(mockClient as unknown as BaseClient);
  });

  // TASK-421: EPIC 20 shipped only the typo fixes (Story 20.1) and the misleading-read renames
  // (Story 20.2: getStocks, getCardsList, getTrashedCards, getBufferGoodsTask). The spec's broader
  // verb+noun renames below were not adopted -- the swagger-derived names remain the public API.
  describe('Swagger-derived names kept (spec renames not adopted)', () => {
    it.each([
      ['getParentAll', 'getParentCategories'],
      ['getObjectCharc', 'getObjectCharacteristics'],
      ['createCardsUpload', 'createCards'],
      ['createCardsUpdate', 'updateCards'],
      ['createErrorList', 'getCardErrors'],
      ['createCardsMovenm', 'moveNomenclature'],
      ['getCardsLimits', 'getCardLimits'],
      ['createContentBarcode', 'generateBarcodes'],
      ['warehouses', 'getWarehouses'],
      ['offices', 'getOffices'],
      ['createDeleteTrash', 'moveToTrash'],
      ['createCardsRecover', 'recoverCards'],
    ])('has %s (not %s)', (current, proposed) => {
      const record = module as unknown as Record<string, unknown>;
      expect(typeof record[current]).toBe('function');
      expect(record[proposed]).toBeUndefined();
    });
  });

  describe('Warehouse method naming', () => {
    it('should have createWarehouse instead of createWarehous', () => {
      expect(typeof (module as any).createWarehouse).toBe('function');
    });

    it('should have updateWarehouse instead of updateWarehous', () => {
      expect(typeof (module as any).updateWarehouse).toBe('function');
    });

    it('should have deleteWarehouse instead of deleteWarehous', () => {
      expect(typeof (module as any).deleteWarehouse).toBe('function');
    });
  });

  describe('Deprecated typo wrappers (removed in v3.0.0)', () => {
    // The @deprecated typo wrappers were removed in v3.0.0 (3f4f7463be).
    it.each(['createWarehous', 'updateWarehous', 'deleteWarehous'])(
      '%s no longer exists',
      (name) => {
        expect((module as unknown as Record<string, unknown>)[name]).toBeUndefined();
      }
    );
  });
});

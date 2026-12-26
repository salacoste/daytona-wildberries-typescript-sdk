/**
 * TDD RED-PHASE Tests for EPIC 30: Orders FBW Code Quality
 *
 * Tests verify: JSDoc @example blocks use sdk.ordersFBW.*, deprecated endpoint
 * marking with console.warn, and rate limit keys wired for all 8 methods.
 *
 * Expected: ALL tests FAIL in RED phase (current code uses sdk.general.* examples,
 * no deprecated marking, no rateLimitKey options)
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OrdersFbwModule } from '../../src/modules/orders-fbw';
import type { BaseClient } from '../../src/client/base-client';

describe('EPIC 30: Orders FBW Code Quality', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let module: OrdersFbwModule;

  beforeEach(() => {
    mockClient = {
      get: vi.fn().mockResolvedValue({}),
      post: vi.fn().mockResolvedValue({}),
      put: vi.fn().mockResolvedValue({}),
      patch: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({}),
    };
    module = new OrdersFbwModule(mockClient as unknown as BaseClient);
  });

  describe('AC #1: JSDoc @example blocks use sdk.ordersFBW.*', () => {
    // This AC is verified via static analysis / code review.
    // The following test acts as a structural guard: all public method names
    // should exist so that @example references like sdk.ordersFBW.<method>() are valid.
    // getAcceptanceCoefficients() and the createSupply() alias were removed in v3.0.0
    // (3f4f7463be); listSupplies() is the supplies-list method.
    it('the original public methods should be callable functions', () => {
      const expectedMethods = [
        'createAcceptanceOption',
        'warehouses',
        'transitTariffs',
        'listSupplies',
        'getSupply',
        'getSuppliesGood',
        'getSuppliesPackage',
      ];

      for (const method of expectedMethods) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        expect(typeof (module as unknown as Record<string, unknown>)[method]).toBe('function');
      }
    });

    it.todo('all 8 @example blocks reference sdk.ordersFBW.* not sdk.general.*');
  });

  describe('AC #2: getAcceptanceCoefficients deprecated marking (removed in v3.0.0)', () => {
    // The deprecated method (and its warn-once flag) was removed in v3.0.0 (3f4f7463be);
    // acceptance coefficients are served by sdk.tariffs.getAcceptanceCoefficients().
    it('getAcceptanceCoefficients no longer exists on ordersFBW', () => {
      expect(
        (module as unknown as Record<string, unknown>).getAcceptanceCoefficients
      ).toBeUndefined();
    });

    it('createSupply alias no longer exists (use listSupplies)', () => {
      expect((module as unknown as Record<string, unknown>).createSupply).toBeUndefined();
    });
  });

  describe('AC #3: Rate limit keys wired for the original methods', () => {
    it('should pass rateLimitKey for createAcceptanceOption()', async () => {
      mockClient.post.mockResolvedValue({});
      await module.createAcceptanceOption([{ quantity: 1, barcode: '123' }]);
      expect(mockClient.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.anything(),
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });

    it('should pass rateLimitKey for warehouses()', async () => {
      mockClient.get.mockResolvedValue([]);
      await module.warehouses();
      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });

    it('should pass rateLimitKey for transitTariffs()', async () => {
      mockClient.get.mockResolvedValue([]);
      await module.transitTariffs();
      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });

    it('should pass rateLimitKey for listSupplies()', async () => {
      mockClient.post.mockResolvedValue([]);
      await module.listSupplies({ dates: [], statusIDs: [] });
      expect(mockClient.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.anything(),
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });

    it('should pass rateLimitKey for getSupply()', async () => {
      mockClient.get.mockResolvedValue({});
      await module.getSupply(12345);
      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });

    it('should pass rateLimitKey for getSuppliesGood()', async () => {
      mockClient.get.mockResolvedValue([]);
      await module.getSuppliesGood(12345);
      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });

    it('should pass rateLimitKey for getSuppliesPackage()', async () => {
      mockClient.get.mockResolvedValue([]);
      await module.getSuppliesPackage(12345);
      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });
  });
});

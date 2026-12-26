/**
 * TDD RED-PHASE Tests for EPIC 22: Orders FBS URL Fixes
 *
 * These tests verify that Orders FBS methods use the CORRECT updated URLs
 * and HTTP methods as specified in the latest Swagger documentation.
 *
 * Expected: ALL tests FAIL in RED phase (methods use old URLs or wrong HTTP methods)
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OrdersFbsModule } from '../../src/modules/orders-fbs';
import type { BaseClient } from '../../src/client/base-client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ModuleWithMethods = OrdersFbsModule & Record<string, (...args: any[]) => Promise<unknown>>;

describe('EPIC 22: Orders FBS URL Fixes', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let mod: ModuleWithMethods;

  beforeEach(() => {
    mockClient = {
      get: vi.fn().mockResolvedValue({}),
      post: vi.fn().mockResolvedValue({}),
      put: vi.fn().mockResolvedValue({}),
      patch: vi.fn().mockResolvedValue({}),
      delete: vi.fn().mockResolvedValue({}),
    };
    mod = new OrdersFbsModule(mockClient as unknown as BaseClient) as ModuleWithMethods;
  });

  // TASK-421: the spec's proposed renames (getOrdersStickers, getSupplyOrders, cancelOrder) were
  // never adopted -- EPIC 22 kept the swagger-derived names createOrdersSticker / updateOrdersCancel
  // and added getSupplyOrderIds() (the deprecated getSuppliesOrder() was removed in v3.0.0).
  describe('Spec names that were not adopted', () => {
    it.each(['getOrdersStickers', 'getSupplyOrders', 'cancelOrder', 'getSuppliesOrder'])(
      '%s does not exist',
      (name) => {
        expect((mod as unknown as Record<string, unknown>)[name]).toBeUndefined();
      }
    );
  });

  describe('AC2: createOrdersSticker uses POST /api/v3/orders/stickers', () => {
    it('should POST to /api/v3/orders/stickers', async () => {
      await mod.createOrdersSticker({ type: 'png', width: 58, height: 40 }, { orders: [12345] });

      expect(mockClient.post).toHaveBeenCalled();
      expect(mockClient.get).not.toHaveBeenCalled();
      const calledUrl = mockClient.post.mock.calls[0][0] as string;
      expect(calledUrl).toMatch(/\/api\/v3\/orders\/stickers$/);
    });
  });

  describe('AC3: getSupplyOrderIds calls GET /api/marketplace/v3/supplies/{supplyId}/order-ids', () => {
    it('should call the order-ids URL with GET', async () => {
      const supplyId = 'WB-GI-12345';
      await mod.getSupplyOrderIds(supplyId);

      expect(mockClient.get).toHaveBeenCalled();
      const calledUrl = mockClient.get.mock.calls[0][0] as string;
      expect(calledUrl).toContain(`/api/marketplace/v3/supplies/${supplyId}/order-ids`);
    });
  });

  describe('AC4: updateOrdersCancel calls PATCH /api/v3/orders/{orderId}/cancel', () => {
    it('should PATCH the cancel URL', async () => {
      const orderId = 98765;
      await mod.updateOrdersCancel(orderId);

      expect(mockClient.patch).toHaveBeenCalled();
      const calledUrl = mockClient.patch.mock.calls[0][0] as string;
      expect(calledUrl).toContain(`/api/v3/orders/${orderId}/cancel`);
    });
  });

  describe('AC5: Deprecated getOrderMeta (singular per-order) removed or deprecated', () => {
    it('should not expose a singular getOrdersMeta(orderId) path-param method', () => {
      // The singular per-order getOrdersMeta(orderId) -> GET /orders/{orderId}/meta
      // was removed in v4.0.0; only the batch getOrdersMetaBulk() remains
      // (see docs/guides/migration-v4.md).
      expect(typeof (mod as unknown as Record<string, unknown>).getOrdersMeta).not.toBe('function');
    });
  });
});

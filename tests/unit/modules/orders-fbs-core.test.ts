/**
 * Unit tests for OrdersFbsModule — Core Order & Supply Lifecycle
 *
 * Tests core FBS (Fulfillment by Seller) module methods including:
 * - New orders retrieval
 * - Order listing with pagination
 * - Order status lookup
 * - Supply creation and delivery
 * - Supply listing with pagination
 * - Deprecated wrappers (createOrdersStatu, updateSuppliesOrder, getSuppliesOrder)
 * - Bulk methods (addOrdersToSupply, getSupplyOrderIds, getOrdersMetaBulk)
 *
 * @module tests/unit/modules/orders-fbs-core.test
 */

/* eslint-disable @typescript-eslint/no-deprecated -- intentionally testing deprecated methods */
/* eslint-disable @typescript-eslint/no-confusing-void-expression -- void assertions in tests */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OrdersFbsModule } from '../../../src/modules/orders-fbs';
import type { BaseClient } from '../../../src/client/base-client';
import type {
  APIErrorV2,
  OrderStatusItem,
  OrderStatusResponse,
  OrderWbStatus,
} from '../../../src/types/orders-fbs.types';
import { WBAPIError } from '../../../src/errors/base-error';

const moduleSource = readFileSync(
  resolve(__dirname, '../../../src/modules/orders-fbs/index.ts'),
  'utf8'
);

describe('OrdersFbsModule — Core Order & Supply Lifecycle', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let ordersFbs: OrdersFbsModule;

  beforeEach(() => {
    mockClient = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    ordersFbs = new OrdersFbsModule(mockClient as unknown as BaseClient);
  });

  // ============================================================================
  // getOrdersNew()
  // ============================================================================

  describe('getOrdersNew', () => {
    it('should call GET on the correct URL and return orders', async () => {
      const mockResponse = {
        orders: [
          {
            id: 123456789,
            rid: 'abcdef1234',
            createdAt: '2025-01-15T10:30:00Z',
            warehouseId: 507,
            nmId: 12345678,
            chrtId: 98765432,
            price: 150000,
            convertedPrice: 150000,
            currencyCode: 643,
            cargoType: 1,
          },
          {
            id: 987654321,
            rid: 'ghijkl5678',
            createdAt: '2025-01-15T11:00:00Z',
            warehouseId: 301,
            nmId: 87654321,
            chrtId: 11223344,
            price: 250000,
            convertedPrice: 250000,
            currencyCode: 643,
            cargoType: 2,
          },
        ],
      };

      mockClient.get.mockResolvedValue(mockResponse);

      const result = await ordersFbs.getOrdersNew();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/orders/new',
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
      expect(result).toEqual(mockResponse);
      expect(result.orders).toHaveLength(2);
    });

    it('should handle an empty orders response', async () => {
      const mockResponse = { orders: [] };
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await ordersFbs.getOrdersNew();

      expect(result.orders).toEqual([]);
    });

    it('should pass the rateLimitKey in options', async () => {
      mockClient.get.mockResolvedValue({ orders: [] });

      await ordersFbs.getOrdersNew();

      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: 'orders-fbs.ordersNew' })
      );
    });
  });

  // ============================================================================
  // orders()
  // ============================================================================

  describe('orders trackNumber field (task-242)', () => {
    it('should pass through trackNumber for Cross-Border orders', async () => {
      mockClient.get.mockResolvedValue({
        orders: [
          { id: 1, trackNumber: 'NRU56565656', crossBorderType: 1 },
          { id: 2 /* domestic order — field omitted */ },
        ],
      });

      const result = await ordersFbs.orders({ limit: 100, next: 0 });

      expect(result.orders![0].trackNumber).toBe('NRU56565656');
      expect(result.orders![1].trackNumber).toBeUndefined();
    });
  });

  describe('orders', () => {
    it('should call GET on the correct URL and return orders with pagination', async () => {
      const mockResponse = {
        next: 12345,
        orders: [
          {
            id: 123456789,
            rid: 'abc123',
            createdAt: '2025-01-10T08:00:00Z',
            warehouseId: 507,
            nmId: 12345678,
            chrtId: 98765432,
            price: 100000,
            convertedPrice: 100000,
            currencyCode: 643,
            cargoType: 1,
          },
        ],
      };

      mockClient.get.mockResolvedValue(mockResponse);

      const result = await ordersFbs.orders({ limit: 100, next: 0 });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/orders',
        expect.objectContaining({
          params: { limit: 100, next: 0 },
          rateLimitKey: expect.any(String),
        })
      );
      expect(result).toEqual(mockResponse);
      expect(result.next).toBe(12345);
    });

    it('should pass date range params when provided', async () => {
      const mockResponse = { next: 0, orders: [] };
      mockClient.get.mockResolvedValue(mockResponse);

      const dateFrom = 1705312000;
      const dateTo = 1705398400;

      await ordersFbs.orders({ limit: 50, next: 0, dateFrom, dateTo });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/orders',
        expect.objectContaining({
          params: { limit: 50, next: 0, dateFrom, dateTo },
        })
      );
    });

    it('should handle call without params (undefined)', async () => {
      const mockResponse = { orders: [] };
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await ordersFbs.orders();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/orders',
        expect.objectContaining({ params: undefined })
      );
      expect(result).toEqual(mockResponse);
    });

    it('should pass the rateLimitKey in options', async () => {
      mockClient.get.mockResolvedValue({ orders: [] });

      await ordersFbs.orders({ limit: 10, next: 0 });

      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: 'orders-fbs.orders' })
      );
    });
  });

  // ============================================================================
  // getOrderStatuses()
  // ============================================================================

  describe('getOrderStatuses', () => {
    it('should call POST on the correct URL with order IDs and return statuses', async () => {
      const requestData = { orders: [123456789, 987654321, 555666777] };
      const mockResponse = {
        orders: [
          { id: 123456789, supplierStatus: 'new' as const, wbStatus: 'waiting' as const },
          { id: 987654321, supplierStatus: 'confirm' as const, wbStatus: 'sorted' as const },
          { id: 555666777, supplierStatus: 'complete' as const, wbStatus: 'sold' as const },
        ],
      };

      mockClient.post.mockResolvedValue(mockResponse);

      const result = await ordersFbs.getOrderStatuses(requestData);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/orders/status',
        requestData,
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
      expect(result).toEqual(mockResponse);
      expect(result.orders).toHaveLength(3);
    });

    it('should pass the rateLimitKey in options', async () => {
      mockClient.post.mockResolvedValue({ orders: [] });

      await ordersFbs.getOrderStatuses({ orders: [123456789] });

      expect(mockClient.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({ rateLimitKey: 'orders-fbs.postOrdersStatus' })
      );
    });

    it('should accept isTransferable field in OrderStatusItem (task-241)', async () => {
      const mockResponse = {
        orders: [
          { id: 200, supplierStatus: 'complete', wbStatus: 'waiting', isTransferable: false },
          { id: 201, supplierStatus: 'complete', wbStatus: 'waiting', isTransferable: true },
          {
            id: 202,
            supplierStatus: 'confirm',
            wbStatus: 'sorted' /* isTransferable omitted — pre-task-241 payload */,
          },
        ],
      };
      mockClient.post.mockResolvedValue(mockResponse);
      const result = await ordersFbs.getOrderStatuses({ orders: [200, 201, 202] });
      expect(result.orders).toHaveLength(3);
      expect(result.orders![0].isTransferable).toBe(false);
      expect(result.orders![1].isTransferable).toBe(true);
      expect(result.orders![2].isTransferable).toBeUndefined();
    });

    it('should accept isCancellable field in OrderStatusItem (v3.11.0)', async () => {
      const mockResponse = {
        orders: [
          { id: 100, supplierStatus: 'new', wbStatus: 'waiting', isCancellable: true },
          { id: 101, supplierStatus: 'confirm', wbStatus: 'sorted', isCancellable: false },
          {
            id: 102,
            supplierStatus: 'new',
            wbStatus: 'waiting' /* isCancellable omitted — backwards compat */,
          },
        ],
      };
      mockClient.post.mockResolvedValue(mockResponse);
      const result = await ordersFbs.getOrderStatuses({ orders: [100, 101, 102] });
      expect(result.orders).toHaveLength(3);
      expect(result.orders![0].isCancellable).toBe(true);
      expect(result.orders![1].isCancellable).toBe(false);
      expect(result.orders![2].isCancellable).toBeUndefined();
    });
  });

  // ============================================================================
  // OrderWbStatus: delivering_by_carrier (task-257, WB news 2026-12-21 #fbs)
  // ============================================================================

  describe('OrderWbStatus — delivering_by_carrier (task-257)', () => {
    const typeSource = readFileSync(
      resolve(__dirname, '../../../src/types/orders-fbs.types.ts'),
      'utf-8'
    );
    const rootSpec = readFileSync(
      resolve(__dirname, '../../../wildberries_api_doc/03-orders-fbs.yaml'),
      'utf-8'
    );
    const shardSpec = readFileSync(
      resolve(__dirname, '../../../wildberries_api_doc/03-orders-fbs/sborochnye-zadaniya-fbs.yaml'),
      'utf-8'
    );

    it('accepts wbStatus delivering_by_carrier in the getOrderStatuses response (structural mock)', async () => {
      const response: OrderStatusResponse = {
        orders: [{ id: 300, supplierStatus: 'confirm', wbStatus: 'delivering_by_carrier' }],
      };
      mockClient.post.mockResolvedValue(response);

      const result = await ordersFbs.getOrderStatuses({ orders: [300] });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/orders/status',
        { orders: [300] },
        expect.objectContaining({ rateLimitKey: 'orders-fbs.postOrdersStatus' })
      );
      const item: OrderStatusItem | undefined = result.orders?.[0];
      expect(item?.wbStatus).toBe('delivering_by_carrier');
      const status: OrderWbStatus = 'delivering_by_carrier';
      expect([status]).toContain(result.orders![0].wbStatus);
    });

    it('keeps accepted_by_carrier and sent_to_carrier valid (pre-2026-11-12 orders) alongside the new value', async () => {
      const legacyStatuses: OrderWbStatus[] = ['accepted_by_carrier', 'sent_to_carrier'];
      const allStatuses: OrderWbStatus[] = [
        ...legacyStatuses,
        'delivering_by_carrier',
        'waiting',
        'sorted',
        'sold',
        'canceled',
        'canceled_by_client',
        'declined_by_client',
        'defect',
        'ready_for_pickup',
        'postponed_delivery',
      ];
      mockClient.post.mockResolvedValue({
        orders: allStatuses.map((wbStatus, id) => ({
          id,
          supplierStatus: 'complete' as const,
          wbStatus,
        })),
      });

      const result = await ordersFbs.getOrderStatuses({ orders: allStatuses.map((_, id) => id) });

      expect(result.orders).toHaveLength(allStatuses.length);
      expect(result.orders!.map((o) => o.wbStatus)).toEqual(allStatuses);
    });

    /** Extracts every `wbStatus: ... enum:` list from a spec (comment lines skipped). */
    const wbStatusEnums = (spec: string): string[][] => {
      const lines = spec.split('\n');
      const blocks: string[][] = [];
      lines.forEach((line, i) => {
        if (!/^\s+wbStatus:\s*$/.test(line)) return;
        const enumAt = lines.findIndex((l, j) => j > i && j < i + 6 && /^\s+enum:\s*$/.test(l));
        if (enumAt === -1) return;
        const values: string[] = [];
        for (let k = enumAt + 1; k < lines.length; k++) {
          if (/^\s+- \w+\s*$/.test(lines[k])) values.push(lines[k].trim());
          else if (!/^\s*(#.*)?$/.test(lines[k])) break;
        }
        blocks.push(values);
      });
      return blocks;
    };

    it('mirrors delivering_by_carrier in the OpenAPI root spec and shard wbStatus enum', () => {
      const expected = [
        '- waiting',
        '- sorted',
        '- sold',
        '- canceled',
        '- canceled_by_client',
        '- declined_by_client',
        '- defect',
        '- ready_for_pickup',
        '- postponed_delivery',
        '- accepted_by_carrier',
        '- sent_to_carrier',
        '- delivering_by_carrier',
      ];

      for (const spec of [rootSpec, shardSpec]) {
        const blocks = wbStatusEnums(spec);
        expect(blocks.length).toBeGreaterThan(0);
        for (const values of blocks) {
          expect(values).toEqual(expected);
        }
        // status legend documents the new value and keeps the superseded ones
        expect(spec).toContain('`delivering_by_carrier`');
        expect(spec).toContain('`accepted_by_carrier`');
        expect(spec).toContain('`sent_to_carrier`');
      }
    });

    it('flags the superseded values as @deprecated in the OrderWbStatus JSDoc', () => {
      const start = typeSource.indexOf('export type OrderWbStatus');
      const union = typeSource.slice(start, typeSource.indexOf(';\n', start) + 2);
      const members = [...union.matchAll(/^\s*\| '(\w+)';?\s*$/gm)].map((m) => `'${m[1]}'`);

      expect(members).toEqual([
        "'waiting'",
        "'sorted'",
        "'sold'",
        "'canceled'",
        "'canceled_by_client'",
        "'declined_by_client'",
        "'defect'",
        "'ready_for_pickup'",
        "'postponed_delivery'",
        "'accepted_by_carrier'",
        "'sent_to_carrier'",
        "'delivering_by_carrier'",
      ]);
      expect(union.match(/@deprecated/g)).toHaveLength(2);
      // one @deprecated line directly above each superseded member
      expect(union).toMatch(/@deprecated[^\n]*\n\s+\| 'accepted_by_carrier'/);
      expect(union).toMatch(/@deprecated[^\n]*\n\s+\| 'sent_to_carrier'/);
      expect(union).not.toMatch(/@deprecated[^\n]*\n\s+\| 'delivering_by_carrier'/);
      expect(union).toContain('2026-11-12');
    });
  });

  // ============================================================================
  // createSupply()
  // ============================================================================

  describe('createSupply', () => {
    it('should call POST on the correct URL and return created supply ID', async () => {
      const requestData = { name: 'Test Supply January' };
      const mockResponse = { id: 'WB-GI-12345' };

      mockClient.post.mockResolvedValue(mockResponse);

      const result = await ordersFbs.createSupply(requestData);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies',
        requestData,
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
      expect(result).toEqual(mockResponse);
      expect(result.id).toBe('WB-GI-12345');
    });

    it('should create a supply with a name', async () => {
      const requestData = { name: 'Morning Batch 2025-01-15' };
      mockClient.post.mockResolvedValue({ id: 'WB-GI-99999' });

      await ordersFbs.createSupply(requestData);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies',
        { name: 'Morning Batch 2025-01-15' },
        expect.any(Object)
      );
    });

    it('should create a supply without a name', async () => {
      const requestData = {};
      mockClient.post.mockResolvedValue({ id: 'WB-GI-00001' });

      await ordersFbs.createSupply(requestData);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies',
        {},
        expect.any(Object)
      );
    });

    it('should pass the rateLimitKey in options', async () => {
      mockClient.post.mockResolvedValue({ id: 'WB-GI-00001' });

      await ordersFbs.createSupply({});

      expect(mockClient.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({ rateLimitKey: 'orders-fbs.postSupplies' })
      );
    });
  });

  // ============================================================================
  // supplies()
  // ============================================================================

  describe('supplies', () => {
    it('should call GET on the correct URL and return supplies with pagination', async () => {
      const mockResponse = {
        next: 54321,
        supplies: [
          {
            id: 'WB-GI-12345',
            done: false,
            createdAt: '2025-01-10T08:00:00Z',
            closedAt: '',
            scanDt: '',
            name: 'Test Supply',
            cargoType: 1,
          },
          {
            id: 'WB-GI-12346',
            done: true,
            createdAt: '2025-01-09T10:00:00Z',
            closedAt: '2025-01-09T18:00:00Z',
            scanDt: '2025-01-10T09:00:00Z',
            name: 'Completed Supply',
            cargoType: 2,
          },
        ],
      };

      mockClient.get.mockResolvedValue(mockResponse);

      const result = await ordersFbs.supplies({ limit: 100, next: 0 });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies',
        expect.objectContaining({
          params: { limit: 100, next: 0 },
          rateLimitKey: expect.any(String),
        })
      );
      expect(result).toEqual(mockResponse);
      expect(result.supplies).toHaveLength(2);
      expect(result.next).toBe(54321);
    });

    it('should pass pagination params correctly', async () => {
      mockClient.get.mockResolvedValue({ supplies: [] });

      await ordersFbs.supplies({ limit: 25, next: 500 });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies',
        expect.objectContaining({
          params: { limit: 25, next: 500 },
        })
      );
    });

    it('should handle call without params (undefined)', async () => {
      mockClient.get.mockResolvedValue({ supplies: [] });

      const result = await ordersFbs.supplies();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies',
        expect.objectContaining({ params: undefined })
      );
      expect(result).toEqual({ supplies: [] });
    });

    it('should pass the rateLimitKey in options', async () => {
      mockClient.get.mockResolvedValue({ supplies: [] });

      await ordersFbs.supplies({ limit: 10, next: 0 });

      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: 'orders-fbs.supplies' })
      );
    });
  });

  // ============================================================================
  // updateSuppliesDeliver()
  // ============================================================================

  describe('updateSuppliesDeliver', () => {
    it('should call PATCH on the correct URL with supply ID', async () => {
      const supplyId = 'WB-GI-12345';
      mockClient.patch.mockResolvedValue(undefined);

      await ordersFbs.updateSuppliesDeliver(supplyId);

      expect(mockClient.patch).toHaveBeenCalledWith(
        `https://marketplace-api.wildberries.ru/api/v3/supplies/${supplyId}/deliver`,
        undefined,
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });

    it('should return void on success', async () => {
      mockClient.patch.mockResolvedValue(undefined);

      const result = await ordersFbs.updateSuppliesDeliver('WB-GI-67890');

      expect(result).toBeUndefined();
    });

    it('should pass the rateLimitKey in options', async () => {
      mockClient.patch.mockResolvedValue(undefined);

      await ordersFbs.updateSuppliesDeliver('WB-GI-12345');

      expect(mockClient.patch).toHaveBeenCalledWith(
        expect.any(String),
        undefined,
        expect.objectContaining({ rateLimitKey: 'orders-fbs.patchSuppliesDeliver' })
      );
    });

    it('should propagate 409 error for invalid metadata', async () => {
      const error = new WBAPIError('Metadata validation failed', 409, {
        detail: 'ImeiIsNotFilled',
        orders: [{ id: 123, meta: { imei: { status: 'invalid' } } }],
      });
      mockClient.patch.mockRejectedValue(error);

      await expect(ordersFbs.updateSuppliesDeliver('WB-GI-12345')).rejects.toThrow(WBAPIError);
      await expect(ordersFbs.updateSuppliesDeliver('WB-GI-12345')).rejects.toThrow(
        'Metadata validation failed'
      );
    });

    // task-266 — 409 supply checks (WB news 2026-12-21, effective 2026-12-15)

    it('should propagate 409 SupplyNeedBoxes for a pickup-point supply without shipping units', async () => {
      const error = new WBAPIError('Supply need boxes', 409, {
        code: 'SupplyNeedBoxes',
        message: 'Не удалось обработать поставку. Добавьте в неё грузоместа (короба).',
      });
      mockClient.patch.mockRejectedValue(error);

      await expect(ordersFbs.updateSuppliesDeliver('WB-GI-12345')).rejects.toBe(error);
      expect(error.statusCode).toBe(409);
      expect(error.name).toBe('WBAPIError'); // no metaDetails -> not a MetaValidationFailError
      expect((error.response as { code: string }).code).toBe('SupplyNeedBoxes');
    });

    it('should propagate 409 WaybillRequired for a transport-company supply without a validated waybill', async () => {
      const error = new WBAPIError('Waybill required', 409, {
        code: 'WaybillRequired',
        message: 'Укажите идентификатор ЭТрН',
      });
      mockClient.patch.mockRejectedValue(error);

      await expect(ordersFbs.updateSuppliesDeliver('WB-GI-12345')).rejects.toThrow(WBAPIError);
      expect((error.response as { code: string }).code).toBe('WaybillRequired');
    });

    it('JSDoc documents the two new 409 codes and cross-links the fixing methods', () => {
      const at = moduleSource.indexOf('async updateSuppliesDeliver(');
      expect(at).toBeGreaterThan(-1);
      const jsdoc = moduleSource.slice(moduleSource.lastIndexOf('/**', at), at);

      expect(jsdoc).toMatch(/effective 2026-12-15/);
      expect(jsdoc).toMatch(/`SupplyNeedBoxes`/);
      expect(jsdoc).toMatch(/pickup point \(ПВЗ\) but has no[^]*?shipping units/);
      expect(jsdoc).toMatch(/`WaybillRequired`/);
      expect(jsdoc).toMatch(/"shippingType":"transportCompany"/);
      expect(jsdoc).toMatch(/`updateSuppliesWaybill\(\)`/);
      expect(jsdoc).toMatch(/`getSuppliesWaybillStatus\(\)`/);
      expect(jsdoc).toMatch(/`createSuppliesTrbx\(\)`/);
      // the plain-409 fallback of the @throws clause lists both codes
      expect(jsdoc).toMatch(
        /Falls back to \{@link WBAPIError\} for 409s[^]*?without `metaDetails`[^]*?`SupplyNeedBoxes`[^]*?`WaybillRequired`/
      );
    });
  });

  // ============================================================================
  // addOrdersToSupply() — bulk
  // ============================================================================

  describe('addOrdersToSupply', () => {
    it('should call PATCH on the correct marketplace URL with supply ID and order data', async () => {
      const supplyId = 'WB-GI-12345';
      const requestData = { orders: [123456789, 987654321, 555666777] };

      mockClient.patch.mockResolvedValue(undefined);

      await ordersFbs.addOrdersToSupply(supplyId, requestData);

      expect(mockClient.patch).toHaveBeenCalledWith(
        `https://marketplace-api.wildberries.ru/api/marketplace/v3/supplies/${supplyId}/orders`,
        requestData,
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });

    it('should return void on success', async () => {
      mockClient.patch.mockResolvedValue(undefined);

      const result = await ordersFbs.addOrdersToSupply('WB-GI-12345', {
        orders: [123456789],
      });

      expect(result).toBeUndefined();
    });

    it('should pass the rateLimitKey in options', async () => {
      mockClient.patch.mockResolvedValue(undefined);

      await ordersFbs.addOrdersToSupply('WB-GI-12345', { orders: [123456789] });

      expect(mockClient.patch).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({ rateLimitKey: 'orders-fbs.patchMarketplaceSuppliesOrders' })
      );
    });
  });

  // ============================================================================
  // getSupplyOrderIds() — bulk
  // ============================================================================

  describe('getSupplyOrderIds', () => {
    it('should call GET on the correct marketplace URL with supply ID', async () => {
      const supplyId = 'WB-GI-12345';
      const mockResponse = {
        orderIds: [123456789, 987654321, 555666777],
      };

      mockClient.get.mockResolvedValue(mockResponse);

      const result = await ordersFbs.getSupplyOrderIds(supplyId);

      expect(mockClient.get).toHaveBeenCalledWith(
        `https://marketplace-api.wildberries.ru/api/marketplace/v3/supplies/${supplyId}/order-ids`,
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
      expect(result).toEqual(mockResponse);
      expect(result.orderIds).toHaveLength(3);
    });

    it('should return empty orderIds when supply has no orders', async () => {
      mockClient.get.mockResolvedValue({ orderIds: [] });

      const result = await ordersFbs.getSupplyOrderIds('WB-GI-00001');

      expect(result.orderIds).toEqual([]);
    });

    it('should pass the rateLimitKey in options', async () => {
      mockClient.get.mockResolvedValue({ orderIds: [] });

      await ordersFbs.getSupplyOrderIds('WB-GI-12345');

      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: 'orders-fbs.getMarketplaceSuppliesOrderIds' })
      );
    });
  });

  // ============================================================================
  // getOrdersMetaBulk() — bulk
  // ============================================================================

  describe('getOrdersMetaBulk', () => {
    it('should call POST on the correct marketplace URL with order IDs and return metadata', async () => {
      const requestData = { orders: [123456789, 987654321] };
      const mockResponse = {
        orders: [
          {
            id: 123456789,
            meta: {
              imei: { value: '123456789012345' },
              sgtin: { code: 'sgtin-abc-123' },
            },
          },
          {
            id: 987654321,
            meta: {
              uin: { value: 'UIN-XYZ-789' },
            },
          },
        ],
      };

      mockClient.post.mockResolvedValue(mockResponse);

      const result = await ordersFbs.getOrdersMetaBulk(requestData);

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/marketplace/v3/orders/meta',
        requestData,
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
      expect(result).toEqual(mockResponse);
      expect(result.orders).toHaveLength(2);
    });

    it('should handle empty orders array in request', async () => {
      const requestData = { orders: [123456789] };
      const mockResponse = { orders: [] };

      mockClient.post.mockResolvedValue(mockResponse);

      const result = await ordersFbs.getOrdersMetaBulk(requestData);

      expect(result.orders).toEqual([]);
    });

    it('should pass the rateLimitKey in options', async () => {
      mockClient.post.mockResolvedValue({ orders: [] });

      await ordersFbs.getOrdersMetaBulk({ orders: [123456789] });

      expect(mockClient.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({ rateLimitKey: 'orders-fbs.postMarketplaceOrdersMeta' })
      );
    });
  });

  // ============================================================================
  // getOrdersArchive()
  // ============================================================================

  describe('getOrdersArchive', () => {
    it('should call GET on the correct URL with query params and return archived orders with pagination', async () => {
      const mockResponse = {
        next: 500,
        orders: [
          {
            cargoType: 'mgt',
            colorCode: null,
            createdAt: '2025-06-01T08:00:00Z',
            crossBorder: null,
            crossBorderType: 'local',
            id: 1234567890,
            isZeroOrder: false,
            metaDetails: [],
            options: {},
            orderUid: 'a1b2c3d4-uuid',
            priceInfo: {
              convertedCurrencyCode: 0,
              convertedPrice: 1000,
              currencyCode: 0,
              price: 1000,
            },
            product: {
              article: 'Article-1',
              chrtId: 111,
              nmId: 222,
              skus: ['sku-1'],
            },
            rid: 'rid-1',
            scanPrice: null,
            status: { supplierStatus: 'active', wbStatus: 'waiting' },
            stickerId: 0,
            supplyId: null,
            warehouseId: 1,
          },
        ],
      };

      mockClient.get.mockResolvedValue(mockResponse);

      const result = await ordersFbs.getOrdersArchive({
        year: 2025,
        month: 6,
        next: 0,
        limit: 100,
      });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/orders/archive',
        expect.objectContaining({
          params: { year: 2025, month: 6, next: 0, limit: 100 },
          rateLimitKey: expect.any(String),
        })
      );
      expect(result).toEqual(mockResponse);
      expect(result.orders).toHaveLength(1);
      expect(result.next).toBe(500);
    });

    it('should pass the correct rateLimitKey in options', async () => {
      mockClient.get.mockResolvedValue({ next: null, orders: [] });

      await ordersFbs.getOrdersArchive({ year: 2025, month: 1, next: 0, limit: 50 });

      expect(mockClient.get).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ rateLimitKey: 'orders-fbs.ordersArchive' })
      );
    });

    it('should passthrough response when pagination is exhausted (next === null)', async () => {
      const mockResponse = { next: null, orders: [] };
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await ordersFbs.getOrdersArchive({
        year: 2024,
        month: 12,
        next: 999,
        limit: 200,
      });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/orders/archive',
        expect.objectContaining({
          params: { year: 2024, month: 12, next: 999, limit: 200 },
        })
      );
      expect(result).toEqual(mockResponse);
      expect(result.next).toBeNull();
    });
  });
});

describe('APIErrorV2 type (v3.APIErrorV2 envelope)', () => {
  it('accepts the full required+optional shape', () => {
    const err: APIErrorV2 = {
      title: 'Bad Request',
      detail: 'orderId is required',
      errors: [{ location: 'path', message: 'missing', value: null }],
      origin: 'orders-fbs',
      requestId: 'req-123',
      status: 400,
      code: 'invalid_request',
    };
    expect(err.title).toBe('Bad Request');
    expect(err.status).toBe(400);
  });

  it('accepts the minimal required-only shape (title + detail)', () => {
    const err: APIErrorV2 = { title: 'Forbidden', detail: 'access denied' };
    expect(err.title).toBe('Forbidden');
    expect(err.errors).toBeUndefined();
  });
});

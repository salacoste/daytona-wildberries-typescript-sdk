/**
 * Unit tests for OrdersFbsModule — Supply Management & Specialized Operations
 *
 * Tests covering:
 * - Supply management (get, delete, barcode, cancel order)
 * - TRBX (boxes) operations (list, create, delete, stickers)
 * - Specialized/cross-border (status history, client info)
 * - Reshipment orders
 * - SPOT (EAEU road-import declarations): OKSM countries, supply SPOT data, QR code
 *
 * @module tests/unit/modules/orders-fbs-supply.test
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OrdersFbsModule } from '../../../src/modules/orders-fbs';
import type { BaseClient } from '../../../src/client/base-client';
import type { UpdateSuppliesShippingMethodRequest } from '../../../src/types/orders-fbs.types';
import { WBAPIError } from '../../../src/errors/base-error';

const moduleSource = readFileSync(
  resolve(__dirname, '../../../src/modules/orders-fbs/index.ts'),
  'utf8'
);

/** JSDoc block that precedes the given method signature in the module source */
function jsdocOf(methodSignature: string): string {
  const at = moduleSource.indexOf(methodSignature);
  expect(at, `${methodSignature} not found in module source`).toBeGreaterThan(-1);
  return moduleSource.slice(moduleSource.lastIndexOf('/**', at), at);
}

describe('OrdersFbsModule — Supply Management & Specialized Operations', () => {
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
  // SUPPLY MANAGEMENT
  // ============================================================================

  describe('getSupply', () => {
    it('should fetch supply information by supplyId', async () => {
      const mockSupply = {
        id: 'WB-GI-12345',
        done: false,
        createdAt: '2025-01-15T10:30:00Z',
        closedAt: '',
        scanDt: '',
        name: 'Test Supply',
        cargoType: 1 as const,
        crossBorderType: 0 as const,
        destinationOfficeId: 507,
      };

      mockClient.get.mockResolvedValue(mockSupply);

      const result = await ordersFbs.getSupply('WB-GI-12345');

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies/WB-GI-12345',
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
      expect(result).toEqual(mockSupply);
    });

    it('should pass through recommendedWhId + isPickupPointShipmentAllowed fields', async () => {
      const mockSupply = {
        id: 'WB-GI-99999',
        done: false,
        name: 'Supply with new fields',
        cargoType: 1,
        destinationOfficeId: 507,
        recommendedWhId: 123569,
        isPickupPointShipmentAllowed: true,
      };

      mockClient.get.mockResolvedValue(mockSupply);

      const result = await ordersFbs.getSupply('WB-GI-99999');

      expect(result.recommendedWhId).toBe(123569);
      expect(result.isPickupPointShipmentAllowed).toBe(true);
    });

    it('should pass through spotAvailable field (SPOT availability flag)', async () => {
      const mockSupply = {
        id: 'WB-GI-1234567',
        done: false,
        name: 'SPOT-eligible supply',
        cargoType: 1,
        spotAvailable: true,
      };

      mockClient.get.mockResolvedValue(mockSupply);

      const result = await ordersFbs.getSupply('WB-GI-1234567');

      expect(result.spotAvailable).toBe(true);
    });
  });

  // ============================================================================
  // getSupplies (alias for supplies)
  // ============================================================================

  describe('getSupplies', () => {
    it('should fetch supplies list with same URL + rateLimitKey as supplies()', async () => {
      const mockSupplies = {
        supplies: [{ id: 'WB-GI-12345', name: 'Supply A' }],
        next: 100,
      };

      mockClient.get.mockResolvedValue(mockSupplies);

      const result = await ordersFbs.getSupplies({ limit: 1, next: 0 });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies',
        expect.objectContaining({
          params: { limit: 1, next: 0 },
          rateLimitKey: 'orders-fbs.supplies',
        })
      );
      expect(result).toEqual(mockSupplies);
    });

    it('should return identical results to supplies() for the same input (delegation)', async () => {
      const mockSupplies = {
        supplies: [{ id: 'WB-GI-67890', name: 'Supply B' }],
        next: 50,
      };

      mockClient.get.mockResolvedValue(mockSupplies);

      const params = { limit: 1, next: 0 };
      const aliasResult = await ordersFbs.getSupplies(params);
      const originalResult = await ordersFbs.supplies(params);

      expect(aliasResult).toEqual(originalResult);
      expect(mockClient.get).toHaveBeenNthCalledWith(
        1,
        'https://marketplace-api.wildberries.ru/api/v3/supplies',
        expect.objectContaining({ rateLimitKey: 'orders-fbs.supplies' })
      );
      expect(mockClient.get).toHaveBeenNthCalledWith(
        2,
        'https://marketplace-api.wildberries.ru/api/v3/supplies',
        expect.objectContaining({ rateLimitKey: 'orders-fbs.supplies' })
      );
    });
  });

  // ============================================================================
  // deleteSupply
  // ============================================================================

  describe('deleteSupply', () => {
    it('should delete a supply by supplyId', async () => {
      mockClient.delete.mockResolvedValue(undefined);

      await ordersFbs.deleteSupply('WB-GI-12345');

      expect(mockClient.delete).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies/WB-GI-12345',
        undefined,
        { rateLimitKey: 'orders-fbs.deleteSupplies' }
      );
    });
  });

  // ============================================================================
  // getSuppliesBarcode
  // ============================================================================

  describe('getSuppliesBarcode', () => {
    it('should fetch supply barcode with type parameter', async () => {
      const mockBarcode = {
        barcode: 'WB-GI-12345-BARCODE',
        file: 'base64encodedpngdata==',
      };

      mockClient.get.mockResolvedValue(mockBarcode);

      const result = await ordersFbs.getSuppliesBarcode('WB-GI-12345', { type: 'png' });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies/WB-GI-12345/barcode',
        expect.objectContaining({
          params: { type: 'png' },
          rateLimitKey: expect.any(String),
        })
      );
      expect(result).toEqual(mockBarcode);
    });

    it('should fetch supply barcode without type parameter', async () => {
      const mockBarcode = {
        barcode: 'WB-GI-12345-BARCODE',
        file: 'base64encodedsvgdata==',
      };

      mockClient.get.mockResolvedValue(mockBarcode);

      const result = await ordersFbs.getSuppliesBarcode('WB-GI-12345');

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies/WB-GI-12345/barcode',
        expect.objectContaining({
          params: undefined,
          rateLimitKey: expect.any(String),
        })
      );
      expect(result).toEqual(mockBarcode);
    });
  });

  // ============================================================================
  // updateOrdersCancel
  // ============================================================================

  describe('updateOrdersCancel', () => {
    it('should cancel an assembly task by orderId', async () => {
      mockClient.patch.mockResolvedValue(undefined);

      await ordersFbs.updateOrdersCancel(98765432);

      expect(mockClient.patch).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/orders/98765432/cancel',
        undefined,
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });
  });

  // ============================================================================
  // TRBX (Boxes) Operations
  // ============================================================================

  describe('getSuppliesTrbx', () => {
    it('should fetch boxes for a supply', async () => {
      const mockTrbx = {
        trbxes: [{ id: 'TRBX-001' }, { id: 'TRBX-002' }, { id: 'TRBX-003' }],
      };

      mockClient.get.mockResolvedValue(mockTrbx);

      const result = await ordersFbs.getSuppliesTrbx('WB-GI-12345');

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies/WB-GI-12345/trbx',
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
      expect(result).toEqual(mockTrbx);
      expect(result.trbxes).toHaveLength(3);
    });
  });

  // ============================================================================
  // createSuppliesTrbx
  // ============================================================================

  describe('createSuppliesTrbx', () => {
    it('should create boxes for a supply with specified amount', async () => {
      const mockResponse = {
        trbxIds: ['TRBX-001', 'TRBX-002', 'TRBX-003'],
      };

      mockClient.post.mockResolvedValue(mockResponse);

      const result = await ordersFbs.createSuppliesTrbx('WB-GI-12345', { amount: 3 });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies/WB-GI-12345/trbx',
        { amount: 3 },
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
      expect(result).toEqual(mockResponse);
      expect(result.trbxIds).toHaveLength(3);
    });

    it('should propagate 409 FailedToAddSupplyTrbx when the shipping-unit count exceeds the limit', async () => {
      // Rule since 2026-12-21: max shipping units = half the orders in the supply
      // (10 orders -> 5, 20 -> 10, 21 -> 11)
      const error = new WBAPIError('Failed to add supply trbx', 409, {
        code: 'FailedToAddSupplyTrbx',
        message: 'Shipping units count exceeded',
      });
      mockClient.post.mockRejectedValue(error);

      await expect(
        ordersFbs.createSuppliesTrbx('WB-GI-12345', { amount: 6 }) // 10 orders -> max 5
      ).rejects.toBe(error);
      await expect(ordersFbs.createSuppliesTrbx('WB-GI-12345', { amount: 6 })).rejects.toThrow(
        WBAPIError
      );
      expect(error.statusCode).toBe(409);
    });

    it('JSDoc documents the half-of-orders count rule, orders-first workflow and the 409 code', () => {
      const jsdoc = jsdocOf('async createSuppliesTrbx(');

      expect(jsdoc).toMatch(/at most half the number of orders/);
      expect(jsdoc).toMatch(/10 orders →[^]*?max 5 units, 20 → 10, 21 → 11/);
      expect(jsdoc).toMatch(/one unit may hold several orders/i);
      expect(jsdoc).toMatch(/Add the orders to the supply FIRST/);
      expect(jsdoc).toMatch(/updateSuppliesDeliver\(\)` returns a 409 `SupplyNeedBoxes`/);
      expect(jsdoc).toMatch(
        /@throws \{WBAPIError\} 409 — shipping-unit count exceeded \(`FailedToAddSupplyTrbx`\)/
      );
      expect(jsdoc).toMatch(/effective 2026-12-15/);
    });
  });

  // ============================================================================
  // deleteSuppliesTrbx
  // ============================================================================

  describe('deleteSuppliesTrbx', () => {
    it('should delete boxes from a supply by trbxIds', async () => {
      mockClient.delete.mockResolvedValue(undefined);

      const trbxIds = ['TRBX-001', 'TRBX-002'];

      await ordersFbs.deleteSuppliesTrbx('WB-GI-12345', { trbxIds });

      expect(mockClient.delete).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies/WB-GI-12345/trbx',
        { trbxIds: ['TRBX-001', 'TRBX-002'] },
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
    });
  });

  // ============================================================================
  // createTrbxSticker
  // ============================================================================

  describe('createTrbxSticker', () => {
    it('should fetch box stickers with type param and trbxIds', async () => {
      const mockStickers = {
        stickers: [
          {
            barcode: 'TRBX-001-BC',
            file: 'base64stickerdata001==',
          },
          {
            barcode: 'TRBX-002-BC',
            file: 'base64stickerdata002==',
          },
        ],
      };

      mockClient.post.mockResolvedValue(mockStickers);

      const trbxIds = ['TRBX-001', 'TRBX-002'];
      const result = await ordersFbs.createTrbxSticker('WB-GI-12345', { type: 'png' }, { trbxIds });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies/WB-GI-12345/trbx/stickers',
        { trbxIds: ['TRBX-001', 'TRBX-002'] },
        expect.objectContaining({
          params: { type: 'png' },
          rateLimitKey: expect.any(String),
        })
      );
      expect(result).toEqual(mockStickers);
      expect(result.stickers).toHaveLength(2);
    });
  });

  // ============================================================================
  // SPECIALIZED / CROSS-BORDER
  // ============================================================================

  describe('createStatusHistory', () => {
    it('should fetch cross-border status history for given orders', async () => {
      const mockHistory = {
        orders: [
          {
            deliveryDate: '2025-02-01',
            statuses: [
              { date: '2025-01-20T08:00:00Z', code: 'accepted' },
              { date: '2025-01-22T14:30:00Z', code: 'in_transit' },
            ],
            orderID: 98765432,
          },
          {
            deliveryDate: '2025-02-03',
            statuses: [{ date: '2025-01-21T10:00:00Z', code: 'accepted' }],
            orderID: 11223344,
          },
        ],
      };

      mockClient.post.mockResolvedValue(mockHistory);

      const result = await ordersFbs.createStatusHistory({ orders: [98765432, 11223344] });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/orders/status/history',
        { orders: [98765432, 11223344] },
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
      expect(result).toEqual(mockHistory);
      expect(result.orders).toHaveLength(2);
      expect(result.orders![0].statuses).toHaveLength(2);
    });
  });

  // ============================================================================
  // createOrdersClient
  // ============================================================================

  describe('createOrdersClient', () => {
    it('should fetch client info for cross-border Turkey orders', async () => {
      const mockClientInfo = {
        orders: [
          {
            firstName: 'Mehmet',
            fullName: 'Yilmaz Mehmet',
            lastName: 'Yilmaz',
            middleName: '',
            orderID: 98765432,
            phone: '+905551234567',
            phoneCode: '',
          },
        ],
      };

      mockClient.post.mockResolvedValue(mockClientInfo);

      const result = await ordersFbs.createOrdersClient({ orders: [98765432] });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/orders/client',
        { orders: [98765432] },
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
      expect(result).toEqual(mockClientInfo);
      expect(result.orders).toHaveLength(1);
      expect(result.orders![0].orderID).toBe(98765432);
    });
  });

  // ============================================================================
  // RESHIPMENT
  // ============================================================================

  describe('getOrdersReshipment', () => {
    it('should fetch all orders requiring reshipment', async () => {
      const mockReshipment = {
        orders: [
          { supplyID: 'WB-GI-12345', orderID: 98765432 },
          { supplyID: 'WB-GI-12345', orderID: 55667788 },
          { supplyID: 'WB-GI-67890', orderID: 11223344 },
        ],
      };

      mockClient.get.mockResolvedValue(mockReshipment);

      const result = await ordersFbs.getOrdersReshipment();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/v3/supplies/orders/reshipment',
        expect.objectContaining({ rateLimitKey: expect.any(String) })
      );
      expect(result).toEqual(mockReshipment);
      expect(result.orders).toHaveLength(3);
    });
  });

  // ============================================================================
  // SPOT (EAEU road-import declarations)
  // ============================================================================

  describe('SPOT methods', () => {
    it('getSpotCountries should fetch the OKSM country list', async () => {
      const mockCountries = {
        countries: [
          { code: '036', name: 'Австралия' },
          { code: '112', name: 'Беларусь' },
          { code: '417', name: 'Киргизия' },
        ],
      };

      mockClient.get.mockResolvedValue(mockCountries);

      const result = await ordersFbs.getSpotCountries();

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/dictionaries/countries/oksm',
        expect.objectContaining({ rateLimitKey: 'orders-fbs.getSpotCountries' })
      );
      expect(result).toEqual(mockCountries);
      expect(result.countries).toHaveLength(3);
    });

    it('updateSupplySpot should PUT SPOT data with the supplyId in the URL', async () => {
      mockClient.put.mockResolvedValue(undefined);

      const spotData = {
        carrierName: 'ООО СПОТ',
        carrierTaxNumber: '7588179007',
        carrierCountryCode: '112',
        vehicleRegistrationNumber: 'А123АА100',
        trailerRegistrationNumber: 'АА000100',
      };

      await ordersFbs.updateSupplySpot('WB-GI-123456789', spotData);

      expect(mockClient.put).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/supplies/WB-GI-123456789/spot',
        spotData,
        expect.objectContaining({ rateLimitKey: 'orders-fbs.putSupplySpot' })
      );
      expect(mockClient.put).toHaveBeenCalledTimes(1);
    });

    it('getSuppliesSpotList should POST supply IDs and return per-supply SPOT data', async () => {
      const mockSpotList = {
        supplies: [
          {
            id: 'WB-GI-0000001',
            spot: {
              carrierTaxNumber: '7588179007',
              carrierName: 'ООО СПОТ',
              carrierCountryCode: '112',
              vehicleRegistrationNumber: 'А123АА100',
              trailerRegistrationNumber: 'АА000100',
              status: 'completed' as const,
            },
          },
          {
            id: 'WB-GI-0000002',
            spot: {
              carrierTaxNumber: '7588179007',
              carrierName: 'ООО СПОТ',
              carrierCountryCode: '112',
              vehicleRegistrationNumber: 'А123АА100',
              status: 'failed' as const,
              errorCode: 'doppFailed' as const,
            },
          },
          {
            id: 'WB-GI-0000003',
            error: { title: 'NotFound', detail: 'Not Found' },
          },
          {
            id: 'WB-GI-0000004',
            error: { title: 'SpotActionNotAllowed', detail: 'Spot Action Not Allowed' },
          },
        ],
      };

      mockClient.post.mockResolvedValue(mockSpotList);

      const result = await ordersFbs.getSuppliesSpotList({ supplyIds: ['WB-GI-0000001'] });

      expect(mockClient.post).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/supplies/spot/list',
        { supplyIds: ['WB-GI-0000001'] },
        expect.objectContaining({ rateLimitKey: 'orders-fbs.postSuppliesSpotList' })
      );
      expect(result).toEqual(mockSpotList);
      expect(result.supplies).toHaveLength(4);
      expect(result.supplies[0].spot?.status).toBe('completed');
      expect(result.supplies[1].spot?.errorCode).toBe('doppFailed');
      expect(result.supplies[2].error?.title).toBe('NotFound');
    });

    it('getSupplySpotStickers should fetch the base64 SPOT QR code', async () => {
      const mockQr = { qrCode: 'U3dhZ2dlciByb2Nrcw==' };

      mockClient.get.mockResolvedValue(mockQr);

      const result = await ordersFbs.getSupplySpotStickers('WB-GI-123456789');

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/supplies/WB-GI-123456789/stickers/spot',
        expect.objectContaining({ rateLimitKey: 'orders-fbs.getSupplySpotStickers' })
      );
      expect(result).toEqual(mockQr);
    });
  });

  // ============================================================================
  // SHIPPING (supply shipping parameters)
  // ============================================================================

  describe('Shipping methods', () => {
    it('getSupplyShippingPoints should fetch per-supply shipping points filtered by city + officeType', async () => {
      const mockResponse = {
        shippingPoints: [
          {
            id: 100,
            name: 'Москва Морской',
            address: 'г Москва, Морской Проспект 54',
            city: 'Москва',
            officeType: 'pfc' as const,
            latitude: 37.588898,
            longitude: 55.386871,
            fulfillment: true,
            available: true,
          },
          {
            id: 101,
            name: 'Москва Коломенская',
            address: 'г Москва, Проспект Андропова 26',
            city: 'Москва',
            officeType: 'pp' as const,
            latitude: 37.653453,
            longitude: 55.687129,
            fulfillment: false,
            // pickup point overloaded on the planned date
            available: false,
          },
        ],
      };

      mockClient.get.mockResolvedValue(mockResponse);

      const result = await ordersFbs.getSupplyShippingPoints('WB-GI-100', {
        city: 'Москва',
        officeType: 'sc,pp',
      });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/supplies/WB-GI-100/shipping-points',
        {
          params: { city: 'Москва', officeType: 'sc,pp' },
          rateLimitKey: 'orders-fbs.getSupplyShippingPoints',
        }
      );
      expect(result).toEqual(mockResponse);
      expect(result.shippingPoints).toHaveLength(2);
      expect(result.shippingPoints[0].officeType).toBe('pfc');
      expect(result.shippingPoints[0].available).toBe(true);
      expect(result.shippingPoints[1].available).toBe(false);
    });

    it('getSupplyShippingPoints should pass optional shippingDt through', async () => {
      mockClient.get.mockResolvedValue({ shippingPoints: [] });

      await ordersFbs.getSupplyShippingPoints('WB-GI-200', {
        city: 'Санкт-Петербург',
        officeType: 'sc',
        shippingDt: '2026-11-05',
      });

      expect(mockClient.get).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/supplies/WB-GI-200/shipping-points',
        {
          params: { city: 'Санкт-Петербург', officeType: 'sc', shippingDt: '2026-11-05' },
          rateLimitKey: 'orders-fbs.getSupplyShippingPoints',
        }
      );
    });

    it('updateShippingMethod should PATCH shipping parameters for a list of supplies', async () => {
      const mockResults = {
        results: [
          { supplyId: 'WB-GI-100', success: true },
          {
            supplyId: 'WB-GI-300',
            success: false,
            error: { code: 409, detail: 'SupplyAlreadyScanned' },
          },
        ],
      };

      mockClient.patch.mockResolvedValue(mockResults);

      const request = {
        data: [
          {
            supplyId: 'WB-GI-100',
            shippingDt: '2026-09-05',
            shippingPointId: 100,
            shippingType: 'selfShipping' as const,
          },
          {
            supplyId: 'WB-GI-300',
            shippingDt: '2026-09-05',
            shippingPointId: 100,
            shippingType: 'transportCompany' as const,
          },
        ],
      };

      const result = await ordersFbs.updateShippingMethod(request);

      expect(mockClient.patch).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/supplies/shipping-method',
        request,
        expect.objectContaining({ rateLimitKey: 'orders-fbs.patchSuppliesShippingMethod' })
      );
      expect(result).toEqual(mockResults);
      expect(result.results).toHaveLength(2);
      expect(result.results[0].success).toBe(true);
      expect(result.results[1].error?.detail).toBe('SupplyAlreadyScanned');
    });

    // task-266 (WB news 2026-12-21, effective 2026-12-15)

    it('updateShippingMethod should accept a supply without shippingDt and omit it from the request body', async () => {
      // shippingDt is optional: required only for cargoType 1 (МГТ) / 3 (КГТ+) orders
      mockClient.patch.mockResolvedValue({ results: [{ supplyId: 'WB-GI-100', success: true }] });

      const request: UpdateSuppliesShippingMethodRequest = {
        data: [
          {
            supplyId: 'WB-GI-100',
            shippingPointId: 100,
            shippingType: 'selfShipping',
          },
        ],
      };

      const result = await ordersFbs.updateShippingMethod(request);

      expect(mockClient.patch).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/supplies/shipping-method',
        {
          data: [{ supplyId: 'WB-GI-100', shippingPointId: 100, shippingType: 'selfShipping' }],
        },
        expect.objectContaining({ rateLimitKey: 'orders-fbs.patchSuppliesShippingMethod' })
      );
      expect(request.data[0]).not.toHaveProperty('shippingDt');
      expect(result.results).toEqual([{ supplyId: 'WB-GI-100', success: true }]);
    });

    it('updateShippingMethod should still pass shippingDt through when provided', async () => {
      mockClient.patch.mockResolvedValue({ results: [] });

      await ordersFbs.updateShippingMethod({
        data: [
          {
            supplyId: 'WB-GI-100',
            shippingDt: '2026-12-25',
            shippingPointId: 100,
            shippingType: 'transportCompany',
          },
        ],
      });

      expect(mockClient.patch).toHaveBeenCalledWith(
        expect.any(String),
        {
          data: [
            {
              supplyId: 'WB-GI-100',
              shippingDt: '2026-12-25',
              shippingPointId: 100,
              shippingType: 'transportCompany',
            },
          ],
        },
        expect.anything()
      );
    });

    it('updateShippingMethod should resolve (not throw) with a per-supply 409 for a supply without orders', async () => {
      // The method applies only to supplies with at least one order: an empty supply is
      // reported in results[].error (code 409) of the 200 response. WB does not publish
      // the exact `detail` string, so consumers must branch on `error.code`.
      const mockResults = {
        results: [
          { supplyId: 'WB-GI-100', success: true },
          {
            supplyId: 'WB-GI-EMPTY',
            success: false,
            error: { code: 409, detail: 'SupplyHasZeroOrders' },
          },
        ],
      };
      mockClient.patch.mockResolvedValue(mockResults);

      const result = await ordersFbs.updateShippingMethod({
        data: [
          { supplyId: 'WB-GI-100', shippingPointId: 100, shippingType: 'selfShipping' },
          { supplyId: 'WB-GI-EMPTY', shippingPointId: 100, shippingType: 'selfShipping' },
        ],
      });

      expect(mockClient.patch).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockResults);
      const failed = result.results.find((r) => r.supplyId === 'WB-GI-EMPTY');
      expect(failed?.success).toBe(false);
      expect(failed?.error?.code).toBe(409);
      // consumers branch on the code, not on the unpublished detail string
      expect(result.results.filter((r) => r.error?.code === 409)).toHaveLength(1);
    });

    it('JSDoc documents the optional shippingDt and the empty-supply 409', () => {
      const jsdoc = jsdocOf('async updateShippingMethod(');

      expect(jsdoc).toMatch(/`shippingDt` is optional since 2026-12-15/);
      expect(jsdoc).toMatch(/required ONLY for supplies containing small-sized items/);
      expect(jsdoc).toMatch(
        /`cargoType: 1`, МГТ\) and dimensional cargo\+ \(`cargoType: 3`, КГТ\+\)/
      );
      expect(jsdoc).toMatch(/applies only to supplies with at least one order/);
      expect(jsdoc).toMatch(/`error\.code` `409` inside the usual `200` response/);
      expect(jsdoc).toMatch(/exact `error\.detail` string is not published by WB/);
    });

    it('updateSuppliesWaybill should PATCH electronic waybill (ETrN) IDs for a list of supplies', async () => {
      const mockResults = {
        results: [
          { supplyId: 'WB-GI-100', success: true },
          {
            supplyId: 'WB-GI-400',
            success: false,
            error: { code: 409, detail: 'UnsuitableShippingType' },
          },
        ],
      };

      mockClient.patch.mockResolvedValue(mockResults);

      const request = {
        data: [
          { supplyId: 'WB-GI-100', waybillUuid: '550e8400-e29b-41d4-a716-445676543567' },
          { supplyId: 'WB-GI-400', waybillUuid: '660e8400-e29b-41d4-a716-445676543567' },
        ],
      };

      const result = await ordersFbs.updateSuppliesWaybill(request);

      expect(mockClient.patch).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/supplies/waybill',
        request,
        expect.objectContaining({ rateLimitKey: 'orders-fbs.patchSuppliesWaybill' })
      );
      expect(result).toEqual(mockResults);
      expect(result.results).toHaveLength(2);
      expect(result.results[0].success).toBe(true);
      expect(result.results[1].error?.detail).toBe('UnsuitableShippingType');
    });

    it('updateSuppliesWaybill should surface waybill-specific 409 codes per supply', async () => {
      const mockResults = {
        results: [
          {
            supplyId: 'WB-GI-300',
            success: false,
            error: { code: 409, detail: 'SupplyShippingRequired' },
          },
          {
            supplyId: 'WB-GI-500',
            success: false,
            error: { code: 409, detail: 'WaybillUUIDIsProcessing' },
          },
          {
            supplyId: 'WB-GI-600',
            success: false,
            error: { code: 409, detail: 'SupplyAlreadyScanned' },
          },
          { supplyId: 'WB-GI-99999999', success: false, error: { code: 404, detail: 'NotFound' } },
        ],
      };

      mockClient.patch.mockResolvedValue(mockResults);

      const result = await ordersFbs.updateSuppliesWaybill({
        data: [{ supplyId: 'WB-GI-300', waybillUuid: '550e8400-e29b-41d4-a716-445676543567' }],
      });

      const failed = result.results.filter((r) => !r.success);
      expect(failed).toHaveLength(4);
      expect(failed.map((r) => r.error?.detail)).toEqual([
        'SupplyShippingRequired',
        'WaybillUUIDIsProcessing',
        'SupplyAlreadyScanned',
        'NotFound',
      ]);
    });
  });

  // ============================================================================
  // WAYBILL STATUS (task-260, WB news 2026-12-21) — read-only POST
  // ============================================================================

  describe('getSuppliesWaybillStatus (task-260)', () => {
    const statusUrl =
      'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/supplies/waybill/status';

    it('should POST the supplyIds body to the waybill status URL with its own rate-limit key', async () => {
      mockClient.post.mockResolvedValue({ results: [] });

      const request = { supplyIds: ['WB-GI-100', 'WB-GI-400'] };

      await ordersFbs.getSuppliesWaybillStatus(request);

      expect(mockClient.post).toHaveBeenCalledTimes(1);
      expect(mockClient.post).toHaveBeenCalledWith(
        statusUrl,
        { supplyIds: ['WB-GI-100', 'WB-GI-400'] },
        expect.objectContaining({ rateLimitKey: 'orders-fbs.postSuppliesWaybillStatus' })
      );
    });

    it('should not wrap supplyIds into a `data` field like the PATCH siblings', async () => {
      mockClient.post.mockResolvedValue({ results: [] });

      await ordersFbs.getSuppliesWaybillStatus({ supplyIds: ['WB-GI-100'] });

      const body = mockClient.post.mock.calls[0][1] as Record<string, unknown>;
      expect(Object.keys(body)).toEqual(['supplyIds']);
    });

    it('should return per-supply statuses with waybillUuid and typed status enum', async () => {
      const mockResponse = {
        results: [
          {
            supplyId: 'WB-GI-100',
            status: 'processing',
            success: true,
            waybillUuid: '550e8400-e29b-41d4-a716-445676543567',
          },
          {
            supplyId: 'WB-GI-200',
            status: 'complete',
            success: true,
            waybillUuid: '660e8400-e29b-41d4-a716-445676543567',
          },
          { supplyId: 'WB-GI-300', status: 'error' },
          { supplyId: 'WB-GI-350', status: 'inconsistentTareType' },
        ],
      };
      mockClient.post.mockResolvedValue(mockResponse);

      const result = await ordersFbs.getSuppliesWaybillStatus({
        supplyIds: ['WB-GI-100', 'WB-GI-200', 'WB-GI-300', 'WB-GI-350'],
      });

      expect(result).toEqual(mockResponse);
      expect(result.results.map((r) => r.status)).toEqual([
        'processing',
        'complete',
        'error',
        'inconsistentTareType',
      ]);
      expect(result.results[0].waybillUuid).toBe('550e8400-e29b-41d4-a716-445676543567');
      expect(result.results[0].success).toBe(true);
      // Optional fields stay absent rather than null/undefined-filled
      expect(result.results[2]).not.toHaveProperty('waybillUuid');
      expect(result.results[2]).not.toHaveProperty('error');
    });

    it('should surface per-supply errors (400 IncorrectRequestBody / 404 NotFound / 409 WaybillUUIDNotSpecified)', async () => {
      const mockResponse = {
        results: [
          { supplyId: 'WB-GI-100', status: 'complete', success: true },
          { supplyId: 'ax12', error: { code: 400, detail: 'IncorrectRequestBody' } },
          { supplyId: 'WB-GI-99999999', error: { code: 404, detail: 'NotFound' } },
          { supplyId: 'WB-GI-700', error: { code: 409, detail: 'WaybillUUIDNotSpecified' } },
        ],
      };
      mockClient.post.mockResolvedValue(mockResponse);

      const result = await ordersFbs.getSuppliesWaybillStatus({
        supplyIds: ['WB-GI-100', 'ax12', 'WB-GI-99999999', 'WB-GI-700'],
      });

      // Per-supply errors are returned in the body — the promise resolves
      expect(mockClient.post).toHaveBeenCalledTimes(1);
      const failed = result.results.filter((r) => r.error !== undefined);
      expect(failed.map((r) => r.error?.code)).toEqual([400, 404, 409]);
      expect(failed.map((r) => r.error?.detail)).toEqual([
        'IncorrectRequestBody',
        'NotFound',
        'WaybillUUIDNotSpecified',
      ]);
      expect(result.results.filter((r) => r.success)).toEqual([
        { supplyId: 'WB-GI-100', status: 'complete', success: true },
      ]);
    });

    it('should return `success` only on rows that carry it, and only as true', async () => {
      const waybillUuid = '550e8400-e29b-41d4-a716-445676543567';
      mockClient.post.mockResolvedValue({
        results: [
          { supplyId: 'WB-GI-100', status: 'processing', success: true, waybillUuid },
          { supplyId: 'WB-GI-700', error: { code: 409, detail: 'WaybillUUIDNotSpecified' } },
        ],
      });

      const result = await ordersFbs.getSuppliesWaybillStatus({
        supplyIds: ['WB-GI-100', 'WB-GI-700'],
      });

      const successRows = result.results.filter((r) => r.success === true);
      expect(successRows.map((r) => r.supplyId)).toEqual(['WB-GI-100']);
      expect(result.results[0]).toEqual({
        supplyId: 'WB-GI-100',
        status: 'processing',
        success: true,
        waybillUuid,
      });
      // Error rows: no `success: false`, the failure is reported via `error`
      expect(result.results[1]).not.toHaveProperty('success');
      expect(result.results[1]).toEqual({
        supplyId: 'WB-GI-700',
        error: { code: 409, detail: 'WaybillUUIDNotSpecified' },
      });
    });

    it('should register the 4XX-as-10-requests penalty under the neighbouring FBS supplies limits', async () => {
      const { ordersFbsRateLimits } = await import('../../../src/config/orders-fbs-rate-limits');

      expect(ordersFbsRateLimits['orders-fbs.postSuppliesWaybillStatus']).toEqual({
        requestsPerMinute: 300,
        intervalSeconds: 0.2,
        burstLimit: 20,
        penaltyMultiplier: 10,
        penaltyStatuses: 'all4xx',
      });
      // Same bucket parameters as the sibling waybill / shipping-method methods
      expect(ordersFbsRateLimits['orders-fbs.postSuppliesWaybillStatus']).toEqual(
        ordersFbsRateLimits['orders-fbs.patchSuppliesWaybill']
      );
    });

    it('should be classified as a read-only POST (safe to retry, no write effect)', async () => {
      const { getOperationEffect } = await import('../../../src/client/operation-effect');

      expect(
        getOperationEffect('POST', statusUrl, {
          rateLimitKey: 'orders-fbs.postSuppliesWaybillStatus',
        })
      ).toBe('read');
    });
  });

  describe('transferSupplyOrders (task-241)', () => {
    it('should PATCH orders back to assembly with orderIds + newSupplyId', async () => {
      const mockResponse = {
        transferredOrders: [
          {
            orderId: 5678954321,
            oldStickerId: 9876543210,
            newStickerId: 1234567890,
            success: true,
          },
          {
            orderId: 5457166056,
            oldStickerId: 0,
            newStickerId: 0,
            error: {
              code: 409,
              detail:
                'Failed to assign the assembly order to the supply. Make sure that the assembly task and the supply meet all the necessary requirements.',
            },
          },
        ],
      };
      mockClient.patch.mockResolvedValue(mockResponse);

      const result = await ordersFbs.transferSupplyOrders('WB-GI-100', {
        orderIds: [5678954321, 5457166056],
        newSupplyId: 'WB-GI-200',
      });

      expect(mockClient.patch).toHaveBeenCalledWith(
        'https://marketplace-api.wildberries.ru/api/marketplace/v3/fbs/supplies/WB-GI-100/orders/transfer',
        { orderIds: [5678954321, 5457166056], newSupplyId: 'WB-GI-200' },
        expect.objectContaining({ rateLimitKey: 'orders-fbs.patchSuppliesOrdersTransfer' })
      );
      expect(result.transferredOrders).toHaveLength(2);
      expect(result.transferredOrders![0].success).toBe(true);
      expect(result.transferredOrders![0].newStickerId).toBe(1234567890);
      expect(result.transferredOrders![1].error?.code).toBe(409);
      expect(result.transferredOrders![1].newStickerId).toBe(0);
    });
  });

  // ============================================================================
  // SHIPPING POINTS DEPRECATION (task-240, WB disables old endpoint 2026-11-20)
  // ============================================================================
});

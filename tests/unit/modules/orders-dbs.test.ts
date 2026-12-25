/**
 * Unit tests for OrdersDbsModule
 *
 * Tests the OrdersDbsModule class with mocked BaseClient to verify:
 * - Method signatures and return types
 * - Correct delegation to BaseClient
 * - Parameter passing and URL construction
 * - Input validation
 * - Error handling
 *
 * @see {@link ../../../src/modules/orders-dbs/index OrdersDbsModule}
 */

import { describe, it, expect, expectTypeOf, vi, beforeEach, afterEach } from 'vitest';
import { ordersDbsRateLimits } from '../../../src/config/orders-dbs-rate-limits';
import { OrdersDbsModule } from '../../../src/modules/orders-dbs';
import type {
  DBSMarkingDetailsResponse,
  DBSBulkMetaWireResponse,
  DBSClientInfo,
  GetClientInfoResponse,
} from '../../../src';
import type { BaseClient } from '../../../src/client/base-client';
import { AuthenticationError } from '../../../src/errors/auth-error';
import { RateLimitError } from '../../../src/errors/rate-limit-error';
import { NetworkError } from '../../../src/errors/network-error';
import { ValidationError } from '../../../src/errors/validation-error';
import type {
  MetaValidationDetail,
  DeleteMetaBulkResponse,
  SetMetaBulkResponse,
  OrdersFinalPriceResponse,
} from '../../../src/types/orders-dbs.types';

const BASE_URL = 'https://marketplace-api.wildberries.ru';

describe('OrdersDbsModule', () => {
  // Mock BaseClient with all HTTP methods
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  let ordersDbsModule: OrdersDbsModule;

  beforeEach(() => {
    // Create fresh mocks before each test
    mockClient = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    };

    // Create fresh instance before each test
    ordersDbsModule = new OrdersDbsModule(mockClient as unknown as BaseClient);
  });

  afterEach(() => {
    // Clear all mocks after each test to prevent interference
    vi.clearAllMocks();
  });

  // ==========================================================================
  // getNewOrders() Tests
  // ==========================================================================

  describe('getNewOrders()', () => {
    const mockNewOrdersResponse = {
      orders: [
        {
          id: 123456,
          address: {
            fullAddress: 'Moscow, Red Square 1',
            longitude: 37.6173,
            latitude: 55.7558,
          },
          deliveryType: 'dbs' as const,
          requiredMeta: ['sgtin'],
          ddate: '2026-02-03',
          dTimeFrom: '10:00',
          dTimeTo: '18:00',
          salePrice: 1500,
          comment: 'Please call before delivery',
          orderUid: 'order-uid-123',
          article: 'ART-001',
          colorCode: '',
          rid: 'rid-123',
          createdAt: '2026-02-02T10:00:00Z',
          skus: ['2000000000001'],
          warehouseId: 1,
          nmId: 12345,
          chrtId: 67890,
          price: 150000,
          convertedPrice: 150000,
          currencyCode: 643,
          convertedCurrencyCode: 643,
          cargoType: 1,
          isZeroOrder: false,
        },
      ],
    };

    it('should call BaseClient.get with correct URL and rate limit key', async () => {
      // Arrange
      mockClient.get.mockResolvedValue(mockNewOrdersResponse);

      // Act
      await ordersDbsModule.getNewOrders();

      // Assert
      expect(mockClient.get).toHaveBeenCalledWith(`${BASE_URL}/api/v3/dbs/orders/new`, {
        rateLimitKey: 'orders-dbs.getNewOrders',
      });
      expect(mockClient.get).toHaveBeenCalledTimes(1);
    });

    it('should return typed response with DBS orders', async () => {
      // Arrange
      mockClient.get.mockResolvedValue(mockNewOrdersResponse);

      // Act
      const result = await ordersDbsModule.getNewOrders();

      // Assert
      expect(result).toEqual(mockNewOrdersResponse);
      expect(result.orders).toBeDefined();
      expect(result.orders).toHaveLength(1);
      expect(result.orders?.[0].id).toBe(123456);
      expect(result.orders?.[0].deliveryType).toBe('dbs');
      expect(result.orders?.[0].address?.fullAddress).toBe('Moscow, Red Square 1');
    });

    it('should return orders with GPS coordinates for delivery routing', async () => {
      // Arrange
      mockClient.get.mockResolvedValue(mockNewOrdersResponse);

      // Act
      const result = await ordersDbsModule.getNewOrders();

      // Assert
      const order = result.orders?.[0];
      expect(order?.address?.longitude).toBe(37.6173);
      expect(order?.address?.latitude).toBe(55.7558);
    });

    it('should return orders with delivery window information', async () => {
      // Arrange
      mockClient.get.mockResolvedValue(mockNewOrdersResponse);

      // Act
      const result = await ordersDbsModule.getNewOrders();

      // Assert
      const order = result.orders?.[0];
      expect(order?.ddate).toBe('2026-02-03');
      expect(order?.dTimeFrom).toBe('10:00');
      expect(order?.dTimeTo).toBe('18:00');
    });

    it('should return orders with requiredMeta field', async () => {
      // Arrange
      mockClient.get.mockResolvedValue(mockNewOrdersResponse);

      // Act
      const result = await ordersDbsModule.getNewOrders();

      // Assert
      const order = result.orders?.[0];
      expect(order?.requiredMeta).toEqual(['sgtin']);
    });

    it('should handle empty orders array', async () => {
      // Arrange
      const emptyResponse = { orders: [] };
      mockClient.get.mockResolvedValue(emptyResponse);

      // Act
      const result = await ordersDbsModule.getNewOrders();

      // Assert
      expect(result.orders).toEqual([]);
      expect(result.orders).toHaveLength(0);
    });

    it('should propagate AuthenticationError from BaseClient', async () => {
      // Arrange
      const error = new AuthenticationError('Invalid API key');
      mockClient.get.mockRejectedValue(error);

      // Act & Assert
      await expect(ordersDbsModule.getNewOrders()).rejects.toThrow(AuthenticationError);
    });

    it('should propagate RateLimitError from BaseClient', async () => {
      // Arrange
      const error = new RateLimitError('Rate limit exceeded', 5000);
      mockClient.get.mockRejectedValue(error);

      // Act & Assert
      await expect(ordersDbsModule.getNewOrders()).rejects.toThrow(RateLimitError);
    });

    it('should propagate NetworkError from BaseClient', async () => {
      // Arrange
      const error = new NetworkError('Network request failed', false, 500);
      mockClient.get.mockRejectedValue(error);

      // Act & Assert
      await expect(ordersDbsModule.getNewOrders()).rejects.toThrow(NetworkError);
    });
  });

  // ==========================================================================
  // getOrders() Tests
  // ==========================================================================

  describe('getOrders()', () => {
    const mockOrdersResponse = {
      next: 0,
      orders: [
        {
          id: 234567,
          address: {
            fullAddress: 'Moscow, Arbat 10',
            longitude: 37.5931,
            latitude: 55.7522,
          },
          deliveryType: 'dbs',
          orderUid: 'order-uid-234',
          article: 'ART-002',
          colorCode: '',
          rid: 'rid-234',
          createdAt: '2026-01-25T15:30:00Z',
          skus: ['2000000000002'],
          warehouseId: 1,
          nmId: 23456,
          chrtId: 78901,
          price: 200000,
          convertedPrice: 200000,
          currencyCode: 643,
          convertedCurrencyCode: 643,
          cargoType: 1,
          comment: '',
          isZeroOrder: false,
        },
      ],
    };

    const validParams = {
      limit: 100,
      next: 0,
      dateFrom: 1706745600, // 2024-02-01
      dateTo: 1707350400, // 2024-02-08
    };

    it('should call BaseClient.get with correct URL and parameters', async () => {
      // Arrange
      mockClient.get.mockResolvedValue(mockOrdersResponse);

      // Act
      await ordersDbsModule.getOrders(validParams);

      // Assert
      expect(mockClient.get).toHaveBeenCalledWith(`${BASE_URL}/api/v3/dbs/orders`, {
        params: {
          limit: validParams.limit,
          next: validParams.next,
          dateFrom: validParams.dateFrom,
          dateTo: validParams.dateTo,
        },
        rateLimitKey: 'orders-dbs.getOrders',
      });
    });

    it('should return typed response with completed orders', async () => {
      // Arrange
      mockClient.get.mockResolvedValue(mockOrdersResponse);

      // Act
      const result = await ordersDbsModule.getOrders(validParams);

      // Assert
      expect(result).toEqual(mockOrdersResponse);
      expect(result.orders).toBeDefined();
      expect(result.orders).toHaveLength(1);
      expect(result.next).toBe(0);
    });

    it('should return pagination cursor for more data', async () => {
      // Arrange
      const responseWithMore = { ...mockOrdersResponse, next: 234567 };
      mockClient.get.mockResolvedValue(responseWithMore);

      // Act
      const result = await ordersDbsModule.getOrders(validParams);

      // Assert
      expect(result.next).toBe(234567);
    });

    // Validation tests
    describe('input validation', () => {
      it('should throw ValidationError when limit is less than 1', async () => {
        // Arrange
        const invalidParams = { ...validParams, limit: 0 };

        // Act & Assert
        await expect(ordersDbsModule.getOrders(invalidParams)).rejects.toThrow(ValidationError);
        await expect(ordersDbsModule.getOrders(invalidParams)).rejects.toThrow(
          'limit must be between 1 and 1000'
        );
      });

      it('should throw ValidationError when limit is greater than 1000', async () => {
        // Arrange
        const invalidParams = { ...validParams, limit: 1001 };

        // Act & Assert
        await expect(ordersDbsModule.getOrders(invalidParams)).rejects.toThrow(ValidationError);
        await expect(ordersDbsModule.getOrders(invalidParams)).rejects.toThrow(
          'limit must be between 1 and 1000'
        );
      });

      it('should throw ValidationError when next is negative', async () => {
        // Arrange
        const invalidParams = { ...validParams, next: -1 };

        // Act & Assert
        await expect(ordersDbsModule.getOrders(invalidParams)).rejects.toThrow(ValidationError);
        await expect(ordersDbsModule.getOrders(invalidParams)).rejects.toThrow('next must be >= 0');
      });

      it('should throw ValidationError when date range exceeds 30 days', async () => {
        // Arrange
        const thirtyOneDaysInSeconds = 31 * 24 * 60 * 60;
        const invalidParams = {
          ...validParams,
          dateFrom: 1706745600,
          dateTo: 1706745600 + thirtyOneDaysInSeconds,
        };

        // Act & Assert
        await expect(ordersDbsModule.getOrders(invalidParams)).rejects.toThrow(ValidationError);
        await expect(ordersDbsModule.getOrders(invalidParams)).rejects.toThrow(
          'Date range cannot exceed 30 calendar days'
        );
      });

      it('should throw ValidationError when dateFrom is greater than dateTo', async () => {
        // Arrange
        const invalidParams = {
          ...validParams,
          dateFrom: 1707350400, // Later date
          dateTo: 1706745600, // Earlier date
        };

        // Act & Assert
        await expect(ordersDbsModule.getOrders(invalidParams)).rejects.toThrow(ValidationError);
        await expect(ordersDbsModule.getOrders(invalidParams)).rejects.toThrow(
          'dateFrom must be less than or equal to dateTo'
        );
      });

      it('should accept valid limit of 1', async () => {
        // Arrange
        mockClient.get.mockResolvedValue(mockOrdersResponse);
        const params = { ...validParams, limit: 1 };

        // Act
        const result = await ordersDbsModule.getOrders(params);

        // Assert
        expect(result).toBeDefined();
        expect(mockClient.get).toHaveBeenCalled();
      });

      it('should accept valid limit of 1000', async () => {
        // Arrange
        mockClient.get.mockResolvedValue(mockOrdersResponse);
        const params = { ...validParams, limit: 1000 };

        // Act
        const result = await ordersDbsModule.getOrders(params);

        // Assert
        expect(result).toBeDefined();
        expect(mockClient.get).toHaveBeenCalled();
      });

      it('should accept exactly 30 days date range', async () => {
        // Arrange
        mockClient.get.mockResolvedValue(mockOrdersResponse);
        const thirtyDaysInSeconds = 30 * 24 * 60 * 60;
        const params = {
          ...validParams,
          dateFrom: 1706745600,
          dateTo: 1706745600 + thirtyDaysInSeconds,
        };

        // Act
        const result = await ordersDbsModule.getOrders(params);

        // Assert
        expect(result).toBeDefined();
        expect(mockClient.get).toHaveBeenCalled();
      });
    });

    it('should propagate AuthenticationError from BaseClient', async () => {
      // Arrange
      const error = new AuthenticationError('Invalid API key');
      mockClient.get.mockRejectedValue(error);

      // Act & Assert
      await expect(ordersDbsModule.getOrders(validParams)).rejects.toThrow(AuthenticationError);
    });

    it('should propagate RateLimitError from BaseClient', async () => {
      // Arrange
      const error = new RateLimitError('Rate limit exceeded', 5000);
      mockClient.get.mockRejectedValue(error);

      // Act & Assert
      await expect(ordersDbsModule.getOrders(validParams)).rejects.toThrow(RateLimitError);
    });
  });

  // ==========================================================================
  // getClientInfo() Tests
  // ==========================================================================

  describe('getClientInfo()', () => {
    const mockClientInfoResponse = {
      orders: [
        {
          orderID: 123456,
          firstName: 'Ivan',
          fullName: 'Ivan Ivanov',
          phone: '9001234567',
          phoneCode: 7,
          additionalPhoneCodes: [],
          additionalPhones: ['+70000000001'],
          replacementAdditionalPhones: ['+70000000002'],
        },
        {
          orderID: 234567,
          firstName: 'Maria',
          fullName: 'Maria Petrova',
          phone: '9007654321',
          phoneCode: 7,
          additionalPhoneCodes: [375, 380],
          additionalPhones: [],
          replacementAdditionalPhones: [],
        },
      ],
    };

    it('should call BaseClient.post with correct URL and body', async () => {
      // Arrange
      mockClient.post.mockResolvedValue(mockClientInfoResponse);
      const orderIds = [123456, 234567];

      // Act
      await ordersDbsModule.getClientInfo(orderIds);

      // Assert
      expect(mockClient.post).toHaveBeenCalledWith(
        `${BASE_URL}/api/v3/dbs/orders/client`,
        { orders: orderIds },
        { rateLimitKey: 'orders-dbs.getClientInfo' }
      );
    });

    it('should return typed response with customer information', async () => {
      // Arrange
      mockClient.post.mockResolvedValue(mockClientInfoResponse);
      const orderIds = [123456, 234567];

      // Act
      const result = await ordersDbsModule.getClientInfo(orderIds);

      // Assert
      expect(result).toEqual(mockClientInfoResponse);
      expect(result.orders).toBeDefined();
      expect(result.orders).toHaveLength(2);
    });

    it('should return customer name and phone information', async () => {
      // Arrange
      mockClient.post.mockResolvedValue(mockClientInfoResponse);
      const orderIds = [123456];

      // Act
      const result = await ordersDbsModule.getClientInfo(orderIds);

      // Assert
      const client = result.orders?.[0];
      expect(client?.firstName).toBe('Ivan');
      expect(client?.fullName).toBe('Ivan Ivanov');
      expect(client?.phone).toBe('9001234567');
      expect(client?.phoneCode).toBe(7);
    });

    it('should return additional phone codes when available', async () => {
      // Arrange
      mockClient.post.mockResolvedValue(mockClientInfoResponse);
      const orderIds = [234567];

      // Act
      const result = await ordersDbsModule.getClientInfo(orderIds);

      // Assert
      const client = result.orders?.[1];
      expect(client?.additionalPhoneCodes).toEqual([375, 380]);
    });

    it('returns optional non-null phone arrays with synthetic values', async () => {
      mockClient.post.mockResolvedValue(mockClientInfoResponse);

      const result = await ordersDbsModule.getClientInfo([123456, 234567]);

      expect(result.orders?.[0]?.additionalPhones).toEqual(['+70000000001']);
      expect(result.orders?.[0]?.replacementAdditionalPhones).toEqual(['+70000000002']);
      expect(result.orders?.[1]?.additionalPhones).toEqual([]);
      expect(result.orders?.[1]?.replacementAdditionalPhones).toEqual([]);

      const fieldsMayBeAbsent: DBSClientInfo = {
        orderID: 345678,
      };
      expect(fieldsMayBeAbsent.additionalPhones).toBeUndefined();
      expect(fieldsMayBeAbsent.replacementAdditionalPhones).toBeUndefined();

      const nullIsNotPartOfContract: DBSClientInfo = {
        // @ts-expect-error provisional local contract rejects null when the field is present
        additionalPhones: null,
      };
      expect(nullIsNotPartOfContract.additionalPhones).toBeNull();

      const replacementNullIsNotPartOfContract: DBSClientInfo = {
        // @ts-expect-error provisional local contract rejects null when the field is present
        replacementAdditionalPhones: null,
      };
      expect(replacementNullIsNotPartOfContract.replacementAdditionalPhones).toBeNull();

      const rootResponse: GetClientInfoResponse = { orders: [fieldsMayBeAbsent] };
      expect(rootResponse.orders).toHaveLength(1);
    });

    it('passes through and publicly types a null top-level orders collection', async () => {
      const nullResponse: GetClientInfoResponse = { orders: null };
      mockClient.post.mockResolvedValue(nullResponse);

      const result = await ordersDbsModule.getClientInfo([123456]);

      expect(result).toBe(nullResponse);
      expect(result.orders).toBeNull();
    });

    // Validation tests
    describe('input validation', () => {
      it('should throw ValidationError when orderIds array is empty', async () => {
        // Arrange
        const emptyOrderIds: number[] = [];

        // Act & Assert
        await expect(ordersDbsModule.getClientInfo(emptyOrderIds)).rejects.toThrow(ValidationError);
        await expect(ordersDbsModule.getClientInfo(emptyOrderIds)).rejects.toThrow(
          'orderIds array cannot be empty'
        );
      });

      it('should accept single order ID', async () => {
        // Arrange
        mockClient.post.mockResolvedValue(mockClientInfoResponse);
        const orderIds = [123456];

        // Act
        const result = await ordersDbsModule.getClientInfo(orderIds);

        // Assert
        expect(result).toBeDefined();
        expect(mockClient.post).toHaveBeenCalled();
      });

      it('should accept multiple order IDs', async () => {
        // Arrange
        mockClient.post.mockResolvedValue(mockClientInfoResponse);
        const orderIds = [123456, 234567, 345678];

        // Act
        const result = await ordersDbsModule.getClientInfo(orderIds);

        // Assert
        expect(result).toBeDefined();
        expect(mockClient.post).toHaveBeenCalledWith(
          expect.any(String),
          { orders: orderIds },
          expect.any(Object)
        );
      });
    });

    it('should propagate AuthenticationError from BaseClient', async () => {
      // Arrange
      const error = new AuthenticationError('Invalid API key');
      mockClient.post.mockRejectedValue(error);
      const orderIds = [123456];

      // Act & Assert
      await expect(ordersDbsModule.getClientInfo(orderIds)).rejects.toThrow(AuthenticationError);
    });

    it('should propagate RateLimitError from BaseClient', async () => {
      // Arrange
      const error = new RateLimitError('Rate limit exceeded', 5000);
      mockClient.post.mockRejectedValue(error);
      const orderIds = [123456];

      // Act & Assert
      await expect(ordersDbsModule.getClientInfo(orderIds)).rejects.toThrow(RateLimitError);
    });

    it('should propagate NetworkError from BaseClient', async () => {
      // Arrange
      const error = new NetworkError('Network request failed', false, 500);
      mockClient.post.mockRejectedValue(error);
      const orderIds = [123456];

      // Act & Assert
      await expect(ordersDbsModule.getClientInfo(orderIds)).rejects.toThrow(NetworkError);
    });
  });

  // ==========================================================================
  // getGroupsInfo() Tests
  // ==========================================================================

  describe('getGroupsInfo()', () => {
    it('should call correct endpoint with rateLimitKey', async () => {
      mockClient.post.mockResolvedValue({ groups: [] });
      const request = { orders: [123456] };

      await ordersDbsModule.getGroupsInfo(request);

      expect(mockClient.post).toHaveBeenCalledWith(`${BASE_URL}/api/v3/dbs/groups/info`, request, {
        rateLimitKey: 'orders-dbs.getGroupsInfo',
      });
    });

    it('should return groups info response', async () => {
      const mockResponse = { groups: [{ groupId: 1, orders: [123456] }] };
      mockClient.post.mockResolvedValue(mockResponse);

      const result = await ordersDbsModule.getGroupsInfo({ orders: [123456] });

      expect(result).toEqual(mockResponse);
    });
  });

  // ==========================================================================
  // getDeliveryDates() Tests
  // ==========================================================================

  describe('getDeliveryDates()', () => {
    it('should call correct endpoint with rateLimitKey', async () => {
      mockClient.post.mockResolvedValue({ orders: [] });
      const request = { orders: [123456] };

      await ordersDbsModule.getDeliveryDates(request);

      expect(mockClient.post).toHaveBeenCalledWith(
        `${BASE_URL}/api/v3/dbs/orders/delivery-date`,
        request,
        { rateLimitKey: 'orders-dbs.getDeliveryDates' }
      );
    });

    it('should return delivery dates response', async () => {
      const mockResponse = { orders: [{ orderId: 123456, deliveryDate: '2026-02-10' }] };
      mockClient.post.mockResolvedValue(mockResponse);

      const result = await ordersDbsModule.getDeliveryDates({ orders: [123456] });

      expect(result).toEqual(mockResponse);
    });
  });

  // ==========================================================================
  // Bulk marking responses
  // ==========================================================================

  it('keeps legacy 7.x signatures separate from the required WB fields', () => {
    expectTypeOf<DBSBulkMetaWireResponse>().toEqualTypeOf<{
      requestId: string;
      results: { orderId: number; isError: boolean; errors?: { code: number; detail: string }[] }[];
    }>();
    expectTypeOf<OrdersDbsModule['deleteMetaBulk']>().returns.toEqualTypeOf<
      Promise<DeleteMetaBulkResponse>
    >();
    type Setter =
      | 'setImeiBulk'
      | 'setSgtinBulk'
      | 'setGtinBulk'
      | 'setUinBulk'
      | 'setCustomsDeclarationBulk';
    expectTypeOf<ReturnType<OrdersDbsModule[Setter]>>().toEqualTypeOf<
      Promise<SetMetaBulkResponse>
    >();
  });

  const ids = [7, 8];
  it.each([
    ['deleteMetaBulk', () => ordersDbsModule.deleteMetaBulk({ orders: ids, key: 'imei' })],
    [
      'setImeiBulk',
      () =>
        ordersDbsModule.setImeiBulk({
          orders: ids.map((orderId) => ({ orderId, imei: 'sample' })),
        }),
    ],
    [
      'setSgtinBulk',
      () =>
        ordersDbsModule.setSgtinBulk({
          orders: ids.map((orderId) => ({ orderId, sgtins: ['sample'] })),
        }),
    ],
    [
      'setGtinBulk',
      () =>
        ordersDbsModule.setGtinBulk({
          orders: ids.map((orderId) => ({ orderId, gtin: 'sample' })),
        }),
    ],
    [
      'setUinBulk',
      () =>
        ordersDbsModule.setUinBulk({ orders: ids.map((orderId) => ({ orderId, uin: 'sample' })) }),
    ],
    [
      'setCustomsDeclarationBulk',
      () =>
        ordersDbsModule.setCustomsDeclarationBulk({
          orders: ids.map((orderId) => ({ orderId, customsDeclaration: 'sample' })),
        }),
    ],
  ] as const)('%s preserves mixed WB results and incomplete bodies unchanged', async (_, write) => {
    const mixed: DBSBulkMetaWireResponse = {
      requestId: 'mixed',
      results: [
        { orderId: 8, isError: true, errors: [{ code: 404, detail: 'NotFound' }] },
        { orderId: 7, isError: false },
      ],
    };
    for (const body of [mixed, { requestId: 'missing', results: mixed.results.slice(1) }]) {
      mockClient.post.mockResolvedValueOnce(body);
      await expect(write()).resolves.toBe(body);
    }
    expect(mockClient.post).toHaveBeenCalledTimes(2);
  });

  // ==========================================================================
  // deleteMetaBulk() Tests
  // ==========================================================================

  describe('deleteMetaBulk()', () => {
    it('maps orders to orderIds without changing the caller input', async () => {
      mockClient.post.mockResolvedValue({ requestId: 'test', results: [] });
      const request = { orders: [234567, 123456], key: 'customsDeclaration' };

      await ordersDbsModule.deleteMetaBulk(request);

      expect(request).toStrictEqual({ orders: [234567, 123456], key: 'customsDeclaration' });
      expect(mockClient.post).toHaveBeenCalledTimes(1);
      expect(mockClient.post).toHaveBeenCalledWith(
        `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/delete`,
        { key: 'customsDeclaration', orderIds: [234567, 123456] },
        { rateLimitKey: 'orders-dbs.deleteMetaBulk' }
      );
    });

    it('propagates the original deletion error', async () => {
      const error = new NetworkError('Deletion failed', false, 503);
      mockClient.post.mockRejectedValueOnce(error);

      await expect(ordersDbsModule.deleteMetaBulk({ orders: [123456], key: 'imei' })).rejects.toBe(
        error
      );
      expect(mockClient.post).toHaveBeenCalledTimes(1);
    });
  });

  // ==========================================================================
  // setSgtinBulk() Tests
  // ==========================================================================

  describe('setSgtinBulk()', () => {
    it('should call correct endpoint with rateLimitKey', async () => {
      mockClient.post.mockResolvedValue({ requestId: 'test', results: [] });
      const request = { orders: [{ orderId: 123456, sgtins: ['sgtin123'] }] };

      await ordersDbsModule.setSgtinBulk(request);

      expect(mockClient.post).toHaveBeenCalledWith(
        `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/sgtin`,
        request,
        { rateLimitKey: 'orders-dbs.setSgtinBulk' }
      );
    });
  });

  // ==========================================================================
  // setUinBulk() Tests
  // ==========================================================================

  describe('setUinBulk()', () => {
    it('should call correct endpoint with rateLimitKey', async () => {
      mockClient.post.mockResolvedValue({ requestId: 'test', results: [] });
      const request = { orders: [{ orderId: 123456, uin: 'uin123' }] };

      await ordersDbsModule.setUinBulk(request);

      expect(mockClient.post).toHaveBeenCalledWith(
        `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/uin`,
        request,
        { rateLimitKey: 'orders-dbs.setUinBulk' }
      );
    });
  });

  // ==========================================================================
  // setImeiBulk() Tests
  // ==========================================================================

  describe('setImeiBulk()', () => {
    it('should call correct endpoint with rateLimitKey', async () => {
      mockClient.post.mockResolvedValue({ requestId: 'test', results: [] });
      const request = { orders: [{ orderId: 123456, imei: '123456789012345' }] };

      await ordersDbsModule.setImeiBulk(request);

      expect(mockClient.post).toHaveBeenCalledWith(
        `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/imei`,
        request,
        { rateLimitKey: 'orders-dbs.setImeiBulk' }
      );
    });
  });

  // ==========================================================================
  // setGtinBulk() Tests
  // ==========================================================================

  describe('setGtinBulk()', () => {
    it('should call correct endpoint with rateLimitKey', async () => {
      // Arrange
      mockClient.post.mockResolvedValue({ requestId: 'test', results: [] });
      const request = { orders: [{ orderId: 123456, gtin: '1234567890123' }] };

      // Act
      await ordersDbsModule.setGtinBulk(request);

      // Assert
      expect(mockClient.post).toHaveBeenCalledWith(
        `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/gtin`,
        request,
        { rateLimitKey: 'orders-dbs.setGtinBulk' }
      );
    });

    it('should propagate AuthenticationError from BaseClient', async () => {
      // Arrange
      const error = new AuthenticationError('Invalid API key');
      mockClient.post.mockRejectedValue(error);
      const request = { orders: [{ orderId: 123456, gtin: '1234567890123' }] };

      // Act & Assert
      await expect(ordersDbsModule.setGtinBulk(request)).rejects.toThrow(AuthenticationError);
    });
  });

  // ==========================================================================
  // setCustomsDeclarationBulk() Tests
  // ==========================================================================

  describe('setCustomsDeclarationBulk()', () => {
    it('should call correct endpoint with rateLimitKey', async () => {
      // Arrange
      mockClient.post.mockResolvedValue({ requestId: 'test', results: [] });
      const request = {
        orders: [{ orderId: 123456, customsDeclaration: 'CD-123456789', originCountryCode: 643 }],
      };

      // Act
      await ordersDbsModule.setCustomsDeclarationBulk(request);

      // Assert
      expect(mockClient.post).toHaveBeenCalledWith(
        `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/customs-declaration`,
        request,
        { rateLimitKey: 'orders-dbs.setCustomsDeclarationBulk' }
      );
    });

    it('should propagate RateLimitError from BaseClient', async () => {
      // Arrange
      const error = new RateLimitError('Rate limit exceeded', 60000);
      mockClient.post.mockRejectedValue(error);
      const request = { orders: [{ orderId: 123456, customsDeclaration: 'CD-123456789' }] };

      // Act & Assert
      await expect(ordersDbsModule.setCustomsDeclarationBulk(request)).rejects.toThrow(
        RateLimitError
      );
    });
  });

  // ==========================================================================
  // Module Instantiation Tests
  // ==========================================================================

  describe('module instantiation', () => {
    it('should create module instance with BaseClient', () => {
      // Assert
      expect(ordersDbsModule).toBeInstanceOf(OrdersDbsModule);
    });

    it('should expose all core methods', () => {
      // Assert
      expect(typeof ordersDbsModule.getNewOrders).toBe('function');
      expect(typeof ordersDbsModule.getOrders).toBe('function');
      expect(typeof ordersDbsModule.getClientInfo).toBe('function');
    });
  });

  it.each(['checkMetaValidation', 'deleteMetaBulk'])(
    'configures the shared limit for %s',
    (method) => {
      expect(ordersDbsRateLimits['orders-dbs.' + method]).toEqual({
        requestsPerMinute: 150,
        intervalSeconds: 0.4,
        burstLimit: 20,
        penaltyMultiplier: 10,
        penaltyStatuses: 'all4xx',
      });
    }
  );

  it('keeps the historical 7.x declaration separate from the WB marking response', () => {
    expectTypeOf<OrdersDbsModule['checkMetaValidation']>().toEqualTypeOf<
      (request: { orders: number[] }) => Promise<{ metaDetails: MetaValidationDetail[] }>
    >();
    expectTypeOf<OrdersDbsModule['getMarkingDetails']>().toEqualTypeOf<
      (request: { orders: number[] }) => Promise<DBSMarkingDetailsResponse>
    >();
    expectTypeOf<DBSMarkingDetailsResponse>().toEqualTypeOf<{
      requestId: string;
      orders: {
        orderId: number;
        isError: boolean;
        errors?: { code?: number; detail?: string }[];
        metaDetails: { key: string; value: string | null; decision: string }[];
      }[];
    }>();
  });

  it('delegates the legacy call once and passes through the raw body by identity', async () => {
    const body = { requestId: 'fixture', orders: [] };
    const read = vi.spyOn(ordersDbsModule, 'getMarkingDetails').mockResolvedValue(body);
    const input = { orders: [1] };
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- Verify the 7.0.0 compatibility wrapper.
    expect(await ordersDbsModule.checkMetaValidation(input)).toBe(body);
    expect(read).toHaveBeenCalledExactlyOnceWith(input);
    expect(mockClient.post).not.toHaveBeenCalled();
  });

  describe.each(['checkMetaValidation', 'getMarkingDetails'] as const)('%s()', (method) => {
    it('sends only ordersIds and returns the original per-identifier decisions', async () => {
      const response = {
        requestId: 'fixture',
        orders: [
          {
            orderId: 1,
            isError: false,
            metaDetails: [{ key: 'imei', value: null, decision: 'pending' }],
          },
          { orderId: 2, isError: true, errors: [{ code: 400 }], metaDetails: [] },
        ],
      };
      mockClient.post.mockResolvedValue(response);
      const input = { orders: [1, 2], extra: true };
      const result = await ordersDbsModule[method](input);
      expect(mockClient.post).toHaveBeenCalledTimes(1);
      expect(mockClient.post).toHaveBeenCalledWith(
        `${BASE_URL}/api/marketplace/v3/dbs/orders/meta/details`,
        { ordersIds: [1, 2] },
        { rateLimitKey: 'orders-dbs.checkMetaValidation' }
      );
      expect(result).toBe(response);
      expect(result).not.toHaveProperty('metaDetails');
    });

    it('accepts 1000 IDs', async () => {
      const orders = Array.from({ length: 1000 }, (_, i) => i + 1);
      mockClient.post.mockResolvedValue({ requestId: 'fixture', orders: [] });
      await ordersDbsModule[method]({ orders });
      expect(mockClient.post.mock.calls[0][1]).toEqual({ ordersIds: orders });
    });

    it('should throw ValidationError on empty orders', async () => {
      await expect(ordersDbsModule[method]({ orders: [] })).rejects.toThrow(ValidationError);
      expect(mockClient.post).not.toHaveBeenCalled();
    });

    it('should throw ValidationError on >1000 orders', async () => {
      const big = Array.from({ length: 1001 }, (_, i) => i);
      await expect(ordersDbsModule[method]({ orders: big })).rejects.toThrow(ValidationError);
      expect(mockClient.post).not.toHaveBeenCalled();
    });
  });

  describe('createOrdersStickers() (task-166)', () => {
    it('should call POST dbs/orders/stickers with params + body + rateLimitKey', async () => {
      mockClient.post.mockResolvedValue({ stickers: [] });

      await ordersDbsModule.createOrdersStickers(
        { type: 'png', width: 58, height: 40 },
        { orders: [123, 456] }
      );

      expect(mockClient.post).toHaveBeenCalledWith(
        `${BASE_URL}/api/marketplace/v3/dbs/orders/stickers`,
        { orders: [123, 456] },
        expect.objectContaining({
          params: { type: 'png', width: 58, height: 40 },
          rateLimitKey: 'orders-dbs.createOrdersStickers',
        })
      );
    });

    it('should pass through the stickers response', async () => {
      const resp = { stickers: [{ orderId: 123, file: 'aGVsbG8=' }] };
      mockClient.post.mockResolvedValue(resp);

      const result = await ordersDbsModule.createOrdersStickers(
        { type: 'png', width: 58, height: 40 },
        { orders: [123] }
      );

      expect(result).toEqual(resp);
    });

    it('should throw ValidationError when orders exceed 100', async () => {
      const big = Array.from({ length: 101 }, (_, i) => i + 1);

      await expect(
        ordersDbsModule.createOrdersStickers(
          { type: 'png', width: 58, height: 40 },
          { orders: big }
        )
      ).rejects.toThrow(ValidationError);
    });
  });

  describe('getOrdersFinalPrice() (task-203)', () => {
    it('should call POST dbs/orders/final-price with body + rateLimitKey', async () => {
      mockClient.post.mockResolvedValue({ requestId: 'req-1', results: [] });

      await ordersDbsModule.getOrdersFinalPrice({ orders: [1234567890] });

      expect(mockClient.post).toHaveBeenCalledWith(
        `${BASE_URL}/api/marketplace/v3/dbs/orders/final-price`,
        { orders: [1234567890] },
        expect.objectContaining({ rateLimitKey: 'orders-dbs.getOrdersFinalPrice' })
      );
    });

    it('should use HTTP POST (not GET) for the read', async () => {
      mockClient.post.mockResolvedValue({ requestId: 'req-2', results: [] });

      await ordersDbsModule.getOrdersFinalPrice({ orders: [123456] });

      expect(mockClient.post).toHaveBeenCalledTimes(1);
      expect(mockClient.get).not.toHaveBeenCalled();
    });

    it('should pass through the spec-shaped success response', async () => {
      const resp: OrdersFinalPriceResponse = {
        requestId: 'f1787bd2d1fdc35d6f537316514y4a05',
        results: [
          {
            orderId: 1234567890,
            data: {
              originalPrice: 29000,
              convertedOriginalPrice: 29000,
              originalFinalPrice: 27000,
              convertedOriginalFinalPrice: 27000,
              currencyCode: 643,
              convertedCurrencyCode: 643,
            },
            isError: false,
          },
        ],
      };
      mockClient.post.mockResolvedValue(resp);

      const result = await ordersDbsModule.getOrdersFinalPrice({ orders: [1234567890] });

      expect(result).toEqual(resp);
      expect(result.results[0].data?.originalFinalPrice).toBe(27000);
      expect(result.results[0].data?.convertedOriginalFinalPrice).toBe(27000);
      expect(result.results[0].data?.currencyCode).toBe(643);
    });

    it('should pass through isError results with errors[] (spec error codes)', async () => {
      const resp: OrdersFinalPriceResponse = {
        requestId: 'req-err',
        results: [
          {
            orderId: 987654321,
            errors: [{ code: 404, detail: 'NotFound' }],
            isError: true,
          },
          {
            orderId: 111222333,
            errors: [{ code: 422, detail: 'PriceNotCalculated' }],
            isError: true,
          },
        ],
      };
      mockClient.post.mockResolvedValue(resp);

      const result = await ordersDbsModule.getOrdersFinalPrice({
        orders: [987654321, 111222333],
      });

      expect(result.results[0].isError).toBe(true);
      expect(result.results[0].errors?.[0]).toEqual({ code: 404, detail: 'NotFound' });
      expect(result.results[1].errors?.[0]).toEqual({ code: 422, detail: 'PriceNotCalculated' });
    });

    it('should pass through "data": {} (generation in progress — retry later)', async () => {
      const resp: OrdersFinalPriceResponse = {
        requestId: 'req-empty',
        results: [{ orderId: 1234567890, data: {}, isError: false }],
      };
      mockClient.post.mockResolvedValue(resp);

      const result = await ordersDbsModule.getOrdersFinalPrice({ orders: [1234567890] });

      expect(result.results[0].data).toEqual({});
    });

    it('should pass through absent data (fall back to order-listing finalPrice)', async () => {
      const resp: OrdersFinalPriceResponse = {
        requestId: 'req-null',
        results: [{ orderId: 1234567890, isError: false }],
      };
      mockClient.post.mockResolvedValue(resp);

      const result = await ordersDbsModule.getOrdersFinalPrice({ orders: [1234567890] });

      expect(result.results[0].data).toBeUndefined();
    });
  });
});

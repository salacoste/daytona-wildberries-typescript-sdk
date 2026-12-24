/**
 * TDD Unit tests for calculateSupplyCost utility
 *
 * Story 11.3: Калькулятор прогноза затрат на поставку
 *
 * Tests the calculateSupplyCost() utility which:
 * - Takes: volume (liters), warehouseID, storage days
 * - Uses data from sdk.tariffs.getAcceptanceCoefficients()
 *   (/api/tariffs/v1/acceptance/coefficients): supply type is carried by `boxTypeID` only and the
 *   money fields are `string | null`
 * - Returns: calculated cost (acceptance + storage + logistics)
 *
 * Formulas:
 * - Storage: (storageBaseLiter + (volume-1) * storageAdditionalLiter) * storageCoef/100 * days
 * - Logistics: (deliveryBaseLiter + (volume-1) * deliveryAdditionalLiter) * deliveryCoef/100
 * - Acceptance: Based on coefficient (0=free, 1=base, >1=multiplier)
 *
 * @see {@link ../../../src/utils/calculateSupplyCost}
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { Mock } from 'vitest';
import type { ModelsAcceptanceCoefficient } from '../../../src/types/tariffs.types';
import type { TariffsModule } from '../../../src/modules/tariffs';
import { calculateSupplyCost } from '../../../src/utils/calculateSupplyCost';

describe('calculateSupplyCost', () => {
  // Mock coefficient data based on real API structure
  const createMockCoefficient = (
    overrides: Partial<ModelsAcceptanceCoefficient> = {}
  ): ModelsAcceptanceCoefficient => ({
    date: '2025-01-25',
    coefficient: 1,
    warehouseID: 507,
    warehouseName: 'Коледино',
    allowUnload: true,
    boxTypeID: 2,
    storageCoef: '100',
    deliveryCoef: '100',
    deliveryBaseLiter: '50.0',
    deliveryAdditionalLiter: '5.0',
    storageBaseLiter: '0.10',
    storageAdditionalLiter: '0.02',
    isSortingCenter: false,
    ...overrides,
  });

  // Krasnodar (Tikhoretskaya) real data from API
  const krasnodarCoefficient: ModelsAcceptanceCoefficient = {
    date: '2025-01-25',
    coefficient: 1,
    warehouseID: 218623,
    warehouseName: 'Краснодар (Тихорецкая)',
    allowUnload: true,
    boxTypeID: 2,
    storageCoef: '165',
    deliveryCoef: '165',
    deliveryBaseLiter: '75.9',
    deliveryAdditionalLiter: '7.59',
    storageBaseLiter: '0.13',
    storageAdditionalLiter: '0.013',
    isSortingCenter: false,
  };

  // Money fields of real-world supply types (defaults of createMockCoefficient are the box ones)
  const palletMoneyFields: Partial<ModelsAcceptanceCoefficient> = {
    storageBaseLiter: '100.0', // per pallet per day
    storageAdditionalLiter: null, // always null for pallets
    deliveryBaseLiter: '500.0',
    deliveryAdditionalLiter: null,
  };

  const supersafeMoneyFields: Partial<ModelsAcceptanceCoefficient> = {
    storageBaseLiter: '1.0',
    storageAdditionalLiter: '0.2',
    deliveryBaseLiter: '20.0',
    deliveryAdditionalLiter: '2.0',
  };

  // Costs for 5 liters / 30 days
  // box:      storage (0.10 + 4 * 0.02) * 30 = 5.40, logistics 50 + 4 * 5 = 70
  // pallet:   storage 100 * 30 = 3000 (flat),     logistics 500 (flat)
  // supersafe storage (1.0 + 4 * 0.2) * 30 = 54,  logistics 20 + 4 * 2 = 28
  const BOX_COSTS = { storageCost: 5.4, logisticsCost: 70 };
  const PALLET_COSTS = { storageCost: 3000, logisticsCost: 500 };
  const SUPERSAFE_COSTS = { storageCost: 54, logisticsCost: 28 };

  let mockGetCoefficients: Mock<() => Promise<ModelsAcceptanceCoefficient[]>>;

  beforeEach(() => {
    mockGetCoefficients = vi.fn<() => Promise<ModelsAcceptanceCoefficient[]>>();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Tariff number formats', () => {
    const box = { volume: 50, warehouseID: 507, days: 30, boxType: 'box' } as const;

    it.each(['0,13', '0.13'])(
      'charges 321.75 RUB for box storage at %s per liter',
      async (rate) => {
        mockGetCoefficients.mockResolvedValue([
          createMockCoefficient({
            storageBaseLiter: rate,
            storageAdditionalLiter: rate,
            storageCoef: '165',
          }),
        ]);

        expect((await calculateSupplyCost(box, mockGetCoefficients)).storageCost).toBe(321.75);
      }
    );

    it('uses decimal commas in delivery rates and both applied percentages', async () => {
      mockGetCoefficients.mockResolvedValue([
        createMockCoefficient({
          storageBaseLiter: '1',
          storageAdditionalLiter: '0',
          storageCoef: '110,5',
          deliveryBaseLiter: '11,5',
          deliveryAdditionalLiter: '0,5',
          deliveryCoef: '120,5',
        }),
      ]);

      expect(await calculateSupplyCost(box, mockGetCoefficients)).toMatchObject({
        storageCost: 33.15,
        logisticsCost: 43.38,
        appliedCoefficients: { storage: 110.5, delivery: 120.5 },
      });
    });

    it.each([
      { value: '0', percent: 0 },
      { value: '0,00', percent: 0 },
      { value: undefined, percent: 100 },
      { value: null, percent: 100 },
      { value: '', percent: 100 },
      { value: 'invalid', percent: 100 },
      { value: 'Infinity', percent: 100 },
    ])('applies $percent% for coefficients set to $value', async ({ value, percent }) => {
      mockGetCoefficients.mockResolvedValue([
        createMockCoefficient({
          storageCoef: value,
          deliveryCoef: value,
          storageAdditionalLiter: undefined,
          deliveryAdditionalLiter: null,
        }),
      ]);

      expect(await calculateSupplyCost(box, mockGetCoefficients)).toMatchObject({
        storageCost: percent === 0 ? 0 : 3,
        logisticsCost: percent === 0 ? 0 : 50,
        appliedCoefficients: { storage: percent, delivery: percent },
      });
    });
  });

  describe('Storage Cost Calculation', () => {
    // Formula: (storageBaseLiter + (volume-1) * storageAdditionalLiter) * storageCoef/100 * days

    describe('1 liter goods, 30 days', () => {
      it('should calculate storage cost for 1 liter volume', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          storageBaseLiter: '0.10',
          storageAdditionalLiter: '0.02',
          storageCoef: '100',
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 1, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert
        // Formula: (0.10 + (1-1) * 0.02) * 100/100 * 30 = 0.10 * 1 * 30 = 3.00
        expect(result.storageCost).toBe(3.0);
      });
    });

    describe('5 liters goods, 30 days', () => {
      it('should calculate storage cost with additional liter pricing', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          storageBaseLiter: '0.10',
          storageAdditionalLiter: '0.02',
          storageCoef: '100',
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 5, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert
        // Formula: (0.10 + (5-1) * 0.02) * 100/100 * 30 = (0.10 + 0.08) * 1 * 30 = 5.40
        expect(result.storageCost).toBe(5.4);
      });
    });

    describe('10 liters goods, 60 days', () => {
      it('should calculate storage cost for larger volume and longer period', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          storageBaseLiter: '0.10',
          storageAdditionalLiter: '0.02',
          storageCoef: '100',
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 10, warehouseID: 507, days: 60 },
          mockGetCoefficients
        );

        // Assert
        // Formula: (0.10 + (10-1) * 0.02) * 100/100 * 60 = (0.10 + 0.18) * 1 * 60 = 16.80
        expect(result.storageCost).toBe(16.8);
      });
    });

    describe('with storage coefficient multiplier', () => {
      it('should apply storage coefficient percentage', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          storageBaseLiter: '0.10',
          storageAdditionalLiter: '0.02',
          storageCoef: '200', // 200% multiplier
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 1, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert
        // Formula: (0.10 + 0) * 200/100 * 30 = 0.10 * 2 * 30 = 6.00
        expect(result.storageCost).toBe(6.0);
      });
    });
  });

  describe('Logistics Cost Calculation', () => {
    // Formula: (deliveryBaseLiter + (volume-1) * deliveryAdditionalLiter) * deliveryCoef/100

    describe('1 liter goods', () => {
      it('should calculate logistics cost for 1 liter (base only)', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          deliveryBaseLiter: '50.0',
          deliveryAdditionalLiter: '5.0',
          deliveryCoef: '100',
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 1, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert
        // Formula: (50.0 + (1-1) * 5.0) * 100/100 = 50.0 * 1 = 50.00
        expect(result.logisticsCost).toBe(50.0);
      });
    });

    describe('5 liters goods', () => {
      it('should calculate logistics cost with additional liter pricing', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          deliveryBaseLiter: '50.0',
          deliveryAdditionalLiter: '5.0',
          deliveryCoef: '100',
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 5, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert
        // Formula: (50.0 + (5-1) * 5.0) * 100/100 = (50.0 + 20.0) * 1 = 70.00
        expect(result.logisticsCost).toBe(70.0);
      });
    });

    describe('10 liters goods', () => {
      it('should calculate logistics cost for larger volume', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          deliveryBaseLiter: '50.0',
          deliveryAdditionalLiter: '5.0',
          deliveryCoef: '100',
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 10, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert
        // Formula: (50.0 + (10-1) * 5.0) * 100/100 = (50.0 + 45.0) * 1 = 95.00
        expect(result.logisticsCost).toBe(95.0);
      });
    });

    describe('with delivery coefficient multiplier', () => {
      it('should apply delivery coefficient percentage', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          deliveryBaseLiter: '50.0',
          deliveryAdditionalLiter: '5.0',
          deliveryCoef: '150', // 150% multiplier
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 1, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert
        // Formula: (50.0 + 0) * 150/100 = 50.0 * 1.5 = 75.00
        expect(result.logisticsCost).toBe(75.0);
      });
    });
  });

  describe('Acceptance Cost Calculation', () => {
    describe('coefficient = 0 (free acceptance)', () => {
      it('should return 0 for free acceptance', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          coefficient: 0,
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 5, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert
        expect(result.acceptanceCost).toBe(0);
      });
    });

    describe('coefficient = 1 (base cost)', () => {
      it('should return base acceptance cost', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          coefficient: 1,
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 5, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert
        // Base acceptance cost is coefficient * base_rate (assumed 50 RUB per unit)
        // The actual base rate should come from API or configuration
        expect(result.acceptanceCost).toBeGreaterThan(0);
        expect(result.appliedCoefficients.acceptance).toBe(1);
      });
    });

    describe('coefficient > 1 (multiplier)', () => {
      it('should apply acceptance coefficient as multiplier', async () => {
        // Arrange
        const baseCoefficient = createMockCoefficient({ coefficient: 1 });
        const multipliedCoefficient = createMockCoefficient({ coefficient: 3 });

        mockGetCoefficients.mockResolvedValueOnce([baseCoefficient]);
        const baseResult = await calculateSupplyCost(
          { volume: 5, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        mockGetCoefficients.mockResolvedValueOnce([multipliedCoefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 5, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert
        expect(result.acceptanceCost).toBe(baseResult.acceptanceCost * 3);
        expect(result.appliedCoefficients.acceptance).toBe(3);
      });
    });
  });

  describe('Total Cost Calculation', () => {
    it('should sum acceptance + storage + logistics costs', async () => {
      // Arrange
      const coefficient = createMockCoefficient({
        coefficient: 1,
        storageBaseLiter: '0.10',
        storageAdditionalLiter: '0.02',
        storageCoef: '100',
        deliveryBaseLiter: '50.0',
        deliveryAdditionalLiter: '5.0',
        deliveryCoef: '100',
      });
      mockGetCoefficients.mockResolvedValue([coefficient]);

      // Act
      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30 },
        mockGetCoefficients
      );

      // Assert
      const expectedTotal = result.acceptanceCost + result.storageCost + result.logisticsCost;
      expect(result.totalCost).toBe(expectedTotal);
    });

    it('should round to 2 decimal places', async () => {
      // Arrange
      const coefficient = createMockCoefficient({
        storageBaseLiter: '0.123',
        storageAdditionalLiter: '0.0234',
        storageCoef: '115',
      });
      mockGetCoefficients.mockResolvedValue([coefficient]);

      // Act
      const result = await calculateSupplyCost(
        { volume: 7, warehouseID: 507, days: 45 },
        mockGetCoefficients
      );

      // Assert - all costs should be rounded to 2 decimal places
      expect(Number(result.storageCost.toFixed(2))).toBe(result.storageCost);
      expect(Number(result.logisticsCost.toFixed(2))).toBe(result.logisticsCost);
      expect(Number(result.totalCost.toFixed(2))).toBe(result.totalCost);
    });
  });

  describe('Edge Cases', () => {
    describe('volume = 0', () => {
      it('should throw ValidationError for zero volume', async () => {
        // Arrange
        const coefficient = createMockCoefficient();
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act & Assert
        await expect(
          calculateSupplyCost({ volume: 0, warehouseID: 507, days: 30 }, mockGetCoefficients)
        ).rejects.toThrow('Volume must be greater than 0');
      });
    });

    describe('volume < 0 (negative)', () => {
      it('should throw ValidationError for negative volume', async () => {
        // Arrange
        const coefficient = createMockCoefficient();
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act & Assert
        await expect(
          calculateSupplyCost({ volume: -5, warehouseID: 507, days: 30 }, mockGetCoefficients)
        ).rejects.toThrow('Volume must be greater than 0');
      });
    });

    describe('days = 0', () => {
      it('should calculate with zero storage cost for 0 days', async () => {
        // Arrange
        const coefficient = createMockCoefficient();
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 5, warehouseID: 507, days: 0 },
          mockGetCoefficients
        );

        // Assert
        expect(result.storageCost).toBe(0);
        expect(result.logisticsCost).toBeGreaterThan(0); // Logistics still applies
      });
    });

    describe('null coefficients in API data', () => {
      it('should handle null storageBaseLiter as 0', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          storageBaseLiter: null,
          storageAdditionalLiter: '0.02',
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 5, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert - should use 0 as default for null values
        expect(result.storageCost).toBeGreaterThanOrEqual(0);
      });

      it('should handle null deliveryBaseLiter as 0', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          deliveryBaseLiter: null,
          deliveryAdditionalLiter: '5.0',
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 5, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert - should use 0 as default for null values
        expect(result.logisticsCost).toBeGreaterThanOrEqual(0);
      });

      it('should handle null deliveryCoef as 100 (default)', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          deliveryCoef: null,
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 5, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert - should use 100% as default
        expect(result.appliedCoefficients.delivery).toBe(100);
      });

      it('should treat a pallet row (storageAdditionalLiter is always null) as 0', async () => {
        // Arrange - for pallets the API always returns null in storageAdditionalLiter
        const coefficient = createMockCoefficient({
          boxTypeID: 5,
          storageBaseLiter: '100.0',
          storageAdditionalLiter: null,
          deliveryAdditionalLiter: null,
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 5, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert - flat pallet rate, nulls do not leak into the result
        expect(result.storageCost).toBe(3000);
        expect(result.logisticsCost).toBe(50);
      });

      it('should handle null storageCoef as 100 (default)', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          storageCoef: null,
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act
        const result = await calculateSupplyCost(
          { volume: 5, warehouseID: 507, days: 30 },
          mockGetCoefficients
        );

        // Assert - should use 100% as default
        expect(result.appliedCoefficients.storage).toBe(100);
      });
    });

    describe('coefficient = -1 (acceptance unavailable)', () => {
      it('should throw AcceptanceUnavailableError when coefficient is -1', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          coefficient: -1,
          warehouseName: 'Коледино',
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act & Assert
        await expect(
          calculateSupplyCost({ volume: 5, warehouseID: 507, days: 30 }, mockGetCoefficients)
        ).rejects.toThrow('Acceptance unavailable for warehouse: Коледино');
      });
    });

    describe('warehouse not found', () => {
      it('should throw NotFoundError when warehouse is not in coefficients', async () => {
        // Arrange
        const coefficient = createMockCoefficient({
          warehouseID: 999,
        });
        mockGetCoefficients.mockResolvedValue([coefficient]);

        // Act & Assert
        await expect(
          calculateSupplyCost({ volume: 5, warehouseID: 507, days: 30 }, mockGetCoefficients)
        ).rejects.toThrow('Warehouse with ID 507 not found');
      });
    });

    describe('empty coefficients response', () => {
      it('should throw Error when no coefficients returned', async () => {
        // Arrange
        mockGetCoefficients.mockResolvedValue([]);

        // Act & Assert
        await expect(
          calculateSupplyCost({ volume: 5, warehouseID: 507, days: 30 }, mockGetCoefficients)
        ).rejects.toThrow('No acceptance coefficients available');
      });
    });
  });

  describe('API Integration', () => {
    it('should call getCoefficients function', async () => {
      // Arrange
      const coefficient = createMockCoefficient();
      mockGetCoefficients.mockResolvedValue([coefficient]);

      // Act
      try {
        await calculateSupplyCost({ volume: 5, warehouseID: 507, days: 30 }, mockGetCoefficients);
      } catch {
        // Expected to fail until implementation
      }

      // Assert
      expect(mockGetCoefficients).toHaveBeenCalledTimes(1);
    });

    it('should filter coefficients by warehouseID', async () => {
      // Arrange
      const coefficients = [
        createMockCoefficient({ warehouseID: 507, warehouseName: 'Коледино' }),
        createMockCoefficient({ warehouseID: 218623, warehouseName: 'Краснодар' }),
        createMockCoefficient({ warehouseID: 123, warehouseName: 'Подольск' }),
      ];
      mockGetCoefficients.mockResolvedValue(coefficients);

      // Act
      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 218623, days: 30 },
        mockGetCoefficients
      );

      // Assert
      expect(result.warehouseName).toBe('Краснодар');
    });

    it('should filter by boxType when provided', async () => {
      // Arrange
      const coefficients = [
        createMockCoefficient({
          warehouseID: 507,
          boxTypeID: 2,
        }),
        createMockCoefficient({
          warehouseID: 507,
          boxTypeID: 5,
          ...palletMoneyFields,
        }),
      ];
      mockGetCoefficients.mockResolvedValue(coefficients);

      // Act
      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30, boxType: 'pallet' },
        mockGetCoefficients
      );

      // Assert - should use pallet coefficient (flat per-pallet storage rate)
      expect(result.storageCost).toBe(3000);
    });
  });

  describe('Supply type selection by boxTypeID (task-283)', () => {
    // The live endpoint returns no boxTypeName: the supply type is carried by boxTypeID only
    // (2 — Boxes, 5 — Monopallets, 6 — Supersafe; QR-supply with boxes has no ID).

    it('should accept sdk.tariffs.getAcceptanceCoefficients() as the coefficient source without an adapter', async () => {
      // Arrange - the real module method signature, no null -> undefined mapping in between.
      // This only compiles when the helper accepts the tariffs flavour (string | null) as is.
      const getAcceptanceCoefficients: TariffsModule['getAcceptanceCoefficients'] = () =>
        Promise.resolve([{ ...createMockCoefficient({ boxTypeID: 2 }), date: '2026-12-23' }]);

      // Act
      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30, boxType: 'box' },
        getAcceptanceCoefficients
      );

      // Assert
      expect(result).toMatchObject(BOX_COSTS);
    });

    it('should select the Boxes coefficient by boxTypeID 2', async () => {
      mockGetCoefficients.mockResolvedValue([
        createMockCoefficient({ boxTypeID: 5, ...palletMoneyFields }),
        createMockCoefficient({ boxTypeID: 2 }),
      ]);

      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30, boxType: 'box' },
        mockGetCoefficients
      );

      expect(result).toMatchObject(BOX_COSTS);
    });

    it('should select the Monopallets coefficient by boxTypeID 5', async () => {
      mockGetCoefficients.mockResolvedValue([
        createMockCoefficient({ boxTypeID: 2 }),
        createMockCoefficient({ boxTypeID: 5, ...palletMoneyFields }),
      ]);

      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30, boxType: 'pallet' },
        mockGetCoefficients
      );

      expect(result).toMatchObject(PALLET_COSTS);
    });

    it('should select the Supersafe coefficient by boxTypeID 6', async () => {
      mockGetCoefficients.mockResolvedValue([
        createMockCoefficient({ boxTypeID: 2 }),
        createMockCoefficient({ boxTypeID: 6, ...supersafeMoneyFields }),
      ]);

      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30, boxType: 'supersafe' },
        mockGetCoefficients
      );

      expect(result).toMatchObject(SUPERSAFE_COSTS);
    });

    it('should detect a pallet row from its boxTypeID even when boxType is not requested', async () => {
      // Before the fix isPallet was derived from boxTypeName, so a real pallet row was priced per liter
      mockGetCoefficients.mockResolvedValue([
        createMockCoefficient({ boxTypeID: 5, ...palletMoneyFields }),
      ]);

      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30 },
        mockGetCoefficients
      );

      expect(result).toMatchObject(PALLET_COSTS);
    });

    it('should skip a non-box row and pick the Boxes coefficient when boxType is requested', async () => {
      // Regression for the silent fallback: the box row must be reachable behind other supply types
      mockGetCoefficients.mockResolvedValue([
        createMockCoefficient({ boxTypeID: 5, ...palletMoneyFields }),
        createMockCoefficient({ boxTypeID: 2 }),
      ]);

      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30, boxType: 'box' },
        mockGetCoefficients
      );

      expect(result).toMatchObject(BOX_COSTS);
    });

    it('should treat a coefficient without boxTypeID as QR-supply with boxes', async () => {
      mockGetCoefficients.mockResolvedValue([
        createMockCoefficient({ boxTypeID: 5, ...palletMoneyFields }),
        createMockCoefficient({ boxTypeID: undefined }),
      ]);

      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30, boxType: 'box' },
        mockGetCoefficients
      );

      expect(result).toMatchObject(BOX_COSTS);
    });

    it('should prefer the explicit Boxes row (boxTypeID 2) over a QR-supply row', async () => {
      mockGetCoefficients.mockResolvedValue([
        createMockCoefficient({ boxTypeID: undefined, warehouseName: 'Коледино (QR)' }),
        createMockCoefficient({ boxTypeID: 2, warehouseName: 'Коледино (Короба)' }),
      ]);

      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30, boxType: 'box' },
        mockGetCoefficients
      );

      expect(result.warehouseName).toBe('Коледино (Короба)');
    });

    it('should not treat an unknown boxTypeID as a box supply', async () => {
      mockGetCoefficients.mockResolvedValue([
        createMockCoefficient({ boxTypeID: 99, warehouseName: 'Неизвестный тип' }),
        createMockCoefficient({ boxTypeID: 2, warehouseName: 'Коледино' }),
      ]);

      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30, boxType: 'box' },
        mockGetCoefficients
      );

      expect(result.warehouseName).toBe('Коледино');
    });

    it('should ignore an unavailable row of another supply type ahead of the requested one', async () => {
      // Real payload shape: rows with coefficient -1 carry no money fields at all
      const unavailablePalletRow: ModelsAcceptanceCoefficient = {
        date: '2026-12-23',
        coefficient: -1,
        warehouseID: 507,
        warehouseName: 'Коледино',
        allowUnload: false,
        boxTypeID: 5,
        storageCoef: null,
        deliveryCoef: null,
        deliveryBaseLiter: null,
        deliveryAdditionalLiter: null,
        storageBaseLiter: null,
        storageAdditionalLiter: null,
        isSortingCenter: false,
      };
      mockGetCoefficients.mockResolvedValue([
        unavailablePalletRow,
        createMockCoefficient({ boxTypeID: 2 }),
      ]);

      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30, boxType: 'box' },
        mockGetCoefficients
      );

      expect(result).toMatchObject({ ...BOX_COSTS, acceptanceCost: 50 });
    });

    it('should throw when the only coefficient of the requested type is unavailable', async () => {
      // Real payload shape: rows with coefficient -1 carry no money fields at all
      const unavailablePalletRow: ModelsAcceptanceCoefficient = {
        date: '2026-12-23',
        coefficient: -1,
        warehouseID: 507,
        warehouseName: 'Коледино',
        allowUnload: false,
        boxTypeID: 5,
      };
      mockGetCoefficients.mockResolvedValue([
        unavailablePalletRow,
        createMockCoefficient({ boxTypeID: 2 }),
      ]);

      // Before the fix the pallet row was unreachable, so pallet supplies were priced as boxes
      await expect(
        calculateSupplyCost(
          { volume: 5, warehouseID: 507, days: 30, boxType: 'pallet' },
          mockGetCoefficients
        )
      ).rejects.toThrow('Acceptance unavailable for warehouse: Коледино');
    });

    it('should fall back to the first warehouse coefficient when it has none of the requested type', async () => {
      mockGetCoefficients.mockResolvedValue([createMockCoefficient({ boxTypeID: 2 })]);

      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30, boxType: 'pallet' },
        mockGetCoefficients
      );

      // Documented fallback: the warehouse is priced with its only (box) coefficient
      expect(result).toMatchObject(BOX_COSTS);
    });
  });

  describe('Real World Example: Krasnodar (Tikhoretskaya)', () => {
    // Real data: deliveryBaseLiter=75.9, storageBaseLiter=0.13, coef=165%

    it('should calculate correct cost for 5L goods, 30 days in Krasnodar', async () => {
      // Arrange
      mockGetCoefficients.mockResolvedValue([krasnodarCoefficient]);

      // Act
      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 218623, days: 30 },
        mockGetCoefficients
      );

      // Assert
      // Storage: (0.13 + (5-1) * 0.013) * 165/100 * 30
      //        = (0.13 + 0.052) * 1.65 * 30
      //        = 0.182 * 1.65 * 30
      //        = 9.009 (rounded to 9.01)
      const expectedStorage = Number(((0.13 + 4 * 0.013) * 1.65 * 30).toFixed(2));
      expect(result.storageCost).toBeCloseTo(expectedStorage, 2);

      // Logistics: (75.9 + (5-1) * 7.59) * 165/100
      //          = (75.9 + 30.36) * 1.65
      //          = 106.26 * 1.65
      //          = 175.329 (rounded to 175.33)
      const expectedLogistics = Number(((75.9 + 4 * 7.59) * 1.65).toFixed(2));
      expect(result.logisticsCost).toBeCloseTo(expectedLogistics, 2);

      // Verify warehouse name
      expect(result.warehouseName).toBe('Краснодар (Тихорецкая)');

      // Verify applied coefficients
      expect(result.appliedCoefficients.storage).toBe(165);
      expect(result.appliedCoefficients.delivery).toBe(165);
    });

    it('should calculate correct cost for 1L goods, 14 days in Krasnodar', async () => {
      // Arrange
      mockGetCoefficients.mockResolvedValue([krasnodarCoefficient]);

      // Act
      const result = await calculateSupplyCost(
        { volume: 1, warehouseID: 218623, days: 14 },
        mockGetCoefficients
      );

      // Assert
      // Storage: (0.13 + 0) * 165/100 * 14 = 0.13 * 1.65 * 14 = 3.003
      const expectedStorage = Number((0.13 * 1.65 * 14).toFixed(2));
      expect(result.storageCost).toBeCloseTo(expectedStorage, 2);

      // Logistics: (75.9 + 0) * 165/100 = 75.9 * 1.65 = 125.235
      const expectedLogistics = Number((75.9 * 1.65).toFixed(2));
      expect(result.logisticsCost).toBeCloseTo(expectedLogistics, 2);
    });
  });

  describe('Result Structure', () => {
    it('should return all required fields', async () => {
      // Arrange
      const coefficient = createMockCoefficient();
      mockGetCoefficients.mockResolvedValue([coefficient]);

      // Act
      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30 },
        mockGetCoefficients
      );

      // Assert
      expect(result).toHaveProperty('acceptanceCost');
      expect(result).toHaveProperty('storageCost');
      expect(result).toHaveProperty('logisticsCost');
      expect(result).toHaveProperty('totalCost');
      expect(result).toHaveProperty('warehouseName');
      expect(result).toHaveProperty('appliedCoefficients');
      expect(result.appliedCoefficients).toHaveProperty('acceptance');
      expect(result.appliedCoefficients).toHaveProperty('storage');
      expect(result.appliedCoefficients).toHaveProperty('delivery');
    });

    it('should return numeric values for all cost fields', async () => {
      // Arrange
      const coefficient = createMockCoefficient();
      mockGetCoefficients.mockResolvedValue([coefficient]);

      // Act
      const result = await calculateSupplyCost(
        { volume: 5, warehouseID: 507, days: 30 },
        mockGetCoefficients
      );

      // Assert
      expect(typeof result.acceptanceCost).toBe('number');
      expect(typeof result.storageCost).toBe('number');
      expect(typeof result.logisticsCost).toBe('number');
      expect(typeof result.totalCost).toBe('number');
      expect(Number.isFinite(result.totalCost)).toBe(true);
    });
  });

  describe('Pallet-specific calculations', () => {
    it('should use pallet storage rate (per pallet, not per liter)', async () => {
      // Arrange - for pallets, storageBaseLiter is cost per pallet
      const palletCoefficient = createMockCoefficient({
        boxTypeID: 5,
        storageBaseLiter: '100.0', // Cost per pallet per day
        storageAdditionalLiter: undefined, // null for pallets
        storageCoef: '100',
      });
      mockGetCoefficients.mockResolvedValue([palletCoefficient]);

      // Act
      const result = await calculateSupplyCost(
        { volume: 500, warehouseID: 507, days: 30, boxType: 'pallet' },
        mockGetCoefficients
      );

      // Assert - should use flat pallet rate, not volume-based
      // For pallets: storageBaseLiter * storageCoef/100 * days
      const expectedStorage = 100.0 * 1.0 * 30;
      expect(result.storageCost).toBe(expectedStorage);
    });
  });
});

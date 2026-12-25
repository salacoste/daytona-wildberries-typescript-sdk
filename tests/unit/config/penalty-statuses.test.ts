/**
 * Pins which rate-limit keys charge `penaltyMultiplier` on any 4XX response.
 *
 * WB publishes the x10 penalty in two wordings, and the SDK follows the wording of each
 * endpoint: «one request with response code 409 counts as 10 requests» (the default) and
 * «one request with response code 4XX counts as 10 requests» (`penaltyStatuses: 'all4xx'`).
 * Use WB operation descriptions, including the current Pickup batch routes missing from
 * the local snapshot.
 *
 * @module tests/unit/config/penalty-statuses
 */

import { describe, expect, it } from 'vitest';
import { ALL_RATE_LIMITS } from '../../../src/config/rate-limits';

// Endpoints WB documents with the 4XX wording.
const ALL4XX_KEYS = [
  // 03-orders-fbs.yaml — archive, SPOT, orders/transfer, shipping parameters and ETrN waybill
  'orders-fbs.ordersArchive',
  'orders-fbs.getSpotCountries',
  'orders-fbs.putSupplySpot',
  'orders-fbs.postSuppliesSpotList',
  'orders-fbs.getSupplySpotStickers',
  'orders-fbs.patchSuppliesOrdersTransfer',
  'orders-fbs.getSupplyShippingPoints',
  'orders-fbs.patchSuppliesShippingMethod',
  'orders-fbs.patchSuppliesWaybill',
  'orders-fbs.postSuppliesWaybillStatus',
  // 05-dbs.yaml — shared marking identifier details and deletion quota
  'orders-dbs.checkMetaValidation',
  'orders-dbs.deleteMetaBulk',
  // 06-in-store-pickup.yaml — shared marking identifier details and deletion quota
  'in-store-pickup.getMetaBulk',
  'in-store-pickup.checkMetaValidation',
  'in-store-pickup.deleteMetaBulk',
  // 04-orders-dbs.yaml and 06-in-store-pickup.yaml — order final price
  'orders-dbs.getOrdersFinalPrice',
  'in-store-pickup.getOrdersFinalPrice',
  // 04-orders-dbw.yaml — every DBW method uses the 4XX wording (task-413)
  'orders-fbw.dbwConfirmBulk',
  'orders-fbw.dbwCancelBulk',
  'orders-fbw.getClientInfo',
  'orders-fbw.deleteMetaBulkDBW',
  'orders-fbw.setSgtinBulkDBW',
  'orders-fbw.deliverBulkDBW',
  'orders-fbw.checkMetaValidationDBW',
].sort();

describe('penaltyStatuses in shipped rate limits (task-275)', () => {
  const entries = Object.entries(ALL_RATE_LIMITS);

  it('opts exactly the keys WB documents with the 4XX wording into all4xx', () => {
    const all4xx = entries
      .filter(([, config]) => config.penaltyStatuses === 'all4xx')
      .map(([key]) => key)
      .sort();

    expect(all4xx).toEqual(ALL4XX_KEYS);
  });

  it('leaves every other key on the documented 409-only default', () => {
    const other = entries
      .filter(([key]) => !ALL4XX_KEYS.includes(key))
      .map(([, config]) => config.penaltyStatuses);

    expect(other.every((statuses) => statuses === undefined)).toBe(true);
  });

  it('only combines penaltyStatuses with a penalty multiplier above one', () => {
    for (const [, config] of entries) {
      if (config.penaltyStatuses !== undefined) {
        expect(config.penaltyMultiplier).toBeGreaterThan(1);
      }
    }
  });
});

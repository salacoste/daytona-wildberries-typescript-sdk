/** EPIC 27 — standalone 7.x DBS rate-limit regression tests. */
import { describe, expect, it, vi } from 'vitest';
import {
  ALL_RATE_LIMITS,
  OrdersDbsModule,
  operationMetadata,
  ordersDbsRateLimits,
  type BaseClient,
  type RequestOptions,
} from '../../src';
import { getOperationEffect, type OperationEffect } from '../../src/client/operation-effect';
import { RateLimiter } from '../../src/client/rate-limiter';
import { RATE_LIMIT_ALIASES } from '../../src/config/rate-limits';

const markingKey = 'orders-dbs.checkMetaValidation';
const deleteKey = 'orders-dbs.deleteMetaBulk';
const sandboxKey = 'sandbox-dbs.createTestOrders';

type Scenario = ['GET' | 'POST', OperationEffect, (dbs: OrdersDbsModule) => Promise<unknown>];

function markingRead(method: 'checkMetaValidation' | 'getMarkingDetails'): Scenario {
  return ['POST', 'read', (dbs) => dbs[method]({ orders: [1] })];
}

const scenarios: Record<keyof OrdersDbsModule, Scenario> = {
  getNewOrders: ['GET', 'read', (dbs) => dbs.getNewOrders()],
  getOrders: ['GET', 'read', (dbs) => dbs.getOrders({ limit: 1, next: 0, dateFrom: 1, dateTo: 2 })],
  getClientInfo: ['POST', 'read', (dbs) => dbs.getClientInfo([1])],
  getB2BInfo: ['POST', 'read', (dbs) => dbs.getB2BInfo([1])],
  getGroupsInfo: ['POST', 'read', (dbs) => dbs.getGroupsInfo({ orders: [1] })],
  getDeliveryDates: ['POST', 'read', (dbs) => dbs.getDeliveryDates({ orders: [1] })],
  getStatusesBulk: ['POST', 'read', (dbs) => dbs.getStatusesBulk([1])],
  confirmBulk: ['POST', 'write', (dbs) => dbs.confirmBulk([1])],
  deliverBulk: ['POST', 'write', (dbs) => dbs.deliverBulk([1])],
  receiveBulk: ['POST', 'write', (dbs) => dbs.receiveBulk([{ orderId: 1, code: 'ABC' }])],
  rejectBulk: ['POST', 'write', (dbs) => dbs.rejectBulk([{ orderId: 1, code: 'ABC' }])],
  cancelBulk: ['POST', 'write', (dbs) => dbs.cancelBulk([1])],
  checkMetaValidation: markingRead('checkMetaValidation'),
  getMarkingDetails: markingRead('getMarkingDetails'),
  deleteMetaBulk: ['POST', 'write', (dbs) => dbs.deleteMetaBulk({ orders: [1], key: 'imei' })],
  setSgtinBulk: [
    'POST',
    'write',
    (dbs) => dbs.setSgtinBulk({ orders: [{ orderId: 1, sgtins: ['123'] }] }),
  ],
  setUinBulk: ['POST', 'write', (dbs) => dbs.setUinBulk({ orders: [{ orderId: 1, uin: '123' }] })],
  setImeiBulk: [
    'POST',
    'write',
    (dbs) => dbs.setImeiBulk({ orders: [{ orderId: 1, imei: '123' }] }),
  ],
  setGtinBulk: [
    'POST',
    'write',
    (dbs) => dbs.setGtinBulk({ orders: [{ orderId: 1, gtin: '123' }] }),
  ],
  setCustomsDeclarationBulk: [
    'POST',
    'write',
    (dbs) =>
      dbs.setCustomsDeclarationBulk({
        orders: [{ orderId: 1, customsDeclaration: 'CD-1', originCountryCode: 643 }],
      }),
  ],
  createOrdersStickers: [
    'POST',
    'write',
    (dbs) => dbs.createOrdersStickers(undefined, { orders: [1] }),
  ],
  getOrdersFinalPrice: ['POST', 'read', (dbs) => dbs.getOrdersFinalPrice({ orders: [1] })],
  createTestOrders: [
    'POST',
    'write',
    (dbs) => dbs.createTestOrders({ orders: [{ sku: 'sku-1', amount: 1 }] }),
  ],
};

// These methods disappeared from the module, but public metadata still maps them to quotas.
const historical = [
  'getStatuses',
  'confirm',
  'deliver',
  'receive',
  'reject',
  'cancel',
  'getMeta',
  'deleteMeta',
  'setSgtin',
  'setUin',
  'setImei',
  'setGtin',
  'setCustomsDeclaration',
];

describe('EPIC 27 — DBS method and registry keys', () => {
  it.each(Object.entries(scenarios))(
    '%s uses its registered quota and retry classification',
    async (name, [verb, effect, invoke]) => {
      const get = vi
        .fn<(url: string, options: RequestOptions) => Promise<unknown>>()
        .mockResolvedValue({});
      const post = vi
        .fn<(url: string, data: unknown, options: RequestOptions) => Promise<unknown>>()
        .mockResolvedValue({});
      await invoke(new OrdersDbsModule({ get, post } as unknown as BaseClient));

      expect(get).toHaveBeenCalledTimes(verb === 'GET' ? 1 : 0);
      expect(post).toHaveBeenCalledTimes(verb === 'POST' ? 1 : 0);
      const url = verb === 'GET' ? get.mock.calls[0][0] : post.mock.calls[0][0];
      const options = verb === 'GET' ? get.mock.calls[0][1] : post.mock.calls[0][2];
      const rateLimitKey =
        name === 'createTestOrders'
          ? sandboxKey
          : name === 'getMarkingDetails'
            ? markingKey
            : `orders-dbs.${name}`;
      const operationKey = `ordersDBS.${name}`;
      expect(options.rateLimitKey).toBe(rateLimitKey);
      expect(operationMetadata[operationKey]).toEqual({
        rateLimitKey,
        category: 'marketplace',
        readonly: effect === 'read',
      });
      expect(getOperationEffect(verb, url, options)).toBe(effect);
      expect(getOperationEffect(verb, url, { operationKey })).toBe(effect);
      expect(ALL_RATE_LIMITS[rateLimitKey]).toBeDefined();
    }
  );

  it.each(historical)('%s remains a registry entry only', (name) => {
    expect(new OrdersDbsModule({} as BaseClient)).not.toHaveProperty(name);
    const rateLimitKey = name.startsWith('set') ? 'orders-dbs.setMeta' : `orders-dbs.${name}`;
    expect(operationMetadata[`ordersDBS.${name}`]).toEqual({
      rateLimitKey,
      category: 'marketplace',
      readonly: name === 'getMeta' || name === 'getStatuses',
    });
    expect(ordersDbsRateLimits[rateLimitKey]).toBeDefined();
  });

  it('keeps the registry complete without reviving getMetaBulk', () => {
    expect(new OrdersDbsModule({} as BaseClient)).not.toHaveProperty('getMetaBulk');
    const names = [...Object.keys(scenarios), ...historical];
    expect(
      Object.keys(operationMetadata)
        .filter((key) => key.startsWith('ordersDBS.'))
        .sort()
    ).toEqual(names.map((name) => `ordersDBS.${name}`).sort());
  });
});

const tiers = [
  {
    tier: 'T1',
    requestsPerMinute: 300,
    intervalSeconds: 0.2,
    burstLimit: 20,
    keys: [
      'getNewOrders',
      'getOrders',
      'getClientInfo',
      'getStatusesBulk',
      'getStatuses',
      'getB2BInfo',
      'getGroupsInfo',
      'getDeliveryDates',
      'createOrdersStickers',
    ],
  },
  {
    tier: 'T2',
    requestsPerMinute: 60,
    intervalSeconds: 1,
    burstLimit: 10,
    keys: [
      'confirmBulk',
      'deliverBulk',
      'receiveBulk',
      'rejectBulk',
      'cancelBulk',
      'confirm',
      'deliver',
      'receive',
      'reject',
      'cancel',
    ],
  },
  {
    tier: 'T3',
    requestsPerMinute: 150,
    intervalSeconds: 0.4,
    burstLimit: 20,
    keys: ['getMeta', 'deleteMeta', 'checkMetaValidation', 'deleteMetaBulk', 'getOrdersFinalPrice'],
  },
  {
    tier: 'T4',
    requestsPerMinute: 500,
    intervalSeconds: 0.12,
    burstLimit: 20,
    keys: [
      'setMeta',
      'setSgtinBulk',
      'setUinBulk',
      'setImeiBulk',
      'setGtinBulk',
      'setCustomsDeclarationBulk',
    ],
  },
];

const quotas = tiers.flatMap(({ tier, keys, ...limits }) =>
  keys.map((name) => ({ tier, key: `orders-dbs.${name}`, limits }))
);

describe('EPIC 27 — DBS quotas', () => {
  it('has exactly the production keys, with no orphan or duplicate marking read key', () => {
    const expected = quotas.map(({ key }) => key).sort();
    expect(Object.keys(ordersDbsRateLimits).sort()).toEqual(expected);
    expect(
      Object.keys(ALL_RATE_LIMITS)
        .filter((key) => key.startsWith('orders-dbs.'))
        .sort()
    ).toEqual(expected);
  });

  it('only aliases bulk deletion to the original marking read bucket', () => {
    const aliases = [...RATE_LIMIT_ALIASES].filter(
      ([key]) => key.startsWith('orders-dbs.') || key.startsWith('sandbox-dbs.')
    );
    expect(aliases).toEqual([[deleteKey, markingKey]]);
  });

  it.each(quotas)('$tier $key has its exact budget and penalty scope', ({ key, limits }) => {
    const all4xx = [markingKey, deleteKey, 'orders-dbs.getOrdersFinalPrice'].includes(key);
    const expected = {
      ...limits,
      penaltyMultiplier: 10,
      ...(all4xx ? { penaltyStatuses: 'all4xx' } : {}),
    };
    expect(ordersDbsRateLimits[key]).toStrictEqual(expected);
    expect(ALL_RATE_LIMITS[key]).toStrictEqual(expected);
  });

  it('keeps sandbox creation on a separate one-request burst without extra penalty', () => {
    expect(ALL_RATE_LIMITS[sandboxKey]).toStrictEqual({
      requestsPerMinute: 60,
      intervalSeconds: 1,
      burstLimit: 1,
      penaltyMultiplier: 1,
    });
  });

  it.each([
    [markingKey, deleteKey, 400, 10],
    [deleteKey, markingKey, 499, 10],
    [markingKey, deleteKey, 500, 1],
    ['orders-dbs.getOrdersFinalPrice', 'orders-dbs.getOrdersFinalPrice', 422, 10],
    ['orders-dbs.getNewOrders', 'orders-dbs.getNewOrders', 400, 1],
    ['orders-dbs.getNewOrders', 'orders-dbs.getNewOrders', 409, 10],
  ] as const)(
    '%s observed via %s after HTTP %i costs %i tokens',
    async (key, observed, status, cost) => {
      vi.useFakeTimers();
      try {
        const limiter = new RateLimiter(ALL_RATE_LIMITS, RATE_LIMIT_ALIASES);
        await limiter.waitForSlot(key);
        limiter.applyConflictPenalty(key, status);
        expect(limiter.getRemainingTokens(observed)).toBe(20 - cost);
      } finally {
        vi.useRealTimers();
      }
    }
  );
});

import { readdirSync, readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { BaseClient } from '../../../src/client/base-client';
import { getOperationEffect, type HttpMethod } from '../../../src/client/operation-effect';
import { operationMetadata } from '../../../src/config/operation-metadata';
import { ALL_RATE_LIMITS } from '../../../src/config/rate-limits';
import type { RequestOptions } from '../../../src/config/sdk-config';
import { basicRateLimits, mirroredRateLimits } from '../../../src/config/token-quota-policy';
import * as modules from '../../../src/modules';
import { Type100Module } from '../../../src/modules/1_0_0';

// Reviewed against the local OpenAPI flags and SDK contracts (task-305). Keep these
// expectations independent of operationMetadata, HTTP verb and transport allowlists.
// In particular, keep the six conservative POSTs in writes and DBW getClientInfo in reads.
interface ModuleContract {
  Module: new (client: BaseClient) => object;
  directory: string;
  reads: string[];
  writes: string[];
}

const contracts: Record<string, ModuleContract> = {
  '1_0_0': {
    Module: Type100Module,
    directory: '1_0_0',
    reads: ['getContentTags', 'getAdvAdvert', 'getAdvFullstats', 'getCalendarPromotions'],
    writes: ['createAdvFullstat'],
  },
  analytics: {
    Module: modules.AnalyticsModule,
    directory: 'analytics',
    reads: [
      'getNmReportDownloads',
      'getDownloadsFile',
      'createSearchReportReport',
      'createTableGroup',
      'createTableDetail',
      'createProductSearchText',
      'createProductOrder',
      'createProductsGroup',
      'createProductsProduct',
      'createProductsSize',
      'createStocksReportOffice',
      'getSalesFunnelProducts',
      'getSalesFunnelProductsHistory',
      'getSalesFunnelGroupedHistory',
      'getWbWarehousesStock',
      'getSellerWarehousesStock',
      'getOrderFeed',
      'getItemRatingV2',
    ],
    writes: ['createNmReportDownload', 'createDownloadsRetry'],
  },
  communications: {
    Module: modules.CommunicationsModule,
    directory: 'communications',
    reads: [
      'newFeedbacksQuestions',
      'getQuestionsCountUnanswered',
      'getQuestionsCount',
      'questions',
      'question',
      'getFeedbacksCountUnanswered',
      'getFeedbacksCount',
      'feedbacks',
      'feedback',
      'getFeedbacksArchive',
      'getSellerChats',
      'getSellerEvents',
      'getSellerDownload',
      'claims',
      'getPinnedFeedbacksCount',
      'getPinnedFeedbacksLimits',
      'getPinnedFeedbacks',
    ],
    writes: [
      'updateQuestion',
      'createFeedbacksAnswer',
      'updateFeedbacksAnswer',
      'createOrderReturn',
      'createSellerMessage',
      'updateClaim',
      'pinFeedback',
      'unpinFeedback',
    ],
  },
  finances: {
    Module: modules.FinancesModule,
    directory: 'finances',
    reads: [
      'getAccountBalance',
      'getDocumentsCategories',
      'getDocumentsList',
      'getDocumentsDownload',
      'getSalesReportsList',
      'getSalesReportsDetailed',
      'getSalesReportsDetailedByReportId',
      'getAcquiringReportsList',
      'getAcquiringReportsDetailed',
      'getAcquiringReportsDetailedByReportId',
    ],
    writes: ['createDownloadAll'],
  },
  general: {
    Module: modules.GeneralModule,
    directory: 'general',
    reads: [
      'ping',
      'news',
      'getNotifications',
      'sellerInfo',
      'getUsers',
      'getJamSubscription',
      'getSellerRating',
      'getTariffConstructorOptions',
    ],
    writes: ['createInvite', 'updateUserAccess', 'deleteUser'],
  },
  inStorePickup: {
    Module: modules.InStorePickupModule,
    directory: 'in-store-pickup',
    reads: [
      'getOrdersNew',
      'createOrdersClient',
      'getStatusesBulk',
      'getClickCollectOrders',
      'getMetaBulk',
      'checkMetaValidation',
      'getOrdersFinalPrice',
    ],
    writes: [
      'confirmBulk',
      'prepareBulk',
      'createClientIdentity',
      'receiveBulk',
      'rejectBulk',
      'cancelBulk',
      'deleteMetaBulk',
      'setSgtinBulk',
      'setUinBulk',
      'setImeiBulk',
      'setGtinBulk',
      'setCustomsDeclarationBulk',
    ],
  },
  ordersDBS: {
    Module: modules.OrdersDbsModule,
    directory: 'orders-dbs',
    reads: [
      'getNewOrders',
      'getOrders',
      'getClientInfo',
      'getB2BInfo',
      'getGroupsInfo',
      'getDeliveryDates',
      'getStatusesBulk',
      'checkMetaValidation',
      'getMarkingDetails',
      'getOrdersFinalPrice',
    ],
    writes: [
      'createTestOrders',
      'deleteMetaBulk',
      'setSgtinBulk',
      'setUinBulk',
      'setImeiBulk',
      'setGtinBulk',
      'setCustomsDeclarationBulk',
      'confirmBulk',
      'deliverBulk',
      'receiveBulk',
      'rejectBulk',
      'cancelBulk',
      'createOrdersStickers',
    ],
  },
  ordersFBS: {
    Module: modules.OrdersFbsModule,
    directory: 'orders-fbs',
    reads: [
      'getPassesOffices',
      'passes',
      'getOrdersNew',
      'orders',
      'getOrdersReshipment',
      'createOrdersSticker',
      'createStickersCrossBorder',
      'createStatusHistory',
      'createOrdersClient',
      'supplies',
      'getSupplies',
      'getSupply',
      'getSuppliesBarcode',
      'getSuppliesTrbx',
      'createTrbxSticker',
      'getOrderStatuses',
      'getOrdersMetaBulk',
      'getSupplyOrderIds',
      'getOrdersArchive',
      'getSpotCountries',
      'getSuppliesSpotList',
      'getSupplySpotStickers',
      'getSupplyShippingPoints',
      'getSuppliesWaybillStatus',
    ],
    writes: [
      'createPass',
      'updatePass',
      'deletePass',
      'updateOrdersCancel',
      'deleteOrdersMeta',
      'updateMetaSgtin',
      'updateMetaUin',
      'updateMetaImei',
      'updateMetaGtin',
      'updateMetaExpiration',
      'setCustomsDeclaration',
      'createSupply',
      'deleteSupply',
      'updateSuppliesDeliver',
      'createSuppliesTrbx',
      'deleteSuppliesTrbx',
      'addOrdersToSupply',
      'transferSupplyOrders',
      'updateSupplySpot',
      'updateShippingMethod',
      'updateSuppliesWaybill',
    ],
  },
  ordersFBW: {
    Module: modules.OrdersFbwModule,
    directory: 'orders-fbw',
    reads: [
      'createAcceptanceOption',
      'warehouses',
      'transitTariffs',
      'listSupplies',
      'getSupply',
      'getSuppliesGood',
      'getSuppliesPackage',
      'getSupplyDiscrepancies',
      'listDrafts',
      'getDraftItems',
      'getClientInfo',
      'checkMetaValidation',
    ],
    writes: [
      'createDraft',
      'deleteDraft',
      'addDraftItems',
      'deleteDraftItems',
      'deleteMetaBulk',
      'setSgtinBulk',
      'deliverBulk',
      'confirmBulk',
      'cancelBulk',
    ],
  },
  products: {
    Module: modules.ProductsModule,
    directory: 'products',
    reads: [
      'getParentAll',
      'getObjectAll',
      'getObjectCharc',
      'getDirectoryColors',
      'getDirectoryKinds',
      'getDirectoryCountries',
      'getDirectorySeasons',
      'getDirectoryVat',
      'getDirectoryTnved',
      'getDirectoryTnvedAll',
      'getDirectoryOkpd',
      'getDirectoryOkpdAll',
      'getBrands',
      'getContentTags',
      'getCardsList',
      'createErrorList',
      'getTrashedCards',
      'getCardsLimits',
      'getMediaUploadStatus',
      'getHistoryTasks',
      'getGoodsTask',
      'getBufferTasks',
      'getBufferGoodsTask',
      'getGoodsFilter',
      'createGoodsFilter',
      'getSizeNm',
      'getQuarantineGoods',
      'getStocks',
      'offices',
      'warehouses',
      'getWarehousesContact',
    ],
    writes: [
      'createContentTag',
      'updateContentTag',
      'deleteContentTag',
      'createNomenclatureLink',
      'createCardsUpdate',
      'createCardsMovenm',
      'createDeleteTrash',
      'createCardsRecover',
      'deleteCardsFromTrash',
      'createContentBarcode',
      'createCardsUpload',
      'createUploadAdd',
      'createMediaFile',
      'createMediaSave',
      'createUploadTask',
      'createTaskSize',
      'createTaskClubDiscount',
      'createUploadTaskB2bWholesale',
      'updateStock',
      'deleteStock',
      'createWarehouse',
      'updateWarehouse',
      'deleteWarehouse',
      'updateWarehousesContact',
    ],
  },
  promotion: {
    Module: modules.PromotionModule,
    directory: 'promotion',
    reads: [
      'getAdvBalance',
      'postV2Budget',
      'getAdvUpd',
      'getAdvPayments',
      'getAdvCount',
      'getAdvAdverts',
      'getAdvAdvert',
      'getAdvFullstats',
      'getAdvV4Fullstats',
      'createAdvStat',
      'getMediaCampaignsStats',
      'getMediaGroupsStats',
      'getMediaCreativesStats',
      'getCalendarPromotions',
      'getPromotionsDetails',
      'getPromotionsNomenclatures',
      'getNormqueryStats',
      'getNormqueryList',
      'getNormqueryStatsV1',
      'getNormqueryBids',
      'getV1Config',
      'getNormqueryMinus',
      'getAdvertsV3',
      'getAdvertsV2',
      'getBidsMinV2',
      'getBidsRecommendations',
      'getCampaignCount',
      'getSupplierSubjects',
      'getSupplierNms',
      'getMinusPhrases',
      'getSearchClusterStats',
      'getRecommendationsList',
      'getV0DailyLimits',
      'getAutobidSettings',
      'getV0Positions',
    ],
    writes: [
      'getAdvDelete',
      'createAdvRename',
      'getAdvStop',
      'updateAuctionPlacement',
      'createBudgetDeposit',
      'updateAuctionNm',
      'createPromotionsUpload',
      'uploadPromotionProducts',
      'setNormqueryBids',
      'deleteNormqueryBids',
      'postV1NormqueryBids',
      'setNormqueryMinus',
      'createCampaign',
      'startCampaign',
      'pauseCampaign',
      'setMinusPhrases',
      'updateBids',
      'updateCampaignProducts',
      'setRecommendations',
      'putV0DailyLimits',
      'manageAutobidder',
    ],
  },
  reports: {
    Module: modules.ReportsModule,
    directory: 'reports',
    reads: [
      'getSupplierStocks',
      'getSupplierOrders',
      'getSupplierSales',
      'createAnalyticsExciseReport',
      'getWarehouseRemainsTaskStatus',
      'downloadWarehouseRemainsReport',
      'getAnalyticsAntifraudDetails',
      'getAnalyticsGoodsLabeling',
      'getAcceptanceReportTaskStatus',
      'downloadAcceptanceReport',
      'getPaidStorageTaskStatus',
      'downloadPaidStorageReport',
      'getBrandShareBrands',
      'getBrandShareParentSubjects',
      'getAnalyticsBrandShare',
      'getBannedProductsBlocked',
      'getAnalyticsV1GoodsReturn',
      'getMeasurementPenalties',
      'getWarehouseMeasurementsV2',
      'getDeductions',
    ],
    // These GETs start jobs. Polling and downloading an existing job are reads.
    writes: ['warehouseRemains', 'acceptanceReport', 'paidStorage'],
  },
  tariffs: {
    Module: modules.TariffsModule,
    directory: 'tariffs',
    reads: [
      'getTariffsCommission',
      'getTariffsBox',
      'getTariffsPallet',
      'getTariffsReturn',
      'getAcceptanceCoefficients',
    ],
    writes: [],
  },
  userManagement: {
    Module: modules.UserManagementModule,
    directory: 'user-management',
    reads: ['getUsers'],
    writes: ['createInvite', 'updateUserAccess', 'deleteUser'],
  },
};

// Promotion's historical values are pinned in operation-metadata-promotion.test.ts.
const historical = [
  'ordersFBS.createOrdersStatu',
  'ordersFBS.createOrdersExternalSticker',
  'ordersFBS.getOrdersMeta',
  'ordersFBS.updateSuppliesOrder',
  'ordersFBS.getSuppliesOrder',
  'ordersDBS.getMeta',
  'ordersDBS.deleteMeta',
  'ordersDBS.setSgtin',
  'ordersDBS.setUin',
  'ordersDBS.setImei',
  'ordersDBS.setGtin',
  'ordersDBS.setCustomsDeclaration',
  'ordersDBS.getStatuses',
  'ordersDBS.confirm',
  'ordersDBS.deliver',
  'ordersDBS.receive',
  'ordersDBS.reject',
  'ordersDBS.cancel',
  'ordersFBW.createSupply',
  'communications.supplierValuations',
  'communications.createFeedbacksAction',
  'communications.templates',
  'communications.createTemplate',
  'communications.updateTemplate',
  'communications.deleteTemplate',
  'analytics.createNmReportDetail',
  'analytics.createDetailHistory',
  'analytics.createGroupedHistory',
  'analytics.getItemRating',
  'reports.getAnalyticsRegionSale',
  'reports.getBannedProductsShadowed',
  'reports.getTasksStatu',
  'reports.getTasksDownload',
  'reports.getAnalyticsWarehouseMeasurements',
  'reports.getAnalyticsIncorrectAttachments',
  'reports.getAnalyticsCharacteristicsChange',
];

const aliases: Partial<Record<string, string>> = {
  'ordersFBS.getSupplies': 'ordersFBS.supplies',
  'promotion.getAutobidSettings': 'promotion.getV0Autobid',
  'promotion.manageAutobidder': 'promotion.putV0Autobid',
};

// Only requests that validate or transform their input need a specific fixture.
// A sentinel rejection stops the method before any response processing.
const args: Partial<Record<string, unknown[]>> = {
  'communications.createSellerMessage': [{ replySign: 'example', message: 'example' }],
  'inStorePickup.getMetaBulk': [{ ordersIds: [1] }],
  'inStorePickup.deleteMetaBulk': [{ ordersIds: [1], key: 'imei' }],
  'ordersDBS.createTestOrders': [{ orders: [{ amount: 1 }] }],
  'ordersDBS.receiveBulk': [[{ orderId: 1, code: 'example' }]],
  'ordersDBS.rejectBulk': [[{ orderId: 1, code: 'example' }]],
  'ordersDBS.checkMetaValidation': [{ orders: [1] }],
  'ordersDBS.getMarkingDetails': [{ orders: [1] }],
  'ordersFBW.addDraftItems': ['1', { items: [{}] }],
  'ordersFBW.deleteDraftItems': ['1', { skus: [1] }],
  'ordersFBW.deleteMetaBulk': [{ orders: [1] }],
  'ordersFBW.setSgtinBulk': [{ orders: [{}] }],
  'ordersFBW.checkMetaValidation': [{ orders: [1] }],
  'promotion.createPromotionsUpload': [{ data: { promotionID: 1, nomenclatures: [1] } }],
  'promotion.uploadPromotionProducts': [{ data: { promotionID: 1, nomenclatures: [1] } }],
  'promotion.getAdvV4Fullstats': [{ advertIds: [1], nmIds: [1] }],
  'promotion.setNormqueryBids': [{ bids: [] }],
  'promotion.deleteNormqueryBids': [{ bids: [] }],
  'promotion.updateCampaignProducts': [{ campaigns: [] }],
  'promotion.getV0Positions': [{ advertIds: [1], nmIds: [1] }],
};

interface Call {
  verb: HttpMethod;
  url: string;
  options?: RequestOptions;
}

type Method = (...args: unknown[]) => Promise<unknown>;

async function observe({ Module }: ModuleContract, name: string, method: string): Promise<Call> {
  const calls: Call[] = [];
  const stop = new Error('Request recorded');
  const record =
    (verb: HttpMethod) => (url: string, bodyOrOptions?: unknown, options?: RequestOptions) => {
      calls.push({
        verb,
        url,
        options: verb === 'GET' ? (bodyOrOptions as RequestOptions) : options,
      });
      return Promise.reject(stop);
    };
  const client = {
    get: record('GET'),
    post: record('POST'),
    patch: record('PATCH'),
    put: record('PUT'),
    delete: record('DELETE'),
  } as unknown as BaseClient;
  const instance = new Module(client) as Record<string, Method>;
  await expect(instance[method](...(args[name] ?? [1, 1, 1])), name).rejects.toBe(stop);
  expect(calls, name).toHaveLength(1);
  return calls[0];
}

const registryKey = (name: string) => aliases[name] ?? name;
const activeKeys = Object.entries(contracts).flatMap(([prefix, contract]) =>
  [...contract.reads, ...contract.writes].map((method) => registryKey(prefix + '.' + method))
);

const root = new URL('../../../src/modules/', import.meta.url);
const source = (directory: string) => readFileSync(new URL(directory + '/index.ts', root), 'utf8');

describe('operation metadata across SDK modules', () => {
  beforeAll(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });
  afterAll(() => {
    vi.restoreAllMocks();
  });

  it('covers every module directory, including supplemental and aggregate modules', () => {
    const dirs = readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    expect(dirs.sort()).toEqual(
      [...Object.values(contracts).map((c) => c.directory), 'returns'].sort()
    );
    // Returns composes Reports and Finances and has no HTTP operations of its own.
    expect(source('returns')).not.toMatch(/this\.client\.|rateLimitKey/);
  });

  for (const [prefix, contract] of Object.entries(contracts)) {
    const { Module, directory, reads, writes } = contract;
    const methods = [...reads, ...writes];
    it(prefix + ' covers every method and limiter literal', () => {
      const publicMethods = Object.getOwnPropertyNames(Module.prototype).filter(
        (m) => m !== 'constructor' && !(prefix === 'ordersFBW' && m === 'validateBulkOrderIds')
      );
      expect([...methods].sort()).toEqual(publicMethods.sort());
      const literals = [
        ...source(directory).matchAll(/rateLimitKey\s*:\s*['"`]([^'"`]+)['"`]/g),
      ].map((match) => match[1]);
      const keys = methods.map((method) => {
        const name = prefix + '.' + method;
        return operationMetadata[registryKey(name)].rateLimitKey;
      });
      expect(new Set(literals)).toEqual(new Set(keys));
    });

    it.each(methods)(
      prefix + '.%s passes the registered key and preserves retry safety',
      async (method) => {
        const name = prefix + '.' + method;
        const key = registryKey(name);
        const { verb, url, options } = await observe(contract, name, method);
        const expected = writes.includes(method) ? 'write' : 'read';
        expect(getOperationEffect(verb, url, options)).toBe(expected);
        const entry = operationMetadata[key];
        expect(entry, key).toBeDefined();
        expect(options?.rateLimitKey).toBe(entry.rateLimitKey);
        expect(entry.rateLimitKey in ALL_RATE_LIMITS).toBe(true);
        expect(entry.readonly).toBe(expected === 'read');
        // Bypass both the mutating GET path check and POST allowlist.
        expect(getOperationEffect(verb, '/resource', { operationKey: key })).toBe(expected);
        expect(getOperationEffect(verb, '/resource', { rateLimitKey: entry.rateLimitKey })).toBe(
          expected
        );
      }
    );
  }

  it('keeps both DBS marking reads on the original marketplace quota', () => {
    const legacy = operationMetadata['ordersDBS.checkMetaValidation'];
    expect(legacy).toEqual({
      readonly: true,
      category: 'marketplace',
      rateLimitKey: 'orders-dbs.checkMetaValidation',
    });
    expect(operationMetadata['ordersDBS.getMarkingDetails']).toEqual(legacy);
  });

  it('preserves historical keys and detects new orphans', () => {
    const expected = new Set([...activeKeys, ...historical]);
    const outsidePromotion = (key: string) => !key.startsWith('promotion.');
    expect(Object.keys(operationMetadata).filter(outsidePromotion).sort()).toEqual(
      [...expected].filter(outsidePromotion).sort()
    );
  });

  it('published quota overrides still refer to active operations', () => {
    const current = new Set(activeKeys.map((key) => operationMetadata[key].rateLimitKey));
    for (const key of [...basicRateLimits.keys(), ...Object.keys(mirroredRateLimits)]) {
      expect(current.has(key), key).toBe(true);
    }
  });
});

/**
 * Manual live promotion checks. Only read-only GET requests may run.
 * All other methods (including state-changing GETs) are checked for presence only.
 */
/* eslint-disable no-console -- CLI script: console output is its only interface. */
import 'dotenv/config';
import { WildberriesSDK } from '../src/index.js';

const apiKey = process.env.WB_API_KEY;
if (!apiKey) {
  console.error(
    'WB_API_KEY not set. Usage: WB_API_KEY=your_key npx tsx scripts/validate-promotion-all-methods.ts'
  );
  process.exit(1);
}

const sdk = new WildberriesSDK({ apiKey });

const promotion = sdk.promotion;
type Method = keyof typeof promotion;
type Status = 'PASS' | 'FAIL' | 'SKIP' | 'STRUCT_OK';
const results = new Map<Method, Status>();

function record(method: Method, status: Status) {
  results.set(method, status);
  console.log(`[${status}] ${method}`);
  if (status === 'FAIL') process.exitCode = 1;
}

// Do not print account data, request headers or raw API errors.
async function check<T>(method: Method, read?: () => Promise<T>, delayMs = 1000) {
  if (!read) {
    record(method, 'SKIP');
    return;
  }
  try {
    const value = await read();
    record(method, 'PASS');
    return value;
  } catch {
    record(method, 'FAIL');
    return undefined;
  } finally {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
}

function dateStr(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 86400000).toISOString().slice(0, 10);
}

async function main() {
  await check('getCampaignCount', () => promotion.getCampaignCount());
  const fullstatsStatuses = [7, 9, 11];
  const page = await check('getAdvertsV3', () =>
    promotion.getAdvertsV3({ statuses: fullstatsStatuses.join(','), limit: 10 })
  );
  const adverts = page?.adverts ?? [];
  const advertIds = adverts
    .filter((advert) => fullstatsStatuses.includes(advert.status))
    .slice(0, 5)
    .map((advert) => advert.advertId);

  await check('getV1Config', () => promotion.getV1Config());
  await check('getSupplierSubjects', () => promotion.getSupplierSubjects());
  await check('getAdvBalance', () => promotion.getAdvBalance());
  const period = { from: dateStr(30), to: dateStr(0) };
  await check('getAdvUpd', () => promotion.getAdvUpd(period));
  await check('getAdvPayments', () => promotion.getAdvPayments(period));

  const dates = { beginDate: period.from, endDate: period.to };
  // The documented HTTP 400 diagnostic targets V3 specifically, until its 2027-02-08 shutdown.
  /* eslint-disable @typescript-eslint/no-deprecated -- checks V3 on purpose until WB disables it on 2027-02-08. */
  await check(
    'getAdvFullstats',
    advertIds.length
      ? () => promotion.getAdvFullstats({ ids: advertIds.join(','), ...dates })
      : undefined,
    20000
  );
  /* eslint-enable @typescript-eslint/no-deprecated */
  await check(
    'getAdvV4Fullstats',
    advertIds.length ? () => promotion.getAdvV4Fullstats({ advertIds, ...dates }) : undefined,
    20000
  );

  await check('getAdvCount', () => promotion.getAdvCount());
  await check('getAdvAdverts', () => promotion.getAdvAdverts({ limit: 5 }));
  const calendar = await check('getCalendarPromotions', () =>
    promotion.getCalendarPromotions({
      startDateTime: period.from + 'T00:00:00Z',
      endDateTime: period.to + 'T00:00:00Z',
      allPromo: true,
      limit: 5,
    })
  );
  const event = calendar?.data?.promotions.find((item) => item.type === 'regular');
  await check(
    'getPromotionsDetails',
    event ? () => promotion.getPromotionsDetails({ promotionIDs: String(event.id) }) : undefined
  );
  await check(
    'getPromotionsNomenclatures',
    event
      ? () =>
          promotion.getPromotionsNomenclatures({ promotionID: event.id, inAction: false, limit: 5 })
      : undefined
  );

  // Never invoke a method during structural checks.
  for (const method of structuralMethods) {
    record(method, typeof promotion[method] === 'function' ? 'STRUCT_OK' : 'FAIL');
  }
  for (const status of ['PASS', 'FAIL', 'SKIP', 'STRUCT_OK']) {
    const count = [...results.values()].filter((value) => value === status).length;
    console.log(`${status}: ${count}`);
  }
}

const structuralMethods = [
  'getAdvDelete',
  'createAdvRename',
  'getAdvStop',
  'updateAuctionPlacement',
  'postV2Budget',
  'createBudgetDeposit',
  'updateAuctionNm',
  'getAdvAdvert',
  'createAdvStat',
  'getMediaCampaignsStats',
  'getMediaGroupsStats',
  'getMediaCreativesStats',
  'createPromotionsUpload',
  'uploadPromotionProducts',
  'getNormqueryStats',
  'getNormqueryList',
  'getNormqueryStatsV1',
  'getNormqueryBids',
  'setNormqueryBids',
  'deleteNormqueryBids',
  'postV1NormqueryBids',
  'getNormqueryMinus',
  'setNormqueryMinus',
  'getAdvertsV2',
  'getBidsMinV2',
  'getBidsRecommendations',
  'createCampaign',
  'getSupplierNms',
  'startCampaign',
  'pauseCampaign',
  'getMinusPhrases',
  'setMinusPhrases',
  'getSearchClusterStats',
  'updateBids',
  'updateCampaignProducts',
  'getRecommendationsList',
  'setRecommendations',
  'getV0DailyLimits',
  'putV0DailyLimits',
  'getAutobidSettings',
  'manageAutobidder',
  'getV0Positions',
] as const satisfies readonly Method[];

main().catch(() => {
  console.error('Promotion validation failed');
  process.exitCode = 1;
});

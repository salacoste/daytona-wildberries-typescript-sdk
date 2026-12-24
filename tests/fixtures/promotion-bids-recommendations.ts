// Compile-only contract for the 8.x result and backward-compatible helper inputs.
import { expectTypeOf } from 'vitest';
import {
  clampBid,
  extractBidRange,
  validateBid,
  type PromotionModule,
  type V0BidsRecommendationsWireResponse,
} from '../../src';
import type { BidsRecommendationsResponse as Legacy } from '../../src/types/promotion.types';

type Result = Awaited<ReturnType<PromotionModule['getBidsRecommendations']>>;
type Wire = V0BidsRecommendationsWireResponse;
interface LegacyBid {
  bidKopecks: number;
  bidKopecksMin?: number;
}
interface Base<T> {
  competitiveBid?: T;
  leadersBid?: T;
  top2?: T;
}
interface Level<T> {
  range1To2: T;
  range3To10: T;
  range11To34: T;
}
interface LegacyQuery {
  normQuery: string;
  reachMin: LegacyBid;
  reachMedium: LegacyBid;
  reachMax: LegacyBid;
}
interface WireQuery {
  normQuery: string;
  reachMin?: Partial<LegacyBid>;
  reachMedium?: Partial<LegacyBid>;
  reachMax?: Partial<LegacyBid>;
}

expectTypeOf<Result>().toEqualTypeOf<Wire>();
expectTypeOf<Legacy>().toEqualTypeOf<{
  advertId: number;
  nmId: number;
  paymentType?: 'cpm' | 'cpc';
  base?: Base<LegacyBid>;
  normQueries?: LegacyQuery[];
  levels?: Level<LegacyBid>[];
}>();

interface Amount {
  bidKopecks?: number;
}
expectTypeOf<Wire>().toEqualTypeOf<
  | {
      advertId: number;
      nmId: number;
      paymentType: 'cpm';
      base?: Base<Amount>;
      normQueries: WireQuery[];
    }
  | { advertId: number; nmId: number; paymentType: 'cpc'; levels: Level<Amount>[] }
>();

const ids = { advertId: 123, nmId: 456 };
const sparseCpm = {
  ...ids,
  paymentType: 'cpm',
  base: { competitiveBid: {} },
  normQueries: [{ normQuery: 'blue' }, { normQuery: 'green', reachMin: { bidKopecksMin: 5 } }],
} satisfies Wire;
const sparseCpc = {
  ...ids,
  paymentType: 'cpc',
  levels: [{ range1To2: {}, range3To10: {}, range11To34: {} }],
} satisfies Wire;
expectTypeOf(sparseCpm).toExtend<Result>();
expectTypeOf(sparseCpc).toExtend<Result>();
expectTypeOf(ids).toExtend<Legacy>();
expectTypeOf(ids).not.toExtend<Result>();
expectTypeOf<{
  advertId: number;
  nmId: number;
  paymentType: 'cpm';
  levels: [];
}>().not.toExtend<Result>();
expectTypeOf<{
  advertId: number;
  nmId: number;
  paymentType: 'cpc';
  normQueries: [];
}>().not.toExtend<Result>();

const bid = { bidKopecks: 10 };
const fullCpm = {
  ...ids,
  paymentType: 'cpm',
  base: { competitiveBid: bid, leadersBid: bid, top2: { bidKopecks: 0 } },
  normQueries: [{ normQuery: 'red', reachMin: bid, reachMedium: bid, reachMax: bid }],
} satisfies Wire;
const fullCpc = {
  ...ids,
  paymentType: 'cpc',
  levels: [{ range1To2: bid, range3To10: bid, range11To34: bid }],
} satisfies Wire;
expectTypeOf(fullCpm).toExtend<Result>();
expectTypeOf(fullCpc).toExtend<Result>();

function firstBid(body: Result) {
  if (body.paymentType === 'cpc') return body.levels[0]?.range1To2.bidKopecks;
  return body.normQueries[0]?.reachMin?.bidKopecks;
}
expectTypeOf(firstBid).returns.toEqualTypeOf<number | undefined>();

expectTypeOf(extractBidRange).parameter(0).toEqualTypeOf<Result | Legacy>();
expectTypeOf(validateBid).parameter(0).toEqualTypeOf<Result | Legacy>();
expectTypeOf(clampBid).parameter(0).toEqualTypeOf<Result | Legacy>();

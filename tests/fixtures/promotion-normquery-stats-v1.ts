// Pin the 8.x method result and the separate legacy 7.x shape.
import { expectTypeOf } from 'vitest';
import type { PromotionModule, V1GetNormQueryStatsWireResponse } from '../../src';
import type { V1GetNormQueryStatsResponse } from '../../src/types/promotion.types';

type Response = ReturnType<PromotionModule['getNormqueryStatsV1']>;
type Result = Awaited<Response>;
expectTypeOf<Response>().toEqualTypeOf<Promise<V1GetNormQueryStatsWireResponse>>();
interface RequiredMetrics {
  normQuery: string;
  clicks: number;
  atbs: number;
  orders: number;
  cpc: number;
  avgPos: number;
  shks: number;
  spend: number;
}
interface LegacyStat extends Partial<RequiredMetrics> {
  views?: number;
  ctr?: number;
  cpm?: number;
}
interface WireStat extends RequiredMetrics {
  views?: number | null;
  ctr?: number | null;
  cpm?: number | null;
}

expectTypeOf<V1GetNormQueryStatsResponse>().toEqualTypeOf<{
  items: { advertId: number; nmId: number; dailyStats: { date: string; stat: LegacyStat }[] }[];
}>();

expectTypeOf<Result>().toEqualTypeOf<{
  items: { advertId: number; nmId: number; dailyStats?: { date: string; stat?: WireStat }[] }[];
}>();

const ids = { advertId: 123, nmId: 456 };
const date = '2026-01-01';
const metrics = {
  normQuery: 'blue',
  clicks: 2,
  atbs: 1,
  orders: 1,
  cpc: 3,
  avgPos: 4,
  shks: 1,
  spend: 6,
};
const sparse = {
  items: [ids, { ...ids, dailyStats: [{ date }, { date, stat: metrics }] }],
} satisfies Result;
const cpc = { ...metrics, clicks: 0, spend: 0, views: null, ctr: null, cpm: null };
const cpm = { ...metrics, views: 100, ctr: 2, cpm: 60 };
const byClick = { items: [{ ...ids, dailyStats: [{ date, stat: cpc }] }] } satisfies Result;
const byView = { items: [{ ...ids, dailyStats: [{ date, stat: cpm }] }] } satisfies Result;
expectTypeOf(sparse).not.toExtend<V1GetNormQueryStatsResponse>();
expectTypeOf(byClick).not.toExtend<V1GetNormQueryStatsResponse>();
expectTypeOf(sparse).toExtend<Result>();
expectTypeOf(byClick).toExtend<Result>();
expectTypeOf(byView).toExtend<Result>();

function display(body: Result) {
  return body.items.flatMap((item) =>
    (item.dailyStats ?? []).flatMap(({ stat }) =>
      stat ? [stat.views ?? 'N/A', stat.ctr ?? 'N/A', stat.cpm ?? 'N/A'] : []
    )
  );
}
expectTypeOf(display).returns.toEqualTypeOf<(string | number)[]>();

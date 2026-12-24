// Strict compile-only consumer of the unchanged 7.x result and the proposed WB result.
import { expectTypeOf } from 'vitest';
import type { PromotionModule, V1GetNormQueryStatsWireResponse } from '../../src';

type Result = Awaited<ReturnType<PromotionModule['getNormqueryStatsV1']>>;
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

expectTypeOf<Result>().toEqualTypeOf<{
  items: { advertId: number; nmId: number; dailyStats: { date: string; stat: LegacyStat }[] }[];
}>();

type Wire = V1GetNormQueryStatsWireResponse;
expectTypeOf<Wire>().toEqualTypeOf<{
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
} satisfies Wire;
const cpc = { ...metrics, views: null, ctr: null, cpm: null };
const cpm = { ...metrics, views: 100, ctr: 2, cpm: 60 };
const byClick = { items: [{ ...ids, dailyStats: [{ date, stat: cpc }] }] } satisfies Wire;
const byView = { items: [{ ...ids, dailyStats: [{ date, stat: cpm }] }] } satisfies Wire;
expectTypeOf(sparse).not.toExtend<Result>();
expectTypeOf(byClick).not.toExtend<Result>();
expectTypeOf(byView).toExtend<Result>();

function display(body: Result | Wire) {
  return body.items.flatMap((item) =>
    (item.dailyStats ?? []).flatMap(({ stat }) =>
      stat ? [stat.views ?? 'N/A', stat.ctr ?? 'N/A', stat.cpm ?? 'N/A'] : []
    )
  );
}
expectTypeOf(display).returns.toEqualTypeOf<(string | number)[]>();

// Pin the 8.x method result and the separate legacy 7.x shape. No API requests are executed.
import { expectTypeOf } from 'vitest';
import type { PromotionModule, V0GetNormQueryListWireResponse } from '../../src';
import type { V0GetNormQueryListResponse } from '../../src/types/promotion.types';

type Response = ReturnType<PromotionModule['getNormqueryList']>;
type Result = Awaited<Response>;
expectTypeOf<Response>().toEqualTypeOf<Promise<V0GetNormQueryListWireResponse>>();

interface LegacyRow {
  advertId?: number;
  nmId?: number;
  normQueries?: {
    active?: string[] | null;
    excluded?: string[] | null;
    archived?: string[];
  };
}
expectTypeOf<V0GetNormQueryListResponse>().toEqualTypeOf<{
  items?: (LegacyRow | null)[] | null;
}>();

const legacy: V0GetNormQueryListResponse = {
  items: [null, {}, { normQueries: { excluded: null } }],
};
expectTypeOf(legacy).not.toExtend<Result>();

type WireRow = NonNullable<Result['items']>[number];
expectTypeOf<WireRow>().toEqualTypeOf<{
  advertId: number;
  nmId: number;
  normQueries: { active: string[] | null; excluded: string[]; archived: string[] };
}>();
expectTypeOf<Result>().toEqualTypeOf<{ items: WireRow[] | null }>();

const archivedOnly = {
  items: [{ advertId: 1, nmId: 2, normQueries: { active: null, excluded: [], archived: ['red'] } }],
} satisfies Result;
const empty = { items: [] } satisfies Result;
const none = { items: null } satisfies Result;
expectTypeOf(archivedOnly).toExtend<Result>();
expectTypeOf(empty).toExtend<Result>();
expectTypeOf(none).toExtend<Result>();

declare const promotion: PromotionModule;
const result = await promotion.getNormqueryList({ items: [{ advertId: 123, nmId: 456 }] });
for (const row of result.items ?? []) {
  expectTypeOf(row.advertId).toEqualTypeOf<number>();
  expectTypeOf(row.normQueries.archived).toEqualTypeOf<string[]>();
  expectTypeOf(row.normQueries.excluded).toEqualTypeOf<string[]>();
  expectTypeOf(row.normQueries.active ?? []).toEqualTypeOf<string[]>();
}

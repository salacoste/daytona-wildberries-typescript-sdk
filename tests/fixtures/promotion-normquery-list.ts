// Strict compile-only consumer. No API requests are executed.
import { expectTypeOf } from 'vitest';
import type { PromotionModule, V0GetNormQueryListWireResponse } from '../../src';

type Result = Awaited<ReturnType<PromotionModule['getNormqueryList']>>;
interface LegacyRow {
  advertId?: number;
  nmId?: number;
  normQueries?: {
    active?: string[] | null;
    excluded?: string[] | null;
    archived?: string[];
  };
}
expectTypeOf<Result>().toEqualTypeOf<{ items?: (LegacyRow | null)[] | null }>();

const legacy: Result = { items: [null, {}, { normQueries: { excluded: null } }] };
expectTypeOf(legacy).not.toExtend<V0GetNormQueryListWireResponse>();
expectTypeOf<V0GetNormQueryListWireResponse>().toExtend<Result>();

type WireRow = NonNullable<V0GetNormQueryListWireResponse['items']>[number];
expectTypeOf<WireRow>().toEqualTypeOf<{
  advertId: number;
  nmId: number;
  normQueries: { active: string[] | null; excluded: string[]; archived: string[] };
}>();
expectTypeOf<V0GetNormQueryListWireResponse>().toEqualTypeOf<{ items: WireRow[] | null }>();

declare const promotion: PromotionModule;
const result = await promotion.getNormqueryList({ items: [{ advertId: 123, nmId: 456 }] });
for (const row of result.items ?? []) {
  const queries = row?.normQueries;
  expectTypeOf(queries?.archived ?? []).toEqualTypeOf<string[]>();
  expectTypeOf(queries?.active ?? []).toEqualTypeOf<string[]>();
  expectTypeOf(queries?.excluded ?? []).toEqualTypeOf<string[]>();
}

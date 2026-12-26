/**
 * TDD Tests for Task-50: Promotion Types Update
 *
 * Tests verify the bid types in promotion.types.ts:
 * - bid_type enum is ["unified", "manual"]
 * - placement enum: 'search' | 'recommendation' | 'combined'
 *
 * 9.0.0 removed the V2 (kopeck-based) campaign-list types — AdvertV2, NmSettingV2, BidsKopecks,
 * AdvertSettings, GetAdvertsV2Response — together with getAdvertsV2() (task-416); the cases that
 * pinned their shape are replaced by an absence check. The V3 list types are covered by
 * promotion.test.ts.
 *
 * Re-aligned to the current surface (task-294). Two task-50 expectations were wrong about the
 * WB API and were reverted in src by task-146 — the tests asserted them only on local arrays,
 * so they passed while contradicting the shipped types:
 * - BidType is 'manual' | 'unified'. task-50 renamed 'unified' to 'auto'; WB's spec and the live
 *   API use 'unified' and never 'auto' (see the BidType JSDoc in promotion.types.ts).
 * - PlacementType is 'combined' | 'search' | 'recommendation' (singular, per the WB OpenAPI
 *   `PlacementType` component). The plural 'recommendations' is the `UpdateBidsArticle.placement`
 *   value — not a PlacementType member.
 *
 * TypeScript types are erased at runtime (a namespace import of promotion.types is an empty
 * object), so "type X is exported" is verified against the declarations in the source text plus
 * a typed object literal of that type.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import type { BidType, PlacementType, UpdateBidsArticle } from '../../src/types/promotion.types';

const TYPES_PATH = resolve(__dirname, '../../src/types/promotion.types.ts');
const typesSource = readFileSync(TYPES_PATH, 'utf8');

/** Names of every `export interface` / `export type` declared in promotion.types.ts. */
const declaredTypeNames: string[] = Array.from(
  typesSource.matchAll(/^export (?:interface|type) (\w+)/gm),
  (match) => match[1]
);

/** Top-level field names of `export interface <name> { ... }`, read from the source text. */
function interfaceFields(name: string): string[] {
  const start = typesSource.search(new RegExp(`^export interface ${name}\\b[^{]*\\{$`, 'm'));
  if (start === -1) {
    throw new Error(`Interface ${name} is not declared in src/types/promotion.types.ts`);
  }
  const rest = typesSource.slice(start);
  const body = rest.slice(0, rest.search(/^\}/m));
  return Array.from(body.matchAll(/^ {2}(\w+)\??:/gm), (match) => match[1]);
}

/** String-literal members of `export type <name> = 'a' | 'b';`, read from the source text. */
function unionMembers(name: string): string[] {
  const declaration = typesSource.match(new RegExp(`^export type ${name} =([^;]+);`, 'm'));
  if (!declaration) {
    throw new Error(`Type alias ${name} is not declared in src/types/promotion.types.ts`);
  }
  return Array.from(declaration[1].matchAll(/'([^']+)'/g), (match) => match[1]);
}

describe('Task-50: Promotion Types Update (bid_type enum & placements)', () => {
  describe('AC #1: bid_type enum is ["unified", "manual"]', () => {
    it('BidType should be "manual" | "unified" (never "auto")', () => {
      expect(unionMembers('BidType').sort()).toEqual(['manual', 'unified']);
      // 'auto' was the task-50 value; WB never sends it (reverted by task-146)
      expect(unionMembers('BidType')).not.toContain('auto');

      const bidTypes: BidType[] = ['manual', 'unified'];
      expect(bidTypes).toEqual(['manual', 'unified']);
    });
  });

  describe('AC #5: placement enum: search | recommendation | combined', () => {
    it('PlacementType should use "recommendation" (singular), not "recommendations" (plural)', () => {
      // WB OpenAPI `PlacementType` component: 'combined' | 'search' | 'recommendation'
      expect(unionMembers('PlacementType').sort()).toEqual([
        'combined',
        'recommendation',
        'search',
      ]);
      expect(unionMembers('PlacementType')).not.toContain('recommendations');

      const placements: PlacementType[] = ['combined', 'search', 'recommendation'];
      expect(placements).toHaveLength(3);
    });

    it('the plural "recommendations" is the bid placement of updateBids, not a PlacementType', () => {
      expect(interfaceFields('UpdateBidsArticle')).toEqual(
        expect.arrayContaining(['nm_id', 'bid_kopecks', 'placement'])
      );

      const article: UpdateBidsArticle = {
        nm_id: 123456789,
        bid_kopecks: 250,
        placement: 'recommendations',
      };
      expect(article.placement).toBe('recommendations');
    });

    it('PlacementType should accept "search" as valid value', () => {
      const placement: PlacementType = 'search';
      expect(unionMembers('PlacementType')).toContain(placement);
    });

    it('PlacementType should accept "combined" as valid value', () => {
      const placement: PlacementType = 'combined';
      expect(unionMembers('PlacementType')).toContain(placement);
    });
  });

  describe('V2 campaign-list types (removed in 9.0.0 — task-416)', () => {
    it.each(['AdvertV2', 'NmSettingV2', 'BidsKopecks', 'AdvertSettings', 'GetAdvertsV2Response'])(
      '%s is no longer declared',
      (name) => {
        expect(declaredTypeNames).not.toContain(name);
      }
    );

    it('BidType stays declared in promotion.types', () => {
      expect(declaredTypeNames).toContain('BidType');
    });
  });
});

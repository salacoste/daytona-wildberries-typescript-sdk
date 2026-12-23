/**
 * TDD RED-PHASE Tests for Task-50: Promotion Types Update
 *
 * Tests verify the V2 (kopeck-based) types in promotion.types.ts:
 * - bid_type enum is ["unified", "manual"]
 * - BidsKopecks interface with search and recommendations fields
 * - bid field replaced with bids_kopecks in NmSettingV2
 * - JSDoc comment for kopecks conversion
 * - placement enum: 'search' | 'recommendation' | 'combined'
 *
 * Re-aligned to the current surface (task-294). Two task-50 expectations were wrong about the
 * WB API and were reverted in src by task-146 — the tests asserted them only on local arrays,
 * so they passed while contradicting the shipped types:
 * - BidType is 'manual' | 'unified'. task-50 renamed 'unified' to 'auto'; WB's spec and the live
 *   API use 'unified' and never 'auto' (see the BidType JSDoc in promotion.types.ts).
 * - PlacementType is 'combined' | 'search' | 'recommendation' (singular, per the WB OpenAPI
 *   `PlacementType` component). The plural 'recommendations' is the `AdvertPlacements` field name
 *   and the `UpdateBidsArticle.placement` value — not a PlacementType member.
 *
 * TypeScript types are erased at runtime (a namespace import of promotion.types is an empty
 * object), so "type X is exported" is verified against the declarations in the source text plus
 * a typed object literal of that type.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import type {
  AdvertSettings,
  AdvertV2,
  BidsKopecks,
  BidType,
  GetAdvertsV2Response,
  NmSettingV2,
  PlacementType,
  UpdateBidsArticle,
} from '../../src/types/promotion.types';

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

describe('Task-50: Promotion Types Update (bid_type enum & bid_kopecks)', () => {
  describe('AC #1: bid_type enum is ["unified", "manual"]', () => {
    it('BidType should be "manual" | "unified" (never "auto")', () => {
      expect(unionMembers('BidType').sort()).toEqual(['manual', 'unified']);
      // 'auto' was the task-50 value; WB never sends it (reverted by task-146)
      expect(unionMembers('BidType')).not.toContain('auto');

      const bidTypes: BidType[] = ['manual', 'unified'];
      expect(bidTypes).toEqual(['manual', 'unified']);
    });

    it('should export AdvertV2 interface for V2 API responses', () => {
      // AdvertV2 is the campaign item of the V2 adverts response
      expect(interfaceFields('AdvertV2')).toEqual(
        expect.arrayContaining([
          'bid_type',
          'id',
          'nm_settings',
          'settings',
          'status',
          'timestamps',
        ])
      );

      const advert: AdvertV2 = {
        bid_type: 'manual',
        id: 567456457,
        nm_settings: [],
        settings: {
          name: 'Кампания от 01.02.2024',
          payment_type: 'cpm',
          placements: { search: true, recommendations: false },
        },
        status: 9,
        timestamps: {
          created: '2024-02-01T09:57:38.500606+03:00',
          updated: '2024-02-05T14:29:32.633968+03:00',
          started: null,
          deleted: '2100-01-01T00:00:00+03:00',
        },
      };
      expect(advert.id).toBe(567456457);
      expect(advert.bid_type).toBe('manual');
      expect(advert.status).toBe(9);
    });

    it('should export GetAdvertsV2Response for typed method returns', () => {
      expect(interfaceFields('GetAdvertsV2Response')).toEqual(['adverts']);

      const response: GetAdvertsV2Response = { adverts: [] };
      expect(response.adverts).toEqual([]);
    });
  });

  describe('AC #2: BidsKopecks interface with search and recommendations fields', () => {
    it('should export BidsKopecks interface', () => {
      expect(interfaceFields('BidsKopecks')).toEqual(['search', 'recommendations']);
    });

    it('BidsKopecks should have search field of type number', () => {
      // Validate structure by creating a conformant object
      const bidsKopecks: BidsKopecks = {
        search: 1100,
        recommendations: 2500,
      };
      expect(bidsKopecks.search).toBe(1100);
      expect(typeof bidsKopecks.search).toBe('number');
    });

    it('BidsKopecks should have recommendations field of type number', () => {
      const bidsKopecks: BidsKopecks = {
        search: 1100,
        recommendations: 2500,
      };
      expect(bidsKopecks.recommendations).toBe(2500);
      expect(typeof bidsKopecks.recommendations).toBe('number');
    });

    it('BidsKopecks values represent kopecks (100 = 1 RUB)', () => {
      // Example: 1100 kopecks = 11.00 RUB
      const bidsKopecks: BidsKopecks = {
        search: 1100,
        recommendations: 11200,
      };
      expect(bidsKopecks.search / 100).toBe(11);
      expect(bidsKopecks.recommendations / 100).toBe(112);
    });
  });

  describe('AC #3: bid field replaced with bid_kopecks in NmSettingV2', () => {
    it('should export NmSettingV2 interface', () => {
      const fields = interfaceFields('NmSettingV2');
      expect(fields).toEqual(expect.arrayContaining(['bids_kopecks', 'nm_id', 'subject']));
      // the legacy ruble fields are gone
      expect(fields).not.toContain('bid');
      expect(fields).not.toContain('bids');
    });

    it('NmSettingV2 should have bids_kopecks field (not bid or bids)', () => {
      // Create a conformant object to validate structure
      const nmSetting: NmSettingV2 = {
        bids_kopecks: { search: 1100, recommendations: 0 },
        nm_id: 123456789,
        subject: { id: 52, name: 'кошельки' },
      };
      expect(nmSetting).toHaveProperty('bids_kopecks');
      expect(nmSetting.bids_kopecks).toHaveProperty('search');
      expect(nmSetting.bids_kopecks).toHaveProperty('recommendations');
    });

    it('NmSettingV2 should have nm_id field of type number', () => {
      const nmSetting: NmSettingV2 = {
        bids_kopecks: { search: 0, recommendations: 0 },
        nm_id: 987654321,
        subject: { id: 54, name: 'ювелирные кольца' },
      };
      expect(typeof nmSetting.nm_id).toBe('number');
    });

    it('NmSettingV2 should have subject field with id and name', () => {
      const nmSetting: NmSettingV2 = {
        bids_kopecks: { search: 0, recommendations: 0 },
        nm_id: 123,
        subject: { id: 52, name: 'кошельки' },
      };
      expect(nmSetting.subject.id).toBe(52);
      expect(nmSetting.subject.name).toBe('кошельки');
    });
  });

  describe('AC #4: JSDoc comment for kopecks conversion', () => {
    it.todo('BidsKopecks interface has JSDoc: "Ставка в копейках (например, 250 = 2.50 RUB)"');
    // Note: JSDoc comments cannot be tested at runtime, but should be verified manually
    // or via documentation generation tools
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

    it('AdvertSettings.placements should use correct field names', () => {
      // Verify placements object structure
      const settings: AdvertSettings = {
        payment_type: 'cpm',
        name: 'Test Campaign',
        placements: {
          search: true,
          recommendations: false, // AdvertPlacements field name (plural)
        },
      };

      expect(settings.placements).toHaveProperty('search');
      expect(settings.placements).toHaveProperty('recommendations');
    });
  });

  describe('AC #6: All new types exported from promotion.types', () => {
    // The root src/index.ts re-exports only a curated allowlist of promotion types, so these
    // are checked where they are declared: src/types/promotion.types.ts.
    it('BidType should be importable from promotion.types', () => {
      expect(declaredTypeNames).toContain('BidType');
    });

    it('BidsKopecks should be importable from promotion.types', () => {
      expect(declaredTypeNames).toContain('BidsKopecks');
    });

    it('NmSettingV2 should be importable from promotion.types', () => {
      expect(declaredTypeNames).toContain('NmSettingV2');
    });

    it('AdvertV2 should be importable from promotion.types', () => {
      expect(declaredTypeNames).toContain('AdvertV2');
    });
  });

  describe('AC #7: TypeScript compilation passes', () => {
    it.todo('Run npm run type-check and verify no errors');
    // This is a build-time verification, not a runtime test
    // Execute: npm run type-check
  });

  describe('Integration: Type compatibility with API response examples', () => {
    it('should match API response example from 01-get-adverts-v2.md', () => {
      // Example response from API documentation
      const apiResponse = {
        adverts: [
          {
            bid_type: 'manual' as const,
            id: 567456457,
            nm_settings: [
              {
                bids_kopecks: {
                  recommendations: 0,
                  search: 0,
                },
                nm_id: 123456789,
                subject: {
                  id: 52,
                  name: 'кошельки',
                },
              },
            ],
            settings: {
              name: 'Кампания от 01.02.2024',
              payment_type: 'cpm' as const,
              placements: {
                recommendations: false,
                search: true,
              },
            },
            status: 7 as const,
            timestamps: {
              created: '2024-02-01T09:57:38.500606+03:00',
              deleted: '2024-02-05T14:29:32.633968+03:00',
              started: '2024-02-05T12:38:10.212086+03:00',
              updated: '2024-02-05T14:29:32.633968+03:00',
            },
          },
        ],
      };

      // Type assertion - if this compiles, the type matches
      const typedResponse: GetAdvertsV2Response = apiResponse;
      expect(typedResponse.adverts).toHaveLength(1);
      expect(typedResponse.adverts[0].bid_type).toBe('manual');
      expect(typedResponse.adverts[0].nm_settings[0].bids_kopecks.search).toBe(0);
    });

    it('should handle unified bid_type campaigns', () => {
      const unifiedCampaign = {
        adverts: [
          {
            bid_type: 'unified' as const,
            id: 12345,
            nm_settings: [],
            settings: {
              name: 'Unified Campaign',
              payment_type: 'cpm' as const,
              placements: { search: true, recommendations: true },
            },
            status: 9 as const,
            timestamps: {
              created: '2024-01-01T00:00:00+03:00',
              deleted: '2100-01-01T00:00:00+03:00',
              started: null,
              updated: '2024-01-01T00:00:00+03:00',
            },
          },
        ],
      };

      const typedResponse: GetAdvertsV2Response = unifiedCampaign;
      expect(typedResponse.adverts[0].bid_type).toBe('unified');
    });
  });
});

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import MarkdownIt from 'markdown-it';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { sdkCalls } from '../../../scripts/sdk-calls';

/** @since task-324 */
const marker = '// sdk-call-check: historical';
const markdown = new MarkdownIt({ html: true });
const sdkPackage = 'daytona-wildberries-typescript-sdk';

// Pin the historical and checked call counts separately, including the old pickup shim.
const pages: [string, number, number][] = [
  ['guides/in-store-pickup-batch-migration', 6, 8],
  ['guides/migration-type8-to-type9', 7, 14],
  ['guides/migration-v2.7-analytics-v3', 4, 3],
  ['guides/migration-v3', 25, 22],
  ['ru/guides/migration-v3', 7, 7],
  ['modules/orders-fbs', 5, 6],
];
for (const root of ['guides', 'ru/guides']) {
  pages.push(
    [root + '/migration-dbs-legacy-to-bulk', 16, 16],
    [root + '/migration-finance-reports-v5-to-v1', 3, 11],
    [root + '/migration-v2.3', 10, 8],
    [root + '/migration-v2.4-promotion-deprecation', 27, 6]
  );
}

/** @since task-324 */
function examples(page: string) {
  const text = readFileSync('docs/' + page + '.md', 'utf8');
  const section =
    page === 'modules/orders-fbs'
      ? text.split('### Migration Examples')[1].split('\n---')[0]
      : text;
  return markdown
    .parse(section, {})
    .filter(
      (block) =>
        block.type === 'fence' &&
        /^(ts|js|typescript|javascript|tsx|jsx)\b/i.test(block.info.trim())
    );
}

it.each(['guides', 'ru/guides'])('keeps the v2.4 campaign workflow connected in %s', (root) => {
  const blocks = examples(root + '/migration-v2.4-promotion-deprecation');
  const start = blocks.findIndex((block) => block.content.includes('function testMigration('));
  expect(start).toBeGreaterThanOrEqual(0);
  expect(blocks[start].content).toContain('await testUpdates(sdk)');
  expect(blocks[start].content).toContain('await testStats(sdk)');
  // The current-SDK update stays checked; the 9.0.0-removed statistics call is isolated.
  expect(blocks[start + 1].content).toContain('function testUpdates(sdk: WildberriesSDK)');
  expect(blocks[start + 1].content).not.toContain(marker);
  expect(sdkCalls(blocks[start + 1].content).map((call) => call.method)).toEqual([
    'updateAuctionNm',
  ]);
  expect(blocks[start + 2].content.startsWith(marker + '\n')).toBe(true);
  expect(blocks[start + 2].content).toContain('function testStats(sdk: WildberriesSDK)');
  expect(sdkCalls(blocks[start + 2].content).map((call) => call.method)).toEqual([
    'getAdvFullstats',
  ]);
});

it('keeps each FBS replacement immediately after its removed counterpart', () => {
  const blocks = examples('modules/orders-fbs');
  expect(blocks.map((block) => sdkCalls(block.content).map((call) => call.method))).toEqual([
    ['createOrdersStatu'],
    ['getOrderStatuses'],
    ['createOrdersExternalSticker'],
    ['createStickersCrossBorder'],
    ['getOrdersMeta'],
    ['getOrdersMetaBulk'],
    ['updateSuppliesOrder'],
    ['addOrdersToSupply'],
    ['getSuppliesOrder'],
    ['getSupplyOrderIds', 'getOrderStatuses'],
  ]);
});

// Application inputs only. Resolve the real module types without executing any examples.
const inputs = `
type WildberriesSDK = import('${sdkPackage}').WildberriesSDK;
declare const sdk: WildberriesSDK;
declare const orderId: number, orderId1: number, orderId2: number, supplyId: string;
declare const campaignId: number, your_campaign_id: number, product_id_to_add: number;
declare const pendingOrders: { id: number }[], orders: { id: number }[];
declare const dateFrom: string, dateTo: string;
declare const parseMoneyAmount: typeof import('${sdkPackage}').parseMoneyAmount;
type SalesReportDetailedItem = Awaited<ReturnType<WildberriesSDK['finances']['getSalesReportsDetailed']>>[number];
declare function markingsApproved(details: unknown): boolean;
declare function kopecksToRubles(kopecks: number): number;
`;

it('isolates removed methods and checks every adjacent public call with strict noEmit', () => {
  const files = new Map<string, string>([[resolve('inputs.d.ts'), inputs]]);
  const invalidCalendars = new Set<string>();
  for (const [page, historical, current] of pages) {
    let removed = 0;
    let checked = 0;
    for (const [index, block] of examples(page).entries()) {
      const code = block.content;
      const calls = sdkCalls(code, block.info);
      const file = resolve(page + '-' + String(index) + '.ts');
      if (code.startsWith(marker + '\n')) {
        expect(calls.length, file).toBeGreaterThan(0);
        removed += calls.length;
        // A public member in a skipped fence must fail even if another call is removed.
        const checks = calls.map(
          ({ module, method }) =>
            `absent<'${method}' extends keyof WildberriesSDK['${module}'] ? false : true>();`
        );
        files.set(
          file,
          ['export {};', 'declare function absent<T extends true>(): void;', ...checks].join('\n')
        );
        continue;
      }
      expect(code).not.toContain(marker);
      if (!calls.length) continue;
      checked += calls.length;
      if (
        /ordersDBS\.getMarkingDetails\(|getAdvV4Fullstats\(|getAdvertsV3\(|promos\.data/.test(
          code
        )
      )
        expect(code, file).toMatch(/\b7\.1\.0\b/);
      if (
        page.endsWith('migration-v2.3') &&
        code.includes('getCalendarPromotions({ allPromo: true })')
      ) {
        expect(code).toMatch(/^\/\/ (Invalid|Ошибка)/);
        invalidCalendars.add(file);
      }
      files.set(file, 'export {};\n' + code);
    }
    expect([removed, checked], page).toEqual([historical, current]);
  }
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    paths: { [sdkPackage]: [resolve('src/index.ts')] },
  };
  const host = ts.createCompilerHost(options);
  host.readFile = (file) => files.get(file) ?? ts.sys.readFile(file);
  const program = ts.createProgram([...files.keys()], options, host);
  // Both languages intentionally show the missing-date error twice. Require exactly
  // one matching diagnostic for each negative example and none for any other file.
  expect(invalidCalendars.size).toBe(4);
  const unexpected = ts.getPreEmitDiagnostics(program).filter((diagnostic) => {
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');
    return !(
      diagnostic.code === 2345 &&
      message.includes('startDateTime, endDateTime') &&
      diagnostic.file &&
      invalidCalendars.delete(diagnostic.file.fileName)
    );
  });
  expect(ts.formatDiagnostics(unexpected, host)).toBe('');
  expect([...invalidCalendars]).toEqual([]);
}, 30000);

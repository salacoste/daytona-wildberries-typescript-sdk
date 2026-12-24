import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { expect, it } from 'vitest';

const roots = ['docs/guides', 'docs/ru/guides'];
const historical = '// sdk-call-check: historical';
const tracking = 'tracking-promotion-channels-with-substitute-articles';

function snippets(root: string, guide: string) {
  const page = readFileSync(`${root}/${guide}.md`, 'utf8');
  return [...page.matchAll(/```typescript\n([\s\S]*?)\n```/g)].map((match) => match[1]);
}

function find(blocks: string[], text: string) {
  const code = blocks.find((block) => block.includes(text));
  if (!code) throw new Error(`Missing snippet: ${text}`);
  return code;
}

it.each(roots)('isolates the two pre-v4 probes from current Jam calls in %s', (root) => {
  const jam = snippets(root, 'jam-subscription');
  const probes = jam.filter((code) => code.startsWith(historical));
  expect(probes).toHaveLength(root === 'docs/guides' ? 2 : 0);
  for (const probe of probes) {
    expect(probe.match(/sdk\.\w+\.\w+\(/g)).toEqual(['sdk.general.getJamSubscriptionStatus(']);
    expect(probe).toContain('status.tier');
  }
  const current = jam.filter((code) => !code.startsWith(historical)).join('\n');
  expect(current).not.toContain('sdk.general.getJamSubscriptionStatus(');
  expect(current).toContain('sdk.general.getJamSubscription()');
  expect(current).toContain('sdk.analytics.createProductSearchText(');
  if (probes.length) {
    expect(jam[jam.indexOf(probes[1]) + 1]).toContain('sdk.general.getJamSubscription()');
    expect(current).toContain('sdk.analytics.createSearchReportReport(');
  }
});

// Compile the actual snippets with the helpers they reference. Never run examples.
it('checks report, finance and subscription examples against public source types', () => {
  const files = new Map<string, string>();
  for (const root of roots) {
    const finance = snippets(root, 'realization-report');
    const pages = new Map([
      ['realization-report', finance],
      ['returns-handling', snippets(root, 'returns-handling')],
      ['storage-fees-integration', snippets(root, 'storage-fees-integration')],
      ['buyout-return-reconciliation', snippets(root, 'buyout-return-reconciliation')],
      ['jam-subscription', snippets(root, 'jam-subscription')],
      ['search-queries-analytics', snippets(root, 'search-queries-analytics')],
      [tracking, snippets(root, tracking)],
    ]);
    if (root === 'docs/guides') {
      // This guide also covers seller stock writes in products. Here we check the
      // reports calls and their downstream summaries, including the synchronous flow.
      const stocks = snippets(root, 'stock-management');
      pages.set(
        'stock-management',
        stocks.filter(
          (code) =>
            code.includes('sdk.reports.') ||
            code.includes('getWBStocks(') ||
            code.includes('interface StocksItem')
        )
      );
    }
    for (const [page, blocks] of pages) {
      expect(blocks.length, page).toBeGreaterThan(0);
      for (const [index, code] of blocks.entries()) {
        if (page === 'jam-subscription' && code.startsWith(historical)) continue;
        expect(code).not.toContain(historical);
        const context: string[] = [];
        const needs = (call: string) => [code, ...context].some((block) => block.includes(call));
        const use = (text: string) => context.push(find(blocks, text));
        if (code.includes('const buyouts: BuyoutInput[]')) {
          context.push(`
            declare const stocks: Awaited<ReturnType<WildberriesSDK['analytics']['createProductsProduct']>>;
            declare const unified: import('daytona-wildberries-typescript-sdk').WbReturn[];`);
        }
        if (code.includes('myFbsOrders'))
          context.push(
            'declare const myFbsOrders: Array<{status:string; nmId:number; id:number; lastChangeDate:string; cancelReason:string; warehouseName:string}>;'
          );
        if (page === 'jam-subscription') {
          if (code.includes('await getSearchTexts(')) use('async function getSearchTexts(');
          if (code.includes('let cached:')) use('type JamDetails =');
        }
        if (page === 'search-queries-analytics' && code.includes('const { data } = report'))
          context.push(blocks[0]);
        if (page === 'stock-management' && code.includes('getWBStocks(')) {
          if (code.includes('await getWBStocks(')) use('async function getWBStocks(');
          use('interface StocksItem');
        }
        if (page === tracking && code.includes('channels.map('))
          use('async function reconcileSubstituteArticles(');
        if (page === 'returns-handling') {
          context.push(
            'declare const orderId: number; declare function sendNotification(alerts: unknown): void;'
          );
          if (code.includes('await getReturnTariffs(')) use('interface ReturnTariff');
          if (
            code.includes('await checkReturnAlerts(') &&
            !code.includes('function checkReturnAlerts(')
          )
            use('interface ReturnAlert');
          if (
            code.includes('await getReshipmentOrders(') &&
            !code.includes('function getReshipmentOrders(')
          )
            use('interface ReshipmentOrder');
          if (needs('analyzeReturns(sdk, weekAgo')) use('interface ReturnsAnalytics');
        }
        if (page === 'storage-fees-integration') {
          if (code.includes('async function main()')) {
            use('interface ComparisonResult');
            use('interface WeeklyStorageResult');
          }
          if (code.includes('interface ComparisonResult')) use('interface WeeklyStorageResult');
          if (code.includes('await getStorageFees(') || code.includes('interface ComparisonResult'))
            use('interface StorageFeesResult');
          if (
            code.includes('await fetchStorageChunk(') &&
            !code.includes('function fetchStorageChunk(')
          )
            use('async function fetchStorageChunk(');
          if (needs('async function fetchStorageChunk')) use('type PaidStorageItem');
          if (/tariff\.|parseWBNumber|calculate(Box|Pallet)Storage/.test(code)) {
            context.push(
              "declare const tariff: Awaited<ReturnType<WildberriesSDK['tariffs']['getAcceptanceCoefficients']>>[number];"
            );
            if (!code.includes('function parseWBNumber(')) use('function parseWBNumber(');
            if (
              code.includes('calculatePalletStorage(') &&
              !code.includes('function calculatePalletStorage(')
            )
              use('function calculatePalletStorage(');
            if (
              code.includes('calculateBoxStorage(') &&
              !code.includes('function calculateBoxStorage(')
            )
              use('function calculateBoxStorage(');
          }
        }
        context.push(code);
        if (needs('await getFullRealizationReport('))
          context.push(find(finance, 'function getFullRealizationReport('));
        const source = context.join('\n');
        const imports =
          source.match(/import [^;]*?from 'daytona-wildberries-typescript-sdk';/g) ?? [];
        if (!imports.join('').includes('WildberriesSDK'))
          context.unshift(
            "import type { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';"
          );
        if (!source.includes('const sdk =')) context.unshift('declare const sdk: WildberriesSDK;');
        files.set(`${root}/${page}-${index}.ts`, context.join('\n'));
      }
    }
  }
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    paths: {
      'daytona-wildberries-typescript-sdk': [resolve('src/index.ts')],
      'daytona-wildberries-typescript-sdk/finances': [resolve('src/modules/finances/index.ts')],
    },
  };
  const host = ts.createCompilerHost(options);
  host.readFile = (file) => files.get(file) ?? ts.sys.readFile(file);
  const program = ts.createProgram([...files.keys()], options, host);
  expect(ts.formatDiagnostics(ts.getPreEmitDiagnostics(program), host)).toBe('');
}, 30000);

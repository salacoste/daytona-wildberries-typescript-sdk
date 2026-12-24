import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { productsRateLimits } from '../../../src/config/products-rate-limits';
import type { StocksItem } from '../../../src/types/reports.types';
import type { ModelsAcceptanceCoefficient } from '../../../src/types/tariffs.types';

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

/** @since task-362 */
it.each([
  ['docs/guides', 'storage-fees-integration'],
  ['docs/guides', 'supplies-tariffs'],
  ['docs/ru/guides', 'supplies-tariffs'],
])('matches the printed box storage cost to the example inputs in %s/%s', (root, guide) => {
  const example = find(snippets(root, guide), '= calculateBoxStorage(');
  expect(example).toMatch(/storageBaseLiter\s*[:=]\s*"0,13"/);
  expect(example).toMatch(/storageAdditionalLiter\s*[:=]\s*"0,13"/);
  expect(example).toMatch(/storageCoef\s*[:=]\s*"165"/);
  expect(example).toContain('const volume = 50;');
  expect(example).toContain('const days = 30;');

  // Compute in kopecks, converting the percentage and currency only at the end.
  const total = (((13 + 49 * 13) * 165 * 30) / 10000).toFixed(2);
  expect(example).toContain(`${total} ₽`);
  expect(example).toContain(`(0.13 + (50-1) * 0.13) * (165 / 100) * 30 = ${total}`);
});

/** @since task-380 */
it.each(roots)('matches pallet and decimal comments to the examples in %s', (root) => {
  const blocks = snippets(root, 'supplies-tariffs');
  const pallet = find(blocks, 'function calculatePalletStorage(');
  const formula = 'base * palletCount * (coef / 100) * days';
  expect(pallet).toContain(`: ${formula}`);
  expect(pallet).toContain(`return ${formula};`);

  const warning = find(blocks, 'const wrong = parseFloat(');
  const value = '0,13';
  const annotations = warning.match(/"0,13" → .+/g);
  expect(annotations).toEqual([
    `"${value}" → ${parseFloat(value)}`,
    `"${value}" → ${parseFloat(value.replace(',', '.'))}`,
  ]);
});

/** @since task-379 */
it.each(roots)('handles missing tariffs and zero storage coefficients in %s', (root) => {
  const blocks = snippets(root, 'supplies-tariffs');
  const box = find(blocks, 'function calculateBoxStorage(');
  const pallet = find(blocks, 'function calculatePalletStorage(');
  // Keep the shared parser and calculations, excluding the SDK import, setup and request.
  const helpers = box.slice(box.indexOf('function parseWBNumber('), box.indexOf('const sdk ='));
  const boxUsage = box.slice(box.indexOf('const warehouse ='));
  for (const [boxTypeID, code, base, additional, fullRate, adjusted] of [
    [2, boxUsage, '0,13', '0,13', '195.00', '321.75'],
    [5, pallet, '41.25', null, '2475.00', '4083.75'],
  ] as const) {
    const { outputText } = ts.transpileModule(`${helpers}\n${code}`, {
      compilerOptions: { target: ts.ScriptTarget.ES2022 },
    });
    const row = {
      warehouseID: 130744,
      boxTypeID,
      storageBaseLiter: base,
      storageAdditionalLiter: additional,
    };
    const run = (coefficients: ModelsAcceptanceCoefficient[]) => {
      const output: string[] = [];
      runInNewContext(outputText, {
        coefficients,
        console: { log: (line: string) => output.push(line.replace(/^.*: /, '')) },
      });
      return output;
    };
    expect(run([{ ...row, storageCoef: '0' }])).toEqual(['0.00 ₽']);
    expect(run([row])).toEqual([`${fullRate} ₽`]);
    expect(run([{ ...row, storageCoef: null }])).toEqual([`${fullRate} ₽`]);
    expect(run([{ ...row, storageCoef: '165' }])).toEqual([`${adjusted} ₽`]);
    expect(() =>
      run([
        { ...row, warehouseID: 1 },
        { ...row, boxTypeID: 6 },
      ])
    ).toThrow(/130744/);
  }
});

/** @since task-373 */
it.each(roots)('matches seller stock limits in %s to the SDK rate keys', (root) => {
  const page = readFileSync(`${root}/stock-management.md`, 'utf8');
  const rows = page.split(/\r?\n/).map((line) => line.split('|').map((cell) => cell.trim()));
  const [requests, minute] =
    root === 'docs/guides' ? ['requests', '1 minute'] : ['запросов', '1 минута'];
  for (const [method, key] of Object.entries({
    /** @since task-376 */
    warehouses: 'products.warehouses',
    getStocks: 'products.postStocks',
    updateStock: 'products.putStocks',
    deleteStock: 'products.deleteStocks',
  })) {
    const name = `\`${method}()\``;
    const limit = productsRateLimits[key].requestsPerMinute;
    expect(
      rows.filter((row) => row[1] === name),
      method
    ).toEqual([['', name, `${limit} ${requests}`, minute, '']]);
  }
});

/** @since task-377 */
it('counts distinct products per warehouse while summing every stock record', async () => {
  const code = find(
    snippets('docs/guides', 'stock-management'),
    'function getStockSummaryByWarehouse('
  );
  const rows: StocksItem[] = [
    { warehouseName: 'A', nmId: 10, techSize: 'S', quantity: 2, inWayToClient: 1 },
    { warehouseName: 'B', nmId: 10, techSize: 'S', quantity: 20 },
    { warehouseName: 'A', nmId: 10, techSize: 'M', quantity: 3, inWayFromClient: 2 },
    { warehouseName: 'A', nmId: 11, techSize: 'S', quantity: 4 },
    { warehouseName: 'A', quantity: 5, inWayToClient: 3, inWayFromClient: 1 },
  ];
  const { outputText } = ts.transpileModule(`(async () => {\n${code}\nreturn summary;\n})()`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 },
  });
  const summary: unknown = await runInNewContext(outputText, {
    sdk: {},
    getWBStocks: () => rows,
    console: { log: () => undefined },
  });
  expect(summary).toEqual([
    {
      warehouseName: 'B',
      totalItems: 1,
      totalQuantity: 20,
      inWayToClient: 0,
      inWayFromClient: 0,
      uniqueProducts: 1,
    },
    {
      warehouseName: 'A',
      totalItems: 4,
      totalQuantity: 14,
      inWayToClient: 4,
      inWayFromClient: 3,
      uniqueProducts: 2,
    },
  ]);
});

/** @since task-363 */
function sellerStockExamples(root: string) {
  const blocks = snippets(root, 'stock-management').filter((code) =>
    /sdk\.products\.(getStocks|updateStock|deleteStock)\(|\b(syncStocksFromExternalSystem|updateStocks|deleteStocks|getStocksBySize|checkStock|safeUpdateStock|handleStockChangeWebhook)\(/.test(
      code
    )
  );
  const source = blocks.join('\n');
  // Only declarations are safe to copy together. Reject top-level calls, including helpers.
  const file = ts.createSourceFile('seller-stock.ts', source, ts.ScriptTarget.Latest);
  for (const statement of file.statements) {
    expect(
      ts.isFunctionDeclaration(statement) ||
        ts.isInterfaceDeclaration(statement) ||
        (ts.isImportDeclaration(statement) &&
          statement.importClause?.phaseModifier === ts.SyntaxKind.TypeKeyword),
      statement.getText(file)
    ).toBe(true);
  }
  // StockItem and StocksRequest have optional fields, so strict tsc alone permits omissions.
  expect(source).not.toMatch(/sku|\bany\b|@ts-/i);
  const quick = find(blocks, 'function checkStock(');
  expect(quick).toContain('chrtIds: [chrtId]');
  expect(quick).toMatch(
    /if \(confirmedAmount !== undefined && previous !== undefined && confirmedAmount !== previous\) \{\s*await sdk\.products\.updateStock/
  );
  expect(quick).toContain('stocks: [{ chrtId, amount: confirmedAmount }]');
  const read = find(blocks, 'function getStocksBySize(');
  expect(read).toMatch(/getStocks\(warehouseId, \{\s*chrtIds: chrtIds\.slice\(/);
  expect(read).toContain('stockMap.set(item.chrtId, item.amount)');
  const batch = find(blocks, 'function updateStocks(');
  expect(batch).toContain('chrtId: number');
  expect(batch).toMatch(/sdk\.products\.updateStock\(warehouseId, \{\s*stocks: batch/);
  expect(find(blocks, 'function safeUpdateStock(')).toContain('stocks: StockUpdate[]');
  const sync = find(blocks, 'function syncStocksFromExternalSystem(');
  expect(sync).toContain('applyChanges = false');
  expect(sync).toContain('getStocksBySize(sdk, warehouseId, chrtIds)');
  expect(sync).toContain('updates.push({ chrtId, amount: quantity })');
  expect(sync).toMatch(/if \(applyChanges && updates\.length > 0\) \{\s*await updateStocks\(/);
  if (root === 'docs/guides') {
    expect(source).toContain('deleteStock(warehouseId, { chrtIds })');
    expect(source).toContain('chrtId: event.chrtId');
  }
  return source;
}

/** @since task-374 */
function warehouseExamples(blocks: string[]) {
  const examples = blocks.filter((code) => /(?:update|delete)(?:Seller)?Warehouse\b/.test(code));
  expect(examples).toHaveLength(2);
  for (const operation of ['update', 'delete']) {
    const code = find(examples, `function ${operation}SellerWarehouse(`);
    const file = ts.createSourceFile('warehouse.ts', code, ts.ScriptTarget.Latest);
    expect(file.statements).toHaveLength(1);
    const declaration = file.statements[0];
    if (!ts.isFunctionDeclaration(declaration)) throw new Error('Expected only a warehouse helper');
    expect(declaration.name?.text).toBe(`${operation}SellerWarehouse`);
    expect(declaration.parameters[1].getText(file)).toBe('warehouseId: number');
    const statements = declaration.body?.statements.map((node) => node.getText(file));
    expect(statements).toHaveLength(2);
    expect(statements?.[0]).toMatch(
      /^if \(!Number\.isSafeInteger\(warehouseId\) \|\| warehouseId <= 0\) \{\s*throw new RangeError\('[^']+'\);\s*\}$/
    );
    const args = operation === 'update' ? 'warehouseId, { name, officeId }' : 'warehouseId';
    expect(statements?.[1]).toBe(`await sdk.products.${operation}Warehouse(${args});`);
  }
  return examples;
}

// Compile the actual snippets with the helpers they reference. Never run examples.
it('checks seller stock, report, finance and subscription examples against public source types', () => {
  const files = new Map<string, string>();
  for (const root of roots) {
    files.set(`${root}/seller-stock.ts`, sellerStockExamples(root));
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
      pages.set('seller-warehouses', warehouseExamples(stocks));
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

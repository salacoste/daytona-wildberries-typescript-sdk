import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import MarkdownIt from 'markdown-it';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { sdkCalls } from '../../../scripts/sdk-calls';

/** @since task-323 */
const guides = [
  'performance',
  'performance-tuning',
  'configuration',
  'testing',
  'security',
  'best-practices',
  'troubleshooting',
];
const markdown = new MarkdownIt({ html: true });
const sdkPackage = 'daytona-wildberries-typescript-sdk';
/** @since task-364 */
const configGuides = new Set(['troubleshooting', 'security', 'best-practices']);

// Application inputs and optional third-party packages only. All SDK types come from src.
const inputs = `
type Client = import('${sdkPackage}').WildberriesSDK;
type Upload = NonNullable<Parameters<Client['products']['createCardsUpload']>[0]>;
type Updates = NonNullable<Parameters<Client['products']['createCardsUpdate']>[0]>;
type Orders = NonNullable<Awaited<ReturnType<Client['ordersFBS']['orders']>>['orders']>;
declare const sdk: Client, data: Upload, products: Updates, product: Updates[number], allProducts: Updates;
type ProductUpdate = Updates[number];
declare const nmID: number, newPrice: number, productIds: number[];
declare function getTopProductIds(): Promise<number[]>;
declare function waitForPriceApplied(id: number): Promise<void>;
declare function waitForCardChanges(cards: Updates): Promise<void>;
declare function processLargeDataset(): Promise<void>;
declare function processOrder(order: Orders[number]): Promise<void>;
declare function processOrders(orders: Orders): void;
declare function measureEndpointLatency(): Promise<unknown>;
declare function percentile(values: number[], quantile: number): number;
declare function sleep(ms: number): Promise<void>;
declare function chunk<T>(items: T[], size: number): T[][];
declare const logger: Pick<Console, 'info' | 'error' | 'warn' | 'debug'>;
declare function updateSecret(key: string, value: string): Promise<void>;
declare function scheduleKeyRevocation(key: string, ms: number): void;
declare function getApiKey(): Promise<string>;
declare module '@aws-sdk/client-secrets-manager' {
  export class GetSecretValueCommand {constructor(input: {SecretId: string})}
  export class SecretsManagerClient {
    constructor(options: {region?: string});
    send(command: GetSecretValueCommand): Promise<{SecretString?: string}>;
  }
}
declare module 'node-cache' {
  export default class NodeCache {
    constructor(options?: object);
    get<T>(key: string): T | undefined;
    set(key: string, value: unknown, ttl?: number): boolean;
    del(key: string): number;
    keys(): string[];
    flushAll(): void;
  }
}
declare module 'ioredis' {
  export default class Redis {
    constructor(options: object);
    get(key: string): Promise<string | null>;
    setex(key: string, ttl: number, value: string): Promise<string>;
  }
}
declare module 'benchmark' {
  export class Suite {
    add(name: string, options: object): this;
    on(event: string, fn: (event: unknown) => void): this;
    run(options: object): void;
  }
}
declare module 'prom-client' {
  export class Registry {contentType: string; metrics(): Promise<string>}
  export const register: Registry;
  export class Counter {constructor(options: object); inc(labels?: object): void}
  export class Gauge extends Counter {dec(): void}
  export class Histogram extends Counter {startTimer(labels: object): () => void; observe(labels: object, value: number): void}
}
declare module 'express' {
  export default function express(): {
    get(path: string, handler: (req: unknown, res: {set(k:string,v:string): void; end(body: string): void}) => Promise<void>): void;
    listen(port: number, callback: () => void): void;
  };
}
declare module 'newrelic' {export function startWebTransaction<T>(name: string, cb: () => T): T}
declare module 'dd-trace' {export function init(): void; export function startSpan(name: string): {finish(): void}}
declare module '@sentry/node' {export function captureMessage(message: string, options: object): void}
`;

/** @since task-323 */
function snippets(file: string) {
  return markdown
    .parse(readFileSync(file, 'utf8'), {})
    .filter(
      (block) =>
        block.type === 'fence' && /^(ts|js|tsx|jsx|typescript|javascript)\b/.test(block.info.trim())
    )
    .map((block) => block.content);
}

it.each(['docs/guides', 'docs/ru/guides'])(
  'keeps mistakes and current calls visible in %s',
  (root) => {
    const page = snippets(root + '/troubleshooting.md').join('\n');
    expect(page).toContain('creatCardsUpload');
    expect(page).toContain('sdk.products.createCardsUpload(data)');
    expect(page).toContain('archiveProduct');
    expect(page).toContain('sdk.products.createDeleteTrash({ nmIDs: [nmID] })');
    const polling = snippets(root + '/troubleshooting.md').find(
      (code) => code.includes('setInterval(') && code.includes('sdk.ordersFBS.orders(')
    );
    expect(polling).toContain('}, 1000);');
    expect(polling).toContain('}, 60000);');
    const examples = snippets(root + '/testing.md');
    const partialMock = examples.find((code) => code.includes('vi.importActual'));
    // Vitest 4 calls the implementation with new, which rejects arrow functions.
    expect(partialMock).toMatch(/WildberriesSDK:\s*vi\.fn\(\s*(?:class|function)\b/);
    const tests = examples.join('\n');
    expect(tests).toContain(
      "http.post('https://content-api.wildberries.ru/content/v2/get/cards/list'"
    );
    expect(tests).toContain("onUnhandledRequest: 'error'");
    expect(tests).toContain("http.get(taskURL + '/status'");
    expect(tests).toContain("http.get(taskURL + '/download'");
    const tuning = snippets(root + '/performance-tuning.md').join('\n');
    expect(tuning).toContain('sdk.products.getStocks(warehouseId, { chrtIds: [chrtID] })');
    expect(tuning).toContain('sdk.products.createCardsUpdate([product])');
    expect(tuning).toContain('sdk.products.createCardsUpdate(batch)');
    expect(tuning).toContain('sdk.products.createUploadTask(batch)');
    expect(tuning).toContain('sdk.ordersFBS.getOrderStatuses(');
    expect(tuning).toContain('sdk.reports.downloadPaidStorageReport(id)');
    expect(tests).toContain('sdk.products.deleteStock(warehouseId, { chrtIds: [chrtId] })');
  }
);

/** @since task-364 */
it.each(['docs/guides', 'docs/ru/guides'])(
  'keeps TLS verification on and request bodies out of diagnostics in %s',
  (root) => {
    for (const guide of configGuides) {
      const page = readFileSync(resolve(root, guide + '.md'), 'utf8');
      const unsafeTls = /rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*['"]?0/;
      const unsafeLog =
        /\blog(?:Requests|Responses)\s*:|(?:console|logger)\.\w+\([^)]*\b(?:(?:req|res|request|response)\.body|error\.response)/;
      expect(unsafeTls.exec(page), guide).toBeNull();
      expect(unsafeLog.exec(page), guide).toBeNull();
    }
  }
);

/** @since task-365 */
it.each(['docs/guides', 'docs/ru/guides'])(
  'passes both heap snapshot filenames directly to V8 in %s',
  (root) => {
    const example = snippets(root + '/performance.md').find((code) =>
      code.includes('writeHeapSnapshot')
    );
    expect(example).toContain("import { writeHeapSnapshot } from 'node:v8'");
    expect(example).toContain(
      "writeHeapSnapshot('before.heapsnapshot');\nawait processLargeDataset();\nwriteHeapSnapshot('after.heapsnapshot');"
    );
    expect(example).not.toContain('writeFileSync');
  }
);

// Compile SDK calls, scoped SDKConfig examples, the test harness and supporting
// examples. Never run the snippets, create an SDK or start MSW.
it('checks cross-module examples against the public SDK with strict noEmit', () => {
  const files = new Map<string, string>([[resolve('inputs.d.ts'), inputs]]);
  for (const root of ['docs/guides', 'docs/ru/guides']) {
    files.set(
      resolve(root, 'test-seller.ts'),
      `
      export declare const sdk: Client, fixture: Upload[number], warehouseId: number;
    `
    );
    for (const guide of guides) {
      const blocks = snippets(root + '/' + guide + '.md');
      expect(blocks.join('\n')).not.toContain('sdk-call-check:');
      const find = (text: string) => {
        const match = blocks.find((block) => block.includes(text));
        if (!match) throw new Error('Missing example: ' + text);
        return match;
      };
      let checked = 0;
      let constructors = 0;
      for (const [index, code] of blocks.entries()) {
        const hasConstructor = configGuides.has(guide) && /\bnew\s+WildberriesSDK\s*\(/.test(code);
        const helper = [
          'function unsafeResponse',
          'class CustomerPrivacyService',
          'type Upload =',
          'function chooseAgent',
          'function observeRequest',
          'class BadService',
          'function dispose',
          'function measure<T>',
          'function traceOperation',
          'class ProductService',
          'const initStart',
          'const httpAgent = new http.Agent',
        ].some((name) => code.includes(name));
        if (
          !sdkCalls(code).length &&
          guide !== 'testing' &&
          guide !== 'performance' &&
          !helper &&
          !hasConstructor
        )
          continue;
        const context = ['export {};'];
        if (
          guide !== 'testing' &&
          !code.includes('import { WildberriesSDK') &&
          !code.includes('import type { WildberriesSDK')
        )
          context.push("import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';");
        if (guide === 'testing' && code.includes('class TestDataManager'))
          context.push("import type { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';");
        if (
          (guide === 'troubleshooting' && !/import\s*\{[^}]*\bAuthenticationError\b/.test(code)) ||
          (guide === 'best-practices' && !code.includes('class ProductService'))
        )
          context.push(
            "import { RateLimitError, NetworkError, WBAPIError, AuthenticationError, ValidationError } from 'daytona-wildberries-typescript-sdk';"
          );
        if (code.includes('smartCache.get') && !code.includes('class SmartCache'))
          context.push(find('class SmartCache').split('const product = await')[0]);
        if (code.includes('const { cursor } = response'))
          context.push(find('const response = await sdk.products.getCardsList'));
        let name = guide + '-' + String(index) + '.ts';
        if (code.includes('// tests/setup/msw.ts')) name = 'setup/msw.ts';
        if (code.includes('// tests/e2e/setup.ts')) name = 'setup.ts';
        files.set(resolve(root, name), [...context, code].join('\n'));
        if (hasConstructor) constructors++;
        checked++;
      }
      expect(checked, guide).toBeGreaterThan(0);
      if (configGuides.has(guide)) expect(constructors, guide).toBeGreaterThan(0);
    }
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
  const dirs = new Set([...files.keys()].map((file) => dirname(file)));
  host.directoryExists = (dir) => dirs.has(dir) || ts.sys.directoryExists(dir);
  host.fileExists = (file) => files.has(file) || ts.sys.fileExists(file);
  host.readFile = (file) => files.get(file) ?? ts.sys.readFile(file);
  const program = ts.createProgram([...files.keys()], options, host);
  expect(ts.formatDiagnostics(ts.getPreEmitDiagnostics(program), host)).toBe('');
}, 30000);

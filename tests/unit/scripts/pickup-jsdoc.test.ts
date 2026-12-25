import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

it('strictly compiles pickup, communications and DBS examples without executing them', () => {
  const source = readFileSync('src/index.ts', 'utf8');
  const examples = new Map<string, string>();
  const prelude =
    "import type { WildberriesSDK } from './src/index';\ndeclare const sdk: WildberriesSDK;\n";
  const counts = { inStorePickup: 2, communications: 1, ordersDBS: 2 };
  for (const [property, count] of Object.entries(counts)) {
    const end = source.indexOf(`public readonly ${property}:`);
    expect(end, property).toBeGreaterThan(0);
    const comment = source.slice(source.lastIndexOf('/**', end), end);
    if (property === 'ordersDBS') {
      expect(comment).toMatch(/single-order status methods were removed in v3\.0\.0/i);
      expect(comment).toContain('confirmBulk([orderId])');
    }
    const blocks = [...comment.matchAll(/```typescript\n([\s\S]*?)\n +\* ```/g)];
    expect(blocks, property).toHaveLength(count);
    for (const [index, match] of blocks.entries()) {
      const code = match[1].replace(/^ +\* ?/gm, '');
      expect(code).toContain(`sdk.${property}.`);
      examples.set(`${property}-${index}.ts`, prelude + code);
    }
  }

  const statusChanges = ['confirmBulk', 'deliverBulk', 'receiveBulk', 'rejectBulk', 'cancelBulk'];
  const dbsBatches = ['getStatusesBulk', ...statusChanges, 'getOrdersFinalPrice'];
  const methods = {
    communications: [
      'newFeedbacksQuestions',
      'getQuestionsCountUnanswered',
      'getQuestionsCount',
      'questions',
      'updateQuestion',
      'question',
      'getFeedbacksCountUnanswered',
      'getFeedbacksCount',
      'feedbacks',
      'createFeedbacksAnswer',
      'updateFeedbacksAnswer',
      'createOrderReturn',
      'feedback',
      'getFeedbacksArchive',
      'getSellerChats',
      'getSellerEvents',
      'createSellerMessage',
      'getSellerDownload',
      'claims',
      'updateClaim',
    ],
    'orders-dbs': [
      'getNewOrders',
      'getClientInfo',
      'getB2BInfo',
      'createOrdersStickers',
      'getMarkingDetails',
      ...dbsBatches,
    ],
  };
  for (const [module, names] of Object.entries(methods)) {
    const text = readFileSync(`src/modules/${module}/index.ts`, 'utf8');
    const property = module === 'orders-dbs' ? 'ordersDBS' : 'communications';
    for (const name of names) {
      const end = text.indexOf(`  async ${name}(`);
      expect(end, name).toBeGreaterThan(0);
      const comment = text.slice(text.lastIndexOf('/**', end), end);
      const blocks = [...comment.matchAll(/```typescript\n([\s\S]*?)\n +\* ```/g)];
      expect(blocks, name).toHaveLength(1);
      const code = blocks[0][1].replace(/^ +\* ?/gm, '');
      expect(code, name).toContain(`sdk.${property}.${name}(`);
      expect(code, name).not.toMatch(/\bconsole\b/);
      if (module === 'orders-dbs' && dbsBatches.includes(name)) {
        const snippet = ts.createSourceFile('example.ts', code, ts.ScriptTarget.Latest);
        expect(snippet.statements, name).toHaveLength(1);
        const fn = snippet.statements[0];
        if (!ts.isFunctionDeclaration(fn) || !fn.body)
          throw new Error(`Expected function for ${name}`);
        const steps = fn.body.statements.map((statement) => statement.getText(snippet));
        if (name === 'receiveBulk' || name === 'rejectBulk') {
          expect(steps.shift(), name).toBe('const orderIds = orders.map(order => order.orderId);');
        }
        expect(steps[0], name).toBe(
          "if (new Set(orderIds).size !== orderIds.length) throw new Error('Duplicate order ID in request');"
        );
        expect(steps[1], name).toContain(`await sdk.ordersDBS.${name}(`);
        expect(steps[2], name).toBe(
          'const byId = new Map(items.map(item => [item.orderId, item]));'
        );
        expect(steps[3], name).toBe(
          "if (byId.size !== items.length) throw new Error('Duplicate order ID in response');"
        );
        expect(steps[4], name).toContain('const counts =');
        expect(steps[5], name).toContain('for (const orderId of orderIds)');
        expect(code, name).toContain('byId.get(orderId)');
        expect(code, name).toContain('item.errors?.length');
        expect(code, name).toContain('counts.failed++');
        expect(code, name).toContain('return counts');
        if (statusChanges.includes(name)) expect(code, name).toContain('item?.isError === false');
        if (name === 'getStatusesBulk')
          expect(code).toContain('item.wbStatus && item.supplierStatus');
        if (name === 'getOrdersFinalPrice') {
          expect(code).toContain('item.data === undefined) counts.fallback++');
          expect(code).toContain('item.data === null) counts.incomplete++');
          expect(code).toContain('Object.keys(item.data).length === 0');
          expect(code).toContain('Number.isFinite(item.data.originalFinalPrice)');
        }
      }
      expect(code, name).not.toMatch(/sdk\.communications\.\w+\(\s*\{\s*\}\s*\)/);
      if (name === 'claims') expect(code).toContain('is_archive: false');
      if (name === 'updateClaim') {
        expect(code).toContain("const action = 'rejectcustom'");
        expect(code).toMatch(
          /if \(claim\.actions\.includes\(action\)\) \{\s*await sdk\.communications\.updateClaim/
        );
        expect(code).toContain('id: claim.id, action, comment');
      }
      examples.set(`${name}.ts`, prelude + code);
    }
  }

  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2020,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
  };
  const host = ts.createCompilerHost(options);
  host.readFile = (file) => examples.get(file) ?? ts.sys.readFile(file);
  const program = ts.createProgram([...examples.keys()], options, host);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  expect(ts.formatDiagnostics(diagnostics, host)).toBe('');
});

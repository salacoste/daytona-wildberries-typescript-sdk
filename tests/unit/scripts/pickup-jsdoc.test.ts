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
    'orders-dbs': ['getNewOrders', 'getClientInfo', 'getB2BInfo', 'createOrdersStickers'],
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

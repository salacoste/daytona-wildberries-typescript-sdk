import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { validateDocCalls } from '../../../scripts/validate-doc-calls';

let root: string;

function write(path: string, text: string) {
  const file = join(root, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'validate-doc-calls-'));
  for (const dir of [
    'docs/guides',
    'docs/ru/guides',
    'docs/modules',
    'docs/getting-started',
    'docs/ru/getting-started',
  ]) {
    mkdirSync(join(root, dir), { recursive: true });
  }
  write(
    'src/index.ts',
    `
    import { Catalog } from './catalog';
    throw new Error('SDK source must never execute');
    export class WildberriesSDK {
      readonly catalog = new Catalog();
      private internal = new Catalog();
    }
  `
  );
  write(
    'src/catalog.ts',
    `
    class Base { inherited() {} }
    export class Catalog extends Base {
      list = () => [];
      name = 'example';
      private hidden() {}
      protected helper() {}
      static factory() {}
    }
  `
  );
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('documentation SDK calls', () => {
  it('discovers nested pages in all roots and reports missing calls in source order', () => {
    write(
      'docs/guides/sub/a.md',
      '# Guide\r\n\r\n```ts {1}\r\nsdk.catalog.list();\r\nsdk.absent.run();\r\n```'
    );
    write('docs/ru/guides/b.md', '~~~javascript\nsdk.catalog\n  .missing();\n~~~');
    write('docs/modules/c.md', '```js\nsdk.catalog.inherited(); sdk.internal.list();\n```');
    write(
      'docs/getting-started/tutorials/d.md',
      '```ts\nsdk.catalog.list(); sdk.catalog.gone();\n```'
    );
    write('docs/ru/getting-started/e.md', '```ts\nsdk.catalog.vanished();\n```');
    write('docs/modules/index.md', 'No examples');
    write('docs/modules/excluded.txt', '```ts\nsdk.bad.call()\n```');
    write('docs/other.md', '```ts\nsdk.bad.call()\n```');
    expect(validateDocCalls(root)).toEqual({
      files: 6,
      fences: 5,
      skipped: 0,
      calls: 8,
      findings: [
        'docs/getting-started/tutorials/d.md:2: sdk.catalog.gone() — no public callable method',
        'docs/guides/sub/a.md:5: sdk.absent.run() — unknown module',
        'docs/modules/c.md:2: sdk.internal.list() — unknown module',
        'docs/ru/getting-started/e.md:2: sdk.catalog.vanished() — no public callable method',
        'docs/ru/guides/b.md:2: sdk.catalog.missing() — no public callable method',
      ],
    });
  });

  it('only accepts callable public instance members and follows source changes', () => {
    const names = ['name', 'hidden', 'helper', 'factory', 'fresh'];
    write(
      'docs/modules/test.md',
      ['```typescript', ...names.map((name) => `sdk.catalog.${name}()`), '```'].join('\n')
    );
    expect(validateDocCalls(root).findings).toHaveLength(5);
    write('src/catalog.ts', 'export class Catalog { fresh() {} }');
    const report = validateDocCalls(root);
    expect(report.findings).toHaveLength(4);
    expect(report.findings.join('\n')).not.toContain('fresh');
  });

  it('ignores comments, literal text, references and other receivers but checks nested calls', () => {
    write(
      'docs/guides/test.md',
      [
        'Inline `sdk.bad.call()`',
        '```text',
        'sdk.bad.call()',
        '```',
        '```typescript',
        'throw new Error("never execute");',
        '// sdk.bad.call()',
        '/* sdk.bad.call() */',
        '"sdk.bad.call()"; /sdk.bad.call()/;',
        'sdk.bad.call; other.sdk.bad.call(); other.bad.call();',
        '`sdk.bad.call() ${sdk.catalog.list(sdk?.catalog.missing?.())}`;',
        '```',
      ].join('\n')
    );
    expect(validateDocCalls(root)).toMatchObject({
      fences: 1,
      calls: 2,
      findings: ['docs/guides/test.md:11: sdk.catalog.missing() — no public callable method'],
    });
  });

  it('skips only a single fence with the exact marker on its first line', () => {
    write(
      'docs/guides/history.md',
      [
        '```ts',
        '// sdk-call-check: historical',
        'sdk.old.before()',
        '```',
        '```ts',
        'sdk.old.after()',
        '// sdk-call-check: historical',
        '```',
        '```ts',
        '// sdk-call-check: historical-ish',
        'sdk.old.again()',
        '```',
      ].join('\n')
    );
    expect(validateDocCalls(root)).toMatchObject({
      fences: 3,
      skipped: 1,
      calls: 2,
      findings: [
        'docs/guides/history.md:6: sdk.old.after() — unknown module',
        'docs/guides/history.md:11: sdk.old.again() — unknown module',
      ],
    });
  });

  it('exits cleanly for valid calls and returns one with diagnostics for drift', () => {
    const cli = createRequire(import.meta.url).resolve('tsx/cli');
    const script = fileURLToPath(
      new URL('../../../scripts/validate-doc-calls.ts', import.meta.url)
    );
    const run = () => spawnSync(process.execPath, [cli, script], { cwd: root, encoding: 'utf8' });
    write('docs/modules/example.md', '```ts\nsdk.catalog.list();\n```');
    expect(run().status).toBe(0);
    write('docs/modules/example.md', '```ts\nsdk.catalog.gone();\n```');
    const result = run();
    expect(result.status).toBe(1);
    expect(result.stdout).toContain('docs/modules/example.md:2: sdk.catalog.gone()');
    expect(result.stdout).toContain('1 calls checked, 1 findings');
  });

  it('fails visibly when the source class cannot be resolved', () => {
    write('src/index.ts', 'export class OtherSDK {}');
    expect(() => validateDocCalls(root)).toThrow('Cannot find WildberriesSDK');
  });
});

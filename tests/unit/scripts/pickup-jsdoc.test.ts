import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

it('strictly compiles both inStorePickup property examples without executing them', () => {
  const source = readFileSync('src/index.ts', 'utf8');
  const end = source.indexOf('public readonly inStorePickup:');
  expect(end).toBeGreaterThan(0);
  const comment = source.slice(source.lastIndexOf('/**', end), end);
  const examples = new Map<string, string>();
  for (const match of comment.matchAll(/```typescript\n([\s\S]*?)\n +\* ```/g)) {
    const code = match[1].replace(/^ +\* ?/gm, '');
    examples.set(
      `pickup-${examples.size}.ts`,
      `import type { WildberriesSDK } from './src/index';\ndeclare const sdk: WildberriesSDK;\n${code}`
    );
  }
  expect(examples.size).toBe(2);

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

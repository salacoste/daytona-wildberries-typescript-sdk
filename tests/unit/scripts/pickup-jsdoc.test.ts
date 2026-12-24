import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

it('strictly compiles pickup, communications and DBS property examples without executing them', () => {
  const source = readFileSync('src/index.ts', 'utf8');
  const examples = new Map<string, string>();
  const counts = { inStorePickup: 2, communications: 1, ordersDBS: 2 };
  for (const [property, count] of Object.entries(counts)) {
    const end = source.indexOf(`public readonly ${property}:`);
    expect(end, property).toBeGreaterThan(0);
    const comment = source.slice(source.lastIndexOf('/**', end), end);
    const blocks = [...comment.matchAll(/```typescript\n([\s\S]*?)\n +\* ```/g)];
    expect(blocks, property).toHaveLength(count);
    for (const [index, match] of blocks.entries()) {
      const code = match[1].replace(/^ +\* ?/gm, '');
      expect(code).toContain(`sdk.${property}.`);
      examples.set(
        `${property}-${index}.ts`,
        `import type { WildberriesSDK } from './src/index';\ndeclare const sdk: WildberriesSDK;\n${code}`
      );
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

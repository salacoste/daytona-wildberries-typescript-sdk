#!/usr/bin/env tsx
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import MarkdownIt from 'markdown-it';
import ts from 'typescript';

const roots = ['docs/guides', 'docs/ru/guides', 'docs/modules'];
const markdown = new MarkdownIt({ html: true });
const historicalMarker = '// sdk-call-check: historical';

function isPublic(symbol: ts.Symbol): boolean {
  const declaration = symbol.valueDeclaration;
  if (!declaration) return false;
  const name = ts.getNameOfDeclaration(declaration);
  if (name && ts.isPrivateIdentifier(name)) return false;
  const hidden = ts.ModifierFlags.Private | ts.ModifierFlags.Protected;
  return !(ts.getCombinedModifierFlags(declaration) & hidden);
}

// Read instance types from source without importing, constructing or running the SDK.
function sdkSurface(entry: string): Map<string, Set<string>> {
  const program = ts.createProgram([entry], {
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2020,
    types: [],
  });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(entry);
  const sdk = source?.statements.find(
    (node): node is ts.ClassDeclaration =>
      ts.isClassDeclaration(node) && node.name?.text === 'WildberriesSDK'
  );
  if (!sdk) throw new Error('Cannot find WildberriesSDK in src/index.ts');

  const modules = new Map<string, Set<string>>();
  for (const field of checker.getTypeAtLocation(sdk).getProperties().filter(isPublic)) {
    const type = checker.getTypeOfSymbol(field);
    if (type.getCallSignatures().length) continue;
    const methods = type
      .getProperties()
      .filter(
        (member) =>
          isPublic(member) && checker.getTypeOfSymbol(member).getCallSignatures().length > 0
      );
    modules.set(field.name, new Set(methods.map((member) => member.name)));
  }
  if (![...modules.values()].some((methods) => methods.size)) {
    throw new Error('Cannot resolve any public SDK methods from src/index.ts');
  }
  return modules;
}

function markdownFiles(root: string, dir: string): string[] {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return markdownFiles(root, file);
    return entry.isFile() && /\.md$/i.test(entry.name) ? [file] : [];
  });
}

// Parse each fragment independently. TypeScript recovers partial syntax in examples.
function sdkCalls(code: string, language: string) {
  const snippet = ts.createSourceFile(
    /x$/i.test(language) ? 'snippet.tsx' : 'snippet.ts',
    code,
    ts.ScriptTarget.Latest
  );
  const calls: { module: string; method: string; line: number }[] = [];
  function visit(node: ts.Node): void {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const method = node.expression;
      const module = method.expression;
      if (
        ts.isPropertyAccessExpression(module) &&
        ts.isIdentifier(module.expression) &&
        module.expression.text === 'sdk'
      ) {
        const { line } = snippet.getLineAndCharacterOfPosition(module.getStart(snippet));
        calls.push({ module: module.name.text, method: method.name.text, line });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(snippet);
  return calls;
}

interface Report {
  files: number;
  fences: number;
  skipped: number;
  calls: number;
  findings: string[];
}

export function validateDocCalls(root: string): Report {
  const modules = sdkSurface(join(root, 'src/index.ts'));
  const files = roots.flatMap((dir) => markdownFiles(root, dir)).sort();
  const report: Report = { files: files.length, fences: 0, skipped: 0, calls: 0, findings: [] };
  for (const file of files) {
    const content = readFileSync(join(root, file), 'utf8');
    for (const block of markdown.parse(content, {})) {
      if (block.type !== 'fence' || !block.map) continue;
      const language = /^(typescript|ts|javascript|js|tsx|jsx)\b/i.exec(block.info.trim())?.[1];
      if (!language) continue;
      report.fences++;
      if (block.content.split('\n', 1)[0].trim() === historicalMarker) {
        report.skipped++;
        continue;
      }

      const firstLine = block.map[0] + 2;
      for (const { module, method, line } of sdkCalls(block.content, language)) {
        report.calls++;
        const methods = modules.get(module);
        if (methods?.has(method)) continue;
        const reason = methods ? 'no public callable method' : 'unknown module';
        report.findings.push(`${file}:${firstLine + line}: sdk.${module}.${method}() — ${reason}`);
      }
    }
  }
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { files, fences, skipped, calls, findings } = validateDocCalls(process.cwd());
  for (const finding of findings) process.stdout.write(finding + '\n');
  process.stdout.write(
    `${files} Markdown files, ${fences} JS/TS fences, ${skipped} historical fences skipped, ` +
      `${calls} calls checked, ${findings.length} findings\n`
  );
  process.exitCode = findings.length ? 1 : 0;
}

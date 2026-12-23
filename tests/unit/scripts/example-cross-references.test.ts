import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { expect, it } from 'vitest';

const read = (file: string) => readFileSync(file, 'utf8');
const guide = read('examples/API_CROSS_REFERENCES.md');

it('links each example to public methods declared at the cited source lines', () => {
  expect(guide).not.toContain('.html');
  const sections = guide.split(/^#{3,4} \d+\. /m).slice(1);
  expect(sections.length).toBeGreaterThanOrEqual(24);
  const modules = new Map<string, ts.SourceFile>();
  for (const section of sections) {
    const file = section.split('\n')[0];
    const example = read(join('examples', file));
    const links = section.matchAll(
      /\[(\w+Module)#(\w+)\]\((\.\.\/src\/modules\/[\w-]+\/index\.ts)#L(\d+)\)/g
    );
    const references = [...links];
    expect(references.length, file).toBeGreaterThan(0);
    expect(references.length, file).toBe(section.match(/\w+Module#\w+/g)?.length);
    for (const [link, name, method, path, line] of references) {
      const target = join('examples', path);
      if (!modules.has(target)) {
        modules.set(target, ts.createSourceFile(target, read(target), ts.ScriptTarget.Latest));
      }
      const source = modules.get(target)!;
      const module = source.statements
        .filter(ts.isClassDeclaration)
        .find((c) => c.name?.text === name);
      const member = module?.members
        .filter(ts.isMethodDeclaration)
        .find((m) => m.name.getText(source) === method);
      expect(member, link).toBeDefined();
      expect(
        ts.getCombinedModifierFlags(member!) &
          (ts.ModifierFlags.Private | ts.ModifierFlags.Protected),
        link
      ).toBe(0);
      expect(
        source.getLineAndCharacterOfPosition(member!.name.getStart(source)).line + 1,
        link
      ).toBe(Number(line));
      expect(example, file).toContain(`.${method}(`);
    }
  }
});

it('keeps promotion calls subject to the documentation validator', () => {
  const script = read('scripts/validate-doc-examples.ts');
  const exemptions = /const KNOWN_WRONG_EXAMPLES = \[([\s\S]*?)\];/.exec(script)?.[1];
  expect(exemptions).toBeDefined();
  expect(exemptions).not.toContain('sdk.promotion.');
});

it('allows only read-only GETs in the manual promotion checks', () => {
  const script = read('scripts/validate-promotion-all-methods.ts');
  const path = 'src/modules/promotion/index.ts';
  const source = ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest);
  const promotion = source.statements
    .filter(ts.isClassDeclaration)
    .find((c) => c.name?.text === 'PromotionModule');
  const methods = promotion!.members.filter(ts.isMethodDeclaration);
  const checks = [...script.matchAll(/await check\(\s*'(\w+)'/g)].map((match) => match[1]);
  const calls = [...script.matchAll(/promotion\.(\w+)\(/g)].map((match) => match[1]);
  const structural = /const structuralMethods = \[([\s\S]*?)\]/.exec(script)?.[1] ?? '';
  const names = [...structural.matchAll(/'(\w+)'/g)].map((match) => match[1]);
  expect(calls).toEqual(checks);
  expect([...checks, ...names].sort()).toEqual(methods.map((m) => m.name.getText(source)).sort());
  for (const method of methods) {
    const name = method.name.getText(source);
    if (!calls.includes(name)) continue;
    expect(['getAdvDelete', 'getAdvStop', 'startCampaign', 'pauseCampaign']).not.toContain(name);
    const transports: string[] = [];
    function visit(node: ts.Node) {
      if (ts.isCallExpression(node)) {
        const callee = node.expression.getText(source);
        if (callee.startsWith('this.client.')) transports.push(callee);
      }
      ts.forEachChild(node, visit);
    }
    visit(method);
    expect(transports, name).toEqual(['this.client.get']);
  }
});

it('restricts both fullstats checks to eligible campaign IDs', () => {
  const script = read('scripts/validate-promotion-all-methods.ts').replace(/\s+/g, ' ');
  expect(script).toContain('const fullstatsStatuses = [7, 9, 11]');
  expect(script).toContain("getAdvertsV3({ statuses: fullstatsStatuses.join(',')");
  expect(script).toContain(
    'const advertIds = adverts .filter((advert) => fullstatsStatuses.includes(advert.status)) .slice(0, 5) .map((advert) => advert.advertId)'
  );
  expect(script).toContain(
    "advertIds.length ? () => promotion.getAdvFullstats({ ids: advertIds.join(',')"
  );
  expect(script).toContain('advertIds.length ? () => promotion.getAdvV4Fullstats({ advertIds,');
});

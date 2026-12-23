import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import ts from 'typescript';
import { expect, it } from 'vitest';

it('keeps request options out of inline module write bodies', () => {
  const root = resolve('src/modules');
  const verbs = new Set(['delete', 'patch', 'post', 'put']);
  const optionKeys = new Set(['rateLimitKey', 'params', 'headers']);
  const violations: string[] = [];
  let inspected = 0;

  for (const file of ts.sys.readDirectory(root, ['.ts'])) {
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest);
    function visit(node: ts.Node): void {
      ts.forEachChild(node, visit);
      if (
        !ts.isCallExpression(node) ||
        !ts.isPropertyAccessExpression(node.expression) ||
        !verbs.has(node.expression.name.text) ||
        node.expression.expression.getText(source) !== 'this.client'
      ) {
        return;
      }

      inspected++;
      const body = node.arguments[1];
      if (node.arguments.length < 2 || !ts.isObjectLiteralExpression(body)) return;
      for (const { name } of body.properties) {
        if (!name || !(ts.isIdentifier(name) || ts.isStringLiteral(name))) continue;
        if (!optionKeys.has(name.text)) continue;
        const { line } = source.getLineAndCharacterOfPosition(name.getStart(source));
        violations.push(`${relative(root, file)}:${line + 1} has ${name.text} in the body`);
      }
    }
    visit(source);
  }

  expect(inspected).toBeGreaterThan(0);
  expect(violations).toEqual([]);
});

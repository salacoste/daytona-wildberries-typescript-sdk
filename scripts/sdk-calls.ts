import ts from 'typescript';

/** @since task-312 */
interface SdkCall {
  module: string;
  method: string;
  line: number;
  node: ts.CallExpression;
}

/**
 * Parse each fragment independently. TypeScript recovers partial syntax in examples.
 * @since task-312
 */
export function sdkCalls(code: string, language = 'typescript'): SdkCall[] {
  const snippet = ts.createSourceFile(
    /x$/i.test(language) ? 'snippet.tsx' : 'snippet.ts',
    code,
    ts.ScriptTarget.Latest,
    true // Parent nodes let the examples validator inspect promise handling.
  );
  const calls: SdkCall[] = [];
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
        calls.push({ module: module.name.text, method: method.name.text, line, node });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(snippet);
  return calls;
}

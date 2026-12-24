import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';

it('discovers public prototype methods and reports invalid calls without running examples', () => {
  const root = mkdtempSync(join(tmpdir(), 'validate-doc-examples-'));
  try {
    for (const dir of ['scripts', 'src', 'examples']) mkdirSync(join(root, dir));
    const script = 'scripts/validate-doc-examples.ts';
    copyFileSync(script, join(root, script));
    writeFileSync(
      join(root, 'src/index.ts'),
      `class Promotion {
        getAdvBalance() { throw new Error('must never run'); }
        _hidden() {}
        get amount() { return 1; }
      }
      export class WildberriesSDK { promotion = new Promotion(); }`
    );
    const example = join(root, 'examples/promotion-campaign-automation.ts');
    const cli = createRequire(import.meta.url).resolve('tsx/cli');
    const run = () => spawnSync(process.execPath, [cli, script], { cwd: root, encoding: 'utf8' });
    writeFileSync(example, 'sdk.promotion.getAdvBalance();');
    const valid = run();
    expect(valid.status).toBe(0);
    expect(valid.stdout).toContain('Line 1: SDK method call should be awaited');

    writeFileSync(
      example,
      '/* ignore\nthis */\nawait sdk.promotion._hidden();\nawait sdk.promotion.amount();'
    );
    const invalid = run();
    expect(invalid.status).toBe(1);
    expect(invalid.stdout).toContain('Line 3: Invalid method: "sdk.promotion._hidden()"');
    expect(invalid.stdout).toContain('Line 4: Invalid method: "sdk.promotion.amount()"');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

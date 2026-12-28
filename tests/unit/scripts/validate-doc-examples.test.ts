import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { expect, it } from 'vitest';

it('checks SDK methods and promise handling without running examples', () => {
  // Resolve the project's TypeScript without exposing fixtures to the docs scan.
  const root = mkdtempSync(resolve('.validate-doc-examples-'));
  try {
    for (const dir of ['scripts', 'src', 'examples']) mkdirSync(join(root, dir));
    const script = 'scripts/validate-doc-examples.ts';
    copyFileSync(script, join(root, script));
    copyFileSync('scripts/sdk-calls.ts', join(root, 'scripts/sdk-calls.ts'));
    writeFileSync(
      join(root, 'src/index.ts'),
      `class Promotion {
        getAdvBalance() { throw new Error('must never run'); }
        _hidden() {}
        get amount() { return 1; }
      }
      class OrdersDBS {
        confirmBulk() {}
        deliverBulk() {}
      }
      export class WildberriesSDK {
        promotion = new Promotion();
        ordersDBS = new OrdersDBS();
      }`
    );
    const example = join(root, 'examples/promotion-campaign-automation.ts');
    const cli = createRequire(import.meta.url).resolve('tsx/cli');
    const run = () => spawnSync(process.execPath, [cli, script], { cwd: root, encoding: 'utf8' });
    writeFileSync(
      example,
      [
        'await Promise.all([',
        '  sdk.promotion.getAdvBalance(),',
        '  sdk.promotion.getAdvBalance(),',
        ']);',
        'await waitForReportTask(id, () =>',
        '  sdk.promotion.getAdvBalance()',
        ');',
        'console.log("Try sdk.promotion.getAdvBalance()");',
        'sdk.promotion.getAdvBalance().then(log);',
        'await sdk.promotion.getAdvBalance(); sdk.promotion.getAdvBalance();',
        'Promise.all([sdk.promotion.getAdvBalance()]);',
        'items.map(() => { sdk.promotion.getAdvBalance(); });',
        'sdk.promotion.getAdvBalance();',
        'console.log(`Try sdk.promotion.missing() ${sdk.promotion.getAdvBalance()}`);',
      ].join('\n')
    );
    for (const dir of ['docs/guides', 'docs/ru/guides']) {
      mkdirSync(join(root, dir), { recursive: true });
      writeFileSync(
        join(root, dir, 'orders-dbs-getting-started.md'),
        [
          '```typescript',
          'async function confirmReviewed() {',
          '  return sdk.ordersDBS.confirmBulk();',
          '}',
          'async function recordDelivery() {',
          '  return sdk.ordersDBS.deliverBulk();',
          '}',
          '```',
        ].join('\n')
      );
    }
    const valid = run();
    expect(valid.status).toBe(0);
    expect(valid.stdout).toMatch(/Files validated:.* 3\/\d+/);
    expect(valid.stdout.match(/Line \d+: SDK method call should be awaited/g)).toEqual([
      'Line 10: SDK method call should be awaited',
      'Line 11: SDK method call should be awaited',
      'Line 12: SDK method call should be awaited',
      'Line 13: SDK method call should be awaited',
      'Line 14: SDK method call should be awaited',
    ]);

    // A fence whose first line is the historical marker is skipped; an unmarked one is not.
    const historical = join(root, 'docs/guides/orders-dbs-getting-started.md');
    const original = readFileSync(historical, 'utf8');
    const fence = (first: string[]) =>
      ['```typescript', ...first, 'await sdk.promotion.removedMethod();', '```'].join('\n');
    writeFileSync(historical, fence(['// sdk-call-check: historical']));
    expect(run().status).toBe(0);
    writeFileSync(historical, fence([]));
    expect(run().stdout).toContain('Invalid method: "sdk.promotion.removedMethod()"');
    writeFileSync(historical, original);

    writeFileSync(
      example,
      [
        '/* ignore',
        'this */',
        'await sdk.promotion._hidden();',
        'await sdk.promotion.amount();',
        'await Promise.all([sdk.promotion.missing()]);',
      ].join('\n')
    );
    const invalid = run();
    expect(invalid.status).toBe(1);
    expect(invalid.stdout).toContain('Line 3: Invalid method: "sdk.promotion._hidden()"');
    expect(invalid.stdout).toContain('Line 4: Invalid method: "sdk.promotion.amount()"');
    expect(invalid.stdout).toContain('Line 5: Invalid method: "sdk.promotion.missing()"');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

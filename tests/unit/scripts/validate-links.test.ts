import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const script = fileURLToPath(new URL('../../../scripts/validate-links.js', import.meta.url));
let root: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'validate-links-'));
  mkdirSync(join(root, 'docs/.vitepress'), { recursive: true });
  writeFileSync(join(root, 'docs/.vitepress/config.ts'), 'export default {}');
  // Exercise the offline boundary independently of the repository's URL exclusions.
  writeFileSync(join(root, '.markdown-link-check.json'), '{"ignorePatterns":[]}');
  writeFileSync(
    join(root, 'deny-network.cjs'),
    `const deny = () => { console.error('Network attempted'); process.exit(90); };
     require('node:net').Socket.prototype.connect = deny;
     require('node:dns').lookup = deny;
     globalThis.fetch = deny;`
  );
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

function validate(source: string) {
  writeFileSync(join(root, 'docs/index.md'), source);
  const result = spawnSync(process.execPath, ['--require', './deny-network.cjs', script], {
    cwd: root,
    encoding: 'utf8',
    env: {},
    timeout: 10000,
  });
  expect(result.error).toBeUndefined();
  expect(result.stderr).not.toContain('Network attempted');
  return result;
}

describe('offline link validation', () => {
  it('skips remote URLs and local task records while resolving relative targets', () => {
    mkdirSync(join(root, 'backlog'));
    writeFileSync(join(root, 'backlog/task.md'), '[bad](missing.png)');
    writeFileSync(join(root, 'docs/asset.png'), '');
    const result = validate(
      [
        '[local](asset.png)',
        '[remote](https://remote.invalid/path)',
        '[mixed case](HtTp://remote.invalid/path)',
        '![image](//remote.invalid/image.png)',
        '[mail](mailto:test@remote.invalid)',
      ].join('\n')
    );
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain('Files checked: 1/1');
    expect(result.stdout).toContain('Total links: 1');
  });

  it('fails and reports a missing local target once', () => {
    const result = validate('[bad](missing.png)');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('missing.png');
    expect(result.stdout).toContain('Broken links: 1');
  });

  it('fails for a dangling site anchor even when the target exists', () => {
    writeFileSync(join(root, 'docs/target.md'), '# Present');
    const result = validate('[ok](target.md#present) [bad](target.md#absent)');
    expect(result.status).toBe(1);
    expect(result.stdout).toContain('Broken links: 0');
    expect(result.stdout).toContain('Anchor links checked: 2');
    expect(result.stdout).toContain('Dangling anchors: 1');
    expect(result.stdout).toContain('target.md#absent');
  });

  it('fails on a checker error with no broken link result', () => {
    writeFileSync(join(root, '.markdown-link-check.json'), '{"ignorePatterns":[{"pattern":"["}]}');
    const result = validate('[local](asset.png)');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Could not check');
    expect(result.stdout).toContain('Files checked: 0/1');
    expect(result.stdout).toContain('Broken links: 0');
  });
});

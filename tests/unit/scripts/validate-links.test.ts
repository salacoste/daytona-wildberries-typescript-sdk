import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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
  copyFileSync('.markdown-link-check.json', join(root, '.markdown-link-check.json'));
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
    writeFileSync(join(root, '.markdown-link-check.json'), '{"ignorePatterns":[]}');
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

  it('checks repository files with the real config and reports each broken destination', () => {
    mkdirSync(join(root, 'scripts'));
    mkdirSync(join(root, '.github/workflows'), { recursive: true });
    writeFileSync(join(root, '.github/workflows/main.yml'), '');
    writeFileSync(join(root, 'scripts/процент #%.md'), '');
    writeFileSync(join(root, 'guide.md'), '');
    const file = join(root, 'scripts/README.md');
    writeFileSync(
      file,
      [
        '[workflow](../.github/workflows/main.yml)',
        '[encoded](./процент%20%23%25.md?raw=1#heading)',
        '[guide](../guide.md)',
        '[template]({{BASEURL}}/guide.md)',
        '[placeholder](...)',
        '[remote](//remote.invalid/guide.md)',
        '[local task](../backlog/task.md)',
      ].join('\n')
    );
    const valid = validate('');
    expect(valid.status, valid.stderr).toBe(0);
    expect(valid.stdout).toContain('Local targets checked: 3\n');

    writeFileSync(
      file,
      [
        '[workflow](../.github/workflows/missing.yml)',
        '[local](./missing.md)',
        '[parent](../absent.md#fragment)',
        '[script](missing.ts)',
        '[disk HTML](../guide.html)',
        '[previously ignored](../docs/faq.md)',
        '[encoded filename](./%7Bmissing%7D.md)',
        '[directory](missing/)',
      ].join('\n')
    );
    const missing = validate('');
    expect(missing.status).toBe(1);
    expect(missing.stdout).toContain('Broken links: 8\n');
    expect(missing.stderr).toContain('scripts/README.md: ../.github/workflows/missing.yml');
    expect(missing.stderr).toContain('scripts/README.md: ./missing.md');
    expect(missing.stderr).toContain('scripts/README.md: ../absent.md#fragment');
  });

  it('resolves site routes, public assets, the API build template and repository rewrites', () => {
    for (const dir of ['docs/guides', 'docs/api-templates', 'docs/public', 'examples', 'src']) {
      mkdirSync(join(root, dir));
    }
    for (const file of [
      'docs/guides/index.md',
      'docs/api-templates/index.md',
      'docs/public/icon.svg',
      'examples/demo.ts',
      'src/demo.ts',
      'README.md',
      'CHANGELOG.md',
    ]) {
      writeFileSync(join(root, file), '');
    }
    writeFileSync(join(root, 'docs/guides/setup.md'), '# Setup');
    const result = validate(
      [
        '[root](/)',
        '[index](/guides/)',
        '[clean route](/guides/setup)',
        '[html](./guides/setup.html?print=1#setup)',
        '[API](/api/)',
        '![icon](/icon.svg)',
        '[example](/examples/demo.ts)',
        '[source](../../src/demo.ts#L1)',
        '[log](/CHANGELOG#changes)',
        '[readme](README.md)',
        '[external rewrite](/openapi/products)',
      ].join('\n')
    );
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain('Local targets checked: 10\n');
    expect(result.stdout).toContain('Anchor links checked: 1 ');
  });

  it('requires exact site route casing even on case-insensitive filesystems', () => {
    mkdirSync(join(root, 'docs/api/classes'), { recursive: true });
    writeFileSync(join(root, 'docs/api/classes/OrdersFbsModule.md'), '# OrdersFbsModule');
    const result = validate(
      [
        '[class](/api/classes/OrdersFbsModule)',
        '[wrong route](/api/classes/OrdersFBSModule)',
        '[wrong file](./api/classes/OrdersFBSModule.md)',
        '[wrong HTML](./api/classes/OrdersFBSModule.html)',
      ].join('\n')
    );
    expect(result.status).toBe(1);
    expect(result.stdout).toContain('Local targets checked: 4\n');
    expect(result.stdout).toContain('Broken links: 3\n');
    expect(result.stderr).toContain('docs/index.md: /api/classes/OrdersFBSModule');
    expect(result.stderr).toContain('docs/index.md: ./api/classes/OrdersFBSModule.md');
    expect(result.stderr).toContain('docs/index.md: ./api/classes/OrdersFBSModule.html');
  });

  it('rejects empty site directories, excluded pages and missing rewritten targets', () => {
    mkdirSync(join(root, 'docs/empty'));
    mkdirSync(join(root, 'docs/examples'));
    writeFileSync(join(root, 'docs/examples/sample.md'), '');
    writeFileSync(join(root, 'docs/brief.md'), '');
    writeFileSync(
      join(root, 'docs/.vitepress/config.ts'),
      "export default { srcExclude: ['brief.md'] }"
    );
    const result = validate(
      [
        '[empty](/empty/)',
        '[excluded](brief.md)',
        '[missing](/guides/absent.html)',
        '[missing template](/api/)',
        '[missing source](/src/absent.ts)',
        '[rewritten](../examples/sample.md)',
      ].join('\n')
    );
    expect(result.status).toBe(1);
    expect(result.stdout).toContain('Broken links: 6\n');
    expect(result.stderr).toContain(
      'docs/index.md: ../examples/sample.md → missing examples/sample.md'
    );
    expect(result.stderr).toContain('docs/index.md: /guides/absent.html');
  });

  it('reports the historical tracker separately while checking other excluded sources', () => {
    writeFileSync(
      join(root, 'docs/.vitepress/config.ts'),
      "export default { srcExclude: ['stories/**', 'qa/**'] }"
    );
    for (const dir of ['stories', 'qa']) {
      mkdirSync(join(root, 'docs', dir));
      writeFileSync(join(root, 'docs', dir, 'notes.md'), '[bad](./missing.md)');
    }
    const result = validate('');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Historical reference: docs/stories/notes.md: ./missing.md');
    expect(result.stderr).toContain('✖ docs/qa/notes.md: ./missing.md');
    expect(result.stdout).toContain('Historical references (advisory): 1 missing of 1');
    expect(result.stdout).toContain('Broken links: 1\n');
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

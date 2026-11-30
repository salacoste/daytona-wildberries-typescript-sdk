import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import * as nodeModule from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const cli = fileURLToPath(new URL('../../tools/generate-sdk.ts', import.meta.url));
const resolve = nodeModule.createRequire(import.meta.url).resolve;
const tsxLoader =
  typeof nodeModule.register === 'function'
    ? ['--import', resolve('tsx')]
    : ['--loader', resolve('tsx/esm')];
const specDirectory = 'wildberries_api_doc';
const moduleSpecs = [
  '01-general',
  '02-products',
  '03-orders-fbs',
  '04-orders-dbs',
  '06-in-store-pickup',
  '07-orders-fbw',
  '08-promotion',
  '09-communications',
  '10-tariffs',
  '11-analytics',
  '12-reports',
  '13-finances',
];

describe('SDK generator CLI', () => {
  let workingDirectory: string;
  let tempDirectory: string;

  function write(relativePath: string, contents: string): void {
    const targetPath = join(workingDirectory, relativePath);
    mkdirSync(dirname(targetPath), { recursive: true });
    writeFileSync(targetPath, contents);
  }

  function writeSpec(relativePath: string, moduleName: string): void {
    write(
      relativePath,
      `openapi: 3.0.1
info:
  title: Test API
  version: "1.0.0"
  x-file-name: ${moduleName}
paths:
  /sample:
    get:
      operationId: getSample
      responses:
        '200':
          description: OK
components:
  schemas:
    Example:
      type: object
      properties:
        value:
          type: string
`
    );
  }

  function writeDefaultSpecs(): void {
    for (const file of moduleSpecs) writeSpec(`${specDirectory}/${file}.yaml`, file.slice(3));
    write(
      `${specDirectory}/99-supplemental.yaml`,
      `openapi: 3.0.1
info:
  title: Supplemental API
  version: "1.0.0"
paths:
  /sample:
    get:
      responses:
        '200':
          description: OK
`
    );
    writeSpec(`${specDirectory}/11-analytics.v2-deprecated.yaml`, 'analytics');
  }

  function run(...args: string[]) {
    const result = spawnSync(process.execPath, [...tsxLoader, cli, ...args], {
      cwd: workingDirectory,
      encoding: 'utf8',
      env: {
        ...process.env,
        npm_config_offline: 'true',
        TMPDIR: tempDirectory,
      },
      timeout: 25_000,
    });
    if (result.error) throw result.error;
    return result;
  }

  function pathExists(path: string): boolean {
    return existsSync(join(workingDirectory, path));
  }

  function read(path: string): string {
    return readFileSync(join(workingDirectory, path), 'utf8');
  }

  beforeEach(() => {
    const fixtureRoot = process.platform === 'win32' ? tmpdir() : '/tmp';
    workingDirectory = mkdtempSync(join(fixtureRoot, 'sdk-generate-cli-'));
    tempDirectory = join(workingDirectory, 'tmp');
    mkdirSync(tempDirectory);
  });

  afterEach(() => {
    try {
      expect(
        readdirSync(tempDirectory).filter((file) => file.startsWith('wb-sdk-generate-'))
      ).toEqual([]);
    } finally {
      rmSync(workingDirectory, { recursive: true, force: true });
    }
  });

  it('generates every default input without replacing Analytics with the archived spec', () => {
    writeDefaultSpecs();

    const result = run();

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('from 13/13 files');
    for (const file of moduleSpecs) {
      const moduleName = file.slice(3);
      expect(read(`src/types/${moduleName}.types.ts`)).toContain(`/${file}.yaml`);
      expect(pathExists(`src/modules/${moduleName}/index.ts`)).toBe(true);
      expect(pathExists(`src/config/${moduleName}-rate-limits.ts`)).toBe(true);
    }
    expect(pathExists('src/modules/1_0_0/index.ts')).toBe(true);
    expect(pathExists('src/config/1_0_0-rate-limits.ts')).toBe(true);

    write('src/modules/manual/index.ts', '// maintained module');
    expect(run('--check').status).toBe(0);
    expect(read('src/modules/manual/index.ts')).toBe('// maintained module');
  });

  it('generates only types for the default schema inputs', () => {
    writeDefaultSpecs();
    write('src/modules/general/index.ts', '// existing module');
    write('src/config/general-rate-limits.ts', '// existing limits');

    const result = run('--types-only');

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('from 12/12 files');
    expect(read('src/types/analytics.types.ts')).toContain('/11-analytics.yaml');
    expect(pathExists('src/types/finances.types.ts')).toBe(true);
    expect(read('src/modules/general/index.ts')).toBe('// existing module');
    expect(read('src/config/general-rate-limits.ts')).toBe('// existing limits');
    expect(pathExists('src/modules/analytics/index.ts')).toBe(false);
  });

  it('keeps explicit YAML paths as inputs and accepts a path with --types-only', () => {
    writeSpec('custom.yaml', 'custom');
    writeSpec('other.yaml', 'other');

    const full = run('custom.yaml');
    expect(full.status).toBe(0);
    expect(pathExists('src/types/custom.types.ts')).toBe(true);
    expect(pathExists('src/modules/custom/index.ts')).toBe(true);
    expect(pathExists('src/config/custom-rate-limits.ts')).toBe(true);
    expect(pathExists('src/types/other.types.ts')).toBe(false);

    const types = run('other.yaml', '--types-only');
    expect(types.status).toBe(0);
    expect(pathExists('src/types/other.types.ts')).toBe(true);
    expect(pathExists('src/modules/other/index.ts')).toBe(false);
  });

  it('returns a nonzero status with the offending argument for an unknown option', () => {
    writeSpec('custom.yaml', 'custom');

    const result = run('custom.yaml', '--unknown');

    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/Unknown option.+--unknown/);
    expect(pathExists('src')).toBe(false);
  });

  it('rejects a positional argument that is not a YAML path', () => {
    const result = run('unexpected');

    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/unexpected.+Expected a .yaml or .yml path/);
  });

  it.each([
    ['missing.yaml', /ENOENT/],
    ['malformed.yaml', /unexpected end|end of the stream/i],
    ['empty.yaml', /no types or operations/i],
  ])('fails with the filename and cause for %s even alongside a valid input', (file, cause) => {
    writeSpec('valid.yaml', 'valid');
    write('malformed.yaml', 'openapi: [');
    write('empty.yaml', 'openapi: 3.0.1\ninfo: { title: Empty, version: "1.0.0" }\npaths: {}\n');

    const result = run('valid.yaml', file);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(file);
    expect(result.stderr).toMatch(cause);
    expect(pathExists('src')).toBe(false);
  });

  it('rejects a second source for the same module', () => {
    writeSpec('first.yaml', 'shared');
    writeSpec('second.yaml', 'shared');

    const result = run('first.yaml', 'second.yaml');

    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/second.yaml.+already generated from first.yaml/);
    expect(pathExists('src')).toBe(false);
  });

  it('checks a matching snapshot and reports changed and missing files without writing them', () => {
    writeSpec('custom.yaml', 'custom');

    const generation = run('custom.yaml');
    expect(generation.status).toBe(0);
    const typesPath = join('src', 'types', 'custom.types.ts');
    const modulePath = join('src', 'modules', 'custom', 'index.ts');
    const limitsPath = join('src', 'config', 'custom-rate-limits.ts');
    const originalTypes = read(typesPath);

    const clean = run('--check', 'custom.yaml');
    expect(clean.status).toBe(0);
    expect(clean.stdout).toContain('Generated files match');
    expect(read(typesPath)).toBe(originalTypes);

    write(typesPath, '// local content');
    rmSync(join(workingDirectory, modulePath));

    const drift = run('--check', 'custom.yaml');
    expect(drift.status).toBe(1);
    expect(drift.stderr).toContain(`changed: ${typesPath}`);
    expect(drift.stderr).toContain(`missing: ${modulePath}`);
    expect(drift.stderr).not.toContain(limitsPath);
    expect(read(typesPath)).toBe('// local content');
    expect(pathExists(modulePath)).toBe(false);

    write(typesPath, originalTypes);
    expect(run('--check', '--types-only', 'custom.yaml').status).toBe(0);
    expect(pathExists(modulePath)).toBe(false);
  });

  it('produces byte-identical types on separate runs', () => {
    writeSpec('custom.yaml', 'custom');

    expect(run('custom.yaml').status).toBe(0);
    const typesPath = 'src/types/custom.types.ts';
    const firstRun = read(typesPath);

    expect(run('custom.yaml').status).toBe(0);
    expect(read(typesPath)).toBe(firstRun);
  });
});

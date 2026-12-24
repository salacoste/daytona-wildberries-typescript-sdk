import { spawnSync } from 'node:child_process';
import {
  existsSync,
  linkSync,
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
import { generateFromSwagger } from '../../tools/generate-sdk.js';

const cli = fileURLToPath(new URL('../../tools/generate-sdk.ts', import.meta.url));
const resolve = nodeModule.createRequire(import.meta.url).resolve;
const tsxLoader =
  typeof nodeModule.register === 'function'
    ? ['--import', resolve('tsx')]
    : ['--loader', resolve('tsx/esm')];
const specDirectory = 'wildberries_api_doc';
const typesPath = join('src', 'types', 'custom.types.ts');
const modulePath = join('src', 'modules', 'custom', 'index.ts');
const limitsPath = join('src', 'config', 'custom-rate-limits.ts');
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
const schemaInputs = moduleSpecs.map((file) => `${specDirectory}/${file}.yaml`);
const moduleInputs = moduleSpecs
  .concat('99-supplemental')
  .map((file) => `${specDirectory}/${file}.yaml`);

describe('SDK generator CLI', () => {
  let workingDirectory: string;
  let tempDirectory: string;

  function write(relativePath: string, contents: string | Buffer): void {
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

  function readBytes(path: string): Buffer {
    return readFileSync(join(workingDirectory, path));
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

  function manualPaths(name: string) {
    return [
      join('src', 'types', name + '.types.ts'),
      join('src', 'modules', name, 'index.ts'),
      join('src', 'config', name + '-rate-limits.ts'),
    ];
  }

  const defaultPaths = [
    ...moduleSpecs.flatMap((file) => manualPaths(file.slice(3))),
    ...manualPaths('1_0_0').slice(1),
  ];

  it('accounts for every checked-in generator target, including non-default SDK sources', () => {
    const specs = readdirSync(specDirectory).filter((file) => /\.ya?ml$/i.test(file));
    expect(specs.sort()).toEqual(
      [...moduleSpecs, '99-supplemental', '11-analytics.v2-deprecated']
        .map((name) => name + '.yaml')
        .sort()
    );
    const expected = [
      ...defaultPaths,
      ...manualPaths('user-management'),
      ...manualPaths('returns').slice(0, 2),
      manualPaths('sandbox-dbs')[2],
    ];
    const actual = [
      ...readdirSync('src/modules', { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && existsSync(manualPaths(entry.name)[1]))
        .map((entry) => manualPaths(entry.name)[1]),
      ...readdirSync('src/types')
        .filter((f) => f.endsWith('.types.ts'))
        .map((f) => join('src/types', f)),
      ...readdirSync('src/config')
        .filter((f) => f.endsWith('-rate-limits.ts'))
        .map((f) => join('src/config', f)),
    ];
    expect(actual.sort()).toEqual(expected.sort());
    for (const path of expected) {
      expect(readFileSync(path, 'utf8').slice(0, 1500), path).not.toMatch(
        /DO NOT EDIT MANUALLY|@generated/
      );
    }
  });

  it('stages all defaults and checks protected paths without comparing their contents', () => {
    writeDefaultSpecs();
    for (const path of defaultPaths) write(path, '// maintained');
    const cases: [string[], number][] = [
      [[], 38],
      [['--check'], 38],
      [['--types-only', '--check'], 12],
      [[moduleInputs[0]], 3],
    ];
    for (const [args, count] of cases) {
      const result = run(...args);
      expect(result.status, result.stderr).toBe(0);
      expect(result.stdout).toContain(`${count} protected, 0 generated`);
      if (args.includes('--check')) {
        expect(result.stdout).toContain('No generator-owned files to compare.');
      }
      expect(result.stdout).not.toContain('Generated files match');
      expect(result.stderr).not.toContain('changed:');
    }
    const audit = run('--audit', '--verbose');
    expect(audit.status).toBe(1);
    expect(audit.stderr).toContain('38 changed');
    expect(defaultPaths.map(read)).toEqual(defaultPaths.map(() => '// maintained'));
  });

  it('fails closed when a default input changes module or stops emitting an expected output', () => {
    writeDefaultSpecs();
    for (const path of defaultPaths) write(path, '// maintained');
    writeSpec(schemaInputs[0], 'other');
    expect(run('--check').status).toBe(1);
    writeSpec(schemaInputs[0], 'general');
    write(schemaInputs[0], read(schemaInputs[0]).split('components:')[0]);
    expect(run('--check').status).toBe(1);
  });

  it('rejects unknown default inputs and output targets without touching them', () => {
    writeDefaultSpecs();
    for (const path of defaultPaths) write(path, '// maintained');
    for (const path of [
      join(specDirectory, 'new.yml'),
      ...manualPaths('new'),
      manualPaths('1_0_0')[0],
    ]) {
      write(path, '// unclassified');
      const result = run('--check');
      expect(result.status, path).toBe(1);
      expect(result.stderr).toContain(`Unclassified generator path: ${path}`);
      expect(read(path)).toBe('// unclassified');
      rmSync(join(workingDirectory, path));
    }

    const missing = defaultPaths[0];
    rmSync(join(workingDirectory, missing));
    const result = run('--check');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(`missing: ${missing}`);
    expect(pathExists(missing)).toBe(false);
  });

  it('compares a fixed generated fixture alongside a protected target without applying drift', () => {
    writeSpec('custom.yaml', 'custom');
    writeSpec('general.yaml', 'general');
    const manual = manualPaths('general')[0];
    write(manual, '// maintained');
    // Keep this independent of the generator so a changed emitter also fails CI.
    const fixture = `/**
 * Auto-generated TypeScript types for custom module
 * Generated from: wildberries_api_doc/custom.yaml
 *
 * DO NOT EDIT MANUALLY - Changes will be overwritten on next generation
 */

export interface Example {
  value?: string;
}`;
    write(typesPath, fixture);
    const check = () => run('--check', '--types-only', 'general.yaml', 'custom.yaml');
    const clean = check();
    expect(clean.status, clean.stderr).toBe(0);
    expect(clean.stdout).toContain('1 protected, 1 generated');
    expect(clean.stdout).toContain('Generated files match');

    write('custom.yaml', read('custom.yaml').replace('type: string', 'type: number'));
    const drift = check();
    expect(drift.status).toBe(1);
    expect(drift.stderr).toContain(`changed: ${typesPath}`);
    expect(read(typesPath)).toBe(fixture);
    rmSync(join(workingDirectory, typesPath));
    const missing = check();
    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain(`missing: ${typesPath}`);
    expect(pathExists(typesPath)).toBe(false);
    expect(read(manual)).toBe('// maintained');
  });

  it.each([
    ...moduleSpecs.map((f) => f.slice(3)),
    '1_0_0',
    'user-management',
    'returns',
    'sandbox-dbs',
    'GENERAL',
  ])('blocks forced API writes for %s even through a renamed input', (name) => {
    writeSpec('alias.yaml', name);
    const result = generateFromSwagger(join(workingDirectory, 'alias.yaml'), {
      outputRoot: workingDirectory,
      force: true,
    });
    expect(result.types).toBeGreaterThan(0);
    expect(result.written).toBe(false);
    expect(result.protectedPaths).toEqual(manualPaths(name));
    expect(pathExists('src')).toBe(false);
  });

  it('protects obsolete and changed manual files and rejects mixed forced writes atomically', () => {
    writeSpec('alias.yml', 'general');
    writeSpec('custom.yaml', 'custom');
    for (const path of manualPaths('general')) write(path, '// maintained');
    expect(run('--force', '--types-only', 'alias.yml', '--skip-typecheck').status).toBe(1);
    write('alias.yml', read('alias.yml').split('components:')[0]);
    const forced = run('--force', 'custom.yaml', 'alias.yml', '--skip-typecheck');
    expect(forced.status).toBe(1);
    expect(forced.stderr).toMatch(/protected/i);
    expect(pathExists(typesPath)).toBe(false);
    for (const path of manualPaths('general')) expect(read(path)).toBe('// maintained');
    expect(run('--force', '--audit', 'alias.yml').status).toBe(2);
  });

  it('refuses to overwrite or delete unowned custom source even with force', () => {
    writeSpec('custom.yaml', 'custom');
    write(typesPath, '// maintained');
    const check = run('--check', '--types-only', 'custom.yaml');
    expect(check.status).toBe(1);
    expect(check.stderr).toContain(`conflicting: ${typesPath}`);
    for (const spec of [read('custom.yaml'), read('custom.yaml').split('components:')[0]]) {
      write('custom.yaml', spec);
      expect(run('--force', 'custom.yaml', '--skip-typecheck').status).toBe(1);
      expect(read(typesPath)).toBe('// maintained');
      expect(pathExists(modulePath)).toBe(false);
    }
  });

  it('reserves SDK names even under an old generator banner and checks the custom source name', () => {
    writeSpec('first.yaml', 'custom');
    expect(run('first.yaml', '--force', '--skip-typecheck').status).toBe(0);
    const original = read(typesPath);
    writeSpec('second.yaml', 'custom');
    expect(run('second.yaml', '--force', '--skip-typecheck').status).toBe(1);
    expect(read(typesPath)).toBe(original);
    const path = manualPaths('general')[0];
    const stale = original.replace('custom module', 'general module') + '// maintained';
    write(path, stale);
    writeSpec('first.yaml', 'general');
    const held = generateFromSwagger(join(workingDirectory, 'first.yaml'), {
      outputRoot: workingDirectory,
      typesOnly: true,
      force: true,
    });
    expect(held.written).toBe(false);
    expect(held.protectedPaths).toEqual([path]);
    expect(read(path)).toBe(stale);
  });

  it('rejects a custom target hard-linked to maintained source', () => {
    writeSpec('custom.yaml', 'custom');
    expect(run('--force', '--types-only', '--skip-typecheck', 'custom.yaml').status).toBe(0);
    const maintained = manualPaths('general')[0];
    linkSync(join(workingDirectory, typesPath), join(workingDirectory, maintained));
    write(maintained, read(typesPath) + '// maintained');
    const before = read(maintained);
    const result = run('--force', '--skip-typecheck', 'custom.yaml');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(`conflicting: ${typesPath}`);
    expect(read(maintained)).toBe(before);
    expect(pathExists(modulePath)).toBe(false);
  });

  it('rejects --force without explicit spec paths before processing any input', () => {
    writeDefaultSpecs();

    for (const args of [['--force'], ['--force', '--types-only']]) {
      const result = run(...args);
      expect(result.status).toBe(2);
      expect(result.stderr).toContain('--force requires explicit spec paths');
      expect(result.stderr).toContain('cannot replace protected SDK sources');
      expect(result.stdout).not.toContain('Generated');
      expect(pathExists('src')).toBe(false);
    }
  });

  it('keeps explicit YAML paths as inputs and accepts a path with --types-only', () => {
    writeSpec('custom.yaml', 'custom');
    writeSpec('other.yaml', 'other');

    const full = run('custom.yaml', '--force', '--skip-typecheck');
    expect(full.status).toBe(0);
    expect(pathExists('src/types/custom.types.ts')).toBe(true);
    expect(pathExists('src/modules/custom/index.ts')).toBe(true);
    expect(pathExists('src/config/custom-rate-limits.ts')).toBe(true);
    expect(pathExists('src/types/other.types.ts')).toBe(false);

    const types = run('other.yaml', '--types-only', '--force', '--skip-typecheck');
    expect(types.status).toBe(0);
    expect(pathExists('src/types/other.types.ts')).toBe(true);
    expect(pathExists('src/modules/other/index.ts')).toBe(false);
  });

  function writeTsconfig(files: string[]): void {
    write(
      'tsconfig.json',
      JSON.stringify({ compilerOptions: { strict: true, noEmit: true, skipLibCheck: true }, files })
    );
  }

  it('compiles distinct schema references in declarations, imports and method signatures', () => {
    write(
      'custom.yaml',
      `openapi: 3.0.1
info: { title: Custom, version: "1.0.0", x-file-name: custom }
servers: [{ url: 'https://example.invalid' }]
paths:
  /sample/{id}:
    post:
      parameters:
        - { name: id, in: path, required: true, schema: { $ref: '#/components/schemas/response400' } }
        - { name: kind, in: query, schema: { $ref: '#/components/schemas/Type' } }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: array
              items:
                oneOf:
                  - { $ref: '#/components/schemas/400Response' }
                  - { $ref: '#/components/schemas/response400' }
      responses:
        '206':
          description: OK
          content:
            application/json:
              schema:
                type: array
                items:
                  anyOf:
                    - { $ref: '#/components/schemas/Status' }
                    - { $ref: '#/components/schemas/a@b' }
components:
  schemas:
    response400:
      type: object
      properties:
        nested: { $ref: '#/components/schemas/400Response' }
    400Response: { type: object, properties: { first: { type: string } } }
    Type: { type: string }
    Status: { type: number }
    a@b: { type: boolean }
    Alias: { $ref: '#/components/schemas/response400' }
    Dictionary: { type: object, additionalProperties: { $ref: '#/components/schemas/response400' } }
    Unused: { type: string }
`
    );
    write(
      'src/client/base-client.ts',
      'export declare class BaseClient { post<T>(...args: unknown[]): Promise<T> }'
    );
    write(
      'tsconfig.json',
      JSON.stringify({
        compilerOptions: { strict: true, noEmit: true, target: 'ES2020' },
        files: [modulePath, typesPath],
      })
    );

    const result = run('custom.yaml', '--force');
    expect(result.status, result.stdout + result.stderr).toBe(0);
    expect(result.stderr).toContain(
      'Schema name collision: "response400" maps to Response400, using Response4002'
    );
    const types = read(typesPath);
    expect(types).toContain('interface Response4002 {\n  nested?: Response400;');
    expect(types).toContain('type Alias = Response4002;');
    expect(types).toContain('type Dictionary = Record<string, Response4002>;');
    const code = read(modulePath);
    expect(code).toContain('import type { A_b, Response400, Response4002, Status, Type }');
    expect(code).toContain(
      'id: Response4002, data: (Response400 | Response4002)[], options?: { kind?: Type }'
    );
    expect(code).toContain('Promise<(Status | A_b)[]>');
    expect(code).toContain('this.client.post<(Status | A_b)[]>');
  });

  it('type-checks the checkout after --force applies changes and passes when it compiles', () => {
    writeSpec('custom.yaml', 'custom');
    writeTsconfig([typesPath]);

    const result = run('custom.yaml', '--force');

    expect(result.status).toBe(0);
    expect(result.stdout).toContain('passes the TypeScript type-check');
  });

  it('exits with status 1 when the checkout fails the type-check after --force', () => {
    writeSpec('custom.yaml', 'custom');
    write('broken.ts', 'export const broken: number = "not a number";\n');
    writeTsconfig([typesPath, 'broken.ts']);

    const result = run('custom.yaml', '--force');

    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/broken\.ts\(1,\d+\): error TS2322/);
    expect(result.stderr).toContain(
      'Generated files are written, but the TypeScript type-check failed'
    );
    expect(read(typesPath)).toContain('export interface Example');
  });

  it('fails when the checkout has no tsconfig.json to type-check with', () => {
    writeSpec('custom.yaml', 'custom');

    const result = run('custom.yaml', '--force');

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('No tsconfig.json found');
    expect(pathExists(typesPath)).toBe(true);
  });

  it('skips the type-check with --skip-typecheck and when --force changes nothing', () => {
    writeSpec('custom.yaml', 'custom');
    const skipped = run('custom.yaml', '--force', '--skip-typecheck');
    expect(skipped.status).toBe(0);
    expect(skipped.stdout).not.toContain('Type-checking');

    const unchanged = run('custom.yaml', '--force');
    expect(unchanged.status).toBe(0);
    expect(unchanged.stdout).not.toContain('Type-checking');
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

    const result = run('valid.yaml', file, '--force');

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(file);
    expect(result.stderr).toMatch(cause);
    expect(pathExists('src')).toBe(false);
  });

  it('rejects a second source for the same module', () => {
    writeSpec('first.yaml', 'shared');
    writeSpec('second.yaml', 'shared');

    const result = run('first.yaml', 'second.yaml', '--force');

    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/second.yaml.+already generated from first.yaml/);
    expect(pathExists('src')).toBe(false);
  });

  it('checks a matching snapshot and reports changed and missing files without writing them', () => {
    writeSpec('custom.yaml', 'custom');

    // The fixture checkout has no tsconfig.json, so tests of the write gate skip the type-check.
    const generation = run('custom.yaml', '--force', '--skip-typecheck');
    expect(generation.status).toBe(0);
    const originalTypes = read(typesPath);

    const clean = run('--check', 'custom.yaml');
    expect(clean.status).toBe(0);
    expect(clean.stdout).toContain('Generated files match');
    expect(read(typesPath)).toBe(originalTypes);

    write(typesPath, originalTypes + '// local content');
    rmSync(join(workingDirectory, modulePath));

    const drift = run('--check', 'custom.yaml');
    expect(drift.status).toBe(1);
    expect(drift.stderr).toContain(`changed: ${typesPath}`);
    expect(drift.stderr).toContain(`missing: ${modulePath}`);
    expect(drift.stderr).not.toContain(limitsPath);
    expect(read(typesPath)).toBe(originalTypes + '// local content');
    expect(pathExists(modulePath)).toBe(false);

    write(typesPath, originalTypes);
    expect(run('--check', '--types-only', 'custom.yaml').status).toBe(0);
    expect(pathExists(modulePath)).toBe(false);
  });

  it('rejects changed output without touching any file bytes', () => {
    writeSpec('custom.yaml', 'custom');
    expect(run('custom.yaml', '--force', '--skip-typecheck').status).toBe(0);
    const localTypes = Buffer.concat([readBytes(typesPath), Buffer.from([0xff, 0x0d, 0x0a])]);
    write(typesPath, localTypes);
    const originalModule = readBytes(modulePath);
    const originalLimits = readBytes(limitsPath);

    const result = run('custom.yaml');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('1 changed, 0 missing, 0 conflicting, 0 obsolete');
    expect(result.stderr).toContain(`changed: ${typesPath}`);
    expect(result.stderr).toMatch(/No files written.+--force/);
    expect(readBytes(typesPath)).toEqual(localTypes);
    expect(readBytes(modulePath)).toEqual(originalModule);
    expect(readBytes(limitsPath)).toEqual(originalLimits);
  });

  it('reports and applies changed and new files with --force', () => {
    writeSpec('custom.yaml', 'custom');
    expect(run('custom.yaml', '--force', '--skip-typecheck').status).toBe(0);
    const originalTypes = readBytes(typesPath);
    const originalModule = readBytes(modulePath);
    write(typesPath, read(typesPath) + '// changed');
    rmSync(join(workingDirectory, modulePath));

    const applied = run('custom.yaml', '--force', '--skip-typecheck');
    expect(applied.status).toBe(0);
    expect(applied.stderr).toContain('1 changed, 1 missing, 0 conflicting, 0 obsolete');
    expect(applied.stderr).toContain('Applying generated files with --force.');
    expect(readBytes(typesPath)).toEqual(originalTypes);
    expect(readBytes(modulePath)).toEqual(originalModule);
  });

  it('succeeds without --force when all output files match byte for byte', () => {
    writeSpec('custom.yaml', 'custom');
    expect(run('custom.yaml', '--force', '--skip-typecheck').status).toBe(0);
    const paths = [typesPath, modulePath, limitsPath];
    const firstRun = paths.map(readBytes);

    expect(run('custom.yaml').status).toBe(0);
    expect(paths.map(readBytes)).toEqual(firstRun);
  });

  it('requires --force to create a missing output even in types-only mode', () => {
    writeSpec('custom.yaml', 'custom');

    const result = run('custom.yaml', '--types-only');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('0 changed, 1 missing, 0 conflicting, 0 obsolete');
    expect(result.stderr).toContain(`missing: ${typesPath}`);
    expect(pathExists('src')).toBe(false);
  });

  it('reports obsolete output without removing it until --force is given', () => {
    writeSpec('custom.yaml', 'custom');
    expect(run('custom.yaml', '--force', '--skip-typecheck').status).toBe(0);
    const originalTypes = readBytes(typesPath);
    write('custom.yaml', read('custom.yaml').split('components:')[0]);
    write('src/types/other.types.ts', '// other module');

    for (const args of [[], ['--check']]) {
      const result = run('custom.yaml', ...args);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain('1 obsolete');
      expect(result.stderr).toContain(`obsolete: ${typesPath}`);
      expect(readBytes(typesPath)).toEqual(originalTypes);
    }

    expect(run('custom.yaml', '--force', '--skip-typecheck').status).toBe(0);
    expect(pathExists(typesPath)).toBe(false);
    expect(read('src/types/other.types.ts')).toBe('// other module');
    expect(pathExists(modulePath)).toBe(true);
    expect(run('custom.yaml', '--check').status).toBe(0);
  });

  it('rejects --check with --force before processing inputs', () => {
    const result = run('--check', '--force', 'missing.yaml');
    expect(result.status).toBe(2);
    expect(result.stderr).toContain('--check and --force cannot be used together');
    expect(result.stderr).not.toContain('missing.yaml');
    expect(pathExists('src')).toBe(false);
  });

  it('shows the full list of differences with --verbose', () => {
    writeDefaultSpecs();
    const preview = run();
    const verbose = run('--verbose');
    expect(preview.status).toBe(1);
    expect(verbose.status).toBe(1);
    expect(preview.stderr.match(/^ {2}missing: /gm)).toHaveLength(10);
    expect(preview.stderr).toContain('28 more; use --verbose to list all');
    expect(verbose.stderr.match(/^ {2}missing: /gm)).toHaveLength(38);
    expect(verbose.stderr).not.toContain('more;');
    expect(pathExists('src')).toBe(false);
  });

  it('refuses a conflicting path before applying any changes, even with --force', () => {
    writeSpec('custom.yaml', 'custom');
    write(join(typesPath, 'keep.txt'), 'existing directory contents');

    const result = run('custom.yaml', '--force');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('0 changed, 2 missing, 1 conflicting, 0 obsolete');
    expect(result.stderr).toContain(`conflicting: ${typesPath}`);
    expect(read(join(typesPath, 'keep.txt'))).toBe('existing directory contents');
    expect(pathExists(modulePath)).toBe(false);
    expect(pathExists(limitsPath)).toBe(false);
  });
});

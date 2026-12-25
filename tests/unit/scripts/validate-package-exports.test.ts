import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';

// The validator is an executable ESM script and intentionally remains outside tsconfig's JS inputs.
// @ts-expect-error no declaration file is emitted for repository validation scripts
import * as validator from '../../../scripts/validate-package-exports.mjs';

const { parseNpmPackManifest, validatePackedMaps } = validator;

describe('parseNpmPackManifest', () => {
  const manifest = {
    filename: 'daytona-wildberries-typescript-sdk-4.6.0.tgz',
    files: [{ path: 'dist/esm/index.js' }, { path: 'package.json' }],
    entryCount: 2,
  };

  it('parses the npm array output used by npm 10', () => {
    expect(parseNpmPackManifest(JSON.stringify([manifest]))).toEqual(manifest);
  });

  it('parses the package-name keyed object emitted by current npm', () => {
    expect(
      parseNpmPackManifest(JSON.stringify({ 'daytona-wildberries-typescript-sdk': manifest }))
    ).toEqual(manifest);
  });

  it.each(['', '{not-json}', '{}', '[]'])(
    'rejects malformed or empty pack output: %j',
    (stdout) => {
      expect(() => parseNpmPackManifest(stdout)).toThrow(/npm pack --dry-run/);
    }
  );

  const invalidFiles = [
    { label: 'empty files', files: [] },
    { label: 'null member', files: [null] },
    { label: 'object without path', files: [{}] },
    { label: 'empty path', files: [{ path: '' }] },
    { label: 'non-string path', files: [{ path: 42 }] },
  ];

  it.each(invalidFiles)('rejects $label in the npm array form', ({ files }) => {
    expect(() => parseNpmPackManifest(JSON.stringify([{ ...manifest, files }]))).toThrow(
      /npm pack --dry-run npm array manifest/
    );
  });

  it.each(invalidFiles)('rejects $label in the package-name keyed form', ({ files }) => {
    expect(() =>
      parseNpmPackManifest(
        JSON.stringify({ 'daytona-wildberries-typescript-sdk': { ...manifest, files } })
      )
    ).toThrow(/npm pack --dry-run package-name keyed object manifest/);
  });
});

describe('validatePackedMaps', () => {
  const account = 'synthetic-account';
  const file = 'fixture.ts';
  const relative = ['..', '..'];
  const cases = [
    { label: 'POSIX absolute', path: ['', 'opt', account, file].join('/') },
    { label: 'Windows drive', path: ['Z:', 'Users', account, file].join('\\') },
    { label: 'drive after normalization', path: ['temp', '..', 'Z:', account, file].join('/') },
    { label: 'UNC', path: ['', '', 'server', account, file].join('\\') },
    { label: 'file URL', path: ['file:', '', '', 'home', account, file].join('/') },
    { label: 'Linux traversal', path: [...relative, 'home', account, file].join('/') },
    { label: 'macOS traversal', path: [...relative, 'Users', account, file].join('/') },
    { label: 'drive after traversal', path: [...relative, 'Z:', 'Users', account, file].join('/') },
    { label: 'Windows traversal', path: [...relative, 'users', account, file].join('\\') },
    {
      label: 'POSIX dot segment',
      path: [...relative, '.', 'home', account, 'Private', 'index.ts'].join('/'),
    },
    {
      label: 'Windows dot segment',
      path: [...relative, '.', 'Users', account, 'Private', 'index.ts'].join('\\'),
    },
    {
      label: 'repeated separators and dots',
      path: [...relative, '', '.', '.', 'home', '', account, file].join('/'),
    },
    {
      label: 'literal account removed by parent traversal',
      path: [...relative, 'Users', account, '..', '..', file].join('\\'),
    },
    {
      label: 'dot segment and account removed by parent traversal',
      path: [...relative, '.', 'home', account, '..', '..', file].join('/'),
    },
    {
      label: 'encoded path components',
      path: ['%2E%2e', '..', '%2e', '%55sers', account, file].join('%5C'),
    },
    {
      label: 'encoded absolute path with a literal percent',
      path: ['', 'opt', account, '100%', file].join('%2F'),
    },
  ];

  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'packed-maps-'));
    return () => rm(dir, { recursive: true, force: true });
  });

  it.each(cases)('rejects $label without printing paths', async ({ path }) => {
    for (const [name, map] of [
      ['index.js.map', { sources: [file, path] }],
      ['index.d.ts.map', { sources: [file, path] }],
      ['index.d.ts.map', { sourceRoot: path, sources: [file] }],
    ] as const) {
      await writeFile(join(dir, name), JSON.stringify(map));
      await expect(validatePackedMaps(dir, [name])).rejects.toThrow(
        /^Local path in packed map (sources|sourceRoot)$/
      );
    }
  });

  it.each([
    { label: 'POSIX', separator: '/', home: 'home' },
    { label: 'Windows', separator: '\\', home: 'Users' },
  ])('checks $label sourceRoot together with each source', async ({ separator, home }) => {
    const source = [account, 'Private', 'index.ts'].join(separator);
    const sourceRoot = [...relative, '.', home, ''].join(separator);
    const map = { sourceRoot, sources: [null, source] };
    await writeFile(join(dir, 'index.d.ts.map'), JSON.stringify(map));
    await expect(validatePackedMaps(dir, ['index.d.ts.map'])).rejects.toThrow(
      /^Local path in packed map sources$/
    );
  });

  it('resolves parent segments across the root and source boundary', async () => {
    const map = {
      sourceRoot: 'intermediate',
      sources: [['..', 'Z:', 'Private', account, file].join('\\')],
    };
    await writeFile(join(dir, 'index.js.map'), JSON.stringify(map));
    await expect(validatePackedMaps(dir, ['index.js.map'])).rejects.toThrow(
      /^Local path in packed map sources$/
    );
  });

  it.each([
    { label: 'null map', map: null },
    { label: 'non-array sources', map: { sources: account } },
    { label: 'null sources', map: { sources: null } },
    { label: 'non-string source', map: { sources: [file, { account }] } },
    { label: 'non-string root', map: { sourceRoot: [account], sources: [file] } },
  ])('redacts invalid field types ($label)', async ({ map }) => {
    await writeFile(join(dir, 'index.d.ts.map'), JSON.stringify(map));
    await expect(validatePackedMaps(dir, ['index.d.ts.map'])).rejects.toThrow(
      /^Invalid packed map fields$/
    );
  });

  it('redacts malformed map contents', async () => {
    await writeFile(join(dir, 'index.js.map'), cases[0].path);
    await expect(validatePackedMaps(dir, ['index.js.map'])).rejects.toThrow(
      /^Cannot read packed map$/
    );
  });

  it('allows ordinary relative paths and ignores non-path fields and other files', async () => {
    const map = {
      sourceRoot: '../../src',
      sources: [
        '../src/users/index.ts',
        '..\\..\\node_modules\\axios\\index.js',
        './home.ts',
        '.././src//users/index.ts',
        '../src/100%/file%20name.ts',
        null,
      ],
      sourcesContent: [cases[0].path],
      file: cases[1].path,
    };
    await writeFile(join(dir, 'index.cjs.map'), JSON.stringify(map));
    await writeFile(join(dir, 'index.cjs'), cases[0].path);
    await validatePackedMaps(dir, ['index.cjs', 'index.cjs.map']);
  });
});

import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

import { vitePressSlugify as siteSlugify } from '../../../docs/.vitepress/fragment-utils';
import {
  extractSrcExclude,
  isSitePage,
  validateAnchors,
  vitePressSlugify,
} from '../../../scripts/validate-anchors.mjs';

const VITEPRESS_CONFIG = `import { defineConfig } from 'vitepress';

export default defineConfig({ srcExclude: ['brief.md', 'epics/**'] });
`;
const SRC_EXCLUDE = ['EPIC_*.md', 'brief.md', 'epics/**'];
const temporaryDirectories: string[] = [];

// Creates a repository with the given files and returns what validateAnchors needs.
async function createRepository(files: Record<string, string>) {
  const directory = await mkdtemp(join(tmpdir(), 'validate-anchors-'));
  temporaryDirectories.push(directory);
  const markdownFiles: string[] = [];
  for (const [path, contents] of Object.entries(files)) {
    const destination = join(directory, path);
    await mkdir(join(destination, '..'), { recursive: true });
    await writeFile(destination, contents);
    if (path.endsWith('.md')) markdownFiles.push(path);
  }
  return { repositoryRoot: directory, markdownFiles };
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true }))
  );
});

it('links the Russian withPhoto guide to the root release notes before site rewrites', async () => {
  const guide = new URL('../../../docs/ru/guides/withphoto-semantic-migration.md', import.meta.url);
  const source = await readFile(guide, 'utf8');
  const href = /\[CHANGELOG — v3\.14\.0\]\(([^)]+)\)/.exec(source)?.[1];
  const changelog = new URL('../../../CHANGELOG.md', import.meta.url);
  expect(new URL(href ?? '', guide).href).toBe(`${changelog.href}#3140---2026-05-15`);
  expect(await readFile(changelog, 'utf8')).toMatch(/^## \[3\.14\.0\] - 2026-05-15$/m);
});

describe('vitePressSlugify', () => {
  it('stays identical to the slugify the docs site applies to fragments', () => {
    const headings = [
      'Setup & Configuration',
      '1. Campaign bid_type Enum Changes',
      'Быстрый старт',
      '`getCardsList()`',
      'getMedia*Stats: новая статистика WB Медиа',
      '🚨 Migration v4.0.0 — Breaking Removals',
      '  --Leading and trailing--  ',
    ];

    for (const heading of headings) {
      expect(vitePressSlugify(heading)).toBe(siteSlugify(heading));
    }
  });
});

describe('extractSrcExclude', () => {
  it('reads the srcExclude list of the real VitePress config', async () => {
    const configSource = await readFile(
      fileURLToPath(new URL('../../../docs/.vitepress/config.ts', import.meta.url)),
      'utf8'
    );
    const srcExclude = extractSrcExclude(configSource);

    expect(srcExclude).toEqual(expect.arrayContaining(['brief.md', 'epics/**', 'qa/**']));
    expect(isSitePage('guides/best-practices.md', srcExclude)).toBe(true);
    expect(isSitePage('ru/guides/brief.md', srcExclude)).toBe(true);
    expect(isSitePage('epics/EPIC_1_EXAMPLE.md', srcExclude)).toBe(false);
    expect(isSitePage('qa/release-report.md', srcExclude)).toBe(false);
  });

  it('returns an empty list when the option is absent', () => {
    expect(extractSrcExclude("export default defineConfig({ title: 'Docs' });")).toEqual([]);
  });
});

describe('isSitePage', () => {
  // Nested expectations follow a real VitePress build: patterns are anchored at docs/.
  it.each([
    ['guides/setup.md', true],
    ['ru/guides/setup.md', true],
    ['brief.md', false],
    ['EPIC_4_PLAN.md', false],
    ['epics/EPIC_1_EXAMPLE.md', false],
    ['ru/brief.md', true],
    ['ru/EPIC_4_PLAN.md', true],
    ['ru/epics/EPIC_1_EXAMPLE.md', true],
  ])('treats %s as a site page: %s', (path, expected) => {
    expect(isSitePage(path, SRC_EXCLUDE)).toBe(expected);
  });

  it('treats every markdown file as a site page without srcExclude', () => {
    expect(isSitePage('epics/EPIC_1_EXAMPLE.md', [])).toBe(true);
  });
});

describe('validateAnchors', () => {
  it('fails if a discovered site page cannot be read', async () => {
    const repository = await createRepository({ 'docs/.vitepress/config.ts': VITEPRESS_CONFIG });
    repository.markdownFiles.push('docs/unreadable.md');
    expect(() => validateAnchors(repository)).toThrow(/unreadable\.md/);
  });

  it('accepts the anchors the site resolves at build time', async () => {
    const repository = await createRepository({
      'docs/.vitepress/config.ts': VITEPRESS_CONFIG,
      'docs/guides/index.md': [
        '# Guide',
        '',
        '## Setup & Configuration',
        '',
        '## Setup & Configuration',
        '',
        '### `getCardsList()`',
        '',
        '## 1. Обзор',
        '',
        '## Быстрый старт',
        '',
        '<a id="typedoc_anchor"></a>',
        '',
        '- [Normalised](#setup--configuration)',
        '- [Repeated heading](#setup-configuration-1)',
        '- [Inline code](#getcardslist)',
        '- [Digit-led heading](#1-обзор)',
        '- [Cyrillic letter yo](#быстрый-старт)',
        '- [Explicit id](#typedoc_anchor)',
        '',
      ].join('\n'),
    });

    const result = validateAnchors(repository);

    expect(result.dangling).toEqual([]);
    expect(result.checked).toBe(6);
    expect(result.sitePages).toBe(1);
    expect(result.outOfScope).toBe(0);
  });

  it('reports every dangling anchor with its source line and target page', async () => {
    const repository = await createRepository({
      'docs/.vitepress/config.ts': VITEPRESS_CONFIG,
      'docs/guides/index.md': [
        '---',
        'title: Guide',
        '---',
        '# Guide',
        '',
        '- [Same page](#missing)',
        '- [Other page](../other.html#nowhere)',
        '- [Absolute route](/guides/notes#nope)',
        '- [Twice on one line](#missing) [twice on one line](#missing)',
        '',
      ].join('\n'),
      'docs/other.md': '# Other\n',
      'docs/guides/notes.md': '# Notes\n',
    });

    const result = validateAnchors(repository);

    expect(result.dangling).toEqual([
      {
        file: 'docs/guides/index.md',
        line: 6,
        href: '#missing',
        fragment: 'missing',
        target: 'guides/index.md',
      },
      {
        file: 'docs/guides/index.md',
        line: 7,
        href: '../other.html#nowhere',
        fragment: 'nowhere',
        target: 'other.md',
      },
      {
        file: 'docs/guides/index.md',
        line: 8,
        href: '/guides/notes#nope',
        fragment: 'nope',
        target: 'guides/notes.md',
      },
      {
        file: 'docs/guides/index.md',
        line: 9,
        href: '#missing',
        fragment: 'missing',
        target: 'guides/index.md',
      },
    ]);
    // Both links of the repeated pair are checked, the anchor is reported once.
    expect(result.checked).toBe(5);
  });

  it('resolves extension-less routes and index pages the way VitePress does', async () => {
    const repository = await createRepository({
      'docs/.vitepress/config.ts': VITEPRESS_CONFIG,
      'docs/guides/index.md':
        // The index page itself has no heading: every link has to resolve to another file.
        '[Notes](notes#setup) [Intro](intro#setup) [Intro index](intro/index#setup) [Intro html](intro/index.html#setup)\n',
      'docs/guides/notes.md': '## Setup\n',
      'docs/guides/intro/index.md': '## Setup\n',
    });

    const result = validateAnchors(repository);

    expect(result.dangling).toEqual([]);
    expect(result.checked).toBe(4);
    expect(result.outOfScope).toBe(0);
  });

  it('leaves out what the site does not render or does not link', async () => {
    const repository = await createRepository({
      'docs/.vitepress/config.ts': VITEPRESS_CONFIG,
      'docs/guides/index.md': [
        '# Guide',
        '',
        '[Valid](#guide)',
        '[External](https://example.com/page#fragment)',
        '[No fragment](other.md)',
        '[Top of page](other.md#)',
        '[Image](diagram.png#fragment)',
        '',
        '```md',
        '[Not a link](#in-a-code-block)',
        '# Not a heading',
        '```',
        '',
        '`[Not a link either](#inline-code)`',
        '',
        '[Excluded page](../brief.md#anything)',
        '[Outside docs](../README.md#anything)',
        '[Missing page](missing.md#anything)',
        '',
      ].join('\n'),
      'docs/other.md': '# Other\n',
      'docs/diagram.png': 'not markdown\n',
      'docs/brief.md': '# Brief\n\n[Planning TOC](#missing-in-a-planning-doc)\n',
      'README.md': '# README\n\n[README TOC](#missing-in-the-readme)\n',
    });

    const result = validateAnchors(repository);

    expect(result.dangling).toEqual([]);
    expect(result.checked).toBe(1);
    // Not a site page: an excluded page, a file outside docs/, a missing page, an image.
    expect(result.outOfScope).toBe(4);
    // docs/guides/index.md and docs/other.md; docs/brief.md and README.md are not scanned.
    expect(result.sitePages).toBe(2);
  });
});

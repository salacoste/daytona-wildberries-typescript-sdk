#!/usr/bin/env node

/**
 * Anchor Validation
 *
 * Resolves the `#fragment` of internal markdown links against the element ids the
 * documentation site generates for the target page. markdown-link-check (used by
 * validate-links.js) drops the fragment before checking a link, so a link whose file
 * exists but whose anchor does not is reported as valid.
 *
 * The id rules mirror docs/.vitepress/config.ts and VitePress 1.x:
 * - every heading gets an id: the VitePress slugify of its text and inline code,
 *   repeated headings get a `-1`, `-2` suffix;
 * - `<a id="..."></a>` anchors written in the markdown are ids too;
 * - at build time the site slugifies every link fragment that is not such an explicit
 *   anchor, so `#Foo_Bar` and `#1-обзор` reach the headings `foo-bar` and `_1-обзор`.
 *
 * Only pages the site renders are checked: markdown under docs/ that is not listed in
 * `srcExclude`. Every other file is rendered by GitHub, which derives heading ids with
 * different rules, so links to or from such files are counted but not checked.
 */

import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import MarkdownIt from 'markdown-it';

const DOCS_DIRECTORY = 'docs';
const VITEPRESS_CONFIG = ['docs', '.vitepress', 'config.ts'].join('/');
const SITE_PATH_SUFFIX = /\.(?:html|md)$/;
const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/;
const EXTERNAL_PATH = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;
const EXPLICIT_ANCHOR = /<a id="([a-z0-9_-]+)"><\/a>/g;
const HEADING_TEXT_TOKENS = new Set(['text', 'text_special', 'code_inline']);

const markdownIt = new MarkdownIt({ html: false, linkify: true });

// Same function as vitePressSlugify in docs/.vitepress/fragment-utils.ts. Node 20 cannot
// import that TypeScript file from a plain script; tests/unit/scripts/validate-anchors.test.ts
// keeps the two in sync.
export function vitePressSlugify(value) {
  return value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[\u0000-\u001F]/g, '')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase();
}

// Reads the `srcExclude` array of the VitePress config. Returns an empty list when the
// option is absent.
export function extractSrcExclude(configSource) {
  const block = /srcExclude:\s*\[([\s\S]*?)\]/.exec(configSource);
  if (!block) return [];
  return [...block[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
}

function globToRegExp(pattern) {
  const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const source = escaped.split('\\*\\*').join('.*').split('\\*').join('[^/]*');
  return new RegExp(`^${source}$`);
}

const globCache = new Map();

// `srcExclude` globs are matched against the path relative to docs/, anchored at its
// root: `brief.md` excludes docs/brief.md but not docs/ru/brief.md.
export function isSitePage(relativePath, srcExclude) {
  const path = relativePath.split(sep).join('/');
  return !srcExclude.some((pattern) => {
    if (!globCache.has(pattern)) globCache.set(pattern, globToRegExp(pattern));
    return globCache.get(pattern).test(path);
  });
}

function parsePage(absolutePath) {
  const source = readFileSync(absolutePath, 'utf8');
  const frontmatter = FRONTMATTER.exec(source)?.[0] ?? '';
  const tokens = markdownIt.parse(source.slice(frontmatter.length), {});
  const explicitIds = new Set([...source.matchAll(EXPLICIT_ANCHOR)].map((match) => match[1]));
  const ids = new Set(explicitIds);
  const usedSlugs = new Set();
  const links = [];
  const lineOffset = frontmatter === '' ? 0 : frontmatter.split('\n').length - 1;

  const textOf = (children) =>
    (children ?? [])
      .filter((child) => HEADING_TEXT_TOKENS.has(child.type))
      .map((child) => child.content)
      .join('')
      .replace(EXPLICIT_ANCHOR, '');

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.type === 'heading_open') {
      const slug = vitePressSlugify(textOf(tokens[index + 1]?.children));
      let id = slug;
      for (let count = 1; usedSlugs.has(id); count += 1) id = `${slug}-${count}`;
      usedSlugs.add(id);
      ids.add(id);
    }
    if (token.type !== 'inline') continue;
    for (const child of token.children ?? []) {
      if (child.type === 'link_open') {
        links.push({
          href: child.attrGet('href') ?? '',
          line: (token.map?.[0] ?? 0) + 1 + lineOffset,
        });
      }
    }
  }

  return { absolutePath, explicitIds, ids, links };
}

function decode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

// Maps a site route (`/guides/foo`, `../bar.html`, `../../api/modules`) to its markdown
// file, the way VitePress resolves pages.
function resolveMarkdownFile(docsDirectory, baseDirectory, path) {
  const absolutePath = path.startsWith('/')
    ? resolve(docsDirectory, `.${path}`)
    : resolve(baseDirectory, path);
  const withoutExtension = absolutePath.replace(SITE_PATH_SUFFIX, '');
  const candidates =
    withoutExtension === absolutePath
      ? [`${absolutePath}.md`, resolve(absolutePath, 'index.md')]
      : [`${withoutExtension}.md`];
  return (
    candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile()) ?? null
  );
}

function isInside(directory, absolutePath) {
  const path = relative(directory, absolutePath);
  return path !== '' && path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path);
}

export function validateAnchors({ repositoryRoot, markdownFiles }) {
  const docsDirectory = resolve(repositoryRoot, DOCS_DIRECTORY);
  const srcExclude = extractSrcExclude(
    readFileSync(resolve(repositoryRoot, VITEPRESS_CONFIG), 'utf8')
  );

  const pageCache = new Map();
  // Returns the parsed page, or null when the file is not rendered by the site.
  const loadPage = (absolutePath) => {
    if (pageCache.has(absolutePath)) return pageCache.get(absolutePath);
    let page = null;
    const path = absolutePath === null ? '' : relative(docsDirectory, absolutePath);
    const isMarkdown =
      absolutePath !== null && isInside(docsDirectory, absolutePath) && path.endsWith('.md');
    if (isMarkdown && isSitePage(path, srcExclude)) {
      try {
        page = { ...parsePage(absolutePath), relativePath: path.split(sep).join('/') };
      } catch {
        page = null;
      }
    }
    pageCache.set(absolutePath, page);
    return page;
  };

  const dangling = [];
  const reported = new Set();
  const sitePages = new Set();
  let checked = 0;
  let outOfScope = 0;

  for (const file of markdownFiles) {
    const sourcePage = loadPage(resolve(repositoryRoot, file));
    if (!sourcePage) continue;
    sitePages.add(sourcePage.relativePath);

    for (const link of sourcePage.links) {
      const hashIndex = link.href.indexOf('#');
      if (hashIndex === -1) continue;
      const fragment = decode(link.href.slice(hashIndex + 1));
      const path = decode(link.href.slice(0, hashIndex).split('?')[0]);
      if (fragment === '' || EXTERNAL_PATH.test(path)) continue;

      const targetPage =
        path === ''
          ? sourcePage
          : loadPage(resolveMarkdownFile(docsDirectory, dirname(sourcePage.absolutePath), path));
      if (!targetPage) {
        outOfScope += 1;
        continue;
      }

      checked += 1;
      const id = targetPage.explicitIds.has(fragment) ? fragment : vitePressSlugify(fragment);
      if (targetPage.ids.has(id)) continue;

      const reference = `${file}:${link.line}:${link.href}`;
      if (reported.has(reference)) continue;
      reported.add(reference);
      dangling.push({
        file,
        line: link.line,
        href: link.href,
        fragment,
        target: targetPage.relativePath,
      });
    }
  }

  dangling.sort((left, right) => left.file.localeCompare(right.file) || left.line - right.line);

  return { sitePages: sitePages.size, checked, outOfScope, dangling };
}

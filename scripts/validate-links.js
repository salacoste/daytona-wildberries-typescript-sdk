#!/usr/bin/env node

// Check configured local targets and site anchors offline by default.
// npm run validate:links:external opts into the configured remote checks too.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, posix, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import markdownLinkCheck from 'markdown-link-check';
import { extractSrcExclude, isSitePage, validateAnchors } from './validate-anchors.mjs';

const checkLinks = promisify(markdownLinkCheck);
const config = JSON.parse(readFileSync('.markdown-link-check.json', 'utf8'));
const external = process.argv.includes('--external');
// markdown-link-check returns the original URL even when dispatch is disabled.
// Route local results to the filesystem/site resolver below in BOTH modes,
// including any that match the remote checker's ignorePatterns.
const remote = /^(?:[a-z][a-z\d+.-]*:|[/\\]{2})/i;
const local = new RegExp(`^(?!${remote.source})`, 'i');
const options = {
  ...(external ? config : { ignoreDisable: config.ignoreDisable }),
  ignorePatterns: [
    ...config.ignorePatterns,
    { pattern: local },
    ...(external ? [] : [{ pattern: remote }]),
  ],
};

const srcExclude = extractSrcExclude(readFileSync('docs/.vitepress/config.ts', 'utf8'));
const isPage = (file) => file.startsWith('docs/') && isSitePage(file.slice(5), srcExclude);

/** @since task-311 */
function repositoryTarget(path) {
  const target = posix.normalize(path);
  if (target === 'backlog' || target.startsWith('backlog/')) return null;
  const inside = !posix.isAbsolute(target) && target !== '..' && !target.startsWith('../');
  return { target, valid: inside && !!statSync(target, { throwIfNoEntry: false }) };
}

/**
 * Mirror the link_open rewrites in docs/.vitepress/config.ts before looking up
 * site pages. GitHub-bound links must exist in the checkout, even in offline mode.
 * @since task-311
 */
function resolveTarget(file, href) {
  let path;
  try {
    path = decodeURIComponent(href.split(/[?#]/, 1)[0]);
  } catch {
    throw new Error(`Invalid URL encoding: ${href}`);
  }
  if (!path || path === '...' || /\{\{[^{}]+\}\}|(?:^|\/)\{[\w.-]+\}(?:\/|$)/.test(path)) {
    return null;
  }
  const relative = posix.join(posix.dirname(file), path);
  if (!isPage(file)) {
    if (!path.startsWith('/')) return repositoryTarget(relative);
    if (!file.startsWith('docs/') || path.startsWith('/docs/')) {
      return repositoryTarget(path.slice(1));
    }
  } else {
    if (path.startsWith('/openapi/')) return null; // rewritten to dev.wildberries.ru
    if (/^\/examples\/.+\.[cm]?[jt]s$/.test(path)) return repositoryTarget(path.slice(1));
    if (/^(?:\.\.\/)+examples\/$/.test(path)) path = '/examples/';
    const example = /^(?:\.\.\/)+(examples\/.+)$/.exec(path);
    if (example) return repositoryTarget(example[1]);
    if (/(?:^|\/)CHANGELOG(?:\.md)?$/.test(path)) return repositoryTarget('CHANGELOG.md');
    const source = /^(?:(?:\.\.\/)+|\/)(src\/.+)$/.exec(path);
    if (source) return repositoryTarget(source[1]);
    if (/(?:^|\/)(README|CONTRIBUTING|CODE_OF_CONDUCT|SECURITY|LICENSE)\.md$/.test(href)) {
      return repositoryTarget(posix.basename(path));
    }
  }

  const target = path.startsWith('/') ? posix.join('docs', path) : relative;
  if (!target.startsWith('docs/')) {
    return path.startsWith('/') ? { target, valid: false } : repositoryTarget(target);
  }
  // Directory URLs resolve only through index.md. Do not accept an empty directory.
  const route = target.replace(/\.html$/, '.md');
  const pages = path.endsWith('/')
    ? [posix.join(route, 'index.md')]
    : route.endsWith('.md')
      ? [route]
      : [route + '.md', posix.join(route, 'index.md')];
  if (pages.some((page) => sitePages.has(page))) return { target, valid: true };
  const asset = posix.join('docs/public', target.slice(5));
  const valid =
    statSync(asset, { throwIfNoEntry: false })?.isFile() ||
    (!path.startsWith('/') &&
      !/\.(md|html)$/.test(path) &&
      statSync(target, { throwIfNoEntry: false })?.isFile());
  return { target, valid };
}

// Find all markdown files recursively
function findMarkdownFiles(dir, fileList = []) {
  const files = readdirSync(dir);

  files.forEach((file) => {
    const filePath = join(dir, file);

    // Local task records and work-in-progress planning artifacts are not documentation.
    if (
      filePath === 'backlog' ||
      filePath === join('_bmad-output', 'planning-artifacts') ||
      file.startsWith('.') ||
      file === 'node_modules' ||
      file === 'dist'
    ) {
      return;
    }

    if (statSync(filePath).isDirectory()) {
      findMarkdownFiles(filePath, fileList);
    } else if (file.endsWith('.md')) {
      fileList.push(filePath);
    }
  });

  return fileList;
}

// Validate links in all markdown files
console.log('🔍 Finding markdown files...\n');
const markdownFiles = findMarkdownFiles('.').map((file) => file.split(sep).join('/'));
const sitePages = new Set(markdownFiles.filter(isPage));
// docs:build copies this source to docs/api/index.md before VitePress runs.
if (sitePages.has('docs/api-templates/index.md')) sitePages.add('docs/api/index.md');
console.log(`Found ${markdownFiles.length} markdown files\n`);
let hasErrors = false;
let checkedFiles = 0;
let localTargets = 0;
let remoteLinks = 0;
let historicalTargets = 0;
let historicalMissing = 0;
let brokenLinks = 0;

for (const file of markdownFiles) {
  try {
    // docs/PROJECT_STATUS_SUMMARY.md identifies the superseded epic/story tracker.
    const historical =
      !isPage(file) && (file.startsWith('docs/epics/') || file.startsWith('docs/stories/'));
    const results = await checkLinks(readFileSync(file, 'utf8'), {
      ...options,
      baseUrl: pathToFileURL(dirname(file) + sep).href,
    });

    for (const result of results) {
      if (!remote.test(result.link)) {
        const resolved = resolveTarget(file, result.link);
        if (!resolved) continue;
        if (historical) historicalTargets += 1;
        else localTargets += 1;
        if (resolved.valid) continue;
        const issue = `${file}: ${result.link} → missing ${resolved.target}`;
        if (historical) {
          historicalMissing += 1;
          console.warn(`  Historical reference: ${issue}`);
          continue;
        }
        brokenLinks += 1;
        console.error(`  ✖ ${issue}`);
        continue;
      }
      if (result.status === 'ignored') continue;
      remoteLinks += 1;
      if (result.status === 'alive') continue;
      if (result.status !== 'dead') {
        throw new Error(`${result.link}: ${result.err ?? result.status}`);
      }
      brokenLinks += 1;
      console.error(`  ✖ ${file}: ${result.link} → Status: ${result.statusCode}`);
    }
    checkedFiles += 1;
  } catch (error) {
    hasErrors = true;
    console.error(`Could not check ${file}: ${error.message}`);
  }
}

// Validate in-page anchors (#fragments). markdown-link-check ignores them.
const anchorResult = validateAnchors({ repositoryRoot: process.cwd(), markdownFiles });
const { dangling: danglingAnchors } = anchorResult;

console.log(`\n🔍 Dangling anchors: ${danglingAnchors.length}`);
for (const anchor of danglingAnchors) {
  console.log(`  ✖ ${anchor.file}:${anchor.line}  ${anchor.href}  (target: ${anchor.target})`);
}

console.log('\n' + '='.repeat(60));
console.log('Link Validation Summary');
console.log('='.repeat(60));
console.log(`Files checked: ${checkedFiles}/${markdownFiles.length}`);
console.log(`Total links: ${localTargets + remoteLinks}`);
console.log(`Local targets checked: ${localTargets}`);
console.log(
  `Historical references (advisory): ${historicalMissing} missing of ${historicalTargets}`
);
console.log(`Broken links: ${brokenLinks}`);
console.log(
  `Anchor links checked: ${anchorResult.checked} (across ${anchorResult.sitePages} docs site pages)`
);
console.log(`Dangling anchors: ${danglingAnchors.length}`);
console.log(`Anchor links outside the docs site (not checked): ${anchorResult.outOfScope}`);

if (brokenLinks > 0 || danglingAnchors.length > 0) {
  console.log('\n❌ Link validation failed - broken links or dangling anchors detected');
  console.log('\nTo fix broken links:');
  console.log('1. Check the output above for specific broken links');
  console.log('2. Update or remove broken links');
  console.log('3. Run "npm run validate:links" again');
  console.log('\nTo fix dangling anchors:');
  console.log('1. Point the link at an existing heading id or <a id="..."></a> of the target page');
  console.log('2. Or add the missing section to the target page');
  process.exit(1);
} else if (hasErrors) {
  console.log('\n❌ Link validation failed - some files could not be checked');
  process.exit(1);
} else {
  console.log('\n✅ All required link checks passed!');
  process.exit(0);
}

#!/usr/bin/env node

// Check configured local targets and site anchors offline by default.
// npm run validate:links:external opts into the configured remote checks too.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import markdownLinkCheck from 'markdown-link-check';
import { validateAnchors } from './validate-anchors.mjs';

const checkLinks = promisify(markdownLinkCheck);
const config = JSON.parse(readFileSync('.markdown-link-check.json', 'utf8'));
const external = process.argv.includes('--external');
// Ignore schemes and network paths before link-check dispatches them. Do not
// allow URL replacements or a configured remote base to turn local paths into URLs.
const options = external
  ? config
  : {
      ignorePatterns: [{ pattern: /^(?:[^/?#\\]*:|\s*[/\\]{2})/ }, ...config.ignorePatterns],
      ignoreDisable: config.ignoreDisable,
      aliveStatusCodes: config.aliveStatusCodes,
    };

// Find all markdown files recursively
function findMarkdownFiles(dir, fileList = []) {
  const files = readdirSync(dir);

  files.forEach((file) => {
    const filePath = join(dir, file);

    // Local task records are outside the documentation set.
    if (
      filePath === 'backlog' ||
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
const markdownFiles = findMarkdownFiles('.');
console.log(`Found ${markdownFiles.length} markdown files\n`);
let hasErrors = false;
let checkedFiles = 0;
let totalLinks = 0;
let brokenLinks = 0;

for (const file of markdownFiles) {
  try {
    const results = await checkLinks(readFileSync(file, 'utf8'), {
      ...options,
      baseUrl: pathToFileURL(dirname(file) + sep).href,
    });

    for (const result of results) {
      if (result.status === 'ignored') continue;
      totalLinks += 1;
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
console.log(`Total links: ${totalLinks}`);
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
  console.log('\n✅ All checked links valid!');
  process.exit(0);
}

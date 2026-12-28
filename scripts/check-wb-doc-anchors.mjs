#!/usr/bin/env node
/**
 * Checks WB documentation deep links (`dev.wildberries.ru/openapi/<chapter>#tag/<anchor>`, plus chapter-only links; also host-less `/openapi/...` links copied from WB descriptions)
 * in the living docs against the tags of WB's live OpenAPI YAMLs.
 *
 * WB's current anchor for a tag is its `x-tagKey` (for example `#tag/balance`);
 * an operation is `#tag/<tagKey>/operation/<operationId>`. A wrong anchor still
 * loads the chapter page (at the top), so validate:links cannot catch it.
 *
 * Usage:
 *   node scripts/check-wb-doc-anchors.mjs                 # fetch live YAMLs, check links
 *   node scripts/check-wb-doc-anchors.mjs --specs <dir>   # use already downloaded YAMLs
 *   node scripts/check-wb-doc-anchors.mjs --save <dir>    # also save the fetched YAMLs
 *
 * Exits 1 when a link uses an unknown/stale anchor. Not part of CI (needs network).
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SPEC_URL = 'https://dev.wildberries.ru/api/swagger/yaml/ru/';

/** Current WB chapter slug -> swagger YAML (without extension). */
const CHAPTERS = {
  'api-information': '01-general',
  'item-management': '02-items',
  'orders-fbs': '03-orders-fbs',
  'orders-dbw': '04-orders-dbw',
  dbs: '05-dbs',
  'in-store-pickup': '06-in-store-pickup',
  'orders-fbw': '07-orders-fbw',
  promotion: '08-promotion',
  'customer-communication': '09-communications',
  analytics: '11-analytics',
  reports: '12-reports',
  'documents-and-accounting': '13-finances',
  rates: '10-rates',
};

/** Renamed chapter slugs seen in older links -> current slug. */
const LEGACY_CHAPTERS = {
  'work-with-products': 'item-management',
  'user-communication': 'customer-communication',
  communications: 'customer-communication',
  'seller-analytics': 'analytics',
  'orders-dbs': 'dbs',
  pickup: 'in-store-pickup',
  'wildberries-warehouse': 'orders-fbw',
  'marketplace-seller': 'orders-fbs',
  'financial-operation': 'documents-and-accounting',
  'financial-reports-and-accounting': 'documents-and-accounting',
};

/** Legacy slugs that WB still redirects to the current chapter (all other unknown slugs 404 to the WB home page). */
const REDIRECTING_SLUGS = new Set(['work-with-products', 'user-communication', 'orders-dbs', 'financial-reports-and-accounting']);

/** Living-doc paths (relative to repo root). Frozen historical docs are deliberately excluded. */
const LIVING_PATHS = [
  'src',
  'examples',
  'docs/guides',
  'docs/ru/guides',
  'docs/modules',
  'docs/ru/modules',
  'docs/getting-started',
  'docs/ru/getting-started',
  'docs/index.md',
  'docs/ru/index.md',
  'README.md',
  'CLAUDE.md',
];

const LINK_RE =
  /(?:dev\.wildberries\.ru)?\/(?:docs\/)?openapi\/([A-Za-z0-9-]+)#tag\/([^/\s)"'`>}\]#]+)(?:\/([^\s)"'`>}\]#]*))?/g;

/** Chapter links without a tag anchor, host required so that relative paths are not matched. */
const CHAPTER_RE = /dev\.wildberries\.ru\/(?:docs\/)?openapi\/([A-Za-z0-9-]+)(?![A-Za-z0-9#-])/g;

function parseArgs(argv) {
  const args = { specs: null, save: null };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--specs') args.specs = argv[++i];
    else if (argv[i] === '--save') args.save = argv[++i];
    else throw new Error(`Unknown argument: ${argv[i]}`);
  }
  return args;
}

async function loadSpec(file, { specs, save }) {
  let text;
  if (specs) {
    text = readFileSync(join(specs, `${file}.yaml`), 'utf8');
  } else {
    const res = await fetch(`${SPEC_URL}${file}.yaml`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) throw new Error(`Cannot fetch ${file}.yaml: HTTP ${res.status}`);
    text = await res.text();
    if (save) {
      mkdirSync(save, { recursive: true });
      writeFileSync(join(save, `${file}.yaml`), text);
    }
  }
  const doc = yaml.load(text);
  /** tagKey -> Set(operationId) */
  const tags = new Map();
  for (const tag of doc.tags ?? []) tags.set(tag['x-tagKey'] ?? tag.name, new Set());
  for (const methods of Object.values(doc.paths ?? {})) {
    for (const op of Object.values(methods)) {
      if (!op || typeof op !== 'object' || !op.operationId) continue;
      for (const name of op.tags ?? []) {
        const key = (doc.tags ?? []).find(t => t.name === name)?.['x-tagKey'] ?? name;
        tags.get(key)?.add(op.operationId);
      }
    }
  }
  return tags;
}

function* walk(path) {
  const abs = join(ROOT, path);
  if (!existsSync(abs)) return;
  if (statSync(abs).isFile()) {
    yield abs;
    return;
  }
  for (const entry of readdirSync(abs, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    yield* walk(join(path, entry.name));
  }
}

const args = parseArgs(process.argv);
const specs = {};
for (const [slug, file] of Object.entries(CHAPTERS)) specs[slug] = await loadSpec(file, args);

const problems = [];
let checked = 0;
for (const livePath of LIVING_PATHS) {
  for (const file of walk(livePath)) {
    if (!/\.(md|ts|mts|mjs|js|json|yaml|yml)$/.test(file)) continue;
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, idx) => {
      for (const m of line.matchAll(CHAPTER_RE)) {
        const chapter = m[1];
        if (!specs[chapter] && !REDIRECTING_SLUGS.has(chapter)) {
          problems.push(`${relative(ROOT, file)}:${idx + 1}  unknown chapter "${chapter}" (WB serves the home page)  ${m[0]}`);
        }
      }
      for (const m of line.matchAll(LINK_RE)) {
        checked++;
        const [link, chapter, tagKey, rest] = m;
        const where = `${relative(ROOT, file)}:${idx + 1}`;
        const current = LEGACY_CHAPTERS[chapter] ?? chapter;
        if (!specs[current]) {
          problems.push(`${where}  unknown chapter "${chapter}"  ${link}`);
          continue;
        }
        const tags = specs[current];
        if (current !== chapter) {
          problems.push(`${where}  renamed chapter "${chapter}" (now "${current}")  ${link}`);
        }
        if (!tags.has(tagKey)) {
          const elsewhere = Object.entries(specs).find(([, t]) => t.has(tagKey))?.[0];
          problems.push(
            `${where}  "${tagKey}" is not a tag of "${current}"${elsewhere ? ` (it belongs to "${elsewhere}")` : ''}  ${link}`
          );
          continue;
        }
        if (rest?.startsWith('operation/')) {
          const op = rest.slice('operation/'.length);
          if (!tags.get(tagKey).has(op)) problems.push(`${where}  operation "${op}" is not in tag "${tagKey}"  ${link}`);
        } else if (rest?.startsWith('paths/')) {
          problems.push(`${where}  legacy "paths/..." anchor, use operation/<operationId>  ${link}`);
        }
        // Other sub-paths (e.g. introduction/Limity-zaprosov) are free-text section slugs; not validated.
      }
    });
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) in ${checked} WB anchor links.`);
  process.exit(1);
}
console.log(`OK: ${checked} WB anchor links match the live swagger tags.`);

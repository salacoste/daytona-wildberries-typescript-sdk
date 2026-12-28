#!/usr/bin/env node
/**
 * Checks WB documentation deep links (`dev.wildberries.ru/openapi/<chapter>#tag/<anchor>`, plus chapter-only links; also host-less `/openapi/...` links copied from WB descriptions)
 * in the living docs against the tags of WB's live OpenAPI YAMLs.
 *
 * WB's current anchor for a tag is its `x-tagKey` (for example `#tag/balance`);
 * an operation is `#tag/<tagKey>/operation/<operationId>`; a section of the tag
 * description is `#tag/<tagKey>/<Transliterated-heading>`. A wrong anchor still
 * loads the chapter page (at the top), so validate:links cannot catch it.
 *
 * Also rejected: links to the retired `openapi.wildberries.ru` host and legacy
 * `/paths/~1...` anchors; the sandbox page (`.../docs/openapi-other/sandbox-environment`)
 * is valid and checked against an allowlist of verified anchors.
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
  /(?:dev\.wildberries\.ru)?\/(?:docs\/)?openapi\/([A-Za-z0-9-]+)\/?#tag\/([^/\s)"'`>}\]#]+)(?:\/([^\s)"'`>}\]#]*))?/g;

/** Chapter links without a tag anchor, host required so that relative paths are not matched. */
const CHAPTER_RE = /dev\.wildberries\.ru\/(?:docs\/)?openapi\/([A-Za-z0-9-]+)(?![A-Za-z0-9#-])/g;

/** The old docs host: it no longer serves pages (TLS/HTTP failure), so every link to it is dead. */
const LEGACY_HOST_RE = /(?:https?:)?\/\/openapi\.wildberries\.ru/g; // URLs only, not prose mentions

/** Legacy Redoc operation anchors (`#tag/<RussianSlug>/paths/~1api~1...`), also in relative links copied from WB descriptions. */
const LEGACY_PATHS_RE = /#tag\/[^\s/)"'`>}\]#]+\/paths\/~1/g;

/** Sandbox page, a real page outside the swagger chapters; its tag/operation anchors are not in the chapter YAMLs. */
const SANDBOX_RE =
  /dev\.wildberries\.ru\/(?:en\/)?docs\/openapi-other\/([A-Za-z0-9-]+)(?:#tag\/([A-Za-z0-9]+)(?:\/operation\/([A-Za-z0-9]+))?)?/g;

/** Sandbox pages that exist (checked in the browser on 2026-12-28). */
const SANDBOX_PAGES = new Set(['sandbox-environment']);

/** Sandbox anchors verified in the browser (element ids on the rendered page): tag -> operationIds. */
const SANDBOX_ANCHORS = {
  marketplaceDbs: new Set(['postV3TestDbsOrdersMake']),
  itemManagement: new Set(['postV1CardsDelete']),
};

const TRANSLIT = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'j', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'shch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

/**
 * Section slug of a tag-description heading the way WB's Redoc renders it:
 * Cyrillic transliterated (case kept, only the first letter of a multi-letter result is capitalised),
 * punctuation dropped, spaces to hyphens. Checked against all 9 headings of 01-general
 * (introduction/*, authorization/*) on the rendered page, e.g. "Лимиты запросов" -> "Limity-zaprosov".
 */
function headingSlug(heading) {
  const latin = [...heading.trim()]
    .map(ch => {
      const low = ch.toLowerCase();
      const tr = TRANSLIT[low];
      if (tr === undefined) return ch;
      return ch === low ? tr : tr.charAt(0).toUpperCase() + tr.slice(1);
    })
    .join('');
  return latin
    .replace(/[^A-Za-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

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
  /** tagKey -> Set(operationId); the Set also carries `sections`: slugs of the tag-description headings */
  const tags = new Map();
  for (const tag of doc.tags ?? []) {
    const ops = new Set();
    ops.sections = new Set();
    for (const text of [tag.description, tag['x-description']]) {
      for (const line of String(text ?? '').split('\n')) {
        const h = line.match(/^\s*#{1,6}\s+(.+)$/);
        if (h) ops.sections.add(headingSlug(h[1]));
      }
    }
    tags.set(tag['x-tagKey'] ?? tag.name, ops);
  }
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
      const here = `${relative(ROOT, file)}:${idx + 1}`;
      for (const _ of line.matchAll(LEGACY_HOST_RE)) {
        checked++;
        problems.push(`${here}  link to the retired host openapi.wildberries.ru, use dev.wildberries.ru/openapi/<chapter>#tag/<tagKey>/operation/<operationId>`);
      }
      for (const m of line.matchAll(LEGACY_PATHS_RE)) {
        checked++;
        problems.push(`${here}  legacy "paths/~1..." anchor, use <chapter>#tag/<tagKey>/operation/<operationId>  ${m[0]}`);
      }
      for (const m of line.matchAll(SANDBOX_RE)) {
        checked++;
        const [link, page, tagKey, op] = m;
        if (!SANDBOX_PAGES.has(page)) problems.push(`${here}  unknown openapi-other page "${page}"  ${link}`);
        else if (tagKey && !SANDBOX_ANCHORS[tagKey]) problems.push(`${here}  unverified sandbox tag "${tagKey}" (add it to SANDBOX_ANCHORS after checking the page)  ${link}`);
        else if (op && !SANDBOX_ANCHORS[tagKey].has(op)) problems.push(`${here}  unverified sandbox operation "${op}"  ${link}`);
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
        } else if (rest && !rest.startsWith('paths/')) {
          // "paths/..." is reported by LEGACY_PATHS_RE; anything else must be a heading of the tag description
          if (!tags.get(tagKey).sections.has(rest)) {
            const known = [...tags.get(tagKey).sections].join(', ') || 'none';
            problems.push(`${where}  section "${rest}" is not a heading of tag "${tagKey}" (known: ${known})  ${link}`);
          }
        }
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

# SDK Scripts Documentation

This directory contains utility scripts for maintaining code quality, documentation accuracy, and development workflows.

## 📋 Available Scripts

### Documentation Validation

#### `validate-doc-examples.ts`

`npm run validate:examples` runs the existing blocking check. Its curated
`docsToValidate` list combines selected guides, getting-started pages and standalone
TypeScript examples. The script started as a troubleshooting guide check. Its
directory scan warns about unlisted guides without adding them to the check.

7.1.0 uses the TypeScript parser to find direct
`sdk.module.method(...)` calls. It checks a fixed module list and SDK instance
prototypes. The `await` check recognizes returned promises, concise arrow bodies,
promise chains and calls in an awaited `Promise.all([...])`. Literal instructions
are ignored. Calls inside template substitutions are checked.

Missing `await` produces a warning. Invalid methods and modules fail the command.
A known wrong example can suppress an entire block. A pass gives no assurance
about types, response properties, argument shapes or how callers use returned
promises.

#### `validate-doc-calls.ts`

Run `npm run validate:doc-calls` from the repository root to check current method
names offline. The script recursively discovers Markdown files in `docs/guides`,
`docs/ru/guides`, `docs/modules`, `docs/getting-started` and
`docs/ru/getting-started`. It reads the public instance types of
`WildberriesSDK` in `src/index.ts` with the TypeScript compiler. Neither SDK code
nor snippets execute. No build, credentials or snippet prelude are needed.

- The checker parses fenced `typescript`, `ts`, `javascript`, `js`, `tsx` and `jsx`
  examples. It counts direct `sdk.module.method(...)` calls, including optional
  chaining and calls inside template substitutions. Comments, literal text,
  method references and inline Markdown code do not count.
- A finding gives the repository-relative file, the one-based line where the
  call starts, its name and the reason. Check that the module exists and that the
  method is public and callable on an instance. The command exits with 1 for
  findings and 0 for a clean scan. Missing roots, a missing SDK class or an entirely
  unresolved SDK surface also fail the command.
- Only a receiver spelled `sdk` is recognized. Aliases, bracket access and
  destructured calls are outside scope. A different object named `sdk` can
  produce false positives. Malformed fragments rely on parser recovery. This
  check cannot prove syntax, signatures, return shapes or runtime behavior.

For an intentionally historical example, put the exact comment
`// sdk-call-check: historical` on the first line inside its fence. It skips only
that fence. Keep the current example in a separate, unmarked fence.

````markdown
```ts
// sdk-call-check: historical
await sdk.general.getJamSubscriptionStatus();
```

```ts
await sdk.general.getJamSubscription();
```
````

**Initial baseline (2026-12-23)**

| Check                | Measured result                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------- |
| `validate:examples`  | 50 selected files, 380 examples, 11 warnings, 96 guides outside the list                                      |
| `validate:doc-calls` | 131 Markdown files, 2,078 JS/TS fences, 0 historical skips, 2,563 calls checked                               |
| Findings             | 400 occurrences across 47 files, including 180 in English guides, 213 in Russian guides and 7 in module pages |

The counts include repeated calls, historical examples and deliberate mistakes.
Review each in context. The baseline is descriptive and suppresses no findings.

---

#### `validate-links.js`

**Purpose**: Validates markdown links in documentation files.

**What it checks:**

- Repository files and directories relative to the Markdown source, including hidden targets such as `../.github/workflows/main.yml`
- VitePress pages, directory indexes, public assets and repository destinations of site rewrites
- External URLs only with `validate:links:external`, using the configured exclusions and accepted HTTP status codes
- ✅ `#anchor` links resolve to a heading or `<a id="..."></a>` of the target page (`validate-anchors.mjs`)

**Local target rules** (shipping in 7.1.0)

Each distinct URL per source file counts once. The validator strips the query and fragment before decoding the path. It checks local destinations independently of the remote exclusions in `.markdown-link-check.json`. Site anchors have their own count and can fail even when the file exists.

- On site pages, `/guides/setup`, `/guides/setup.html` and `/guides/setup.md` resolve to `docs/guides/setup.md`. A directory route needs a published `index.md`. For `/api/`, `docs:build` copies `docs/api-templates/index.md` before rendering. Public assets come from `docs/public/`.
- The site rewrites source files, example scripts and project documents to GitHub. The validator checks their repository paths locally. Use `/examples/use-cases/financial-reports.md` for the site example since `../examples/…` points into the repository's `examples/` directory. The site redirects `/openapi/…` links to the external WB developer portal.
- Outside the site, a relative `.html` link requires the actual HTML file. A Markdown file with the same name only satisfies a site route.
- Discovery skips hidden entries, `node_modules/`, `dist/`, local planning drafts under `_bmad-output/planning-artifacts/` and the repository's `backlog/`. Links into that backlog, template placeholders such as `{{BASEURL}}` and `...`, and empty paths are outside the local count. The site anchor check still covers fragment-only links.
- Files in `docs/epics/` and `docs/stories/` excluded by `srcExclude` produce separate advisory diagnostics. See [historical tracker links](../docs/PROJECT_STATUS_SUMMARY.md#historical-tracker-links) for the template counts and replacements for stale navigation. Missing targets in other repository sources, including other pages excluded from the site, still fail validation.

**Anchor rules** (the same ones the docs site applies at build time, see `docs/.vitepress/config.ts`):

- A heading id is the VitePress slug of its text, e.g. `## Setup & Configuration` → `#setup-configuration`.
- A fragment that is not already an id is slugified first, so `#Setup & Configuration` and `#setup--configuration` reach the same heading.
- Only pages the docs site renders are checked: markdown under `docs/` that is not in `srcExclude`. Files rendered by GitHub (README, CONTRIBUTING, planning docs) use different heading ids and are counted as "not checked".

**Usage:**

```bash
npm run validate:links           # Offline, also used by CI and validate:all
npm run validate:links:external  # Include network checks
```

Both commands skip the repository's `backlog/` directory. The offline check skips URLs with a scheme and protocol-relative URLs (`//host/path`). Broken active targets, dangling site anchors and checker errors cause a nonzero exit.

**Output (anchor part of the summary):**

```
🔍 Dangling anchors: 1
  ✖ docs/guides/example.md:42  #missing-section  (target: guides/example.md)

Anchor links checked: 1025 (across 1016 docs site pages)
Dangling anchors: 1
Anchor links outside the docs site (not checked): 71
```

---

#### `validate-anchors.mjs`

**Purpose**: Resolves `#fragment` links of the docs site pages. Called by `validate-links.js`; no separate npm script.

**How it works:**

1. Parses each site page with markdown-it (the parser VitePress uses) and collects its ids: heading slugs, with `-1`, `-2` suffixes for repeated headings, plus explicit `<a id="..."></a>` anchors.
2. For every link with a fragment it resolves the target page the way VitePress does (`/guides/foo`, `../bar.html`, `../../api/modules`) and accepts the fragment when it is an id of that page, directly or after slugification.
3. Links to or from files outside the docs site, external links and links without a fragment are not checked.

Unit tests: `tests/unit/scripts/validate-anchors.test.ts`.

---

#### `generate-shard-index.cjs`

**Purpose**: Writes `wildberries_api_doc/SHARD_INDEX.md` from the `_index.yaml` manifest of every sharded module. Run `npm run docs:shard-index` after changing the WB snapshot.

**How it works:**

1. Reads each `wildberries_api_doc/<module>/_index.yaml` and counts the operations and lines of every listed shard file.
2. Lists the shards per module, the unsharded top-level YAML files, and every shard whose declared `endpoints` differ from the counted operations.
3. With `--check` it compares the result to the committed file and exits 1 when they differ. `npm run validate:shards` runs this check after `validate_shards.cjs`.

Unit tests: `tests/unit/scripts/validate-shards.test.ts`.

#### `check-wb-doc-anchors.mjs` — WB doc anchors

Checks every `dev.wildberries.ru/openapi/<chapter>#tag/<anchor>` link (and chapter-only links) in the living docs (`src/`, `examples/`, `docs/guides`, `docs/modules`, `docs/getting-started`, README, CLAUDE.md) against the tags of WB's live swagger YAMLs. WB's anchor for a tag is its `x-tagKey`; an operation is `#tag/<tagKey>/operation/<operationId>`. A stale anchor still loads the chapter page, so `validate:links` cannot catch it. Needs network, so it is not part of CI.

```bash
npm run validate:wb-anchors                                  # fetch the live YAMLs and check
node scripts/check-wb-doc-anchors.mjs --save /tmp/wb-specs   # also keep the fetched YAMLs
node scripts/check-wb-doc-anchors.mjs --specs /tmp/wb-specs  # reuse saved YAMLs (offline)
```

Exits 1 and lists `file:line` for each unknown chapter, renamed chapter, unknown tag, unknown operation, unknown section slug or legacy `paths/~1...` anchor.

- **Section slugs** (for example `#tag/introduction/Limity-zaprosov`) are validated against the headings (`#`...`######`) of the tag `description`/`x-description` in the YAML, transliterated the way WB's Redoc renders them (`headingSlug()` in the script: Cyrillic to Latin, case kept, punctuation dropped, spaces to `-`). The algorithm was checked on all 9 headings of `01-general` against the rendered page ids. Letters absent from those headings (for example `х`, `ц`, `щ`) follow the standard map and are unverified; if a new heading breaks the check, compare with the element ids of the live page and fix `TRANSLIT`.
- **Retired host.** Any `openapi.wildberries.ru` link fails (the host no longer serves pages); use `dev.wildberries.ru/openapi/<chapter>#tag/<tagKey>/operation/<operationId>`.
- **Sandbox page.** `dev.wildberries.ru/(en/)docs/openapi-other/sandbox-environment` is a real page that is not part of the swagger chapters. Its tag/operation anchors are checked against the `SANDBOX_ANCHORS` allowlist in the script; add a new anchor there only after confirming the element id on the rendered page.

---

### Performance Benchmarking

#### `benchmark-latency.ts`

**Purpose**: Measures API response latency across different SDK methods.

**Usage:**

```bash
tsx scripts/benchmark-latency.ts
```

**Metrics:**

- P50, P95, P99 latencies
- Average response time
- Min/max latency
- Standard deviation

---

#### `benchmark-throughput.ts`

**Purpose**: Measures SDK throughput (requests per second).

**Usage:**

```bash
tsx scripts/benchmark-throughput.ts
```

**Metrics:**

- Total requests/second
- Concurrent request handling
- Rate limit compliance
- Error rate under load

---

#### `benchmark-memory.ts`

**Purpose**: Tracks memory usage patterns during SDK operations.

**Usage:**

```bash
tsx scripts/benchmark-memory.ts
```

**Metrics:**

- Memory allocation per operation
- Memory leaks detection
- Heap usage patterns
- Garbage collection impact

---

## 🔄 CI/CD Integration

GitHub Actions runs the offline link and existing example checks as blocking
steps. The `validate:doc-calls` step runs on Node 20 and has been blocking since
TASK-404 brought the scan to 0 findings. It runs separately from `validate:all`.

### Verifying SDK documentation changes

Update the relevant documentation alongside the source. Both example checks
derive method names automatically. Run the focused regression tests and inspect
the call report for affected pages.

```bash
npm test -- tests/unit/scripts/validate-doc-calls.test.ts
npm run validate:links
npm run validate:examples
npm run validate:doc-calls
```

---

## 📝 Script Maintenance

### Adding New Validators

Template for new validation scripts:

```typescript
#!/usr/bin/env tsx
/**
 * [Script Name]
 *
 * Purpose: [What it validates]
 * Usage: npm run validate:[name]
 */

// Your validation logic here

// Exit codes
process.exit(errors.length > 0 ? 1 : 0);
```

### Best Practices

1. **Always use tsx**: Scripts use TypeScript via `tsx`
2. **Clear output**: Use colors and formatting
3. **Exit codes**: 0 = success, 1 = failure
4. **npm scripts**: Add to package.json
5. **CI integration**: Add to GitHub Actions
6. **Documentation**: Update this README

---

## 🔗 Related Documentation

- [Troubleshooting Guide](../docs/guides/troubleshooting.md) - Validated by `validate-doc-examples.ts`
- [GitHub Actions Workflow](../.github/workflows/main.yml) - CI/CD configuration
- [Contributing Guide](../CONTRIBUTING.md) - Development guidelines
- [Package Scripts](../package.json) - All available npm commands

---

**Last Updated**: 2024-10-27
**Maintained By**: SDK Contributors

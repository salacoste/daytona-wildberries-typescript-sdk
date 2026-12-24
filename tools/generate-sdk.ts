#!/usr/bin/env node
/**
 * Wildberries SDK Code Generator
 *
 * Usage: npm run generate -- [--types-only] [--check | --audit | --force] [--skip-typecheck] [--verbose] [spec.yaml ...]
 *
 * SDK modules are staged for diagnostics only. Even explicit --force cannot
 * change protected paths. Custom generated outputs share the CLI and API gate.
 */

import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  unlinkSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join, normalize, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { parseOpenAPISpec, extractSchemas, getModuleName } from './generators/yaml-parser.js';
import { createSchemaResolver, type SchemaResolver } from './generators/type-mapper.js';
import { generateTypeScriptInterface } from './generators/schema-to-interface.js';
import { generateFileHeader as typeHeader, writeTypesToFile } from './generators/file-writer.js';
import { parsePaths } from './generators/path-parser.js';
import {
  generateFileHeader as moduleHeader,
  generateModuleClass,
} from './generators/module-class-generator.js';
import { getModuleFilePath, writeGeneratedModule } from './generators/module-file-writer.js';
import { generateRateLimitMap } from './generators/rate-limit-parser.js';
import {
  generateRateLimitConfigCode,
  getRateLimitConfigFilePath,
  writeRateLimitConfig,
} from './generators/rate-limit-file-writer.js';

const USAGE = [
  'Usage: npm run generate -- [--types-only] [--check | --audit | --force] [--skip-typecheck] [--verbose] [spec.yaml ...]',
  '  --check verifies output scope and generated files. --audit also compares protected bytes.',
  '  --force needs explicit spec paths and cannot replace protected SDK sources.',
  '  A forced run that changes files ends with the project type-check; --skip-typecheck omits it.',
].join('\n');
const PREVIEW_LIMIT = 10;
const TYPECHECK_ERROR_LIMIT = 20;
const TYPECHECK_OUTPUT_LIMIT = 16 * 1024 * 1024;
const requireFromTool = createRequire(import.meta.url);

// Inventory by output identity. A renamed spec, shard or archived input can
// address the same SDK files as the active spec. Reserve the entire namespace,
// including paths a spec no longer emits (otherwise force could delete them).
const SUPPLEMENTAL = '1_0_0';
const DEFAULT_INPUTS = new Map([
  ['wildberries_api_doc/01-general.yaml', 'general'],
  ['wildberries_api_doc/02-products.yaml', 'products'],
  ['wildberries_api_doc/03-orders-fbs.yaml', 'orders-fbs'],
  ['wildberries_api_doc/04-orders-dbs.yaml', 'orders-dbs'],
  ['wildberries_api_doc/06-in-store-pickup.yaml', 'in-store-pickup'],
  ['wildberries_api_doc/07-orders-fbw.yaml', 'orders-fbw'],
  ['wildberries_api_doc/08-promotion.yaml', 'promotion'],
  ['wildberries_api_doc/09-communications.yaml', 'communications'],
  ['wildberries_api_doc/10-tariffs.yaml', 'tariffs'],
  ['wildberries_api_doc/11-analytics.yaml', 'analytics'],
  ['wildberries_api_doc/12-reports.yaml', 'reports'],
  ['wildberries_api_doc/13-finances.yaml', 'finances'],
  ['wildberries_api_doc/99-supplemental.yaml', SUPPLEMENTAL],
]);
const DEFAULT_SCHEMA_FILES = [...DEFAULT_INPUTS.keys()].filter(
  (file) => DEFAULT_INPUTS.get(file) !== SUPPLEMENTAL
);
const PROTECTED_MODULES = new Set([
  ...DEFAULT_INPUTS.values(),
  'user-management',
  'returns',
  'sandbox-dbs',
]);

interface GenerationCounts {
  types: number;
  methods: number;
  endpoints: number;
}

interface GeneratedModule extends GenerationCounts {
  moduleName: string;
}

interface GenerationOptions {
  outputRoot: string;
  typesOnly?: boolean;
  sourceByModule?: Map<string, string>;
}

export interface GenerateFromSwaggerOptions {
  /** Checkout directory that receives the generated files. Defaults to the working directory. */
  outputRoot?: string;
  /** Generate type files only. */
  typesOnly?: boolean;
  /**
   * Apply differences to the checkout, like the CLI does with `--force`. Without it a
   * checkout that differs from the generated output is left untouched. Protected paths always win.
   */
  force?: boolean;
}

export interface GenerationResult extends GenerationCounts {
  /** True when the generated files were written to the checkout. */
  written: boolean;
  /** Differences between the generated output and the checkout, before anything was applied. */
  differences: readonly FileDifference[];
  /** Hand-maintained paths excluded from byte comparison and application. */
  protectedPaths: readonly string[];
}

const EMPTY_RESULT: GenerationResult = {
  types: 0,
  methods: 0,
  endpoints: 0,
  written: false,
  differences: [],
  protectedPaths: [],
};

/**
 * Generates TypeScript types, a module class, and rate limits from a single OpenAPI YAML file.
 *
 * The output goes through the same write gate as the CLI: it is generated in a temporary
 * directory and copied into the checkout only when the checkout already matches or when
 * `force` is set. Protected and conflicting paths are never overwritten. Unlike the CLI, this function
 * runs no type-check afterwards.
 *
 * @param swaggerPath - Path to the OpenAPI YAML file
 * @param options - Checkout directory, output mode, and whether to apply differences
 * @returns Counts, the write decision, and the differences, or all zeros on error
 * @example
 * ```typescript
 * const result = generateFromSwagger('custom.yaml', { force: true });
 * if (!result.written) console.error(result.differences);
 * ```
 */
export function generateFromSwagger(
  swaggerPath: string,
  options: GenerateFromSwaggerOptions = {}
): GenerationResult {
  const typesOnly = options.typesOnly ?? false;
  const outputRoot = options.outputRoot ?? process.cwd();
  const stagingRoot = mkdtempSync(join(tmpdir(), 'wb-sdk-generate-'));
  try {
    const generated = generateSwagger(swaggerPath, { outputRoot: stagingRoot, typesOnly });
    if (generated.types === 0 && generated.methods === 0) return EMPTY_RESULT;
    const scope = inspectOutputs(
      stagingRoot,
      outputRoot,
      new Map([[generated.moduleName, swaggerPath]]),
      typesOnly
    );
    const { differences, protectedPaths } = scope;
    const written = decideWrite(scope, options.force ?? false) === 'apply';
    if (written) {
      applyGeneratedFiles(stagingRoot, outputRoot, scope.files, differences);
    } else if (protectedPaths.length) {
      process.stderr.write(`No files written for ${swaggerPath}: protected source.\n`);
    } else if (differences.length > 0) {
      process.stderr.write(
        `No files written for ${swaggerPath}. Review ${differences.length} differences.\n`
      );
    }
    return {
      types: generated.types,
      methods: generated.methods,
      endpoints: generated.endpoints,
      written,
      differences,
      protectedPaths,
    };
  } catch (error: unknown) {
    reportInputError(swaggerPath, error);
    return EMPTY_RESULT;
  } finally {
    rmSync(stagingRoot, { recursive: true, force: true });
  }
}

function reportInputError(file: string, error: unknown): void {
  process.stderr.write(`✗ Error generating SDK from ${file}: ${errorMessage(error)}\n`);
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function generateSwagger(swaggerPath: string, options: GenerationOptions): GeneratedModule {
  const { outputRoot, typesOnly, sourceByModule } = options;
  const spec = parseOpenAPISpec(swaggerPath);
  const moduleName = getModuleName(spec);
  if (!/^[\w-]+$/.test(moduleName)) {
    throw new Error(`Invalid module name: ${moduleName}`);
  }

  const previousSource = sourceByModule?.get(moduleName);
  if (previousSource) {
    throw new Error(`Module "${moduleName}" is already generated from ${previousSource}`);
  }
  sourceByModule?.set(moduleName, swaggerPath);

  const sourceFileName = basename(swaggerPath);
  const schemas = extractSchemas(spec);
  const resolve = createSchemaResolver(schemas, moduleName);
  const types = generateTypes(schemas, moduleName, sourceFileName, outputRoot, resolve);
  if (typesOnly) return { moduleName, types, methods: 0, endpoints: 0 };

  const methods = generateModule(spec, moduleName, sourceFileName, outputRoot, resolve);
  const endpoints = generateRateLimits(spec, moduleName, sourceFileName, outputRoot);
  return { moduleName, types, methods, endpoints };
}

/**
 * Generates TypeScript types from OpenAPI specification
 *
 * @param schemas - Schema definitions
 * @param moduleName - Module name
 * @param sourceFileName - Source file name
 * @param outputRoot - Root directory for generated files
 * @param resolve - Component name lookup for this spec
 * @returns Number of interfaces generated
 */
function generateTypes(
  schemas: ReturnType<typeof extractSchemas>,
  moduleName: string,
  sourceFileName: string,
  outputRoot: string,
  resolve: SchemaResolver
): number {
  // Generate TypeScript interfaces
  const interfaces: string[] = [];

  for (const [schemaName, schema] of Object.entries(schemas)) {
    const interfaceCode = generateTypeScriptInterface(schemaName, schema, resolve);
    interfaces.push(interfaceCode);
  }

  // Write to file
  if (interfaces.length > 0) {
    writeTypesToFile(moduleName, interfaces, sourceFileName, outputRoot);
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    process.stdout.write(`⚠ No schemas found in ${moduleName}\n`);
  }

  return interfaces.length;
}

/**
 * Generates module class from OpenAPI specification
 *
 * @param spec - Parsed OpenAPI specification
 * @param moduleName - Module name
 * @param sourceFileName - Source file name
 * @param outputRoot - Root directory for generated files
 * @param resolve - Component name lookup for this spec
 * @returns Number of methods generated
 */
function generateModule(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  spec: any,
  moduleName: string,
  sourceFileName: string,
  outputRoot: string,
  resolve: SchemaResolver
): number {
  // Extract paths and parse operations
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
  const paths = spec.paths ?? {};
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
  const operations = parsePaths(paths, spec.components);

  if (operations.length === 0) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    process.stdout.write(`⚠ No operations found in ${moduleName}\n`);
    return 0;
  }

  // Extract spec-level servers for base URL fallback
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
  const specServers = spec.servers ?? [];

  // Generate module class
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const module = generateModuleClass(operations, moduleName, sourceFileName, specServers, resolve);

  // Write to file
  writeGeneratedModule(module, outputRoot);

  return module.methods.length;
}

/**
 * Generates rate limit configuration from OpenAPI specification
 *
 * @param spec - Parsed OpenAPI specification
 * @param moduleName - Module name
 * @param sourceFileName - Source file name
 * @param outputRoot - Root directory for generated files
 * @returns Number of endpoints configured
 */
function generateRateLimits(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  spec: any,
  moduleName: string,
  sourceFileName: string,
  outputRoot: string
): number {
  // Extract paths and parse operations
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
  const paths = spec.paths ?? {};
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
  const operations = parsePaths(paths, spec.components);

  if (operations.length === 0) {
    // eslint-disable-next-line no-console
    console.warn(`⚠ No operations found in ${moduleName} for rate limit generation`);
    return 0;
  }

  // Build method name map from operations
  // We need to match the method names generated by generateModuleClass
  const methodNames = new Map<string, string>();

  for (const operation of operations) {
    const operationKey = `${operation.path}:${operation.method}`;

    // Generate method name using same logic as module generator
    // For now, use operationId or generate from path
    const methodName =
      operation.operationId ?? generateMethodNameFromPath(operation.path, operation.method);

    methodNames.set(operationKey, methodName);
  }

  // Generate rate limit map
  const rateLimits = generateRateLimitMap(operations, moduleName, methodNames);

  // Write rate limit configuration file
  writeRateLimitConfig(rateLimits, moduleName, sourceFileName, outputRoot);

  return Object.keys(rateLimits).length;
}

/**
 * Generates method name from path and HTTP method
 * Simple implementation - should match module-method-generator logic
 *
 * @param path - API path
 * @param method - HTTP method
 * @returns Generated method name
 */
function generateMethodNameFromPath(path: string, method: string): string {
  // Remove leading slash and split by /
  const parts = path.replace(/^\//, '').split('/');

  // Filter out parameter placeholders and api/v1 prefixes
  const meaningfulParts = parts.filter(
    (p) => !p.startsWith('{') && !p.startsWith(':') && p !== 'api' && !/^v\d+$/.test(p)
  );

  // Convert to camelCase
  const baseName = meaningfulParts
    .map((part, index) => {
      const camelPart = part.replace(/-./g, (x) => x[1].toUpperCase());
      return index === 0 ? camelPart : camelPart.charAt(0).toUpperCase() + camelPart.slice(1);
    })
    .join('');

  // Prefix with HTTP method if not GET
  if (method === 'get') {
    return baseName || 'get';
  }

  return method + (baseName.charAt(0).toUpperCase() + baseName.slice(1));
}

function listGeneratedFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? listGeneratedFiles(path) : [path];
  });
}

type DifferenceKind = 'changed' | 'missing' | 'conflicting' | 'obsolete';

interface FileDifference {
  kind: DifferenceKind;
  path: string;
}

function selectedOutputPaths(modules: Iterable<string>, typesOnly: boolean): string[] {
  const paths: string[] = [];
  for (const moduleName of modules) {
    paths.push(join('src', 'types', `${moduleName}.types.ts`));
    if (!typesOnly) {
      paths.push(normalize(getModuleFilePath(moduleName)));
      paths.push(normalize(getRateLimitConfigFilePath(moduleName)));
    }
  }
  return paths;
}

// Staging alone cannot reveal a new input or checkout target that the default
// run never selects. Check the same file families as the SDK inventory test.
function checkDefaultCheckout(outputs: string[]): void {
  const known = new Set([
    ...outputs,
    ...[...DEFAULT_INPUTS.keys()].map((path) => normalize(path)),
    normalize('wildberries_api_doc/11-analytics.v2-deprecated.yaml'),
    ...selectedOutputPaths(['user-management'], false),
    normalize('src/types/returns.types.ts'),
    normalize('src/modules/returns/index.ts'),
    normalize('src/config/sandbox-dbs-rate-limits.ts'),
  ]);
  function check(path: string): void {
    if (!known.has(path)) throw new Error(`Unclassified generator path: ${path}`);
  }
  for (const file of readdirSync('wildberries_api_doc')) {
    if (/\.ya?ml$/i.test(file)) check(join('wildberries_api_doc', file));
  }
  for (const file of readdirSync('src/types')) {
    if (file.endsWith('.types.ts')) check(join('src/types', file));
  }
  for (const file of readdirSync('src/config')) {
    if (file.endsWith('-rate-limits.ts')) check(join('src/config', file));
  }
  for (const entry of readdirSync('src/modules', { withFileTypes: true })) {
    const path = join('src/modules', entry.name, 'index.ts');
    if (
      entry.isSymbolicLink() ||
      (entry.isDirectory() && checkoutPathKind('.', path) !== 'missing')
    ) {
      check(path);
    }
  }
}

/**
 * Classifies one checkout-relative output path without following symlinks.
 *
 * @param checkoutRoot - Directory that holds the checkout
 * @param path - Output path relative to the checkout
 * @param directory - Whether the path must be a directory
 * @returns Whether the path exists in the expected form
 */
function checkoutPathKind(
  checkoutRoot: string,
  path: string,
  directory = false
): 'present' | 'missing' | 'conflicting' {
  const parent = dirname(path);
  if (parent !== '.') {
    const parentKind = checkoutPathKind(checkoutRoot, parent, true);
    if (parentKind !== 'present') return parentKind;
  }

  const entry = lstatSync(join(checkoutRoot, path), { throwIfNoEntry: false });
  if (!entry) return 'missing';
  return (directory ? entry.isDirectory() : entry.isFile() && entry.nlink === 1)
    ? 'present'
    : 'conflicting';
}

// Reuse the writers' exact attribution even when a file is no longer emitted.
function customHeader(path: string, name: string, source: string): string {
  const file = basename(source);
  if (path === normalize(getModuleFilePath(name))) return moduleHeader(file);
  if (path === normalize(getRateLimitConfigFilePath(name))) {
    return generateRateLimitConfigCode({}, name, file).split(' */', 1)[0] + ' */';
  }
  return typeHeader(name, file);
}

interface OutputScope {
  files: string[];
  protectedPaths: string[];
  differences: FileDifference[];
}

/** Only explicit custom inputs may claim new files. Existing custom files
 * must still carry the generator banner for that input, even for deletion.
 * The SDK reservation takes precedence over any historical banner. */
function inspectOutputs(
  stagingRoot: string,
  checkoutRoot: string,
  sources: Map<string, string>,
  typesOnly: boolean,
  audit = false
): OutputScope {
  const files = listGeneratedFiles(stagingRoot)
    .map((file) => relative(stagingRoot, file))
    .sort();
  if (files.length === 0) throw new Error('No generator output to inspect');
  const selected = new Set<string>();
  const names = new Set<string>();
  const emitted = new Set(files);
  const protectedPaths: string[] = [];
  const differences: FileDifference[] = [];
  for (const [name, source] of sources) {
    if (names.has(name.toLowerCase())) throw new Error(`Overlapping module: ${name}`);
    names.add(name.toLowerCase());
    const reserved = PROTECTED_MODULES.has(name.toLowerCase());
    for (const path of selectedOutputPaths([name], typesOnly)) {
      selected.add(path);
      const kind = checkoutPathKind(checkoutRoot, path);
      if (!emitted.has(path) && kind === 'missing') continue;
      if (reserved) protectedPaths.push(path);
      if (kind !== 'present') {
        differences.push({ kind, path });
        continue;
      }
      if (reserved && !audit) continue;
      const contents = readFileSync(join(checkoutRoot, path));
      if (!reserved && !contents.toString('utf8').startsWith(customHeader(path, name, source))) {
        protectedPaths.push(path);
        if (!audit) {
          differences.push({ kind: 'conflicting', path });
          continue;
        }
      }
      if (!emitted.has(path)) {
        differences.push({ kind: 'obsolete', path });
      } else if (!contents.equals(readFileSync(join(stagingRoot, path)))) {
        differences.push({ kind: 'changed', path });
      }
    }
  }
  for (const path of files) {
    if (!selected.has(path)) throw new Error(`Unclassified generator output: ${path}`);
  }
  return { files, protectedPaths, differences };
}

type WriteDecision = 'apply' | 'conflict' | 'protected' | 'blocked';

function decideWrite(scope: OutputScope, force: boolean): WriteDecision {
  if (scope.differences.some(({ kind }) => kind === 'conflicting')) return 'conflict';
  if (scope.protectedPaths.length) return 'protected';
  return force || scope.differences.length === 0 ? 'apply' : 'blocked';
}

function applyGeneratedFiles(
  stagingRoot: string,
  checkoutRoot: string,
  files: string[],
  differences: readonly FileDifference[]
): void {
  for (const file of files) {
    const targetPath = join(checkoutRoot, file);
    mkdirSync(dirname(targetPath), { recursive: true });
    copyFileSync(join(stagingRoot, file), targetPath);
  }
  for (const { kind, path } of differences) {
    if (kind === 'obsolete') unlinkSync(join(checkoutRoot, path));
  }
}

function findTsconfig(directory: string): string | undefined {
  let current = directory;
  for (;;) {
    const candidate = join(current, 'tsconfig.json');
    if (existsSync(candidate)) return candidate;
    const parent = dirname(current);
    if (parent === current) return undefined;
    current = parent;
  }
}

/**
 * Type-checks the checkout after generated files were applied with `--force`.
 *
 * Runs the project compiler once (`tsc --noEmit`) with the nearest `tsconfig.json`.
 * Without a `tsconfig.json` the compiler prints its help and exits with status 0,
 * so a missing configuration counts as a failure instead of a pass.
 *
 * @returns True when the project compiles
 */
function typecheckCheckout(): boolean {
  process.stdout.write('Type-checking the checkout with tsc --noEmit.\n');
  const tsconfig = findTsconfig(process.cwd());
  if (tsconfig === undefined) {
    process.stderr.write(
      'No tsconfig.json found for the checkout, so the generated files cannot be type-checked. Add one or pass --skip-typecheck.\n'
    );
    return false;
  }
  let compiler: string;
  try {
    compiler = join(dirname(dirname(requireFromTool.resolve('typescript'))), 'bin', 'tsc');
  } catch {
    process.stderr.write(
      'The typescript package is not installed, so the generated files cannot be type-checked. Run npm install or pass --skip-typecheck.\n'
    );
    return false;
  }
  const result = spawnSync(
    process.execPath,
    [compiler, '--noEmit', '--pretty', 'false', '--project', tsconfig],
    { encoding: 'utf8', maxBuffer: TYPECHECK_OUTPUT_LIMIT }
  );
  if (result.error) {
    process.stderr.write(
      `Could not run the TypeScript type-check: ${errorMessage(result.error)}\n`
    );
    return false;
  }
  if (result.status === 0) {
    process.stdout.write('✓ Generated output passes the TypeScript type-check.\n');
    return true;
  }
  const lines = `${result.stdout}${result.stderr}`.split('\n').filter((line) => line.trim() !== '');
  for (const line of lines.slice(0, TYPECHECK_ERROR_LIMIT)) process.stderr.write(`${line}\n`);
  if (lines.length > TYPECHECK_ERROR_LIMIT) {
    process.stderr.write(`… ${lines.length - TYPECHECK_ERROR_LIMIT} more lines.\n`);
  }
  process.stderr.write(
    'Generated files are written, but the TypeScript type-check failed. Review "git status" and revert unintended changes.\n'
  );
  return false;
}

function reportDifferences(differences: FileDifference[], verbose: boolean): void {
  const counts = { changed: 0, missing: 0, conflicting: 0, obsolete: 0 };
  for (const { kind } of differences) counts[kind]++;

  const summary = Object.entries(counts).map(([kind, count]) => `${count} ${kind}`);
  process.stderr.write(
    `Generated file comparison (${differences.length} total): ${summary.join(', ')}.\n`
  );
  const shown = verbose ? differences : differences.slice(0, PREVIEW_LIMIT);
  for (const { kind, path } of shown) process.stderr.write(`  ${kind}: ${path}\n`);
  if (shown.length < differences.length) {
    process.stderr.write(
      `  … ${differences.length - shown.length} more; use --verbose to list all.\n`
    );
  }
}

function main(args: string[]): number {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      'types-only': { type: 'boolean', default: false },
      audit: { type: 'boolean', default: false },
      check: { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
      'skip-typecheck': { type: 'boolean', default: false },
      verbose: { type: 'boolean', default: false },
    },
  });
  if (values.audit && (values.force || values.check)) {
    process.stderr.write('--audit cannot be combined with --check or --force.\n');
    return 2;
  }
  if (values.check && values.force) {
    process.stderr.write('--check and --force cannot be used together.\n');
    return 2;
  }
  if (values.force && positionals.length === 0) {
    process.stderr.write(
      '--force requires explicit spec paths. The default inputs include modules with maintained code that the generator does not reproduce.\n' +
        `${USAGE}\n`
    );
    return 2;
  }
  const typesOnly = values['types-only'];
  const invalidPath = positionals.find((file) => !/\.ya?ml$/i.test(file));
  if (invalidPath !== undefined) {
    throw new Error(`Invalid input argument "${invalidPath}". Expected a .yaml or .yml path.`);
  }

  const defaultFiles = typesOnly ? DEFAULT_SCHEMA_FILES : [...DEFAULT_INPUTS.keys()];
  const inputs = positionals.length > 0 ? positionals : defaultFiles;
  const outputRoot = mkdtempSync(join(tmpdir(), 'wb-sdk-generate-'));

  try {
    const totals: GenerationCounts = { types: 0, methods: 0, endpoints: 0 };
    const options = { outputRoot, typesOnly, sourceByModule: new Map<string, string>() };
    let failures = 0;

    for (const file of inputs) {
      try {
        const result = generateSwagger(file, options);
        if (result.types === 0 && result.methods === 0) {
          throw new Error(
            typesOnly ? 'No types to generate' : 'No types or operations to generate'
          );
        }
        if (positionals.length === 0) {
          const expected = DEFAULT_INPUTS.get(file);
          if (result.moduleName !== expected) {
            throw new Error(`Unexpected output scope for ${file} (expected ${expected})`);
          }
        }
        totals.types += result.types;
        totals.methods += result.methods;
        totals.endpoints += result.endpoints;
      } catch (error: unknown) {
        failures++;
        reportInputError(file, error);
      }
    }

    if (failures > 0) {
      process.stderr.write(`Generation failed for ${failures}/${inputs.length} input files.\n`);
      return 1;
    }

    const scope = inspectOutputs(outputRoot, '.', options.sourceByModule, typesOnly, values.audit);
    const { files, protectedPaths, differences } = scope;
    if (positionals.length === 0) {
      const expected = selectedOutputPaths(options.sourceByModule.keys(), typesOnly).filter(
        (path) => path !== join('src', 'types', `${SUPPLEMENTAL}.types.ts`)
      );
      if (files.length !== expected.length || expected.some((path) => !files.includes(path))) {
        throw new Error('Default output inventory changed. Review generation ownership.');
      }
    }
    const generated = files.filter((path) => !protectedPaths.includes(path)).length;
    process.stdout.write(
      `Output scope: ${protectedPaths.length} protected, ${generated} generated.\n`
    );
    if (values.verbose) {
      for (const path of protectedPaths) process.stdout.write(`  protected: ${path}\n`);
    }
    if (values.force || differences.length > 0) reportDifferences(differences, values.verbose);

    if (values.check || values.audit) {
      if (differences.length > 0) return 1;
      if (values.check && !positionals.length && !typesOnly) checkDefaultCheckout(files);
      if (generated) process.stdout.write('Generated files match.\n');
      else if (values.check) process.stdout.write('No generator-owned files to compare.\n');
    } else {
      const decision = decideWrite(scope, values.force);
      if (decision === 'protected') {
        process.stderr.write(
          'No files written. Protected sources cannot be replaced with --force.\n'
        );
        if (values.force || differences.length) return 1;
      }
      if (decision === 'conflict') {
        process.stderr.write(
          'No files written. Resolve conflicting paths and rerun the generator.\n'
        );
        return 1;
      }
      if (decision === 'blocked') {
        process.stderr.write(
          'No files written. Review the generated differences in a disposable checkout, then rerun with --force with the same spec paths to apply them.\n'
        );
        return 1;
      }
      if (decision === 'apply') {
        if (values.force) process.stderr.write('Applying generated files with --force.\n');
        applyGeneratedFiles(outputRoot, '.', files, differences);
      }
    }

    process.stdout.write(
      `Generated ${totals.types} types, ${totals.methods} methods, and ${totals.endpoints} rate limit configs from ${inputs.length}/${inputs.length} files.\n`
    );
    if (values.force && differences.length > 0 && !values['skip-typecheck']) {
      return typecheckCheckout() ? 0 : 1;
    }
    return 0;
  } finally {
    rmSync(outputRoot, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error: unknown) {
    process.stderr.write(`${errorMessage(error)}\n`);
    process.stderr.write(`${USAGE}\n`);
    process.exitCode = 1;
  }
}

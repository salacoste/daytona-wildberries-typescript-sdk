#!/usr/bin/env node
/**
 * Wildberries SDK Code Generator
 *
 * Usage: npm run generate -- [--types-only] [--check | --force] [--verbose] [spec.yaml ...]
 */

import {
  copyFileSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  unlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, normalize, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { parseOpenAPISpec, extractSchemas, getModuleName } from './generators/yaml-parser.js';
import type { OpenAPISpec } from './generators/yaml-parser.js';
import { generateTypeScriptInterface } from './generators/schema-to-interface.js';
import { writeTypesToFile } from './generators/file-writer.js';
import { parsePaths } from './generators/path-parser.js';
import { generateModuleClass } from './generators/module-class-generator.js';
import { getModuleFilePath, writeGeneratedModule } from './generators/module-file-writer.js';
import { generateRateLimitMap } from './generators/rate-limit-parser.js';
import {
  getRateLimitConfigFilePath,
  writeRateLimitConfig,
} from './generators/rate-limit-file-writer.js';

const USAGE =
  'Usage: npm run generate -- [--types-only] [--check | --force] [--verbose] [spec.yaml ...]';
const PREVIEW_LIMIT = 10;

const DEFAULT_SCHEMA_FILES = [
  'wildberries_api_doc/01-general.yaml',
  'wildberries_api_doc/02-products.yaml',
  'wildberries_api_doc/03-orders-fbs.yaml',
  'wildberries_api_doc/04-orders-dbs.yaml',
  'wildberries_api_doc/06-in-store-pickup.yaml',
  'wildberries_api_doc/07-orders-fbw.yaml',
  'wildberries_api_doc/08-promotion.yaml',
  'wildberries_api_doc/09-communications.yaml',
  'wildberries_api_doc/10-tariffs.yaml',
  'wildberries_api_doc/11-analytics.yaml',
  'wildberries_api_doc/12-reports.yaml',
  'wildberries_api_doc/13-finances.yaml',
];

const DEFAULT_FILES = [...DEFAULT_SCHEMA_FILES, 'wildberries_api_doc/99-supplemental.yaml'];

interface GenerationCounts {
  types: number;
  methods: number;
  endpoints: number;
}

interface GenerationOptions {
  outputRoot: string;
  typesOnly?: boolean;
  sourceByModule?: Map<string, string>;
}

/**
 * Generates TypeScript types, a module class, and rate limits from a single OpenAPI YAML file.
 *
 * @param swaggerPath - Path to the OpenAPI YAML file
 * @returns Counts of generated types, methods, and endpoints, or all zeros on error
 */
export function generateFromSwagger(swaggerPath: string): GenerationCounts {
  try {
    return generateSwagger(swaggerPath, { outputRoot: process.cwd() });
  } catch (error: unknown) {
    reportInputError(swaggerPath, error);
    return { types: 0, methods: 0, endpoints: 0 };
  }
}

function reportInputError(file: string, error: unknown): void {
  process.stderr.write(`✗ Error generating SDK from ${file}: ${errorMessage(error)}\n`);
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function generateSwagger(swaggerPath: string, options: GenerationOptions): GenerationCounts {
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
  const types = generateTypes(spec, moduleName, sourceFileName, outputRoot);
  if (typesOnly) return { types, methods: 0, endpoints: 0 };

  const methods = generateModule(spec, moduleName, sourceFileName, outputRoot);
  const endpoints = generateRateLimits(spec, moduleName, sourceFileName, outputRoot);
  return { types, methods, endpoints };
}

/**
 * Generates TypeScript types from OpenAPI specification
 *
 * @param spec - Parsed OpenAPI specification
 * @param moduleName - Module name
 * @param sourceFileName - Source file name
 * @param outputRoot - Root directory for generated files
 * @returns Number of interfaces generated
 */
function generateTypes(
  spec: OpenAPISpec,
  moduleName: string,
  sourceFileName: string,
  outputRoot: string
): number {
  const schemas = extractSchemas(spec);

  // Generate TypeScript interfaces
  const interfaces: string[] = [];

  for (const [schemaName, schema] of Object.entries(schemas)) {
    const interfaceCode = generateTypeScriptInterface(schemaName, schema, schemas);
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
 * @returns Number of methods generated
 */
function generateModule(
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
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    process.stdout.write(`⚠ No operations found in ${moduleName}\n`);
    return 0;
  }

  // Extract spec-level servers for base URL fallback
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
  const specServers = spec.servers ?? [];

  // Generate module class
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  const module = generateModuleClass(operations, moduleName, sourceFileName, specServers);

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

function checkoutPathKind(path: string, directory = false): 'present' | 'missing' | 'conflicting' {
  const parent = dirname(path);
  if (parent !== '.') {
    const parentKind = checkoutPathKind(parent, true);
    if (parentKind !== 'present') return parentKind;
  }

  const entry = lstatSync(path, { throwIfNoEntry: false });
  if (!entry) return 'missing';
  return (directory ? entry.isDirectory() : entry.isFile()) ? 'present' : 'conflicting';
}

function compareGeneratedFiles(
  outputRoot: string,
  files: string[],
  selectedPaths: string[]
): FileDifference[] {
  const differences: FileDifference[] = [];
  for (const file of files) {
    const kind = checkoutPathKind(file);
    if (kind !== 'present') {
      differences.push({ kind, path: file });
    } else if (!readFileSync(join(outputRoot, file)).equals(readFileSync(file))) {
      differences.push({ kind: 'changed', path: file });
    }
  }

  const generatedPaths = new Set(files);
  for (const path of selectedPaths) {
    if (generatedPaths.has(path)) continue;
    const kind = checkoutPathKind(path);
    if (kind !== 'missing') {
      differences.push({ kind: kind === 'present' ? 'obsolete' : kind, path });
    }
  }
  return differences;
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
      check: { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
      verbose: { type: 'boolean', default: false },
    },
  });
  if (values.check && values.force) {
    process.stderr.write('--check and --force cannot be used together.\n');
    return 2;
  }
  const typesOnly = values['types-only'];
  const invalidPath = positionals.find((file) => !/\.ya?ml$/i.test(file));
  if (invalidPath !== undefined) {
    throw new Error(`Invalid input argument "${invalidPath}". Expected a .yaml or .yml path.`);
  }

  const defaultFiles = typesOnly ? DEFAULT_SCHEMA_FILES : DEFAULT_FILES;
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

    const files = listGeneratedFiles(outputRoot)
      .map((file) => relative(outputRoot, file))
      .sort();

    const selectedPaths = selectedOutputPaths(options.sourceByModule.keys(), typesOnly);
    const differences = compareGeneratedFiles(outputRoot, files, selectedPaths);
    if (values.force || differences.length > 0) reportDifferences(differences, values.verbose);

    if (values.check) {
      if (differences.length > 0) return 1;
      process.stdout.write('Generated files match.\n');
    } else {
      if (differences.some(({ kind }) => kind === 'conflicting')) {
        process.stderr.write(
          'No files written. Resolve conflicting paths and rerun the generator.\n'
        );
        return 1;
      }
      if (differences.length > 0 && !values.force) {
        process.stderr.write(
          'No files written. Review the generated differences in a disposable checkout, then rerun with --force to apply them.\n'
        );
        return 1;
      }
      if (values.force) process.stderr.write('Applying generated files with --force.\n');
      for (const file of files) {
        mkdirSync(dirname(file), { recursive: true });
        copyFileSync(join(outputRoot, file), file);
      }
      for (const { kind, path } of differences) {
        if (kind === 'obsolete') unlinkSync(path);
      }
    }

    process.stdout.write(
      `Generated ${totals.types} types, ${totals.methods} methods, and ${totals.endpoints} rate limit configs from ${inputs.length}/${inputs.length} files.\n`
    );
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

#!/usr/bin/env node
/**
 * Wildberries SDK Code Generator
 *
 * Usage: npm run generate -- [--types-only] [--check] [spec.yaml ...]
 */

import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { parseOpenAPISpec, extractSchemas, getModuleName } from './generators/yaml-parser.js';
import type { OpenAPISpec } from './generators/yaml-parser.js';
import { generateTypeScriptInterface } from './generators/schema-to-interface.js';
import { writeTypesToFile } from './generators/file-writer.js';
import { parsePaths } from './generators/path-parser.js';
import { generateModuleClass } from './generators/module-class-generator.js';
import { writeGeneratedModule } from './generators/module-file-writer.js';
import { generateRateLimitMap } from './generators/rate-limit-parser.js';
import { writeRateLimitConfig } from './generators/rate-limit-file-writer.js';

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
    const methodName = operation.operationId ??
      generateMethodNameFromPath(operation.path, operation.method);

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

function compareGeneratedFiles(outputRoot: string, files: string[]): boolean {
  const differences: string[] = [];
  for (const file of files) {
    const generated = readFileSync(join(outputRoot, file));
    try {
      if (!generated.equals(readFileSync(file))) differences.push(`changed: ${file}`);
    } catch (error: unknown) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      differences.push(`missing: ${file}`);
    }
  }

  if (differences.length > 0) {
    process.stderr.write(`Generated files differ:\n  ${differences.join('\n  ')}\n`);
    return false;
  }

  process.stdout.write('Generated files match.\n');
  return true;
}

function main(args: string[]): number {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      'types-only': { type: 'boolean', default: false },
      check: { type: 'boolean', default: false },
    },
  });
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

    if (values.check) {
      if (!compareGeneratedFiles(outputRoot, files)) return 1;
    } else {
      for (const file of files) {
        mkdirSync(dirname(file), { recursive: true });
        copyFileSync(join(outputRoot, file), file);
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
    process.stderr.write('Usage: npm run generate -- [--types-only] [--check] [spec.yaml ...]\n');
    process.exitCode = 1;
  }
}

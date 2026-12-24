/**
 * Module Class Generator
 *
 * Generates complete TypeScript module class with imports, class structure, and methods.
 * Creates production-ready module files ready for SDK integration.
 *
 * @module module-class-generator
 */

import type { ParsedOperation, ServerObject } from './path-parser.js';
import { generateMethod, type GeneratedMethod } from './module-method-generator.js';
import { MethodNameTracker } from './method-name-generator.js';
import { sanitizeTypeName, schemaResolver, type SchemaSource } from './type-mapper.js';

/**
 * Generated module class with all components
 */
export interface GeneratedModule {
  /** Module name (camelCase) */
  moduleName: string;
  /** Class name (PascalCase) */
  className: string;
  /** Complete module code */
  code: string;
  /** Generated methods */
  methods: GeneratedMethod[];
  /** Type names used in module (for imports) */
  typeNames: Set<string>;
}

/**
 * Generates complete module class from OpenAPI operations
 *
 * **Output Structure:**
 * 1. File header with auto-generation warning
 * 2. Imports (BaseClient + types)
 * 3. Module class with constructor
 * 4. Generated methods
 *
 * @param operations - Parsed OpenAPI operations
 * @param moduleName - Module name (e.g., 'general', 'products')
 * @param sourceFileName - OpenAPI source file name (for header)
 * @param specServers - Spec-level servers
 * @returns Generated module with complete code
 *
 * @example
 * ```typescript
 * const module = generateModuleClass(
 *   [{ path: '/ping', method: 'get', ... }],
 *   'general',
 *   '01-general.yaml',
 *   [{ url: 'https://common-api.wildberries.ru' }]
 * );
 *
 * console.log(module.code);
 * // /**
 * //  * Auto-generated module for general
 * //  * Generated from: wildberries_api_doc/01-general.yaml
 * //  * DO NOT EDIT MANUALLY
 * //  *\/
 * // import { BaseClient } from '../../client/base-client';
 * // import type { PingResponse } from '../../types/general.types';
 * //
 * // export class GeneralModule {
 * //   constructor(private client: BaseClient) {}
 * //   ...methods
 * // }
 * ```
 */
export function generateModuleClass(
  operations: ParsedOperation[],
  moduleName: string,
  sourceFileName: string,
  specServers: ServerObject[] = [],
  schemas: SchemaSource = {}
): GeneratedModule {
  const className = `${sanitizeTypeName(moduleName)}Module`;
  const resolve = schemaResolver(schemas);
  const tracker = new MethodNameTracker();
  const generatedMethods: GeneratedMethod[] = [];
  const typeNames = new Set<string>();

  // Generate all methods
  for (const operation of operations) {
    try {
      // Collect only references actually emitted by this successful method.
      const imports = new Set<string>();
      const method = generateMethod(operation, specServers, (key) => {
        const name = resolve(key);
        if (name !== 'unknown') imports.add(name);
        return name;
      });

      // Ensure unique method name
      const uniqueName = tracker.register(method.name);
      if (uniqueName !== method.name) {
        // Update method code with unique name
        method.code = method.code.replace(
          new RegExp(`async ${method.name}\\(`, 'g'),
          `async ${uniqueName}(`
        );
        method.name = uniqueName;
      }

      generatedMethods.push(method);

      for (const name of imports) typeNames.add(name);
    } catch (error) {
      // Log error but continue with other methods
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      process.stderr.write(
        `⚠ Warning: Failed to generate method for ${operation.method.toUpperCase()} ${operation.path}: ${errorMessage}\n`
      );
    }
  }

  // Generate file header
  const header = generateFileHeader(sourceFileName);

  // Generate imports
  const imports = generateImports(moduleName, typeNames);

  // Generate class structure
  const classCode = generateClassStructure(className, generatedMethods);

  // Combine all parts
  const code = `${header}\n\n${imports}\n\n${classCode}`;

  return {
    moduleName,
    className,
    code,
    methods: generatedMethods,
    typeNames,
  };
}

/**
 * Generates file header with auto-generation warning
 *
 * @param sourceFileName - OpenAPI source file name
 * @returns File header comment
 *
 * @example
 * ```typescript
 * generateFileHeader('01-general.yaml')
 * // Returns:
 * // /**
 * //  * Auto-generated module
 * //  * Generated from: wildberries_api_doc/01-general.yaml
 * //  * DO NOT EDIT MANUALLY - Changes will be overwritten on next generation
 * //  *\/
 * ```
 */
export function generateFileHeader(sourceFileName: string): string {
  return `/**
 * Auto-generated module
 * Generated from: wildberries_api_doc/${sourceFileName}
 * DO NOT EDIT MANUALLY - Changes will be overwritten on next generation
 */`;
}

/**
 * Generates import statements
 *
 * Imports BaseClient from core infrastructure and type definitions.
 *
 * @param moduleName - Module name (for type imports)
 * @param typeNames - Set of type names used in module
 * @returns Import statements
 *
 * @example
 * ```typescript
 * generateImports('general', new Set(['PingResponse', 'NewsResponse']))
 * // Returns:
 * // import { BaseClient } from '../../client/base-client';
 * // import type { PingResponse, NewsResponse } from '../../types/general.types';
 * ```
 */
export function generateImports(moduleName: string, typeNames: Set<string>): string {
  const lines: string[] = [];

  // Import BaseClient
  lines.push("import { BaseClient } from '../../client/base-client';");

  // Import types (if any) - only if types file exists
  // Note: Some modules may not have a types file if they have no schemas
  if (typeNames.size > 0) {
    const typeList = Array.from(typeNames).sort().join(', ');
    lines.push(`import type { ${typeList} } from '../../types/${moduleName}.types';`);
  }

  return lines.join('\n');
}

/**
 * Generates class structure with constructor and methods
 *
 * @param className - Class name (PascalCase)
 * @param methods - Generated methods
 * @returns Class code
 *
 * @example
 * ```typescript
 * generateClassStructure('GeneralModule', [{ code: '...', ... }])
 * // Returns:
 * // export class GeneralModule {
 * //   constructor(private client: BaseClient) {}
 * //
 * //   ...method code
 * // }
 * ```
 */
export function generateClassStructure(className: string, methods: GeneratedMethod[]): string {
  const lines: string[] = [];

  // Class declaration
  lines.push(`export class ${className} {`);

  // Constructor
  lines.push('  constructor(private client: BaseClient) {}');

  // Add blank line before methods
  if (methods.length > 0) {
    lines.push('');
  }

  // Add all methods (with proper indentation)
  for (const method of methods) {
    const indentedCode = method.code
      .split('\n')
      .map((line) => (line ? `  ${line}` : ''))
      .join('\n');

    lines.push(indentedCode);

    // Add blank line between methods
    lines.push('');
  }

  // Close class
  lines.push('}');

  return lines.join('\n');
}

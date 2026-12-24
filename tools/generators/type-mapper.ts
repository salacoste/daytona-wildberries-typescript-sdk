/**
 * OpenAPI Type Mapping Engine
 *
 * Maps OpenAPI 3.0.1 schema types to TypeScript type definitions.
 *
 * Context7 Reference: /microsoft/typescript - "mapped types, conditional types"
 * @see {@link https://www.typescriptlang.org/docs/handbook/2/mapped-types.html}
 */

import type { SchemaObject } from './yaml-parser.js';

/**
 * Sanitizes description text by removing irregular whitespace
 *
 * Replaces non-breaking spaces, zero-width spaces, and other irregular
 * whitespace characters with regular spaces or empty strings.
 *
 * @param text - Text to sanitize
 * @returns Sanitized text
 */
export function sanitizeWhitespace(text: string): string {
  return (
    text
      // Replace non-breaking spaces with regular spaces
      .replace(/\u00A0/g, ' ')
      // Replace zero-width spaces
      .replace(/\u200B/g, '')
      // Replace other Unicode whitespace with regular spaces
      .replace(/[\u2000-\u200F\u202F\u205F\u3000]/g, ' ')
      // Replace multiple spaces with single space
      .replace(/\s+/g, ' ')
      // Trim leading/trailing whitespace
      .trim()
  );
}

export type SchemaResolver = (key: string) => string;
export type SchemaSource = Record<string, unknown> | SchemaResolver;

/** Allocate once per spec. Reserve natural names before assigning numeric suffixes. */
export function createSchemaResolver(
  schemas: Record<string, unknown>,
  moduleName?: string
): SchemaResolver {
  const keys = Object.keys(schemas).sort();
  const names = new Map<string, string>();
  const used = new Set(['BaseClient', 'Promise', 'Record']);
  if (moduleName) used.add(`${sanitizeTypeName(moduleName)}Module`);
  const collisions = new Map<string, string>();

  for (const key of keys) {
    const base = sanitizeTypeName(key);
    if (used.has(base)) {
      collisions.set(key, base);
    } else {
      names.set(key, base);
      used.add(base);
    }
  }

  for (const [key, base] of collisions) {
    let suffix = 2;
    while (used.has(`${base}${suffix}`)) suffix++;
    const name = `${base}${suffix}`;
    names.set(key, name);
    used.add(name);
    process.stderr.write(
      `Schema name collision: ${JSON.stringify(key)} maps to ${base}, using ${name}\n`
    );
  }

  return (key) => {
    const name = names.get(key);
    if (name) return name;
    process.stderr.write(`Unresolved schema reference: ${JSON.stringify(key)}, using unknown\n`);
    return 'unknown';
  };
}

/** Standalone helpers may be called without a specification. */
export function schemaResolver(source: SchemaSource): SchemaResolver {
  if (typeof source === 'function') return source;
  return Object.keys(source).length ? createSchemaResolver(source) : sanitizeTypeName;
}

/**
 * Maps OpenAPI type to TypeScript type string
 *
 * Handles primitive types, enums, arrays, objects, and $ref references.
 *
 * @param schema - OpenAPI schema object
 * @param allSchemas - All schemas from spec (for $ref resolution)
 * @returns TypeScript type string
 *
 * @example
 * ```typescript
 * mapOpenAPIType({ type: 'string' }) // 'string'
 * mapOpenAPIType({ type: 'string', enum: ['a', 'b'] }) // "'a' | 'b'"
 * mapOpenAPIType({ type: 'array', items: { type: 'number' } }) // 'number[]'
 * ```
 */
export function mapOpenAPIType(
  schema: SchemaObject,
  allSchemas: SchemaSource = {},
  skipComments = false
): string {
  return renderType(schema, schemaResolver(allSchemas), skipComments);
}

// Only group operators at the current schema level. A pipe in a literal,
// description or nested property does not change the outer precedence.
function renderType(
  schema: SchemaObject,
  resolve: SchemaResolver,
  skipComments: boolean,
  parent: 'union' | 'intersection' | 'array' = 'union'
): string {
  if (schema.$ref) return resolveRef(schema.$ref, resolve);

  const members = schema.allOf ?? schema.oneOf ?? schema.anyOf;
  if (members) {
    if (!members.length) return 'unknown';
    if (members.length === 1) return renderType(members[0], resolve, skipComments, parent);
    const operator = schema.allOf ? 'intersection' : 'union';
    const text = members
      .map((member) => renderType(member, resolve, skipComments, operator))
      .join(schema.allOf ? ' & ' : ' | ');
    return parent === 'array' || (parent === 'intersection' && operator === 'union')
      ? `(${text})`
      : text;
  }

  if (schema.enum) {
    if (!schema.enum.length) return 'unknown';
    const text = schema.enum.map((v) => (typeof v === 'string' ? `'${v}'` : v)).join(' | ');
    return schema.enum.length > 1 && parent !== 'union' ? `(${text})` : text;
  }

  // Handle arrays
  if (schema.type === 'array') {
    if (!schema.items) {
      return 'unknown[]';
    }
    const itemType = renderType(schema.items, resolve, skipComments, 'array');
    return `${itemType}[]`;
  }

  // Handle objects
  if (schema.type === 'object') {
    return generateInterface(schema, resolve, skipComments);
  }

  // Handle primitive types
  if (schema.type === 'string') {
    return 'string';
  }

  if (schema.type === 'number' || schema.type === 'integer') {
    return 'number';
  }

  if (schema.type === 'boolean') {
    return 'boolean';
  }

  // Default to unknown for unrecognized types
  return 'unknown';
}

/**
 * Generates TypeScript interface from object schema
 *
 * Creates inline interface definition with proper property types and optional markers.
 *
 * @param schema - OpenAPI object schema
 * @param allSchemas - All schemas from spec (for $ref resolution)
 * @returns TypeScript interface definition string
 *
 * @example
 * ```typescript
 * generateInterface({
 *   type: 'object',
 *   required: ['id'],
 *   properties: {
 *     id: { type: 'number' },
 *     name: { type: 'string' }
 *   }
 * })
 * // Returns: "{ id: number; name?: string; }"
 * ```
 */
export function generateInterface(
  schema: SchemaObject,
  allSchemas: SchemaSource = {},
  skipComments = false
): string {
  if (!schema.properties || Object.keys(schema.properties).length === 0) {
    // Handle empty objects or objects with additionalProperties
    if (schema.additionalProperties) {
      if (typeof schema.additionalProperties === 'boolean') {
        return 'Record<string, unknown>';
      }
      const valueType = mapOpenAPIType(schema.additionalProperties, allSchemas, skipComments);
      return `Record<string, ${valueType}>`;
    }
    return 'Record<string, never>';
  }

  const required = schema.required ?? [];
  const properties = Object.entries(schema.properties).map(([propName, propSchema]) => {
    const isRequired = required.includes(propName);
    const propType = mapOpenAPIType(propSchema, allSchemas, skipComments);
    const optionalMarker = isRequired ? '' : '?';

    if (skipComments) {
      // Compact format for inline types
      return `${propName}${optionalMarker}: ${propType}`;
    }

    // Full format with JSDoc for generated type files
    const comment = propSchema.description
      ? `\n  /** ${sanitizeWhitespace(propSchema.description)} */\n  `
      : '\n  ';

    return `${comment}${propName}${optionalMarker}: ${propType};`;
  });

  if (skipComments) {
    // Compact single-line format
    return `{ ${properties.join('; ')} }`;
  }

  // Multi-line format with proper indentation
  return `{${properties.join('')}\n}`;
}

/**
 * Resolves $ref reference to TypeScript type name
 *
 * Parses OpenAPI $ref format (#/components/schemas/SchemaName) and converts
 * looks up the exact key before applying any name transformation.
 *
 * @param ref - OpenAPI $ref string
 * @param allSchemas - All schemas from spec (for validation)
 * @returns TypeScript type name in PascalCase
 *
 * @example
 * ```typescript
 * resolveRef('#/components/schemas/ProductCard') // 'ProductCard'
 * resolveRef('#/components/schemas/order_status') // 'OrderStatus'
 * ```
 */
export function resolveRef(ref: string, allSchemas: SchemaSource = {}): string {
  const match = /^#\/components\/schemas\/([^/]+)$/.exec(ref);
  if (!match) return 'unknown';
  // Decode the JSON Pointer token only after validating the local component path.
  let token: string;
  try {
    token = decodeURIComponent(match[1]);
  } catch {
    return 'unknown';
  }
  if (token.includes('/') || /~(?![01])/.test(token)) return 'unknown';
  return schemaResolver(allSchemas)(token.replace(/~1/g, '/').replace(/~0/g, '~'));
}

/**
 * Converts string to PascalCase
 *
 * Handles snake_case, kebab-case, dot.notation, and camelCase inputs.
 *
 * @param str - Input string
 * @returns PascalCase string
 *
 * @example
 * ```typescript
 * toPascalCase('product_card') // 'ProductCard'
 * toPascalCase('order-status') // 'OrderStatus'
 * toPascalCase('apiResponse') // 'ApiResponse'
 * toPascalCase('Models.ErrorResponse') // 'ModelsErrorResponse'
 * toPascalCase('ProductCard') // 'ProductCard'
 * ```
 */
export function toPascalCase(str: string): string {
  return str
    .replace(/[-._ ](.)/g, (_, char: string) => char.toUpperCase())
    .replace(/[-._ ]/g, '') // Remove separators
    .replace(/^(.)/, (_, char: string) => char.toUpperCase());
}

/**
 * Sanitizes schema name to valid TypeScript interface/type identifier
 *
 * TypeScript identifiers cannot start with numbers and can only contain
 * alphanumeric characters and underscores.
 *
 * @param name - Schema name from OpenAPI spec
 * @returns Valid TypeScript identifier
 *
 * @example
 * ```typescript
 * sanitizeTypeName('400Response') // 'Response400'
 * sanitizeTypeName('4xxResponse') // 'Response4xx'
 * sanitizeTypeName('user-profile') // 'UserProfile' (via toPascalCase)
 * sanitizeTypeName('ProductCard') // 'ProductCard'
 * ```
 */
export function sanitizeTypeName(name: string): string {
  // First apply PascalCase transformation
  let result = toPascalCase(name);

  // If starts with number, handle common patterns
  if (/^\d/.test(result)) {
    // HTTP status code response patterns: 400Response, 4xxResponse
    if (/^\d{3}Response$/i.test(result)) {
      // 400Response → Response400
      const statusCode = result.slice(0, 3);
      return `Response${statusCode}`;
    }
    if (/^\dxx/i.test(result)) {
      // 4xxResponse → Response4xx, 4xx → Response4xx
      result = `Response${result}`;
    } else {
      // Generic numeric prefix: prefix with 'Type'
      result = `Type${result}`;
      // Log warning about transformation
      process.stderr.write(
        `⚠ Warning: Type name starting with number transformed: ${name} → ${result}\n`
      );
    }
  }

  // Replace any remaining invalid characters with underscores
  result = result.replace(/[^a-zA-Z0-9_]/g, '_');

  return result || 'Schema';
}

/**
 * Converts string to camelCase (for variable/function names)
 *
 * Handles snake_case, kebab-case, and other separators.
 *
 * @param str - Input string
 * @returns camelCase string
 *
 * @example
 * ```typescript
 * toCamelCase('product_card') // 'productCard'
 * toCamelCase('order-status') // 'orderStatus'
 * toCamelCase('ProductCard') // 'productCard'
 * toCamelCase('orders-fbs') // 'ordersFbs'
 * ```
 */
export function toCamelCase(str: string): string {
  return str
    .replace(/[-._ ](.)/g, (_, char: string) => char.toUpperCase())
    .replace(/[-._ ]/g, '') // Remove separators
    .replace(/^(.)/, (_, char: string) => char.toLowerCase());
}

/**
 * Sanitizes string to valid JavaScript/TypeScript identifier
 *
 * Identifiers cannot start with numbers and can only contain
 * alphanumeric characters, underscores, and dollar signs.
 *
 * @param name - Variable or function name
 * @returns Valid JavaScript identifier
 *
 * @example
 * ```typescript
 * sanitizeIdentifier('orders-fbs') // 'ordersFbs'
 * sanitizeIdentifier('123test') // 'var123test'
 * sanitizeIdentifier('my-var') // 'myVar'
 * ```
 */
export function sanitizeIdentifier(name: string): string {
  // First convert to camelCase
  let result = toCamelCase(name);

  // If starts with number, prefix with 'var'
  if (/^\d/.test(result)) {
    result = `var${result}`;
    process.stderr.write(
      `⚠ Warning: Identifier starting with number transformed: ${name} → ${result}\n`
    );
  }

  // Replace any remaining invalid characters
  result = result.replace(/[^a-zA-Z0-9_$]/g, '_');

  return result;
}

/**
 * Sanitizes object key for JavaScript/TypeScript
 *
 * Keys containing special characters (except letters, numbers, underscore, $)
 * must be quoted in object literals.
 *
 * @param key - Object key
 * @returns Properly formatted key (quoted if necessary)
 *
 * @example
 * ```typescript
 * sanitizeObjectKey('normalKey') // 'normalKey'
 * sanitizeObjectKey('key-with-dash') // "'key-with-dash'"
 * sanitizeObjectKey('key.with.dots') // "'key.with.dots'"
 * sanitizeObjectKey('123startsWithNumber') // "'123startsWithNumber'"
 * ```
 */
export function sanitizeObjectKey(key: string): string {
  // If key is a valid identifier (starts with letter/underscore/$, contains only valid chars)
  if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)) {
    return key;
  }
  // Otherwise quote it
  return `'${key.replace(/'/g, "\\'")}'`;
}

# Code Generator

Automated TypeScript type generation from OpenAPI 3.0.1 specifications.

## Overview

The Wildberries SDK code generator transforms OpenAPI/Swagger YAML files into TypeScript type definitions. It handles:

- **Type Mapping**: OpenAPI schemas → TypeScript interfaces and types
- **JSDoc Generation**: Preserves descriptions and documentation from OpenAPI
- **$ref Resolution**: Resolves schema references automatically
- **PascalCase Conversion**: Converts schema names to TypeScript naming conventions

## Usage

### Generate from the default OpenAPI inputs

```bash
npm run generate
```

The manifest in `generate-sdk.ts` selects the active top-level specifications
and `99-supplemental.yaml`. The archived Analytics snapshot shares an output
module with current Analytics. Shards are alternate layouts of the same inputs.

### Generate specific module

```bash
npm run generate:general
npm run generate -- wildberries_api_doc/02-products.yaml
```

### Generate types only

```bash
npm run generate:types
npm run generate:types -- wildberries_api_doc/02-products.yaml
```

### Check generated files

```bash
npm run generate -- --check
npm run generate:types -- --check
```

The check compares the files emitted by the selected inputs with the checkout.
It exits with a list of changed or missing files when the comparison fails.

## Architecture

### Core Components

1. **yaml-parser.ts** - OpenAPI YAML parsing and validation
2. **type-mapper.ts** - OpenAPI → TypeScript type mapping engine
3. **jsdoc-generator.ts** - JSDoc comment generation
4. **schema-to-interface.ts** - Complete interface generation
5. **file-writer.ts** - TypeScript file writing
6. **generate-sdk.ts** - Main orchestrator

### Type Mapping Rules

| OpenAPI Type | OpenAPI Format | TypeScript Type | Example |
|--------------|----------------|-----------------|---------|
| `string` | - | `string` | `name: string` |
| `string` | `date-time` | `string` | `createdAt: string` (ISO 8601) |
| `string` | `enum` | Union type | `status: 'new' \| 'confirmed'` |
| `integer`, `number` | - | `number` | `count: number` |
| `boolean` | - | `boolean` | `isActive: boolean` |
| `array` | - | `T[]` | `tags: string[]` |
| `object` | - | Interface | `metadata: Metadata` |
| `$ref` | - | Interface reference | `product: ProductCard` |

## Output

The generator writes these files for each input where applicable:

- `src/types/<module>.types.ts` with source attribution, JSDoc, and exported types
- `src/modules/<module>/index.ts` with the generated API client methods
- `src/config/<module>-rate-limits.ts` with endpoint quotas

The timestamp-free type headers allow repeated runs to produce identical bytes.

## Example

**Input** (OpenAPI YAML):
```yaml
components:
  schemas:
    ProductCard:
      type: object
      description: Product information
      required: [id, name]
      properties:
        id:
          type: number
          description: Product ID
        name:
          type: string
          description: Product name
        price:
          type: number
          description: Price in rubles
```

**Output** (TypeScript):
```typescript
/**
 * Product information
 */
export interface ProductCard {
  /** Product ID */
  id: number;
  /** Product name */
  name: string;
  /** Price in rubles */
  price?: number;
}
```

## Troubleshooting

### No schemas found

An endpoint-only file such as `99-supplemental.yaml` can generate modules and
rate limits. The default types-only run selects the schema-bearing inputs.
An explicitly selected input that produces no files in the chosen mode fails
with its filename and the reason, as do missing and malformed inputs.

### TypeScript compilation errors

Run `npm run type-check` after generation to validate the resulting SDK.
If errors occur:

1. Check the OpenAPI schema for invalid structures
2. Verify `$ref` references point to existing schemas
3. Review type mapping for edge cases

### Irregular whitespace warnings

Generated files may contain non-ASCII characters from Russian API descriptions. These are preserved intentionally and can be ignored in generated code.

## Future Enhancements

- **Request/response type pairs** - Generate types for each endpoint
- **Validation schemas** - Optional runtime validation code generation

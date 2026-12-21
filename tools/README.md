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

### Review and apply generation changes

```bash
npm run generate -- --check --verbose
npm run generate:types -- --check
```

The CLI generates into a temporary directory and compares the output byte for
byte with the checkout. The summary counts changed files, missing files to
create, conflicting paths such as directories or symlinks, and obsolete files.
An obsolete file occupies an output path for a selected module but is no longer
emitted in the selected mode. Types-only runs inspect type files only. The CLI
shows up to 10 paths by default and lists every path with `--verbose`.

`--check` always leaves the checkout untouched and exits with status 1 if the
comparison finds differences. Regular generation also exits with status 1 and
leaves the checkout untouched when it finds differences.

The checked-in SDK contains maintained code beyond the generator output, and the
default modules differ from it. `--force` therefore requires explicit spec
paths. `npm run generate -- --force` exits with status 2 without writing
anything, and `npm run generate -- --force wildberries_api_doc/01-general.yaml`
applies overwrites, additions, and removal of obsolete files for General only.
Modules you do not name keep their maintained code. Resolve conflicting paths
before applying. Combining `--check` and `--force` exits with status 2.

Run `--check` with the same spec paths first and review the differences in a
disposable checkout. After `--force` applies at least one difference, the CLI
runs the project type-check (`tsc --noEmit` with the nearest `tsconfig.json`)
and exits with status 1 when it fails. The files stay written, so inspect
`git status` and revert unintended changes. Pass `--skip-typecheck` to omit
the type-check.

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

A forced run reports type errors after it writes the generated files. Run
`npm run type-check` to validate the SDK at any other time.
If errors occur:

1. Check the OpenAPI schema for invalid structures
2. Verify `$ref` references point to existing schemas
3. Review type mapping for edge cases

### Irregular whitespace warnings

Generated files may contain non-ASCII characters from Russian API descriptions. These are preserved intentionally and can be ignored in generated code.

## Future Enhancements

- **Request/response type pairs** - Generate types for each endpoint
- **Validation schemas** - Optional runtime validation code generation

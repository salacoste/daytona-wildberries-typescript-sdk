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

### Output ownership and drift checks

```bash
npm run generate -- --check --verbose
npm run generate:types -- --check
npm run generate -- --audit --verbose
```

All three commands stage real output in a temporary directory and leave the
checkout untouched. The default inventory in [generate-sdk.ts](./generate-sdk.ts)
covers 13 inputs. None of their 38 outputs currently reproduce the maintained
files byte for byte. The SDK reserves the entire module name in each row,
including paths that a later spec might omit.

| Protected module names                                                                                                                   | Types | Module classes | Rate-limit configs |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ----: | -------------: | -----------------: |
| general, products, orders-fbs, orders-dbs, in-store-pickup, orders-fbw, promotion, communications, tariffs, analytics, reports, finances |    12 |             12 |                 12 |
| 1_0_0 (supplemental)                                                                                                                     |     0 |              1 |                  1 |
| user-management (outside defaults)                                                                                                       |     1 |              1 |                  1 |
| returns (outside defaults)                                                                                                               |     1 |              1 |                  0 |
| sandbox-dbs (outside defaults)                                                                                                           |     0 |              0 |                  1 |

- `--check` verifies that the default inputs still produce the expected modules
  and paths. Missing or conflicting checkout targets fail the check. It compares
  bytes only for generator-owned files. The current default reports
  `38 protected, 0 generated` (12 protected for types only).
  The full default check also rejects unclassified top-level YAML inputs,
  `src/types/*.types.ts`, `src/modules/*/index.ts` and `src/config/*-rate-limits.ts`.
  Review ownership before adding a path to the inventory. Explicit inputs and
  types-only checks stay scoped to the requested files.
- `--audit` additionally compares protected files byte for byte. It exits 1 on
  differences, which are expected for the maintained SDK. Use explicit YAML
  paths to narrow either check. `--verbose` lists protected paths and all
  differences, including changed, missing, conflicting and obsolete files.
- Regular generation of protected modules is a preview. Both the CLI and
  `generateFromSwagger` resolve ownership by output module, case-insensitively,
  even for renamed inputs. A forced request containing any protected output
  fails as a whole. The API returns `written: false` and lists `protectedPaths`.

The Node 20 CI job requires `npm run generate -- --check` and reports the
input count and output scope in the job summary. With zero generated SDK files,
success confirms inventory coverage only. The [CLI tests](../tests/tools/generate-sdk.test.ts)
also compare a fixed generated type alongside a maintained file in a temporary
checkout. Changing the schema or removing the generated file must fail the
check without modifying either target.

### Applying custom output

An explicit YAML input for a new module may create files with `--force`.
Existing custom files must retain the exact generator header for that output
and YAML basename. Removing the header protects the file. The SDK reservations
always take precedence over headers. A directory, symlink or hard-linked file
at an output path blocks application.

Review the same inputs with `--check` first. Differences exit 1 without writing.
In an isolated checkout, `--force` applies changes and removes obsolete generated
files for the selected modules. Types-only runs inspect only type files.
Combining `--check`, `--audit` or `--force`, or using `--force` without explicit
paths, exits 2. After applying changes the CLI runs `tsc --noEmit` with the
nearest `tsconfig.json` unless given `--skip-typecheck`. Compilation failure
exits 1 and leaves the changes available for review.

## Architecture

### Core Components

1. **yaml-parser.ts** - OpenAPI YAML parsing and validation
2. **type-mapper.ts** - OpenAPI → TypeScript type mapping engine
3. **jsdoc-generator.ts** - JSDoc comment generation
4. **schema-to-interface.ts** - Complete interface generation
5. **file-writer.ts** - TypeScript file writing
6. **generate-sdk.ts** - Main orchestrator

### Type Mapping Rules

| OpenAPI Type        | OpenAPI Format | TypeScript Type     | Example                        |
| ------------------- | -------------- | ------------------- | ------------------------------ |
| `string`            | -              | `string`            | `name: string`                 |
| `string`            | `date-time`    | `string`            | `createdAt: string` (ISO 8601) |
| `string`            | `enum`         | Union type          | `status: 'new' \| 'confirmed'` |
| `integer`, `number` | -              | `number`            | `count: number`                |
| `boolean`           | -              | `boolean`           | `isActive: boolean`            |
| `array`             | -              | `T[]`               | `tags: string[]`               |
| `object`            | -              | Interface           | `metadata: Metadata`           |
| `$ref`              | -              | Interface reference | `product: ProductCard`         |

Array brackets apply to the entire item type. For example, an array of
`oneOf` items becomes `(A | B)[]`. A choice between a single value and
an array stays `A | B[]`. The same grouping applies to `anyOf`, `allOf`
and multi-value enums.

Each spec has one name table for declarations, local schema references and
method imports. Raw keys are sorted by UTF-16 code unit. The first key keeps
the normalized name unless the generator already uses it. Other keys get the
first available suffix starting at 2, skipping names claimed by any schema.
For example, promotion's `400Response` and `response400` become `Response400`
and `Response4002`. The generator reports collisions and missing local schema
keys on stderr. Missing keys produce `unknown` so they cannot refer to a
different schema with the same normalized name.

These rules apply to generator output. The maintained SDK retains its own
contracts, including the deprecated promotion statistics method.

## Output

The generator stages these files for each input where applicable:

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

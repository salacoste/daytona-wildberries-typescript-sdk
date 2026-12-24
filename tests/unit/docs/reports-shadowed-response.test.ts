import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { load } from 'js-yaml';
import { expect, it } from 'vitest';

const route = '/api/v1/analytics/banned-products/shadowed';

/** @since task-389 */
it.each([
  ['12-reports.yaml', '#/components/responses/402'],
  ['12-reports/skrytye-tovary.yaml', '_schemas.yaml#/components/responses/402'],
])('resolves the deprecated shadowed-products payment response in %s', (file, expectedRef) => {
  const path = join('wildberries_api_doc', file);
  const document = load(readFileSync(path, 'utf8')) as {
    paths: Record<string, { get: { deprecated: boolean; responses: Record<string, { $ref: string }> } }>;
  };
  const operation = document.paths[route].get;
  expect(operation.deprecated).toBe(true);
  const ref = operation.responses['402'].$ref;
  expect(ref).toBe(expectedRef);

  const [target, pointer] = ref.split('#/');
  const components = target ? load(readFileSync(join(dirname(path), target), 'utf8')) : document;
  expect(components).toHaveProperty(pointer.split('/'), {
    description: 'Требуется платёж',
    content: {
      'application/problem+json': {
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: expect.any(String) },
            detail: { type: 'string', description: expect.any(String) },
          },
        },
      },
    },
  });
});

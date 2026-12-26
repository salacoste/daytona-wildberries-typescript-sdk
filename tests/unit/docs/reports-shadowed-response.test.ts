import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'js-yaml';
import { expect, it } from 'vitest';

// WB disabled GET /api/v1/analytics/banned-products/shadowed; the live 12-reports.yaml
// no longer lists it (checked 2026-12-25), so 9.0.0 drops it from the local snapshot.
it.each(['12-reports.yaml', '12-reports/skrytye-tovary.yaml'])(
  'omits the disabled shadowed-products endpoint but keeps blocked in %s',
  (file) => {
    const document = load(readFileSync(join('wildberries_api_doc', file), 'utf8')) as {
      paths: Record<string, unknown>;
    };
    expect(document.paths).not.toHaveProperty(['/api/v1/analytics/banned-products/shadowed']);
    expect(document.paths).toHaveProperty(['/api/v1/analytics/banned-products/blocked']);
  }
);

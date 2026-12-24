import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { inStorePickupRateLimits } from '../../../src/config/in-store-pickup-rate-limits';
import { operationMetadata } from '../../../src/config/operation-metadata';
import { RATE_LIMIT_ALIASES } from '../../../src/config/rate-limits';

const shared = ['getMetaBulk', 'checkMetaValidation', 'deleteMetaBulk'];
const setters = ['setSgtinBulk', 'setUinBulk', 'setImeiBulk', 'setGtinBulk'];

it.each([
  'docs/guides/in-store-pickup-getting-started.md',
  'docs/ru/guides/in-store-pickup-getting-started.md',
  'docs/modules/in-store-pickup.md',
  'docs/guides/in-store-pickup-batch-migration.md',
])('matches Pickup status and marking quotas in %s', (file) => {
  const guide = readFileSync(file, 'utf8');
  const section = guide.split(/^## (?:Rate Limits|Лимиты запросов)$/m)[1].split(/^## /m)[0];
  const rows = section.split('\n').filter((line) => line.startsWith('|'));
  const ru = file.includes('/ru/');

  for (const method of ['getStatusesBulk', ...shared, ...setters]) {
    const { rateLimitKey } = operationMetadata[`inStorePickup.${method}`];
    expect(rateLimitKey).toBe(`in-store-pickup.${method}`);
    const { requestsPerMinute, intervalSeconds } = inStorePickupRateLimits[rateLimitKey];
    const quota = RATE_LIMIT_ALIASES.get(rateLimitKey) ?? rateLimitKey;
    expect(quota).toBe(shared.includes(method) ? 'in-store-pickup.getMetaBulk' : rateLimitKey);

    const matches = rows.filter((row) => row.includes(`\`${method}\``));
    expect(matches, method).toHaveLength(1);
    if (intervalSeconds === undefined) throw new Error(`Missing interval for ${rateLimitKey}`);
    const interval =
      intervalSeconds < 1
        ? `${intervalSeconds * 1000}${ru ? ' мс' : 'ms'}`
        : `${intervalSeconds}${ru ? ' с' : 's'}`;
    const suffix = file.includes('/modules/') ? ' req/min' : '';
    expect(matches[0]).toContain(`| ${requestsPerMinute}${suffix} | ${interval} |`);
    expect(/Shared|Общий/.test(matches[0])).toBe(shared.includes(method));

    if (file.endsWith('getting-started.md')) {
      const summary = guide.split('\n').find((row) => row.startsWith(`| \`${method}(`));
      expect(summary).toContain(`(${requestsPerMinute} ${ru ? 'в мин' : 'rpm'})`);
    }
  }
});

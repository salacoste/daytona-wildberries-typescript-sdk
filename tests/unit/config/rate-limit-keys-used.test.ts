import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Every entry in a src/config/*-rate-limits.ts table must be the rateLimitKey of a
// method in src/modules. An entry no method passes is dead config: the limiter never
// looks it up, but it is still exported from the package root as if it applied.
// 9.0.0 removed 26 such leftovers of methods deleted in 3.0.0 (task-420, task-422).

const root = resolve(__dirname, '../../..');
const configDir = join(root, 'src/config');
const modulesDir = join(root, 'src/modules');

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sources(path);
    return entry.name.endsWith('.ts') ? [readFileSync(path, 'utf8')] : [];
  });
}

const moduleSource = sources(modulesDir).join('\n');
const limitFiles = readdirSync(configDir).filter((name) => name.endsWith('-rate-limits.ts'));

describe('rate limit tables hold only keys a module method uses', () => {
  it('finds the rate limit tables', () => {
    expect(limitFiles.length).toBeGreaterThan(5);
  });

  it.each(limitFiles)('%s', (file) => {
    const text = readFileSync(join(configDir, file), 'utf8');
    const keys = [...text.matchAll(/^ {2}'([\w.-]+)': \{/gm)].map((match) => match[1]);
    const unused = keys.filter((key) => !moduleSource.includes(`'${key}'`));

    expect(keys.length, file).toBeGreaterThan(0);
    expect(unused, file).toEqual([]);
  });
});

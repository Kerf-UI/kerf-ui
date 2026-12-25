// Components share one page in the catalogue, so their plain CSS must not collide: each
// `.kerf-<prefix>` class prefix belongs to one component.
import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { componentNames } from './build-registry'

test('no two components use the same CSS class prefix', () => {
  const root = join(import.meta.dir, '..')
  const owners = new Map<string, Set<string>>()
  for (const name of componentNames(root)) {
    const dir = join(root, 'registry', name)
    for (const file of readdirSync(dir).filter((f) => /\.(styles|core)\.ts$/.test(f))) {
      for (const [, prefix] of readFileSync(join(dir, file), 'utf8').matchAll(
        /\.kerf-([a-z0-9]+)/g,
      )) {
        owners.set(prefix!, (owners.get(prefix!) ?? new Set()).add(name))
      }
    }
  }
  const shared = [...owners]
    .filter(([, names]) => names.size > 1)
    .map(([p, n]) => `kerf-${p}: ${[...n].join(', ')}`)
  expect(shared).toEqual([])
})

import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { buildComponent, buildIndex } from './build-registry'

let root: string

const write = (path: string, content = '') => {
  const file = join(root, path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

const mdx = (frontmatter: string) => `---\n${frontmatter}\n---\n\nBody.\n`

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'kerf-ui-registry-'))
  write('registry/themes/kerf.css', "[data-theme='kerf'] {}")
  write(
    'registry/_template/_template.mdx',
    mdx('title: Template\ndescription: x\ncategory: actions'),
  )
  write('registry/_template/_template.tsx')
  write(
    'registry/button/button.mdx',
    mdx(
      [
        'title: Button',
        'description: Starts an action.',
        'category: actions',
        'dependencies: [tailwind-variants]',
        "reactDependencies: ['@ark-ui/react']",
        "svelteDependencies: ['@ark-ui/svelte']",
        'registryDependencies: [spinner]',
      ].join('\n'),
    ),
  )
  write('registry/button/button.styles.ts', 'styles')
  write('registry/button/button.tsx', 'react')
  write('registry/button/button.svelte', 'svelte')
  write('registry/button/button.test.ts')
  write('registry/button/examples/basic.tsx')
  write('registry/button/examples/basic.svelte')
})

afterAll(() => rmSync(root, { recursive: true, force: true }))

describe('buildIndex', () => {
  test('lists the themes and the components, without the template', () => {
    expect(buildIndex(root)).toEqual({
      name: 'kerf',
      homepage: 'https://kerfui.com',
      themes: ['kerf'],
      components: [
        { name: 'button', title: 'Button', description: 'Starts an action.', category: 'actions' },
      ],
    })
  })

  test('leaves Kerf Pro components out, and refuses to build one', () => {
    write('registry/vault/vault.mdx', mdx('title: Vault\ndescription: x\ncategory: ai\npro: true'))
    write('registry/vault/vault.tsx')
    write('registry/vault/vault.svelte')
    expect(buildIndex(root).components.map((c) => c.name)).toEqual(['button'])
    expect(() => buildComponent(root, 'vault', 'react')).toThrow('vault: part of Kerf Pro')
    rmSync(join(root, 'registry/vault'), { recursive: true })
  })

  test('refuses an unknown category', () => {
    write('registry/odd/odd.mdx', mdx('title: Odd\ndescription: x\ncategory: gadgets'))
    write('registry/odd/odd.tsx')
    write('registry/odd/odd.svelte')
    expect(() => buildIndex(root)).toThrow('odd: unknown category "gadgets"')
    rmSync(join(root, 'registry/odd'), { recursive: true })
  })
})

describe('buildComponent', () => {
  test('gives React the shared files and the .tsx, with their content', () => {
    expect(buildComponent(root, 'button', 'react')).toEqual({
      name: 'button',
      title: 'Button',
      description: 'Starts an action.',
      category: 'actions',
      framework: 'react',
      dependencies: ['tailwind-variants', '@ark-ui/react'],
      requires: ['spinner'],
      files: [
        { name: 'button.styles.ts', content: 'styles' },
        { name: 'button.tsx', content: 'react' },
      ],
    })
  })

  test('gives Svelte the shared files and the .svelte, nothing else', () => {
    const item = buildComponent(root, 'button', 'svelte')
    expect(item.dependencies).toEqual(['tailwind-variants', '@ark-ui/svelte'])
    expect(item.files).toEqual([
      { name: 'button.styles.ts', content: 'styles' },
      { name: 'button.svelte', content: 'svelte' },
    ])
  })

  test('refuses a component that lacks one framework', () => {
    write('registry/half/half.mdx', mdx('title: Half\ndescription: x\ncategory: forms'))
    write('registry/half/half.tsx')
    expect(() => buildComponent(root, 'half', 'svelte')).toThrow('half: no .svelte file')
    expect(() => buildComponent(root, 'half', 'react')).not.toThrow()
    rmSync(join(root, 'registry/half'), { recursive: true })
  })

  test('gives both frameworks the data files', () => {
    write('registry/map/map.mdx', mdx('title: Map\ndescription: x\ncategory: forms'))
    write('registry/map/map.tsx', 'react')
    write('registry/map/map.svelte', 'svelte')
    write('registry/map/map.geometry.json', '{}')
    for (const framework of ['react', 'svelte'] as const)
      expect(buildComponent(root, 'map', framework).files.map((f) => f.name)).toContain(
        'map.geometry.json',
      )
    rmSync(join(root, 'registry/map'), { recursive: true })
  })
})

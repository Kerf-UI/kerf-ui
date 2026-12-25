// Turns the registry/ folder into the files the Kerf CLI installs from.
//
//   bun run registry:build   →  public/r/index.json            every free component, every theme
//                               public/r/react/<name>.json     one component, React files
//                               public/r/svelte/<name>.json    one component, Svelte files
//                               public/r/themes/<id>.css       a theme, as is
//                               public/r/kerf.css              the theme variables → Tailwind
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import { categoryIds } from '../src/config/categories'

export type Framework = 'react' | 'svelte'

const SITE = 'https://kerfui.com'

/** One component for one framework: what the CLI writes, and what it installs. */
export interface ComponentItem {
  name: string
  title: string
  description: string
  category: string
  framework: Framework
  /** npm packages to install. */
  dependencies: string[]
  /** Other Kerf components to add with this one. */
  requires: string[]
  /** Written side by side into the component's own folder. */
  files: { name: string; content: string }[]
}

export interface RegistryIndex {
  name: 'kerf'
  homepage: string
  themes: string[]
  components: { name: string; title: string; description: string; category: string }[]
}

/** Which top-level files of a component folder belong to a framework. */
const belongsTo: Record<Framework, (file: string) => boolean> = {
  react: (file) =>
    file.endsWith('.tsx') ||
    file.endsWith('.json') ||
    (file.endsWith('.ts') && !file.endsWith('.svelte.ts')),
  svelte: (file) => file.endsWith('.svelte') || file.endsWith('.ts') || file.endsWith('.json'),
}

/** The file that proves a component exists for a framework. */
const entryExtension: Record<Framework, string> = { react: '.tsx', svelte: '.svelte' }

type Meta = {
  title: string
  description: string
  category: string
  /** Part of Kerf Pro: never written to public/r. */
  pro?: boolean
  /** Shown on the site, not given out for now: never written to public/r either. */
  held?: boolean
  dependencies?: string[]
  reactDependencies?: string[]
  svelteDependencies?: string[]
  registryDependencies?: string[]
}

function readMeta(root: string, name: string): Meta {
  const source = readFileSync(join(root, 'registry', name, `${name}.mdx`), 'utf8')
  const meta = parse(source.split('---')[1]!) as Meta
  if (!(categoryIds as string[]).includes(meta.category)) {
    throw new Error(`${name}: unknown category "${meta.category}"`)
  }
  return meta
}

/** The component folders: everything in registry/ but the themes and the template. */
export function componentNames(root: string) {
  return readdirSync(join(root, 'registry'), { withFileTypes: true })
    .filter(
      (entry) => entry.isDirectory() && entry.name !== 'themes' && !entry.name.startsWith('_'),
    )
    .map((entry) => entry.name)
    .sort()
}

export function themeNames(root: string) {
  return readdirSync(join(root, 'registry/themes'))
    .filter((file) => file.endsWith('.css'))
    .map((file) => file.replace(/\.css$/, ''))
    .sort()
}

export function buildComponent(root: string, name: string, framework: Framework): ComponentItem {
  const dir = join(root, 'registry', name)
  const meta = readMeta(root, name)
  if (meta.pro) throw new Error(`${name}: part of Kerf Pro, not in the public registry`)
  if (meta.held) throw new Error(`${name}: held back, not in the public registry`)
  if (!existsSync(join(dir, `${name}${entryExtension[framework]}`))) {
    throw new Error(
      `${name}: no ${entryExtension[framework]} file, every component ships for both frameworks`,
    )
  }

  const files = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.includes('.test.'))
    .map((entry) => entry.name)
    .filter(belongsTo[framework])
    .sort()

  return {
    name,
    title: meta.title,
    description: meta.description,
    category: meta.category,
    framework,
    dependencies: [...(meta.dependencies ?? []), ...(meta[`${framework}Dependencies`] ?? [])],
    requires: meta.registryDependencies ?? [],
    files: files.map((file) => ({ name: file, content: readFileSync(join(dir, file), 'utf8') })),
  }
}

export function buildIndex(root: string): RegistryIndex {
  return {
    name: 'kerf',
    homepage: SITE,
    themes: themeNames(root),
    components: componentNames(root).flatMap((name) => {
      const { title, description, category, pro, held } = readMeta(root, name)
      return pro || held ? [] : [{ name, title, description, category }]
    }),
  }
}

if (import.meta.main) {
  const root = join(import.meta.dir, '..')
  const out = join(root, 'public/r')
  // why: written from scratch each time, so a removed component is no longer served.
  rmSync(out, { recursive: true, force: true })
  for (const dir of ['react', 'svelte', 'themes']) mkdirSync(join(out, dir), { recursive: true })

  const index = buildIndex(root)
  const free = new Set(index.components.map((component) => component.name))
  writeFileSync(join(out, 'index.json'), JSON.stringify(index, null, 2) + '\n')
  for (const framework of ['react', 'svelte'] as const) {
    for (const { name } of index.components) {
      const item = buildComponent(root, name, framework)
      const missing = item.requires.find((other) => !free.has(other))
      if (missing) throw new Error(`${name}: requires ${missing}, which the CLI cannot install`)
      writeFileSync(join(out, framework, `${name}.json`), JSON.stringify(item, null, 2) + '\n')
    }
  }
  for (const theme of index.themes) {
    copyFileSync(join(root, 'registry/themes', `${theme}.css`), join(out, 'themes', `${theme}.css`))
  }
  copyFileSync(join(root, 'registry/kerf.css'), join(out, 'kerf.css'))
  console.log(
    `${index.components.length} components × 2 frameworks, ${index.themes.length} themes → public/r`,
  )
}

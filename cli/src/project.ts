// What the CLI reads from the user's project: its framework, package manager, stylesheet
// and kerf.json. Node built-ins only.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

export type Framework = 'react' | 'svelte'
export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun'

/** kerf.json, at the root of the project. Paths are relative to that root. */
export interface Config {
  framework: Framework
  /** Each component goes in its own folder under this one. */
  components: string
  /** The global stylesheet that imports Tailwind; the theme files sit next to it. */
  css: string
  theme: string
}

/** A problem the user can fix: printed as is, without a stack trace. */
export class KerfError extends Error {}

export const CONFIG_FILE = 'kerf.json'

type PackageJson = {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

export function readPackage(cwd: string): PackageJson {
  const file = join(cwd, 'package.json')
  if (!existsSync(file)) {
    throw new KerfError('No package.json here. Run kerf from the root of your project.')
  }
  return JSON.parse(readFileSync(file, 'utf8')) as PackageJson
}

/** Every package the project already lists, dependencies and devDependencies together. */
export function installed(pkg: PackageJson) {
  return new Set([
    ...Object.keys(pkg.dependencies ?? {}),
    ...Object.keys(pkg.devDependencies ?? {}),
  ])
}

/** React or Svelte, from package.json. Null when the project has both and is not SvelteKit. */
export function detectFramework(pkg: PackageJson): Framework | null {
  const deps = installed(pkg)
  const svelte = deps.has('svelte')
  const react = deps.has('react')
  if (svelte && (!react || deps.has('@sveltejs/kit'))) return 'svelte'
  if (react && !svelte) return 'react'
  if (!react && !svelte) {
    throw new KerfError('Kerf UI is for React 19 and Svelte 5, and package.json lists neither.')
  }
  return null
}

/** The package manager, from the lockfile, else from the one running kerf, else npm. */
export function detectPackageManager(cwd: string): PackageManager {
  const locks: [string, PackageManager][] = [
    ['bun.lock', 'bun'],
    ['bun.lockb', 'bun'],
    ['pnpm-lock.yaml', 'pnpm'],
    ['yarn.lock', 'yarn'],
    ['package-lock.json', 'npm'],
  ]
  for (const [file, manager] of locks) if (existsSync(join(cwd, file))) return manager
  const agent = process.env.npm_config_user_agent ?? ''
  for (const manager of ['pnpm', 'yarn', 'bun'] as const)
    if (agent.startsWith(manager)) return manager
  return 'npm'
}

/** The command that adds packages with that manager. */
export function addCommand(manager: PackageManager, packages: string[]) {
  return [manager, manager === 'npm' ? 'install' : 'add', ...packages]
}

const STYLESHEETS = [
  'src/app.css',
  'src/routes/layout.css',
  'src/index.css',
  'src/styles/globals.css',
  'src/styles/global.css',
  'src/styles/app.css',
  'src/styles.css',
  'src/global.css',
  'src/app/globals.css',
  'app/globals.css',
  'styles/globals.css',
]

const importsTailwind = (css: string) => /@import\s+['"]tailwindcss['"]/.test(css)

/** The .css files under `dir`, a few levels deep, skipping dependencies and build output. */
function cssFiles(cwd: string, dir: string, depth = 4): string[] {
  const root = join(cwd, dir)
  if (depth < 0 || !existsSync(root)) return []
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') return []
    const path = join(root, entry.name)
    if (entry.isDirectory()) return cssFiles(cwd, relative(cwd, path), depth - 1)
    return entry.name.endsWith('.css') ? [relative(cwd, path).split('\\').join('/')] : []
  })
}

/**
 * The global stylesheet: the one that imports Tailwind (the usual places first, then any
 * under src/ or app/), else the first usual one that exists, else a new one.
 */
export function detectStylesheet(cwd: string, framework: Framework) {
  const existing = STYLESHEETS.filter((file) => existsSync(join(cwd, file)))
  const candidates = [...new Set([...existing, ...cssFiles(cwd, 'src'), ...cssFiles(cwd, 'app')])]
  return (
    candidates.find((file) => importsTailwind(readFileSync(join(cwd, file), 'utf8'))) ??
    existing[0] ??
    (framework === 'svelte' ? 'src/app.css' : 'src/index.css')
  )
}

export function defaultComponentsDir(cwd: string, framework: Framework) {
  if (framework === 'svelte') return 'src/lib/components/kerf'
  return existsSync(join(cwd, 'src')) ? 'src/components/kerf' : 'components/kerf'
}

export function hasTailwind(cwd: string, pkg: PackageJson) {
  return installed(pkg).has('tailwindcss') || existsSync(join(cwd, 'node_modules/tailwindcss'))
}

export function readConfig(cwd: string): Config | null {
  const file = join(cwd, CONFIG_FILE)
  if (!existsSync(file)) return null
  const config = JSON.parse(readFileSync(file, 'utf8')) as Partial<Config>
  for (const key of ['framework', 'components', 'css', 'theme'] as const) {
    if (typeof config[key] !== 'string') throw new KerfError(`${CONFIG_FILE} has no "${key}".`)
  }
  if (config.framework !== 'react' && config.framework !== 'svelte') {
    throw new KerfError(`${CONFIG_FILE}: "framework" is "react" or "svelte".`)
  }
  return config as Config
}

export function writeConfig(cwd: string, config: Config) {
  writeFileSync(join(cwd, CONFIG_FILE), JSON.stringify(config, null, 2) + '\n')
}

/**
 * Adds the Kerf imports to the stylesheet, right after Tailwind's (or at the top), and leaves
 * the ones already there. Returns the new text, or null when nothing changes.
 */
export function withImports(css: string, imports: string[]) {
  const missing = imports.filter((file) => !css.includes(`'${file}'`) && !css.includes(`"${file}"`))
  if (!missing.length) return null
  const lines = missing.map((file) => `@import '${file}';`).join('\n')
  const tailwind = css.match(/@import\s+['"]tailwindcss['"][^;]*;[^\n]*\n?/)
  if (!tailwind) return `${lines}\n${css ? '\n' + css : ''}`
  const at = tailwind.index! + tailwind[0].length
  const before = css.slice(0, at)
  return `${before}${before.endsWith('\n') ? '' : '\n'}${lines}\n${css.slice(at)}`
}

/** Puts data-theme on the <html> tag of a page template, unless it already has one. */
export function withThemeAttribute(html: string, theme: string) {
  const tag = html.match(/<html\b[^>]*>/i)
  if (!tag || /\bdata-theme=/.test(tag[0])) return null
  const updated = tag[0].replace(/^<html\b/i, `<html data-theme="${theme}"`)
  return html.replace(tag[0], updated)
}

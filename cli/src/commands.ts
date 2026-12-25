// kerf init, kerf add, kerf list. Everything that touches the terminal goes through `io`,
// so the tests can drive the commands without one.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import {
  addCommand,
  CONFIG_FILE,
  defaultComponentsDir,
  detectFramework,
  detectPackageManager,
  detectStylesheet,
  hasTailwind,
  installed,
  KerfError,
  readConfig,
  readPackage,
  withImports,
  withThemeAttribute,
  writeConfig,
  type Config,
  type Framework,
} from './project'

export interface Io {
  log(line?: string): void
  /** Returns `fallback` when nobody can answer (--yes, or no terminal). */
  ask(question: string, fallback: string): Promise<string>
  confirm(question: string, fallback: boolean): Promise<boolean>
  /** Runs a command in `cwd`, output shown; true when it succeeds. */
  run(command: string[], cwd: string): boolean
}

export interface Options {
  cwd: string
  /** Where index.json, react/, svelte/ and themes/ are served. */
  registry: string
  /** Install npm packages. Off with --no-install. */
  install: boolean
  /** Replace changed files without asking. */
  overwrite?: boolean
  theme?: string
}

interface Index {
  themes: string[]
  components: { name: string; title: string; category: string }[]
}

interface Item {
  name: string
  dependencies: string[]
  requires: string[]
  files: { name: string; content: string }[]
}

async function get(url: string) {
  let response: Response
  try {
    response = await fetch(url)
  } catch {
    throw new KerfError(`Could not reach ${url}. Check your connection.`)
  }
  if (!response.ok) throw new KerfError(`${url} answered ${response.status}.`)
  return response
}

const getIndex = async (registry: string) =>
  (await (await get(`${registry}/index.json`)).json()) as Index
const getText = async (url: string) => (await get(url)).text()

/** Writes `content` to `file` unless the user keeps their own version. */
async function place(io: Io, options: Options, file: string, content: string) {
  const shown = relative(options.cwd, file)
  if (existsSync(file)) {
    if (readFileSync(file, 'utf8') === content) return 'unchanged'
    const replace =
      options.overwrite || (await io.confirm(`${shown} differs from Kerf's. Replace it?`, false))
    if (!replace) {
      io.log(`  kept     ${shown}`)
      return 'kept'
    }
  }
  mkdirSync(dirname(file), { recursive: true })
  const existed = existsSync(file)
  writeFileSync(file, content)
  io.log(`  ${existed ? 'replaced' : 'created '} ${shown}`)
  return 'written'
}

function installMissing(io: Io, options: Options, packages: string[]) {
  const missing = [...new Set(packages)].filter(
    (name) => !installed(readPackage(options.cwd)).has(name),
  )
  if (!missing.length) return
  const command = addCommand(detectPackageManager(options.cwd), missing)
  if (!options.install) {
    io.log(`\nInstall what it needs:\n  ${command.join(' ')}`)
    return
  }
  io.log(`\n${command.join(' ')}`)
  if (!io.run(command, options.cwd)) {
    throw new KerfError(`Installing failed. Run it yourself:\n  ${command.join(' ')}`)
  }
}

export async function init(io: Io, options: Options): Promise<Config> {
  const { cwd } = options
  const pkg = readPackage(cwd)
  const existing = readConfig(cwd)
  if (existing) io.log(`${CONFIG_FILE} is already here; checking the set-up.`)

  const framework: Framework =
    existing?.framework ??
    detectFramework(pkg) ??
    ((await io.ask(
      'This project has React and Svelte. Which one is Kerf UI for? (react/svelte)',
      'react',
    )) === 'svelte'
      ? 'svelte'
      : 'react')
  if (!hasTailwind(cwd, pkg)) {
    io.log('Kerf UI is styled with Tailwind CSS 4, which is not installed yet:')
    io.log('  https://tailwindcss.com/docs/installation')
  }

  const index = await getIndex(options.registry)
  const [firstTheme] = index.themes
  const pickTheme = async () =>
    options.theme ??
    (index.themes.length > 1
      ? await io.ask(`Theme (${index.themes.join(', ')})`, firstTheme)
      : firstTheme)
  const config: Config = existing ?? {
    framework,
    components: await io.ask('Where do components go?', defaultComponentsDir(cwd, framework)),
    css: await io.ask(
      'Your global stylesheet, the one that imports Tailwind',
      detectStylesheet(cwd, framework),
    ),
    theme: await pickTheme(),
  }
  if (!index.themes.includes(config.theme)) {
    throw new KerfError(
      `There is no "${config.theme}" theme. Pick one of: ${index.themes.join(', ')}` +
        (existing ? ` (set "theme" in ${CONFIG_FILE}).` : '.'),
    )
  }
  writeConfig(cwd, config)
  io.log(`\n  ${existing ? 'kept    ' : 'created '} ${CONFIG_FILE}`)

  // The variables → Tailwind mapping and the theme, next to the stylesheet, imported by it.
  const cssDir = dirname(join(cwd, config.css))
  await place(io, options, join(cssDir, 'kerf.css'), await getText(`${options.registry}/kerf.css`))
  await place(
    io,
    options,
    join(cssDir, 'kerf-theme.css'),
    await getText(`${options.registry}/themes/${config.theme}.css`),
  )
  const stylesheet = join(cwd, config.css)
  const css = existsSync(stylesheet) ? readFileSync(stylesheet, 'utf8') : "@import 'tailwindcss';\n"
  const updated = withImports(css, ['./kerf.css', './kerf-theme.css'])
  if (updated || !existsSync(stylesheet)) {
    mkdirSync(cssDir, { recursive: true })
    writeFileSync(stylesheet, updated ?? css)
    io.log(`  updated  ${config.css}`)
  }

  // The theme acts inside the element that names it: the page root, where there is a template.
  const template = ['src/app.html', 'index.html'].find((file) => existsSync(join(cwd, file)))
  const html =
    template && withThemeAttribute(readFileSync(join(cwd, template), 'utf8'), config.theme)
  if (template && html) {
    writeFileSync(join(cwd, template), html)
    io.log(`  updated  ${template}`)
  } else if (!template) {
    io.log(`\nSet the theme on your root element: <html data-theme="${config.theme}">`)
  }
  io.log('Dark mode: put the class "dark" or data-mode="dark" on that element.')

  installMissing(io, options, ['tailwind-variants'])
  io.log(`\nReady. Add a component:\n  npx @kerfui/cli@latest add <component>`)
  return config
}

export async function add(io: Io, options: Options, names: string[], all = false) {
  const config = readConfig(options.cwd) ?? (await init(io, options))
  const index = await getIndex(options.registry)
  const known = new Set(index.components.map((c) => c.name))

  const wanted = all ? [...known] : names
  if (!wanted.length) throw new KerfError('Name a component, for example: kerf add stretch-switch')
  for (const name of wanted) {
    if (known.has(name)) continue
    const close = [...known].filter((k) => k.includes(name) || name.includes(k)).slice(0, 4)
    throw new KerfError(
      `There is no "${name}" component.${close.length ? ` Did you mean ${close.join(', ')}?` : ''} See them all with: kerf list`,
    )
  }

  // Components can need others: add those too, each once.
  const queue = [...wanted]
  const items = new Map<string, Item>()
  while (queue.length) {
    const name = queue.shift()!
    if (items.has(name)) continue
    const item = (await (
      await get(`${options.registry}/${config.framework}/${name}.json`)
    ).json()) as Item
    items.set(name, item)
    queue.push(...item.requires)
  }

  io.log('')
  for (const item of items.values()) {
    for (const file of item.files) {
      await place(
        io,
        options,
        join(options.cwd, config.components, item.name, file.name),
        file.content,
      )
    }
  }
  installMissing(
    io,
    options,
    [...items.values()].flatMap((item) => item.dependencies),
  )
  const count = items.size
  io.log(`\n${count} component${count === 1 ? '' : 's'} in ${config.components}.`)
}

export async function list(io: Io, options: Options) {
  const index = await getIndex(options.registry)
  // Not Map.groupBy: the CLI runs on Node 18.
  const byCategory = new Map<string, Index['components']>()
  for (const c of index.components)
    byCategory.set(c.category, [...(byCategory.get(c.category) ?? []), c])
  for (const [category, components] of byCategory) {
    io.log(`\n${category}`)
    for (const c of components) io.log(`  ${c.name.padEnd(32)} ${c.title}`)
  }
  io.log(`\nThemes: ${index.themes.join(', ')}`)
}

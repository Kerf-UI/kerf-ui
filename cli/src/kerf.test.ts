// Drives init, add and list against the real registry (public/r, from `bun run registry:build`),
// served locally, in throwaway React and SvelteKit projects.
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { add, init, list, type Io, type Options } from './commands'
import { KerfError, withImports, withThemeAttribute } from './project'

const registryDir = join(import.meta.dir, '../../public/r')
let server: ReturnType<typeof Bun.serve>
let registry: string
const dirs: string[] = []

beforeAll(() => {
  if (!existsSync(join(registryDir, 'index.json')))
    throw new Error('Run bun run registry:build first.')
  server = Bun.serve({
    port: 0,
    fetch: (request) => {
      const file = Bun.file(join(registryDir, new URL(request.url).pathname))
      return file.size ? new Response(file) : new Response('Not found', { status: 404 })
    },
  })
  registry = `http://localhost:${server.port}`
})

afterAll(() => {
  server.stop(true)
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true })
})

/** A project folder with the given files. */
function project(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'kerf-cli-'))
  dirs.push(dir)
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), content)
  }
  return dir
}

/** Answers every question with its default, records what is printed and run. */
function quietIo(answers: { confirm?: boolean } = {}) {
  const lines: string[] = []
  const runs: string[][] = []
  const io: Io = {
    log: (line = '') => lines.push(line),
    ask: async (_question, fallback) => fallback,
    confirm: async (_question, fallback) => answers.confirm ?? fallback,
    run: (command) => (runs.push(command), true),
  }
  return { io, lines, runs }
}

const read = (dir: string, path: string) => readFileSync(join(dir, path), 'utf8')
const options = (cwd: string, extra: Partial<Options> = {}): Options => ({
  cwd,
  registry,
  install: true,
  ...extra,
})

const reactApp = () =>
  project({
    'package.json': JSON.stringify({ dependencies: { react: '^19.0.0', tailwindcss: '^4.0.0' } }),
    'package-lock.json': '{}',
    'src/index.css': '@import "tailwindcss";\n\nbody { margin: 0; }\n',
    'index.html': '<!doctype html>\n<html lang="en">\n<body></body>\n</html>\n',
  })

const svelteApp = () =>
  project({
    'package.json': JSON.stringify({
      devDependencies: { svelte: '^5.0.0', '@sveltejs/kit': '^2.0.0', tailwindcss: '^4.0.0' },
    }),
    'pnpm-lock.yaml': '',
    'src/app.css': "@import 'tailwindcss';\n",
    'src/app.html': '<!doctype html>\n<html lang="en">\n<body>%sveltekit.body%</body>\n</html>\n',
  })

describe('kerf init', () => {
  test('sets up a React project', async () => {
    const dir = reactApp()
    const { io, runs } = quietIo()
    await init(io, options(dir))

    expect(JSON.parse(read(dir, 'kerf.json'))).toEqual({
      framework: 'react',
      components: 'src/components/kerf',
      css: 'src/index.css',
      theme: 'kerf',
    })
    expect(read(dir, 'src/index.css')).toBe(
      "@import \"tailwindcss\";\n@import './kerf.css';\n@import './kerf-theme.css';\n\nbody { margin: 0; }\n",
    )
    expect(read(dir, 'src/kerf.css')).toContain('--color-highlight: var(--highlight);')
    expect(read(dir, 'src/kerf-theme.css')).toContain("[data-theme='kerf']")
    expect(read(dir, 'src/kerf-theme.css')).toContain("[data-mode='dark']")
    expect(read(dir, 'index.html')).toContain('<html data-theme="kerf" lang="en">')
    expect(runs).toEqual([['npm', 'install', 'tailwind-variants']])
  })

  test('sets up a SvelteKit project with its own paths and package manager', async () => {
    const dir = svelteApp()
    const { io, runs } = quietIo()
    await init(io, options(dir))

    expect(JSON.parse(read(dir, 'kerf.json'))).toEqual({
      framework: 'svelte',
      components: 'src/lib/components/kerf',
      css: 'src/app.css',
      theme: 'kerf',
    })
    expect(read(dir, 'src/app.html')).toContain('<html data-theme="kerf" lang="en">')
    expect(runs).toEqual([['pnpm', 'add', 'tailwind-variants']])
  })

  test('finds a stylesheet that imports Tailwind wherever the template put it', async () => {
    const dir = project({
      'package.json': JSON.stringify({
        devDependencies: { svelte: '^5.0.0', '@sveltejs/kit': '^2.0.0' },
      }),
      'src/routes/+page.svelte': '',
      'src/lib/styles/base.css': "@import 'tailwindcss';\n",
      'src/app.html': '<html>',
    })
    await init(quietIo().io, options(dir, { install: false }))
    expect(JSON.parse(read(dir, 'kerf.json')).css).toBe('src/lib/styles/base.css')
    expect(read(dir, 'src/lib/styles/base.css')).toContain("@import './kerf-theme.css';")
  })

  test('refuses a project without React or Svelte, and an unknown theme', async () => {
    const { io } = quietIo()
    const empty = project({ 'package.json': '{}' })
    await expect(init(io, options(empty))).rejects.toThrow(KerfError)
    await expect(init(io, options(reactApp(), { theme: 'neon' }))).rejects.toThrow(
      'no "neon" theme',
    )
  })

  test('names the way out when kerf.json keeps a theme that left the registry', async () => {
    const dir = reactApp()
    writeFileSync(
      join(dir, 'kerf.json'),
      JSON.stringify({
        framework: 'react',
        components: 'src/components/kerf',
        css: 'src/index.css',
        theme: 'prisme',
      }),
    )
    await expect(init(quietIo().io, options(dir))).rejects.toThrow('set "theme" in kerf.json')
  })
})

describe('kerf add', () => {
  test('writes the React files of a component in its own folder, and installs its packages', async () => {
    const dir = reactApp()
    const { io, runs } = quietIo()
    await add(io, options(dir), ['stretch-switch'])

    const folder = 'src/components/kerf/stretch-switch'
    expect(existsSync(join(dir, folder, 'stretch-switch.tsx'))).toBe(true)
    expect(existsSync(join(dir, folder, 'stretch-switch.core.ts'))).toBe(true)
    expect(existsSync(join(dir, folder, 'stretch-switch.svelte'))).toBe(false)
    // init ran first, since there was no kerf.json; tailwind-variants came with it.
    expect(existsSync(join(dir, 'kerf.json'))).toBe(true)
    expect(runs[0]).toEqual(['npm', 'install', 'tailwind-variants'])
  })

  test('writes the Svelte files for a Svelte project', async () => {
    const dir = svelteApp()
    const { io } = quietIo()
    await add(io, options(dir), ['toolbar-dynamic'])
    expect(
      existsSync(join(dir, 'src/lib/components/kerf/toolbar-dynamic/toolbar-dynamic.svelte')),
    ).toBe(true)
    expect(
      existsSync(join(dir, 'src/lib/components/kerf/toolbar-dynamic/toolbar-dynamic.tsx')),
    ).toBe(false)
  })

  test('keeps a file the user changed, unless they agree to replace it', async () => {
    const dir = reactApp()
    await add(quietIo().io, options(dir), ['stretch-switch'])
    const file = join(dir, 'src/components/kerf/stretch-switch/stretch-switch.tsx')
    writeFileSync(file, '// mine')

    await add(quietIo().io, options(dir), ['stretch-switch'])
    expect(readFileSync(file, 'utf8')).toBe('// mine')

    await add(quietIo({ confirm: true }).io, options(dir), ['stretch-switch'])
    expect(readFileSync(file, 'utf8')).toContain('StretchSwitch')
  })

  test('prints the install command instead of running it with --no-install', async () => {
    const dir = svelteApp()
    const { io, lines, runs } = quietIo()
    await add(io, options(dir, { install: false }), ['globe'])
    expect(runs).toEqual([])
    expect(lines.join('\n')).toContain('pnpm add tailwind-variants cobe')
  })

  test('names close matches for an unknown component', async () => {
    await expect(add(quietIo().io, options(reactApp()), ['toolbar-dynami'])).rejects.toThrow(
      'Did you mean toolbar-dynamic',
    )
  })
})

describe('kerf list', () => {
  test('prints every component under its category', async () => {
    const { io, lines } = quietIo()
    await list(io, options(reactApp()))
    expect(lines).toContain('\nactions')
    expect(lines.some((line) => line.includes('stretch-switch'))).toBe(true)
  })
})

describe('stylesheet and template edits', () => {
  test('adds imports after Tailwind, once', () => {
    const css = "@import 'tailwindcss';\n.a {}\n"
    const once = withImports(css, ['./kerf.css'])!
    expect(once).toBe("@import 'tailwindcss';\n@import './kerf.css';\n.a {}\n")
    expect(withImports(once, ['./kerf.css'])).toBeNull()
  })

  test('leaves an <html> that already names a theme', () => {
    expect(withThemeAttribute('<html data-theme="mine">', 'kerf')).toBeNull()
  })
})

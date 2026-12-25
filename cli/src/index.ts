#!/usr/bin/env node
// kerf: adds Kerf UI components to a React or Svelte project. https://kerfui.com
import { spawnSync } from 'node:child_process'
import { createInterface } from 'node:readline/promises'
import { parseArgs } from 'node:util'
import { add, init, list, type Io } from './commands'
import { KerfError } from './project'
import { version } from '../package.json'

const HELP = `kerf ${version}: Kerf UI components, copied into your React or Svelte project.

Usage
  kerf init                 Set up the project: kerf.json, a theme, the Tailwind mapping
  kerf add <component...>   Add components, and the packages they need
  kerf add --all            Add every component
  kerf list                 Show the components and themes

Options
  -y, --yes                 Take the defaults; keep files you changed
      --overwrite           Replace files you changed without asking
      --theme <name>        The theme for init (default: kerf)
      --no-install          Print the install command instead of running it
      --cwd <path>          The project's folder (default: here)
  -h, --help                This help
  -v, --version             The version

Components: https://kerfui.com/components`

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    yes: { type: 'boolean', short: 'y' },
    overwrite: { type: 'boolean' },
    all: { type: 'boolean' },
    theme: { type: 'string' },
    'no-install': { type: 'boolean' },
    cwd: { type: 'string' },
    help: { type: 'boolean', short: 'h' },
    version: { type: 'boolean', short: 'v' },
  },
})

const interactive = Boolean(process.stdin.isTTY) && !values.yes
const color = process.stdout.isTTY && !process.env.NO_COLOR
const dim = (text: string) => (color ? `\x1b[2m${text}\x1b[22m` : text)
const red = (text: string) => (color ? `\x1b[31m${text}\x1b[39m` : text)

let readline: ReturnType<typeof createInterface> | undefined
const prompt = async (question: string) => {
  readline ??= createInterface({ input: process.stdin, output: process.stdout })
  return (await readline.question(question)).trim()
}

const io: Io = {
  log: (line = '') => console.log(line),
  async ask(question, fallback) {
    if (!interactive) return fallback
    return (await prompt(`${question} ${dim(`(${fallback})`)} `)) || fallback
  },
  async confirm(question, fallback) {
    if (!interactive) return fallback
    const answer = (await prompt(`${question} ${dim(fallback ? '(Y/n)' : '(y/N)')} `)).toLowerCase()
    return answer ? answer.startsWith('y') : fallback
  },
  run(command, cwd) {
    const [bin, ...args] = command
    const result = spawnSync(bin!, args, {
      cwd,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    })
    return result.status === 0
  },
}

const options = {
  cwd: values.cwd ?? process.cwd(),
  registry: (process.env.KERF_REGISTRY ?? 'https://kerfui.com/r').replace(/\/$/, ''),
  install: !values['no-install'],
  overwrite: values.overwrite,
  theme: values.theme,
}

const [command, ...names] = positionals
try {
  if (values.version) console.log(version)
  else if (values.help || !command) console.log(HELP)
  else if (command === 'init') await init(io, options)
  else if (command === 'add') await add(io, options, names, values.all)
  else if (command === 'list') await list(io, options)
  else throw new KerfError(`Unknown command "${command}". See: kerf --help`)
} catch (error) {
  if (!(error instanceof KerfError)) throw error
  console.error(red(error.message))
  process.exitCode = 1
} finally {
  readline?.close()
}

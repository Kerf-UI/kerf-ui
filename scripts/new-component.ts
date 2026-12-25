// Starts a component from registry/_template.
//
//   bun run new <name> --category <category>     e.g. bun run new date-picker --category forms
import { cpSync, existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { categoryIds } from '../src/config/categories'

const words = (name: string) =>
  name.split('-').map((word) => word[0]!.toUpperCase() + word.slice(1))

/** Copies the template to `<root>/registry/<name>` and renames everything inside it. */
export function createComponent(root: string, name: string, category: string): string {
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) {
    throw new Error(`"${name}" is not a valid name: use lowercase words joined by dashes.`)
  }
  if (!(categoryIds as string[]).includes(category)) {
    throw new Error(`Unknown category "${category}". Use one of: ${categoryIds.join(', ')}.`)
  }
  const dir = join(root, 'registry', name)
  if (existsSync(dir)) throw new Error(`registry/${name} already exists.`)

  const pascal = words(name).join('')
  const camel = pascal[0]!.toLowerCase() + pascal.slice(1)

  cpSync(join(root, 'registry/_template'), dir, { recursive: true })

  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue
    const from = join(entry.parentPath, entry.name)
    const to = join(entry.parentPath, entry.name.replace('_template', name))
    const content = readFileSync(from, 'utf8')
      .replace('title: Template', `title: ${words(name).join(' ')}`)
      .replace(/^category: .*$/m, `category: ${category}`)
      .replaceAll('_template', name)
      .replaceAll('Template', pascal)
      .replaceAll('template', camel)
    renameSync(from, to)
    writeFileSync(to, content)
  }

  return dir
}

if (import.meta.main) {
  const [name, flag, category] = process.argv.slice(2)
  if (!name || flag !== '--category' || !category) {
    console.error('Usage: bun run new <name> --category <category>')
    process.exit(1)
  }
  try {
    createComponent(join(import.meta.dir, '..'), name, category)
    console.log(`Created registry/${name}. It is now listed under "${category}" in the docs.`)
  } catch (error) {
    console.error((error as Error).message)
    process.exit(1)
  }
}

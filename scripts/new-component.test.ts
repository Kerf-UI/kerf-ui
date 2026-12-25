import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildComponent } from './build-registry'
import { createComponent } from './new-component'

let root: string
const read = (path: string) => readFileSync(join(root, 'registry', path), 'utf8')

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'kerf-ui-new-'))
  mkdirSync(join(root, 'registry/themes'), { recursive: true })
  // The real template: this test fails if the template stops producing a valid component.
  cpSync(join(import.meta.dir, '../registry/_template'), join(root, 'registry/_template'), {
    recursive: true,
  })
  createComponent(root, 'date-picker', 'forms')
})

afterAll(() => rmSync(root, { recursive: true, force: true }))

describe('createComponent', () => {
  test('copies the template under the component name', () => {
    for (const file of [
      'date-picker.mdx',
      'date-picker.styles.ts',
      'date-picker.tsx',
      'date-picker.svelte',
      'examples/basic.tsx',
      'examples/basic.svelte',
    ]) {
      expect(existsSync(join(root, 'registry/date-picker', file))).toBe(true)
    }
  })

  test('renames what is inside the files', () => {
    expect(read('date-picker/date-picker.tsx')).toContain('export function DatePicker(')
    expect(read('date-picker/date-picker.tsx')).toContain("from './date-picker.styles'")
    expect(read('date-picker/date-picker.styles.ts')).toContain('export const datePickerStyles')
    expect(read('date-picker/date-picker.svelte')).toContain("from './date-picker.styles'")
    expect(read('date-picker/examples/basic.svelte')).toContain("from '../date-picker.svelte'")

    const mdx = read('date-picker/date-picker.mdx')
    expect(mdx).toContain('title: Date Picker')
    expect(mdx).toContain('category: forms')
    expect(mdx).not.toContain('_template')
    expect(mdx).not.toMatch(/template/i)
  })

  test('produces a component the registry accepts in both frameworks', () => {
    const files = (framework: 'react' | 'svelte') =>
      buildComponent(root, 'date-picker', framework).files.map((file) => file.name)
    expect(buildComponent(root, 'date-picker', 'react')).toMatchObject({
      name: 'date-picker',
      title: 'Date Picker',
    })
    expect(files('react')).toEqual(['date-picker.styles.ts', 'date-picker.tsx'])
    expect(files('svelte')).toEqual(['date-picker.styles.ts', 'date-picker.svelte'])
  })

  test('refuses a bad name, an unknown category and an existing component', () => {
    expect(() => createComponent(root, 'DatePicker', 'forms')).toThrow('lowercase')
    expect(() => createComponent(root, 'tooltip', 'gadgets')).toThrow('Unknown category "gadgets"')
    expect(() => createComponent(root, 'date-picker', 'forms')).toThrow('already exists')
  })
})

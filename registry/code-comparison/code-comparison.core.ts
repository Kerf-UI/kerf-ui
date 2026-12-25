// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.
//
// Highlights code with shiki, loaded on demand. The theme is shiki's
// css-variables theme: tokens are coloured by `--kerf-cc-*` variables, which
// the component maps to Kerf tokens, so a theme switch needs no re-highlight.
// Lines can carry notation comments: `// [!code ++]`, `// [!code --]`,
// `// [!code highlight]` and `// [!code focus]`.

export type Highlighted = {
  /** The highlighted markup, a `<pre>` with one `.line` per line. */
  html: string
  /** Whether at least one line is marked `focus`. */
  focus: boolean
}

const NOTATION = /\s*(?:\/\/|#|\/\*|<!--)\s*\[!code (\+\+|--|highlight|focus)\]\s*(?:\*\/|-->)?\s*$/
const CLASSES: Record<string, string> = {
  '++': 'add',
  '--': 'remove',
  highlight: 'highlighted',
  focus: 'focused',
}

/** Removes the notation comments and says which classes each line gets. */
export function parseNotation(source: string) {
  const marks: string[][] = []
  const lines = source.split('\n').map((line, i) => {
    marks[i] = []
    for (let match = NOTATION.exec(line); match; match = NOTATION.exec(line)) {
      marks[i]!.push(CLASSES[match[1]!]!)
      line = line.slice(0, match.index)
    }
    return line
  })
  return { code: lines.join('\n'), marks }
}

type Highlighter = Awaited<ReturnType<(typeof import('shiki'))['createHighlighter']>>
let highlighter: Promise<Highlighter> | undefined

/** One highlighter for the page, with the lightweight JavaScript regex engine (no WebAssembly). */
function getHighlighter() {
  highlighter ??= (async () => {
    const [{ createHighlighter, createJavaScriptRegexEngine }, { createCssVariablesTheme }] =
      await Promise.all([import('shiki'), import('shiki/core')])
    return createHighlighter({
      themes: [createCssVariablesTheme({ name: 'kerf', variablePrefix: '--kerf-cc-' })],
      langs: [],
      engine: createJavaScriptRegexEngine(),
    })
  })()
  return highlighter
}

/** Results already computed, shared by every instance: the same snippet is highlighted once. */
const cache = new Map<string, Promise<Highlighted>>()

/** Highlights `source`. An unknown language is shown as plain text. */
export function highlight(source: string, language: string): Promise<Highlighted> {
  const key = `${language}\0${source}`
  let result = cache.get(key)
  if (!result) {
    result = render(source, language)
    cache.set(key, result)
    result.catch(() => cache.delete(key))
  }
  return result
}

async function render(source: string, language: string): Promise<Highlighted> {
  const { code, marks } = parseNotation(source)
  const shiki = await getHighlighter()
  let lang = language
  try {
    await shiki.loadLanguage(language as never)
  } catch {
    lang = 'text'
  }
  const html = shiki.codeToHtml(code, {
    lang,
    theme: 'kerf',
    transformers: [
      {
        line(node, line) {
          this.addClassToHast(node, marks[line - 1] ?? [])
        },
      },
    ],
  })
  return { html, focus: marks.some((m) => m.includes('focused')) }
}

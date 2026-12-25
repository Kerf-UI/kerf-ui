'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useState, type ComponentProps, type CSSProperties } from 'react'
import { highlight, parseNotation, type Highlighted } from './code-comparison.core'
import { codeComparisonStyles, FILE_ICON, stylesheet } from './code-comparison.styles'

export type CodeComparisonProps = Omit<ComponentProps<'div'>, 'children'> & {
  beforeCode: string
  afterCode: string
  /** A shiki language name: `ts`, `tsx`, `svelte`, `css`, `bash`… Unknown ones show as plain text. */
  language: string
  filename: string
  beforeLabel?: string
  afterLabel?: string
  /** Colour of the lines marked `[!code highlight]`. Any CSS colour. */
  highlightColor?: string
}

/**
 * Two versions of a file side by side. Lines marked with `// [!code ++]`,
 * `--`, `highlight` or `focus` are called out; colours come from the theme.
 */
export function CodeComparison({
  beforeCode,
  afterCode,
  language,
  filename,
  beforeLabel = 'Before',
  afterLabel = 'After',
  highlightColor,
  className,
  style,
  ...props
}: CodeComparisonProps) {
  const s = codeComparisonStyles()
  const [done, setDone] = useState<{ key: string; before: Highlighted; after: Highlighted }>()
  const key = `${language}\0${beforeCode}\0${afterCode}`

  useEffect(() => {
    let live = true
    Promise.all([highlight(beforeCode, language), highlight(afterCode, language)])
      .then(([before, after]) => live && setDone({ key, before, after }))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [key, beforeCode, afterCode, language])

  const panes = [
    { source: beforeCode, label: beforeLabel, result: done?.key === key ? done.before : undefined },
    { source: afterCode, label: afterLabel, result: done?.key === key ? done.after : undefined },
  ]

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        className={s.root({ class: className })}
        style={{ '--kerf-cc-highlight': highlightColor, ...style } as CSSProperties}
        {...props}
      >
        <div className={s.grid()}>
          {panes.map(({ source, label, result }) => (
            <div key={label} className={s.pane()} data-focus={result?.focus ? '' : undefined}>
              <div className={s.header()}>
                <svg
                  className={s.icon()}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {FILE_ICON.map((d) => (
                    <path key={d} d={d} />
                  ))}
                </svg>
                {filename}
                <span className={s.label()}>{label}</span>
              </div>
              {result ? (
                <div className={s.code()} dangerouslySetInnerHTML={{ __html: result.html }} />
              ) : (
                <div className={s.code()}>
                  <pre>
                    <code>{parseNotation(source).code}</code>
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className={s.badge()} aria-hidden="true">
          VS
        </div>
      </div>
    </>
  )
}

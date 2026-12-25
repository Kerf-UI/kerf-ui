'use client'

import { useEffect, useState, type ComponentProps, type CSSProperties } from 'react'
import {
  atPath,
  copyJson,
  nameOf,
  summary,
  tokens,
  type StructuredOutputField,
} from './structured-output.core'
import { icons, structuredOutputStyles, stylesheet, tokenClass } from './structured-output.styles'

export type { StructuredOutputField } from './structured-output.core'

export type StructuredOutputProps = Omit<ComponentProps<'section'>, 'title' | 'children'> & {
  /** What the value is, such as the name of its schema. */
  title: string
  value: Record<string, unknown>
  /** The fields to show, in order, and where each one stands. */
  fields: StructuredOutputField[]
  /** Shows a button to check again, and is called when it is pressed. */
  onRetry?: () => void
}

const styles = structuredOutputStyles()

const Icon = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    aria-hidden="true"
    className="size-4"
  >
    <path d={d} pathLength={1} />
  </svg>
)

/** An answer in JSON and the check of its fields, one after the other. */
export function StructuredOutput({
  title,
  value,
  fields,
  onRetry,
  className,
  ...props
}: StructuredOutputProps) {
  const [copied, setCopied] = useState(false)
  const { state, text, progress, current } = summary(fields)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <section
        aria-label={title}
        aria-busy={state === 'pending' || undefined}
        data-state={state}
        className={styles.root({ className })}
        {...props}
      >
        <header className={styles.header()}>
          <h3 className={styles.title()} title={title}>
            {title}
          </h3>
          <span data-state={state} className={styles.status()}>
            {text}
          </span>
          {/* Said once it is over, not at every field. */}
          <span role="status" className="sr-only">
            {copied ? 'Copied' : state === 'pending' ? 'Checking' : text}
          </span>
          <button
            type="button"
            aria-label="Copy JSON"
            title="Copy JSON"
            className={styles.action()}
            onClick={async () => setCopied(await copyJson(value))}
          >
            <Icon d={copied ? icons.valid : icons.copy} />
          </button>
          {onRetry && (
            <button
              type="button"
              aria-label="Check again"
              title="Check again"
              className={styles.action()}
              onClick={onRetry}
            >
              <Icon d={icons.retry} />
            </button>
          )}
        </header>
        <div
          aria-hidden="true"
          className={styles.progress()}
          style={{ '--p': progress } as CSSProperties}
        />
        {fields.length ? (
          <div className={styles.body()}>
            <p aria-hidden="true" className={styles.brace()}>
              {'{'}
            </p>
            <ul>
              {fields.map((field, i) => {
                const content = atPath(value, field.path)
                const [lead, name] = nameOf(field)
                return (
                  <li
                    key={field.path}
                    data-status={field.status}
                    data-current={i === current || undefined}
                    className={styles.field()}
                  >
                    <span className={styles.mark()}>
                      {field.status !== 'pending' && (
                        <span
                          key={field.status}
                          className={
                            field.status === 'invalid' ? 'text-highlight' : 'text-muted-foreground'
                          }
                        >
                          <Icon d={icons[field.status]} />
                        </span>
                      )}
                    </span>
                    <div className={styles.content()}>
                      <p className={styles.line()}>
                        <span className={styles.lead()}>{lead}</span>
                        <span className={styles.name()}>{name}</span>
                        <span className={styles.lead()}>: </span>
                        <span className={styles.value()}>
                          <span key={JSON.stringify(content)}>
                            {tokens(content).map(({ text, as }, at) => (
                              <span key={at} className={as && tokenClass[as]}>
                                {text}
                              </span>
                            ))}
                          </span>
                        </span>
                        {i < fields.length - 1 && <span className={styles.lead()}>,</span>}
                        {field.status !== 'valid' && (
                          <span className="sr-only">
                            {field.status === 'invalid' ? ' invalid' : ' not checked yet'}
                          </span>
                        )}
                      </p>
                      <div className={styles.issue()}>
                        <div>
                          {field.status === 'invalid' && field.issue && (
                            <p className={styles.issueText()}>{field.issue}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
            <p aria-hidden="true" className={styles.brace()}>
              {'}'}
            </p>
          </div>
        ) : (
          <p className={styles.empty()}>Nothing to check yet.</p>
        )}
      </section>
    </>
  )
}

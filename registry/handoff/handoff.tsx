import type { ComponentProps } from 'react'
import {
  handoffStyles,
  initials,
  statusWords,
  stylesheet,
  type HandoffStatus,
} from './handoff.styles'

export type { HandoffStatus } from './handoff.styles'

export type HandoffProps = Omit<ComponentProps<'article'>, 'children'> & {
  /** Who hands the work over. */
  from: string
  /** Who takes it. */
  to: string
  /** What was asked. */
  task: string
  status: HandoffStatus
  /** What came back, or why nothing did. */
  result?: string
  /** Shows a link to the other agent's thread, and is called when it is pressed. */
  onOpen?: () => void
}

/** Work passed from one agent to another: a block that goes over, and comes back with the answer. */
export function Handoff({
  from,
  to,
  task,
  status,
  result,
  onOpen,
  className,
  ...props
}: HandoffProps) {
  const styles = handoffStyles({ failed: status === 'failed' })
  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <article
        aria-label={`Handed off from ${from} to ${to}`}
        aria-busy={status === 'active' || undefined}
        data-status={status}
        className={styles.root({ className })}
        {...props}
      >
        <div className={styles.ends()}>
          <span className={styles.agent()}>
            <span aria-hidden="true" className={styles.tile()}>
              {initials(from)}
            </span>
            <span className={styles.name()} title={from}>
              {from}
            </span>
          </span>
          <span aria-hidden="true" className={styles.rail()}>
            <span className={styles.block()} />
          </span>
          <span className={styles.agent()}>
            <span className={styles.name()} title={to}>
              {to}
            </span>
            <span aria-hidden="true" className={styles.mark()} />
          </span>
        </div>
        <p className={styles.task()}>{task}</p>
        <div data-open={result ? '' : undefined} className={styles.result()}>
          <div>{result && <p className={styles.resultText()}>{result}</p>}</div>
        </div>
        <footer className={styles.footer()}>
          <span role="status" className={styles.status()}>
            {statusWords[status]}
          </span>
          {onOpen && (
            <button type="button" className={styles.open()} onClick={onOpen}>
              Open {to}’s thread
            </button>
          )}
        </footer>
      </article>
    </>
  )
}

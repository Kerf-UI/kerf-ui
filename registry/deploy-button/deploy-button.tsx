'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createDeployButton, type DeployButtonOptions } from './deploy-button.core'
import { deployButtonStyles, stylesheet } from './deploy-button.styles'

export type DeployButtonProps = Omit<ComponentProps<'div'>, 'children'> &
  Partial<DeployButtonOptions> & {
    /** Where "View site" goes once it is live. Without it no link opens. */
    href?: string
  }

const DEFAULT_STEPS = ['Building…', 'Checking…', 'Going live…']

/**
 * A multi-step workflow in one button. The pill widens into a row of segments that fill in turn
 * while the label morphs through the steps, then merges into a green "Live" with a link to the site.
 */
export function DeployButton({
  action,
  steps = DEFAULT_STEPS,
  label = 'Deploy',
  doneLabel = 'Live',
  linkLabel = 'View site',
  icon = 'rocket',
  hint = '',
  resetAfter = 6000,
  autoplay = true,
  failAt = null,
  stepDuration = 1100,
  href,
  className,
  ...props
}: DeployButtonProps) {
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<ReturnType<typeof createDeployButton>>(null)
  const options = {
    action,
    steps,
    label,
    doneLabel,
    linkLabel,
    icon,
    hint,
    resetAfter,
    autoplay,
    failAt,
    stepDuration,
  }

  useEffect(() => {
    const instance = createDeployButton(root.current!, options)
    button.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => button.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div ref={root} className={deployButtonStyles({ className })} data-phase="idle" {...props}>
        <div className="kerf-db-stage">
          <div className="kerf-db-pill" data-phase="idle" tabIndex={-1}>
            <button type="button" className="kerf-db-act">
              <svg className="kerf-db-ico" viewBox="0 0 24 24" aria-hidden="true">
                {icon === 'arrow' ? (
                  <>
                    <path d="M12 19.5V5" pathLength={1} />
                    <path d="m6 10.8 6-6 6 6" pathLength={1} />
                  </>
                ) : (
                  <>
                    <path
                      d="M12 3c3.2 2.2 4.8 5.4 4.8 9.2l-1.6 3.6H8.8l-1.6-3.6C7.2 8.4 8.8 5.2 12 3z"
                      pathLength={1}
                    />
                    <circle cx="12" cy="10" r="1.6" pathLength={1} />
                    <path d="M7.6 13.4 5 16.2v2.3l3.6-1.6" pathLength={1} />
                    <path d="m16.4 13.4 2.6 2.8v2.3l-3.6-1.6" pathLength={1} />
                    <path d="M12 18.4v2.7" pathLength={1} />
                  </>
                )}
              </svg>
              <span className="kerf-db-text">{label}</span>
            </button>

            <span className="kerf-db-run" aria-hidden="true">
              <span className="kerf-db-segs">
                {steps.map((step) => (
                  <i key={step} className="kerf-db-seg" data-s="todo" />
                ))}
              </span>
              <span className="kerf-db-stepbox" />
            </span>

            <button type="button" className="kerf-db-retry">
              <svg className="kerf-db-ico" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M14.4 7.4A5 5 0 1 0 15 11" pathLength={1} />
                <path d="M15.2 4.6v3.2H12" pathLength={1} />
              </svg>
              <span className="kerf-db-text kerf-db-rl" />
            </button>

            <span className="kerf-db-ok" aria-hidden="true">
              <svg className="kerf-db-ico" viewBox="0 0 20 20">
                <path d="m4.8 10.4 3.4 3.4 7-7.4" pathLength={1} />
              </svg>
              <span className="kerf-db-text">{doneLabel}</span>
            </span>

            {href ? (
              <a className="kerf-db-link" href={href} target="_blank" rel="noopener noreferrer">
                <span className="kerf-db-text">{linkLabel}</span>
                <svg className="kerf-db-ico" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M6 14 14 6" pathLength={1} />
                  <path d="M7.5 6H14v6.5" pathLength={1} />
                </svg>
              </a>
            ) : null}
          </div>
        </div>

        <p className="kerf-db-hint" aria-hidden="true" />

        <span className="kerf-db-sr" aria-live="polite" />

        {/* hidden clones of the pill are measured here, so each morph lands exactly */}
        <span className="kerf-db-measure" aria-hidden="true" />
      </div>
    </>
  )
}

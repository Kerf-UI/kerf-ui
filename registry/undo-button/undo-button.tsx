'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createUndoButton, type UndoButtonOptions } from './undo-button.core'
import { stylesheet, undoButtonStyles } from './undo-button.styles'

export type UndoButtonProps = Omit<ComponentProps<'div'>, 'children'> & Partial<UndoButtonOptions>

/**
 * A delete that can be taken back instead of confirmed first. It morphs to "Deleted · Undo"
 * with a countdown ring, then folds into a small grey "Deleted" when time runs out.
 */
export function UndoButton({
  onUndo,
  onCommit,
  label = 'Delete',
  doneLabel = 'Deleted',
  undoLabel = 'Undo',
  tone = 'destructive',
  icon = 'trash',
  duration = 5000,
  hint = '',
  resetAfter = 2600,
  autoplay = true,
  fail = 'never',
  className,
  ...props
}: UndoButtonProps) {
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<ReturnType<typeof createUndoButton>>(null)
  const options = {
    onUndo,
    onCommit,
    label,
    doneLabel,
    undoLabel,
    tone,
    icon,
    duration,
    hint,
    resetAfter,
    autoplay,
    fail,
  }

  useEffect(() => {
    const instance = createUndoButton(root.current!, options)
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
      <div
        ref={root}
        className={undoButtonStyles({ className })}
        data-phase="idle"
        data-tone={tone}
        {...props}
      >
        <div className="kerf-ub-stage">
          <div className="kerf-ub-pill" data-phase="idle">
            <button type="button" className="kerf-ub-act">
              <svg className="kerf-ub-ico" viewBox="0 0 24 24" aria-hidden="true">
                {icon === 'archive' ? (
                  <>
                    <path d="M4.5 5h15a.5.5 0 0 1 .5.5V9H4V5.5a.5.5 0 0 1 .5-.5z" pathLength={1} />
                    <path
                      d="M5.5 9v9.2c0 .9.7 1.6 1.6 1.6h9.8c.9 0 1.6-.7 1.6-1.6V9"
                      pathLength={1}
                    />
                    <path d="M10 13h4" pathLength={1} />
                  </>
                ) : (
                  <>
                    <path d="M4 7h16" pathLength={1} />
                    <path
                      d="M9.5 7V5.2c0-.7.5-1.2 1.2-1.2h2.6c.7 0 1.2.5 1.2 1.2V7"
                      pathLength={1}
                    />
                    <path
                      d="m6.2 7 .8 11.2c.1 1 .9 1.8 1.9 1.8h6.2c1 0 1.8-.8 1.9-1.8L17.8 7"
                      pathLength={1}
                    />
                    <path d="M10 11v5M14 11v5" pathLength={1} />
                  </>
                )}
              </svg>
              <span className="kerf-ub-text">{label}</span>
            </button>

            <span className="kerf-ub-pend">
              <span className="kerf-ub-count" aria-hidden="true">
                <svg viewBox="0 0 30 30">
                  <circle cx="15" cy="15" r="12" className="kerf-ub-track" />
                  <circle cx="15" cy="15" r="12" pathLength={100} className="kerf-ub-ring" />
                </svg>
                <b />
              </span>
              <span className="kerf-ub-msg">{doneLabel}</span>
              <button type="button" className="kerf-ub-undo">
                {undoLabel}
              </button>
            </span>

            <span className="kerf-ub-busy" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 3.5a8.5 8.5 0 1 1-8.5 8.5" />
              </svg>
            </span>

            <span className="kerf-ub-fin" aria-hidden="true">
              <svg className="kerf-ub-ico" viewBox="0 0 20 20">
                <path d="m4.8 10.4 3.4 3.4 7-7.4" pathLength={1} />
              </svg>
              <span className="kerf-ub-text">{doneLabel}</span>
            </span>
          </div>
        </div>

        <p className="kerf-ub-hint" aria-hidden="true" />

        <span className="kerf-ub-sr" aria-live="polite" />

        {/* hidden clones of the pill are measured here, so each morph lands exactly */}
        <span className="kerf-ub-measure" aria-hidden="true" />
      </div>
    </>
  )
}

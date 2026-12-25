'use client'
import { useEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { createCopyField, splitCommand, type CopyFieldOptions } from './copy-field.core'
import { copyFieldStyles, stylesheet } from './copy-field.styles'

export type CopyFieldProps = Omit<ComponentProps<'div'>, 'children'> & Partial<CopyFieldOptions>

/**
 * A terminal command with a copy button. Click it: the squares fold into a check, a "Copied"
 * tag rises, and a highlight sweeps over the command like a text selection.
 */
export function CopyField({
  command = 'npx create-next-app@latest my-app',
  prompt = '$',
  tone = 'var(--primary)',
  label = 'Copy command',
  onCopy,
  sound = true,
  autoplay = true,
  className,
  style,
  ...props
}: CopyFieldProps) {
  const root = useRef<HTMLDivElement>(null)
  const field = useRef<ReturnType<typeof createCopyField>>(null)
  const options = { command, prompt, tone, label, onCopy, sound, autoplay }
  const parts = splitCommand(command)

  useEffect(() => {
    const instance = createCopyField(root.current!, options)
    field.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => field.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        ref={root}
        className={copyFieldStyles({ className })}
        data-state="idle"
        style={{ '--cpf-tone': tone, ...style } as CSSProperties}
        {...props}
      >
        <span className="kerf-cpf-prompt" aria-hidden="true">
          {prompt}
        </span>
        <span className="kerf-cpf-cmd">
          <code className="kerf-cpf-code">
            {parts ? (
              <>
                <span className="kerf-cpf-dim">{parts.runner}</span>
                {parts.rest}
              </>
            ) : (
              command
            )}
          </code>
        </span>
        <span className="kerf-cpf-btnwrap">
          <button type="button" className="kerf-cpf-btn" data-pressed="false" aria-label={label}>
            <svg
              className="kerf-cpf-icon"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <g className="kerf-cpf-copy">
                <path
                  className="kerf-cpf-back"
                  d="M15.5 8V6.5A2.5 2.5 0 0 0 13 4H6.5A2.5 2.5 0 0 0 4 6.5V13a2.5 2.5 0 0 0 2.5 2.5H8"
                />
                <rect
                  className="kerf-cpf-front"
                  x="8.5"
                  y="8.5"
                  width="11.5"
                  height="11.5"
                  rx="2.5"
                  pathLength={1}
                />
              </g>
              <path
                className="kerf-cpf-check"
                d="M5.5 12.5l4.2 4.2L18.5 7.8"
                pathLength={1}
                strokeWidth="2.4"
              />
            </svg>
          </button>
        </span>
        <span className="kerf-cpf-sr" role="status" aria-live="polite" />
      </div>
    </>
  )
}

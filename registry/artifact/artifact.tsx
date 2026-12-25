'use client'

import { useEffect, useId, useMemo, useRef, useState, type ComponentProps } from 'react'
import {
  copyText,
  extensionOf,
  isMarkdown,
  mergeTexts,
  pieces,
  readVersion,
  saveFile,
  settle,
  showFirstChange,
  stateOf,
  type ArtifactVersion,
} from './artifact.core'
import { artifactStyles, icons, stylesheet } from './artifact.styles'

export type { ArtifactVersion } from './artifact.core'

export type ArtifactProps = Omit<ComponentProps<'section'>, 'children' | 'defaultValue'> & {
  /** File name, with its extension. */
  name: string
  /** What it is, such as "TypeScript". */
  type?: string
  /** Used for the download, and to read a file as markdown when its name does not say so. */
  mimeType?: string
  /** Every version, the newest first. */
  versions: ArtifactVersion[]
  /** The id of the version on show. */
  value?: string
  /** The version it starts on. Without one it follows the newest. */
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** Starts with the changed lines marked. */
  defaultShowChanges?: boolean
}

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d={d} />
  </svg>
)

/** A file and its versions: moving along the ruler opens and closes the lines that differ. */
export function Artifact({
  name,
  type,
  mimeType,
  versions,
  value,
  defaultValue,
  onValueChange,
  defaultShowChanges = false,
  className,
  ...props
}: ArtifactProps) {
  const group = useId()
  const body = useRef<HTMLDivElement>(null)
  const [picked, setPicked] = useState(defaultValue)
  const [marked, setMarked] = useState(defaultShowChanges)
  const [copied, setCopied] = useState(false)
  const prose = isMarkdown(name, mimeType)
  const lines = useMemo(
    () => mergeTexts(versions.flatMap(({ content }) => content ?? []).reverse(), prose),
    [versions, prose],
  )
  const { version, place, at, before, added, removed, length } = readVersion(
    versions,
    lines,
    value ?? picked,
    prose,
  )
  const pictures = versions.filter(({ imageUrl }) => imageUrl)
  const showsPicture = Boolean(version?.imageUrl)
  const changes = added + removed
  const styles = artifactStyles({ prose })

  useEffect(() => settle(body.current), [])
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])

  const pick = (id: string) => {
    setPicked(id)
    onValueChange?.(id)
    void showFirstChange(body.current)
  }

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <section aria-label={name} className={styles.root({ className })} {...props}>
        <header className={styles.header()}>
          <span aria-hidden="true" className={styles.tile()}>
            {extensionOf(name) ?? 'file'}
          </span>
          <span className={styles.name()} title={name}>
            {name}
          </span>
          <span className={styles.meta()}>{[type, length].filter(Boolean).join(' · ')}</span>
          <button
            type="button"
            aria-label="Copy"
            title="Copy"
            disabled={version?.content === undefined}
            className={styles.action({ className: 'ml-auto [&_svg]:size-4' })}
            onClick={async () => setCopied(await copyText(version?.content ?? ''))}
          >
            <Icon d={copied ? icons.check : icons.copy} />
          </button>
          <button
            type="button"
            aria-label="Download"
            title="Download"
            disabled={!version || !(version.content ?? version.downloadUrl ?? version.imageUrl)}
            className={styles.action({ className: '[&_svg]:size-4' })}
            onClick={() => version && saveFile(name, version, mimeType)}
          >
            <Icon d={icons.download} />
          </button>
          <span role="status" className="sr-only">
            {copied && 'Copied'}
          </span>
        </header>

        {versions.length > 1 && (
          <fieldset
            className={styles.ruler()}
            style={{ '--n': versions.length, '--i': place } as React.CSSProperties}
          >
            <legend className="sr-only">Version</legend>
            <div className={styles.scale()}>
              {versions.toReversed().map(({ id, label }) => (
                <label
                  key={id}
                  data-on={id === version?.id || undefined}
                  className={styles.version()}
                >
                  <input
                    type="radio"
                    name={group}
                    value={id}
                    checked={id === version?.id}
                    onChange={() => pick(id)}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
              <span aria-hidden="true" className={styles.blade()} />
            </div>
          </fieldset>
        )}

        {(version?.description || version?.by || version?.time || changes > 0) && (
          <div className={styles.notes()}>
            <div className={styles.note()}>
              {version?.description && <p>{version.description}</p>}
              <p className={styles.by()}>
                {[version?.by, version?.time].filter(Boolean).join(' · ')}
              </p>
            </div>
            {changes > 0 && (
              <button
                type="button"
                aria-pressed={marked}
                aria-label={`Mark what changed since ${before?.label}: ${added} added, ${removed} removed`}
                className={styles.changes()}
                onClick={() => {
                  setMarked(!marked)
                  void showFirstChange(body.current)
                }}
              >
                <span>+{added}</span>
                <span
                  className={styles.share()}
                  style={{ '--p': `${(added / changes) * 100}%` } as React.CSSProperties}
                />
                <span className={styles.cut()}>−{removed}</span>
              </button>
            )}
          </div>
        )}

        {lines.length > 0 && (
          <div
            ref={body}
            role="region"
            aria-label={`Content of ${name}`}
            tabIndex={0}
            hidden={showsPicture || at < 0}
            data-prose={prose || undefined}
            className={styles.body()}
          >
            {lines.map((line) => {
              const state = stateOf(line, at, marked)
              return (
                <div
                  key={line.id}
                  data-state={state}
                  data-kind={line.kind}
                  className={styles.line()}
                >
                  <div className={styles.fold()}>
                    <div className={styles.row()}>
                      {(state === 'added' || state === 'removed') && (
                        <i className={styles.noteFor()}>{state}: </i>
                      )}
                      <div className={styles.text()}>
                        {line.indent}
                        <span>
                          {pieces(line, prose).map(({ text, as: Tag }, i) =>
                            Tag ? <Tag key={i}>{text}</Tag> : text,
                          )}
                          {/* An empty line is still a line in what the reader copies. */}
                          {!line.text && <br />}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
        {pictures.length > 0 && (
          <div hidden={!showsPicture} className={styles.pictures()}>
            {pictures.map(({ id, label, imageUrl }) => (
              <div key={id} data-on={id === version?.id || undefined} className={styles.picture()}>
                <img src={imageUrl} alt={`${name}, ${label}`} className={styles.image()} />
              </div>
            ))}
          </div>
        )}
        {!showsPicture && at < 0 && <p className={styles.empty()}>No preview for this version.</p>}
      </section>
    </>
  )
}

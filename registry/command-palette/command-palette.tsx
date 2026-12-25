'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createCommandPalette, type CommandItem } from './command-palette.core'
import { commandPaletteStyles, searchIcon, stylesheet } from './command-palette.styles'

export type { CommandItem }

export type CommandPaletteProps = Omit<ComponentProps<'dialog'>, 'children' | 'onSelect'> & {
  /** The rows: links (`href`) or actions (`onSelect`), under optional groups. */
  items: CommandItem[]
  /** Open it from outside, for example from a button. */
  open?: boolean
  /** Called when it opens or closes, by the shortcut, Escape, a choice or a press outside. */
  onOpenChange?: (open: boolean) => void
  /** Called with the chosen item. */
  onSelect?: (item: CommandItem) => void
  /** The letter that opens it with Cmd or Ctrl. An empty string turns the shortcut off. */
  shortcut?: string
  /** Prompt in the search field, also its accessible name. */
  placeholder?: string
  /** What is said when nothing matches. */
  emptyText?: string
}

const styles = commandPaletteStyles()
const classes = {
  group: styles.group(),
  option: styles.option(),
  label: styles.label(),
  meta: styles.meta(),
}

/** Everything a keystroke away: a searchable list of links and actions in a dialog. */
export function CommandPalette({
  items,
  open,
  onOpenChange,
  onSelect,
  shortcut = 'k',
  placeholder = 'Search',
  emptyText = 'Nothing by that name.',
  className,
  ...props
}: CommandPaletteProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const instance = useRef<ReturnType<typeof createCommandPalette>>(undefined)
  const options = { items, shortcut, classes, onSelect, onOpenChange }

  useEffect(() => {
    instance.current = createCommandPalette(dialog.current!, options)
    return () => instance.current?.destroy()
    // why: created once; later option changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => instance.current?.update(options))
  useEffect(() => {
    if (open === undefined) return
    if (open) instance.current?.open()
    else instance.current?.close()
  }, [open])

  return (
    <>
      <style href={stylesheet.id} precedence="kerf">
        {stylesheet.css}
      </style>
      <dialog
        ref={dialog}
        aria-label={placeholder}
        className={styles.dialog({ class: className })}
        {...props}
      >
        <div className={styles.panel()}>
          <div className={styles.search()}>
            <svg
              className={styles.icon()}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d={searchIcon} />
            </svg>
            <input
              data-cp-input=""
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-autocomplete="list"
              aria-label={placeholder}
              placeholder={placeholder}
              autoComplete="off"
              spellCheck={false}
              className={styles.input()}
            />
            <button
              type="button"
              aria-label="Close"
              onClick={() => instance.current?.close()}
              className={styles.key()}
            >
              Esc
            </button>
          </div>
          <div data-cp-list="" role="listbox" aria-label={placeholder} className={styles.list()}>
            <span data-cp-dot="" className={styles.dot()} aria-hidden="true" />
          </div>
          <p data-cp-empty="" role="status" className={styles.empty()} hidden>
            {emptyText}
          </p>
        </div>
      </dialog>
    </>
  )
}

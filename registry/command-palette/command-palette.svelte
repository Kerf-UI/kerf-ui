<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLDialogAttributes } from 'svelte/elements'
  import { createCommandPalette, type CommandItem } from './command-palette.core'
  import { commandPaletteStyles, searchIcon, stylesheet } from './command-palette.styles'

  type Props = Omit<HTMLDialogAttributes, 'class' | 'children' | 'onselect' | 'open'> & {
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
    class?: string
  }

  let {
    items,
    open = $bindable(),
    onOpenChange,
    onSelect,
    shortcut = 'k',
    placeholder = 'Search',
    emptyText = 'Nothing by that name.',
    class: className,
    ...rest
  }: Props = $props()

  const id = $props.id()
  const styles = commandPaletteStyles()
  const classes = {
    group: styles.group(),
    option: styles.option(),
    label: styles.label(),
    meta: styles.meta(),
  }

  let dialog: HTMLDialogElement | undefined
  let instance = $state.raw<ReturnType<typeof createCommandPalette>>()
  const options = $derived({
    items,
    shortcut,
    classes,
    onSelect,
    onOpenChange: (next: boolean) => {
      open = next
      onOpenChange?.(next)
    },
  })

  onMount(() => {
    instance = createCommandPalette(dialog!, options)
    return () => instance?.destroy()
  })
  $effect(() => instance?.update(options))
  $effect(() => {
    if (open === undefined) return
    if (open) instance?.open()
    else instance?.close()
  })
</script>

<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style>${stylesheet.css}</style>`}
<dialog
  bind:this={dialog}
  aria-label={placeholder}
  class={styles.dialog({ class: className })}
  {...rest}
>
  <div class={styles.panel()}>
    <div class={styles.search()}>
      <svg
        class={styles.icon()}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path d={searchIcon} />
      </svg>
      <input
        data-cp-input=""
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls="{id}-list"
        aria-autocomplete="list"
        aria-label={placeholder}
        {placeholder}
        autocomplete="off"
        spellcheck="false"
        class={styles.input()}
      />
      <button
        type="button"
        aria-label="Close"
        onclick={() => instance?.close()}
        class={styles.key()}
      >
        Esc
      </button>
    </div>
    <div
      id="{id}-list"
      data-cp-list=""
      role="listbox"
      aria-label={placeholder}
      class={styles.list()}
    >
      <span data-cp-dot="" class={styles.dot()} aria-hidden="true"></span>
    </div>
    <p data-cp-empty="" role="status" class={styles.empty()} hidden>{emptyText}</p>
  </div>
</dialog>

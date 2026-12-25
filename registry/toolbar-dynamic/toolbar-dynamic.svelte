<!-- Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick. -->
<script lang="ts">
  import { onMount, untrack, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createToolbarDynamic } from './toolbar-dynamic.core'
  import { toolbarDynamicStyles } from './toolbar-dynamic.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    class?: string
    /** The resting toolbar. Any element with `data-toolbar-open` opens the panel. */
    children: Snippet
    /** What the toolbar grows into, next to a back button. A field in it gets focus. */
    panel: Snippet
    /** Open state. Bind it to control the toolbar. */
    open?: boolean
    /** Called when the user opens or closes it. */
    onOpenChange?: (open: boolean) => void
    /** Width of the open toolbar, in pixels. */
    width?: number
    /** Name of the resting toolbar, for screen readers. */
    label?: string
    /** Name of the back button. */
    backLabel?: string
  }

  let {
    children,
    panel,
    open = $bindable(false),
    onOpenChange,
    width = 300,
    label = 'Toolbar',
    backLabel = 'Back',
    class: className,
    ...rest
  }: Props = $props()

  const s = toolbarDynamicStyles()
  const uid = $props.id()
  let root = $state<HTMLDivElement>()
  let control: ReturnType<typeof createToolbarDynamic> | undefined
  // The markup only describes the first state; the controller owns it from then on.
  const first = untrack(() => open)

  function changed(next: boolean) {
    open = next
    onOpenChange?.(next)
  }

  onMount(() => {
    control = createToolbarDynamic(root!, { open: first, width, onOpenChange: changed })
    return () => control?.destroy()
  })

  $effect(() => control?.update({ open, width, onOpenChange: changed }))
</script>

<div
  bind:this={root}
  class={s.root({ class: className })}
  data-state={first ? 'open' : 'closed'}
  {...rest}
>
  <div class={s.surface()} data-toolbar-surface="">
    <div class={s.idle()} role="group" aria-label={label} hidden={first} data-toolbar-idle="">
      {@render children()}
    </div>
    <div id={uid} class={s.panel()} hidden={!first} data-toolbar-panel="">
      <button type="button" class={s.button()} aria-label={backLabel} data-toolbar-close="">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      </button>
      {@render panel()}
    </div>
  </div>
</div>

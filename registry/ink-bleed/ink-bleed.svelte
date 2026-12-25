<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createInkBleed, type InkBleedOptions } from './ink-bleed.core'
  import { inkBleedStyles } from './ink-bleed.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'color'> &
    InkBleedOptions & { class?: string; children?: Snippet }

  let {
    interval,
    size,
    life,
    interactive = true,
    speed,
    color,
    background,
    resolution,
    class: className,
    children,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let ink: ReturnType<typeof createInkBleed> | undefined
  const options = $derived<InkBleedOptions>({
    interval,
    size,
    life,
    interactive,
    speed,
    color,
    background,
    resolution,
  })
  const styles = inkBleedStyles()

  onMount(() => {
    ink = createInkBleed(root!, options)
    return () => ink?.destroy()
  })

  $effect(() => ink?.update(options))
</script>

<!-- why: the role is 'button' whenever it is focusable; the compiler cannot see through the condition. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  bind:this={root}
  data-slot="ink-bleed"
  tabindex={interactive ? 0 : undefined}
  role={interactive ? 'button' : undefined}
  aria-label={interactive ? 'Ink on paper. Press Enter to drop more ink.' : undefined}
  class={styles.root({ class: className })}
  {...rest}
>
  {#if children}
    <div class={styles.content()}>{@render children()}</div>
  {/if}
</div>

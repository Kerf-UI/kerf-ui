<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createRibbonTrail, type RibbonTrailOptions } from './ribbon-trail.core'
  import { ribbonTrailStyles } from './ribbon-trail.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'color' | 'children'> &
    Partial<RibbonTrailOptions> & {
      /** CSS background of the area. Transparent by default. */
      background?: string
      class?: string
      children?: Snippet
    }

  let {
    color,
    width = 22,
    length = 34,
    autopilot = true,
    background = 'transparent',
    class: className,
    style,
    children,
    ...rest
  }: Props = $props()

  let stage = $state<HTMLDivElement>()
  let trail: ReturnType<typeof createRibbonTrail> | undefined
  const options = $derived({ color, width, length, autopilot })
  const slots = ribbonTrailStyles()

  onMount(() => {
    trail = createRibbonTrail(stage!, options)
    return () => trail?.destroy()
  })

  $effect(() => trail?.update(options))
</script>

<div
  class={slots.base({ class: className })}
  style="background:{background};{style ?? ''}"
  {...rest}
>
  <div bind:this={stage} class={slots.stage()}></div>
  {#if children}
    <div class={slots.content()}>{@render children()}</div>
  {/if}
</div>

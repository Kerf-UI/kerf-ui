<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createClickBurst, type ClickBurstOptions } from './click-burst.core'
  import { clickBurstStyles, stylesheet } from './click-burst.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> &
    Partial<ClickBurstOptions> & { class?: string }

  let {
    rays = 10,
    reach = 46,
    autoplay = false,
    followMotion = true,
    color,
    class: className,
    children,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let instance: ReturnType<typeof createClickBurst> | undefined

  onMount(() => {
    instance = createClickBurst(root!, { rays, reach, autoplay, followMotion, color })
    return () => instance?.destroy()
  })

  $effect(() => {
    instance?.update({ rays, reach, autoplay, followMotion, color })
  })
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div bind:this={root} class={clickBurstStyles({ class: className })} {...rest}>
  {@render children?.()}
</div>

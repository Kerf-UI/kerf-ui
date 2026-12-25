<!-- Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createMagnetic, type MagneticOptions } from './magnetic.core'
  import { magneticStyles } from './magnetic.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<MagneticOptions> & {
      class?: string
      children: Snippet
    }

  let {
    intensity = 0.5,
    range = 120,
    actionArea = 'self',
    stiffness = 200,
    damping = 14,
    class: className,
    children,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let magnetic: ReturnType<typeof createMagnetic> | undefined
  const options = $derived({ intensity, range, actionArea, stiffness, damping })

  onMount(() => {
    magnetic = createMagnetic(root!, options)
    return () => magnetic?.destroy()
  })

  $effect(() => magnetic?.update(options))
</script>

<div bind:this={root} class={magneticStyles({ class: className })} {...rest}>
  {@render children()}
</div>

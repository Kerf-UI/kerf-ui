<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { rippleCircles, rippleStyles, stylesheet } from './ripple.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    /** Diameter of the innermost circle, in pixels. */
    mainCircleSize?: number
    /** Opacity of the innermost circle. Each circle out is 0.03 fainter. */
    mainCircleOpacity?: number
    /** Number of circles. Each is 70px wider than the one inside it. */
    numCircles?: number
    class?: string
  }

  let {
    mainCircleSize = 210,
    mainCircleOpacity = 0.24,
    numCircles = 8,
    class: className,
    ...rest
  }: Props = $props()

  const styles = rippleStyles()
  const circles = $derived(rippleCircles(numCircles, mainCircleSize, mainCircleOpacity))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div class={styles.root({ class: className })} {...rest}>
  {#each circles as c, i (i)}
    <div
      class={styles.circle()}
      style="width:{c.size}px;height:{c.size}px;opacity:{c.opacity};animation-delay:{c.delay}s"
    ></div>
  {/each}
</div>

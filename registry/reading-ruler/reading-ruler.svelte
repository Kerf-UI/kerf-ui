<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createReadingRuler, type ReadingRulerOptions } from './reading-ruler.core'
  import { readingRulerStyles, stylesheet } from './reading-ruler.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<ReadingRulerOptions> & {
      /** The paragraph the ruler reads along. */
      text?: string
      class?: string
    }

  const SAMPLE =
    'Most of what we call reading is really returning: the eye drifts down a line, loses its place, and climbs back up to find it. A ruler under the line has helped readers for as long as there have been long pages. This one follows the pointer and snaps to whole lines, so the paragraph stays still while the light moves. Use the arrow keys when it has focus, or leave it to sit on the line you last read, which is where it waits when you look away.'

  let { text = SAMPLE, dim = 0.78, span = 1, class: className, ...rest }: Props = $props()

  let root = $state<HTMLDivElement>()
  let instance: ReturnType<typeof createReadingRuler> | undefined

  onMount(() => {
    instance = createReadingRuler(root!, { dim, span })
    return () => instance?.destroy()
  })

  $effect(() => {
    instance?.update({ dim, span })
  })
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<!-- why: the box takes the keyboard (arrows move the ruler), so it must be focusable. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  bind:this={root}
  tabindex="0"
  role="group"
  aria-label="Paragraph with reading ruler. Arrow keys move the ruler."
  class={readingRulerStyles({ class: className })}
  {...rest}
>
  <p>{text}</p>
  <div class="kerf-rr-ruler" aria-hidden="true"></div>
</div>

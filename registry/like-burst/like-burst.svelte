<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { createLikeBurst, firstState, HEART } from './like-burst.core'
  import { likeBurstStyles, stylesheet } from './like-burst.styles'

  type Props = Omit<HTMLButtonAttributes, 'class' | 'children'> & {
    /** Likes from everyone else. */
    count?: number
    /** Whether you already like it. */
    defaultLiked?: boolean
    /** The heart and spark colour, any CSS colour. */
    tone?: string
    /** What the button does, said by screen readers. */
    label?: string
    /** Called with true or false on every press. */
    onChange?: (liked: boolean) => void
    /** Likes and unlikes itself, silently, while nobody is on it. */
    autoplay?: boolean
    /** A soft pop on like, a quiet tick on unlike. */
    sound?: boolean
    class?: string
  }

  let {
    count = 1289,
    defaultLiked = false,
    tone = 'var(--primary)',
    label = 'Like',
    onChange,
    autoplay = true,
    sound = true,
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLButtonElement>()
  let like: ReturnType<typeof createLikeBurst> | undefined
  const options = $derived({ count, defaultLiked, label, onChange, autoplay, sound })
  // The markup only describes the first state; the controller owns it from then on.
  const first = untrack(() => firstState(count, defaultLiked, label))
  const vars = $derived(`--lkb-tone:${tone}`)

  onMount(() => {
    like = createLikeBurst(root!, options)
    return () => like?.destroy()
  })

  $effect(() => like?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<button
  bind:this={root}
  type="button"
  class={likeBurstStyles({ class: className })}
  data-liked={String(first.liked)}
  aria-pressed={first.liked}
  aria-label={first.name}
  style={style ? `${vars};${style}` : vars}
  {...rest}
>
  <span class="kerf-lkb-icon" aria-hidden="true">
    <span class="kerf-lkb-heart">
      <svg width="24" height="24" viewBox="0 0 24 24">
        <path class="kerf-lkb-line" d={HEART} />
        <path class="kerf-lkb-fill" d={HEART} />
      </svg>
    </span>
  </span>
  <span class="kerf-lkb-count" aria-hidden="true">{first.text}</span>
</button>

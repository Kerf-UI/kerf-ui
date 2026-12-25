<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createSubscribeButton, type SubscribeButtonOptions } from './subscribe-button.core'
  import { subscribeButtonStyles, stylesheet } from './subscribe-button.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<SubscribeButtonOptions> & { class?: string }

  let {
    action,
    label = 'Subscribe',
    placeholder,
    successLabel = "You're on the list",
    hint = 'One email a month. No spam.',
    successHint = 'Check your inbox to confirm.',
    tone = 'var(--primary)',
    resetAfter = 0,
    duration = 1100,
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let button: ReturnType<typeof createSubscribeButton> | undefined
  const options = $derived({
    action,
    label,
    placeholder,
    successLabel,
    hint,
    successHint,
    tone,
    resetAfter,
    duration,
  })

  onMount(() => {
    button = createSubscribeButton(root!, options)
    return () => button?.destroy()
  })

  $effect(() => button?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={subscribeButtonStyles({ class: className })}
  data-phase="idle"
  style={style ? `--sb-tone:${tone};${style}` : `--sb-tone:${tone}`}
  {...rest}
>
  <form class="kerf-sub-form" novalidate>
    <div class="kerf-sub-pill" data-phase="idle">
      <button type="button" class="kerf-sub-open" aria-expanded="false">
        <span class="kerf-sub-label">{label}</span>
      </button>
      <input
        class="kerf-sub-input"
        type="email"
        name="email"
        autocomplete="email"
        inputmode="email"
        aria-label="Email address"
        placeholder={placeholder ?? label}
        inert
      />
      <button type="submit" class="kerf-sub-go" aria-label="Subscribe" inert>
        <svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M4.5 10h10.6" pathLength="1" class="kerf-sub-arrow" />
          <path d="m11 5.6 4.4 4.4-4.4 4.4" pathLength="1" class="kerf-sub-arrow" />
          <g class="kerf-sub-spin">
            <circle cx="10" cy="10" r="7.5" pathLength="100" class="kerf-sub-ring" />
          </g>
        </svg>
      </button>
      <span class="kerf-sub-done" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 20 20">
          <path d="m4.4 10.4 3.8 3.8 7.4-8" pathLength="1" class="kerf-sub-tick" />
        </svg>
        <span class="kerf-sub-done-text">{successLabel}</span>
      </span>
    </div>
  </form>

  <p class="kerf-sub-hint" aria-hidden="true"></p>
  <span class="kerf-sub-sr" aria-live="polite"></span>

  <!-- hidden twins: each state's exact width, so the morph lands exactly -->
  <span class="kerf-sub-measure" aria-hidden="true">
    <span class="kerf-sub-m" data-twin="idle">{label}</span>
    <span class="kerf-sub-m" data-twin="success">
      <span style="width:24px"></span>
      {successLabel}
    </span>
  </span>
</div>

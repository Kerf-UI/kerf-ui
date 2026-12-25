<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { createHoldToConfirm, type HoldToConfirmOptions } from './hold-to-confirm.core'
  import { holdToConfirmStyles, stylesheet } from './hold-to-confirm.styles'

  type Props = Omit<HTMLButtonAttributes, 'class' | 'children'> &
    Partial<HoldToConfirmOptions> & { class?: string }

  let {
    label = 'Hold to delete',
    done = 'Deleted',
    tone = 'var(--destructive)',
    duration = 1200,
    onConfirm,
    sound = true,
    autoplay = true,
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLButtonElement>()
  let button: ReturnType<typeof createHoldToConfirm> | undefined
  const options = $derived({ label, done, tone, duration, onConfirm, sound, autoplay })

  onMount(() => {
    button = createHoldToConfirm(root!, options)
    return () => button?.destroy()
  })

  $effect(() => button?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<!-- Two copies of the label: the fill's one is clipped to the progress, so the
     text changes colour exactly where the colour reaches it. -->
{#snippet rows()}
  <span class="kerf-htc-label">
    <span class="kerf-htc-row" data-row="idle">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
      </svg>
      {label}
    </span>
    <span class="kerf-htc-row" data-row="holding">Keep holding</span>
    <span class="kerf-htc-row" data-row="done">
      <svg
        class="kerf-htc-check"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
      {done}
    </span>
  </span>
{/snippet}

<button
  bind:this={root}
  type="button"
  class={holdToConfirmStyles({ class: className })}
  data-state="idle"
  style={style ? `--htc-tone:${tone};${style}` : `--htc-tone:${tone}`}
  aria-label={`${label}. Press and hold to confirm.`}
  {...rest}
>
  <span class="kerf-htc-fill" aria-hidden="true">{@render rows()}</span>
  <span class="kerf-htc-base" aria-hidden="true">{@render rows()}</span>
</button>

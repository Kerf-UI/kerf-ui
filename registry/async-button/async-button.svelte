<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    ASYNC_BUTTON_LABELS,
    createAsyncButton,
    type AsyncButtonOptions,
  } from './async-button.core'
  import { asyncButtonStyles, stylesheet } from './async-button.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<AsyncButtonOptions> & { class?: string }

  let {
    action,
    label = 'Save changes',
    tone = 'var(--primary)',
    fail = 'alternate',
    duration = 1100,
    sound = true,
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let button: ReturnType<typeof createAsyncButton> | undefined
  const options = $derived({ action, label, tone, fail, duration, sound })

  onMount(() => {
    button = createAsyncButton(root!, options)
    return () => button?.destroy()
  })

  $effect(() => button?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={asyncButtonStyles({ class: className })}
  data-phase="idle"
  style={style ? `--ab-tone:${tone};${style}` : `--ab-tone:${tone}`}
  {...rest}
>
  <button type="button" class="kerf-ab-btn" data-phase="idle">
    <span class="kerf-ab-ico" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 20 20">
        <g class="kerf-ab-spin">
          <circle cx="10" cy="10" r="7.5" pathLength="100" class="kerf-ab-ring" />
        </g>
        <path d="m6.2 10.4 2.6 2.6 5-5.4" pathLength="1" class="kerf-ab-check" />
        <path d="M14.4 7.4A5 5 0 1 0 15 11" pathLength="1" class="kerf-ab-retry" />
        <path d="M15.2 4.6v3.2H12" pathLength="1" class="kerf-ab-retry kerf-ab-retry-h" />
      </svg>
    </span>
    <span class="kerf-ab-text">{label}</span>
  </button>

  <p class="kerf-ab-hint" aria-hidden="true">
    <span><i class="kerf-ab-dot"></i>3 unsaved changes</span>
  </p>

  <span class="kerf-ab-sr" aria-live="polite"></span>

  <!-- hidden twins: each label's exact width, so the morph lands exactly -->
  <span class="kerf-ab-measure" aria-hidden="true">
    <span class="kerf-ab-btn kerf-ab-btn-m" data-twin="idle">
      <span class="kerf-ab-text">{label}</span>
    </span>
    <span class="kerf-ab-btn kerf-ab-btn-m" data-twin="success" data-phase="success">
      <span class="kerf-ab-ico"></span>
      <span class="kerf-ab-text">{ASYNC_BUTTON_LABELS.success}</span>
    </span>
    <span class="kerf-ab-btn kerf-ab-btn-m" data-twin="error" data-phase="error">
      <span class="kerf-ab-ico"></span>
      <span class="kerf-ab-text">{ASYNC_BUTTON_LABELS.error}</span>
    </span>
  </span>
</div>

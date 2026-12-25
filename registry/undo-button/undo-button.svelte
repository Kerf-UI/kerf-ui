<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createUndoButton, type UndoButtonOptions } from './undo-button.core'
  import { stylesheet, undoButtonStyles } from './undo-button.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<UndoButtonOptions> & { class?: string }

  let {
    onUndo,
    onCommit,
    label = 'Delete',
    doneLabel = 'Deleted',
    undoLabel = 'Undo',
    tone = 'destructive',
    icon = 'trash',
    duration = 5000,
    hint = '',
    resetAfter = 2600,
    autoplay = true,
    fail = 'never',
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let button: ReturnType<typeof createUndoButton> | undefined
  const options = $derived({
    onUndo,
    onCommit,
    label,
    doneLabel,
    undoLabel,
    tone,
    icon,
    duration,
    hint,
    resetAfter,
    autoplay,
    fail,
  })

  onMount(() => {
    button = createUndoButton(root!, options)
    return () => button?.destroy()
  })

  $effect(() => button?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={undoButtonStyles({ class: className })}
  data-phase="idle"
  data-tone={tone}
  {...rest}
>
  <div class="kerf-ub-stage">
    <div class="kerf-ub-pill" data-phase="idle">
      <button type="button" class="kerf-ub-act">
        <svg class="kerf-ub-ico" viewBox="0 0 24 24" aria-hidden="true">
          {#if icon === 'archive'}
            <path d="M4.5 5h15a.5.5 0 0 1 .5.5V9H4V5.5a.5.5 0 0 1 .5-.5z" pathLength="1" />
            <path d="M5.5 9v9.2c0 .9.7 1.6 1.6 1.6h9.8c.9 0 1.6-.7 1.6-1.6V9" pathLength="1" />
            <path d="M10 13h4" pathLength="1" />
          {:else}
            <path d="M4 7h16" pathLength="1" />
            <path d="M9.5 7V5.2c0-.7.5-1.2 1.2-1.2h2.6c.7 0 1.2.5 1.2 1.2V7" pathLength="1" />
            <path
              d="m6.2 7 .8 11.2c.1 1 .9 1.8 1.9 1.8h6.2c1 0 1.8-.8 1.9-1.8L17.8 7"
              pathLength="1"
            />
            <path d="M10 11v5M14 11v5" pathLength="1" />
          {/if}
        </svg>
        <span class="kerf-ub-text">{label}</span>
      </button>

      <span class="kerf-ub-pend">
        <span class="kerf-ub-count" aria-hidden="true">
          <svg viewBox="0 0 30 30">
            <circle cx="15" cy="15" r="12" class="kerf-ub-track" />
            <circle cx="15" cy="15" r="12" pathLength="100" class="kerf-ub-ring" />
          </svg>
          <b></b>
        </span>
        <span class="kerf-ub-msg">{doneLabel}</span>
        <button type="button" class="kerf-ub-undo">{undoLabel}</button>
      </span>

      <span class="kerf-ub-busy" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M12 3.5a8.5 8.5 0 1 1-8.5 8.5" />
        </svg>
      </span>

      <span class="kerf-ub-fin" aria-hidden="true">
        <svg class="kerf-ub-ico" viewBox="0 0 20 20">
          <path d="m4.8 10.4 3.4 3.4 7-7.4" pathLength="1" />
        </svg>
        <span class="kerf-ub-text">{doneLabel}</span>
      </span>
    </div>
  </div>

  <p class="kerf-ub-hint" aria-hidden="true"></p>

  <span class="kerf-ub-sr" aria-live="polite"></span>

  <!-- hidden clones of the pill are measured here, so each morph lands exactly -->
  <span class="kerf-ub-measure" aria-hidden="true"></span>
</div>

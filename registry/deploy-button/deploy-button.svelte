<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createDeployButton, type DeployButtonOptions } from './deploy-button.core'
  import { deployButtonStyles, stylesheet } from './deploy-button.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<DeployButtonOptions> & {
      /** Where "View site" goes once it is live. Without it no link opens. */
      href?: string
      class?: string
    }

  let {
    action,
    steps = ['Building…', 'Checking…', 'Going live…'],
    label = 'Deploy',
    doneLabel = 'Live',
    linkLabel = 'View site',
    icon = 'rocket',
    hint = '',
    resetAfter = 6000,
    autoplay = true,
    failAt = null,
    stepDuration = 1100,
    href,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let button: ReturnType<typeof createDeployButton> | undefined
  const options = $derived({
    action,
    steps,
    label,
    doneLabel,
    linkLabel,
    icon,
    hint,
    resetAfter,
    autoplay,
    failAt,
    stepDuration,
  })

  onMount(() => {
    button = createDeployButton(root!, options)
    return () => button?.destroy()
  })

  $effect(() => button?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div bind:this={root} class={deployButtonStyles({ class: className })} data-phase="idle" {...rest}>
  <div class="kerf-db-stage">
    <div class="kerf-db-pill" data-phase="idle" tabindex="-1">
      <button type="button" class="kerf-db-act">
        <svg class="kerf-db-ico" viewBox="0 0 24 24" aria-hidden="true">
          {#if icon === 'arrow'}
            <path d="M12 19.5V5" pathLength="1" />
            <path d="m6 10.8 6-6 6 6" pathLength="1" />
          {:else}
            <path
              d="M12 3c3.2 2.2 4.8 5.4 4.8 9.2l-1.6 3.6H8.8l-1.6-3.6C7.2 8.4 8.8 5.2 12 3z"
              pathLength="1"
            />
            <circle cx="12" cy="10" r="1.6" pathLength="1" />
            <path d="M7.6 13.4 5 16.2v2.3l3.6-1.6" pathLength="1" />
            <path d="m16.4 13.4 2.6 2.8v2.3l-3.6-1.6" pathLength="1" />
            <path d="M12 18.4v2.7" pathLength="1" />
          {/if}
        </svg>
        <span class="kerf-db-text">{label}</span>
      </button>

      <span class="kerf-db-run" aria-hidden="true">
        <span class="kerf-db-segs">
          {#each steps as step (step)}
            <i class="kerf-db-seg" data-s="todo"></i>
          {/each}
        </span>
        <span class="kerf-db-stepbox"></span>
      </span>

      <!-- why: its label ("Retry from …") is written by the engine once a step has failed. -->
      <!-- svelte-ignore a11y_consider_explicit_label -->
      <button type="button" class="kerf-db-retry">
        <svg class="kerf-db-ico" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M14.4 7.4A5 5 0 1 0 15 11" pathLength="1" />
          <path d="M15.2 4.6v3.2H12" pathLength="1" />
        </svg>
        <span class="kerf-db-text kerf-db-rl"></span>
      </button>

      <span class="kerf-db-ok" aria-hidden="true">
        <svg class="kerf-db-ico" viewBox="0 0 20 20">
          <path d="m4.8 10.4 3.4 3.4 7-7.4" pathLength="1" />
        </svg>
        <span class="kerf-db-text">{doneLabel}</span>
      </span>

      {#if href}
        <a class="kerf-db-link" {href} target="_blank" rel="noopener noreferrer">
          <span class="kerf-db-text">{linkLabel}</span>
          <svg class="kerf-db-ico" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M6 14 14 6" pathLength="1" />
            <path d="M7.5 6H14v6.5" pathLength="1" />
          </svg>
        </a>
      {/if}
    </div>
  </div>

  <p class="kerf-db-hint" aria-hidden="true"></p>

  <span class="kerf-db-sr" aria-live="polite"></span>

  <!-- hidden clones of the pill are measured here, so each morph lands exactly -->
  <span class="kerf-db-measure" aria-hidden="true"></span>
</div>

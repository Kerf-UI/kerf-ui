<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    createStepperFlow,
    defaultSteps,
    firstState,
    place,
    type Step,
    type StepperFlowOrder,
  } from './stepper-flow.core'
  import { stepperFlowStyles, stylesheet } from './stepper-flow.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** The steps of the flow. Defaults to a four step checkout. */
    steps?: Step[]
    /** The step it opens on. */
    start?: number
    /** The ring, the button and the checks, any CSS colour. */
    accent?: string
    /** Used in the default details. */
    currency?: string
    /** Presses its own button while nobody touches it. */
    autoplay?: boolean
    /** A tick per step, two notes at the end. */
    sound?: boolean
    /** Called with the new step. */
    onStep?: (index: number) => void
    /** Called when the last step is confirmed. */
    onComplete?: (order: StepperFlowOrder) => void
    class?: string
  }

  let {
    steps,
    start = 0,
    accent = 'var(--primary)',
    currency = '€',
    autoplay = true,
    sound = true,
    onStep,
    onComplete,
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let flow: ReturnType<typeof createStepperFlow> | undefined
  const list = $derived(steps ?? defaultSteps(currency))
  const options = $derived({ steps: list, start, sound, autoplay, onStep, onComplete })
  // The markup only describes the first state; the controller owns it from then on.
  const first = untrack(() => firstState(list, start))
  const vars = $derived(`--sfl-accent:${accent}`)

  const lineStyle = (i: number) => {
    const at = first.lines[i] ?? { ...place(i - first.first), state: 'todo' }
    return `transform:${at.transform};opacity:${at.opacity};--sfl-near:${at.near}`
  }

  onMount(() => {
    flow = createStepperFlow(root!, options)
    return () => flow?.destroy()
  })

  $effect(() => flow?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={stepperFlowStyles({ class: className })}
  style={style ? `${vars};${style}` : vars}
  role="group"
  aria-label="Checkout"
  {...rest}
>
  <div class="kerf-sfl-left">
    <div class="kerf-sfl-count" aria-live="polite">
      <span class="kerf-sfl-count-n">{first.count}</span>
      <span class="kerf-sfl-count-of"> / {String(list.length).padStart(2, '0')}</span>
      <span class="kerf-sfl-sr">{first.status}</span>
    </div>
    <ol class="kerf-sfl-drum">
      {#each list as step, i (i)}
        <li
          class="kerf-sfl-line"
          style={lineStyle(i)}
          data-state={first.lines[i]?.state ?? 'todo'}
          aria-current={i === first.first ? 'step' : undefined}
        >
          <span class="kerf-sfl-name">
            {step.label}
            <svg class="kerf-sfl-tick" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4.5 10.5l3.6 3.6 7.4-8" pathLength="1" />
            </svg>
          </span>
          {#if step.detail}<span class="kerf-sfl-detail">{step.detail}</span>{/if}
        </li>
      {/each}
    </ol>
  </div>

  <div class="kerf-sfl-right">
    <button type="button" class="kerf-sfl-go" aria-label={first.next} title={first.next}>
      <svg class="kerf-sfl-ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle class="kerf-sfl-ring-bed" cx="50" cy="50" r="46" />
        <circle
          class="kerf-sfl-ring-fill"
          cx="50"
          cy="50"
          r="46"
          pathLength="1"
          style="stroke-dashoffset:{first.dashoffset}"
        />
      </svg>
      <span class="kerf-sfl-core">
        <svg class="kerf-sfl-arrow" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
        <svg class="kerf-sfl-check" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5.5 12.5l4.4 4.4 8.6-9.4" pathLength="1" />
        </svg>
      </span>
    </button>
    <button type="button" class="kerf-sfl-back" disabled={first.first === 0} aria-label="Back">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M19 12H5M11 6l-6 6 6 6" />
      </svg>
      Back
    </button>
  </div>
</div>

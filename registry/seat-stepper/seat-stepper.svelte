<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createSeatStepper, firstState } from './seat-stepper.core'
  import { seatStepperStyles, stylesheet } from './seat-stepper.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** What you are counting, in the plural. */
    label?: string
    /** Controlled value. Leave it out for an uncontrolled stepper. */
    value?: number
    /** Starting value when uncontrolled. */
    defaultValue?: number
    /** Lowest value. */
    min?: number
    /** Highest value. */
    max?: number
    /** Unit price for the line underneath. 0 hides the line. */
    price?: number
    /** Symbol before prices. */
    currency?: string
    /** Colour of the + button, any CSS colour. */
    tone?: string
    /** Called with the new value. */
    onChange?: (value: number) => void
    /** Adds and removes a few seats, silently, while nobody is using it. */
    autoplay?: boolean
    /** A tick per step, a dull knock at a limit. */
    sound?: boolean
    class?: string
  }

  let {
    label = 'Seats',
    value,
    defaultValue = 3,
    min = 1,
    max = 10,
    price = 19,
    currency = '€',
    tone = 'var(--primary)',
    onChange,
    autoplay = true,
    sound = true,
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let stepper: ReturnType<typeof createSeatStepper> | undefined
  const options = $derived({
    label,
    value,
    defaultValue,
    min,
    max,
    price,
    currency,
    onChange,
    autoplay,
    sound,
  })
  // The markup only describes the first state; the controller owns it from then on.
  const first = untrack(() => firstState(options))
  const unit = $derived(label.toLowerCase())
  const vars = $derived(`--rlc-tone:${tone}`)

  onMount(() => {
    stepper = createSeatStepper(root!, options)
    return () => stepper?.destroy()
  })

  $effect(() => stepper?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={seatStepperStyles({ class: className })}
  role="group"
  aria-label={label}
  style={style ? `${vars};${style}` : vars}
  {...rest}
>
  <span class="kerf-rlc-label" aria-hidden="true">{label}</span>
  <div class="kerf-rlc-stepper">
    <button
      type="button"
      data-dir="-1"
      class="kerf-rlc-btn"
      aria-label={`Fewer ${unit}`}
      aria-disabled={first.atMin}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
      </svg>
    </button>
    <span class="kerf-rlc-num" aria-hidden="true">{first.n}</span>
    <button
      type="button"
      data-dir="1"
      class="kerf-rlc-btn kerf-rlc-add"
      aria-label={`More ${unit}`}
      aria-disabled={first.atMax}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M5 12h14M12 5v14"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
        />
      </svg>
    </button>
  </div>
  {#if price > 0}
    <span class="kerf-rlc-price" aria-hidden="true">
      {currency}{price}
      <span class="kerf-rlc-x">×</span>
      <span class="kerf-rlc-roll" data-roll="count">{first.n}</span>
      <span class="kerf-rlc-x">=</span>
      <b class="kerf-rlc-total">
        {currency}<span class="kerf-rlc-roll" data-roll="total">{first.total}</span>
      </b>
    </span>
  {/if}
  <output class="kerf-rlc-sr" aria-live="polite">{first.status}</output>
</div>

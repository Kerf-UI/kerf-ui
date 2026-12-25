<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createStretchSwitch, restingStyle } from './stretch-switch.core'
  import { stretchSwitchStyles, stylesheet } from './stretch-switch.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** The setting's name, also the switch's label. */
    label?: string
    /** A quieter line under the label. An empty string hides it. */
    hint?: string
    /** Controlled value. Leave it out for an uncontrolled switch. */
    checked?: boolean
    /** Starting value when uncontrolled. */
    defaultChecked?: boolean
    /** Called with the new value. */
    onChange?: (checked: boolean) => void
    /** The "on" colour, any CSS colour. */
    tone?: string
    /** Size of the switch. */
    size?: 'sm' | 'md' | 'lg'
    /** What the knob shows: a sun and a moon, an I and an O, or nothing. */
    glyph?: 'theme' | 'mark' | 'none'
    /** Flips itself, silently, while nobody touches it. Never when `checked` is set. */
    autoplay?: boolean
    /** A click on the flip and a soft knock when the drop hits the end. */
    sound?: boolean
    class?: string
  }

  let {
    label = 'Dark mode',
    hint = 'Easier on the eyes at night',
    checked,
    defaultChecked = true,
    onChange,
    tone = 'var(--primary)',
    size = 'md',
    glyph = 'theme',
    autoplay = true,
    sound = true,
    class: className,
    style,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  let root = $state<HTMLDivElement>()
  let control: ReturnType<typeof createStretchSwitch> | undefined
  const options = $derived({ checked, defaultChecked, onChange, autoplay, sound })
  // The markup only describes the first state; the controller owns it from then on.
  const first = untrack(() => {
    const on = checked ?? defaultChecked
    const css = (vars: Record<string, number>) =>
      Object.entries(vars)
        .map(([name, value]) => `${name}:${value}`)
        .join(';')
    const resting = restingStyle(on)
    return { on, track: css(resting.track), knob: css(resting.knob) }
  })
  const vars = $derived(`--lqt-tone:${tone}`)

  onMount(() => {
    control = createStretchSwitch(root!, options)
    return () => control?.destroy()
  })

  $effect(() => control?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={stretchSwitchStyles({ class: className })}
  data-size={size}
  data-on={String(first.on)}
  style={style ? `${vars};${style}` : vars}
  {...rest}
>
  {#if label || hint}
    <label class="kerf-lqt-text" for={uid}>
      {#if label}<span class="kerf-lqt-label">{label}</span>{/if}
      {#if hint}<span class="kerf-lqt-hint">{hint}</span>{/if}
    </label>
  {/if}
  <button
    id={uid}
    type="button"
    role="switch"
    aria-checked={first.on}
    class="kerf-lqt-track"
    style={first.track}
  >
    <span class="kerf-lqt-knob" style={first.knob}>
      {#if glyph === 'theme'}
        <svg class="kerf-lqt-g kerf-lqt-sun" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" fill="currentColor" />
          <g stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <path
              d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"
            />
          </g>
        </svg>
        <svg class="kerf-lqt-g kerf-lqt-moon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 14.6A8 8 0 0 1 9.4 4a8 8 0 1 0 10.6 10.6z" fill="currentColor" />
        </svg>
      {:else if glyph === 'mark'}
        <svg class="kerf-lqt-g kerf-lqt-off" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2.4" />
        </svg>
        <svg class="kerf-lqt-g kerf-lqt-on" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 6.5v11" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
        </svg>
      {/if}
    </span>
  </button>
</div>

<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createShaderAvatar, initials, type ShaderAvatarPalette } from './shader-avatar.core'
  import { shaderAvatarStyles } from './shader-avatar.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    name?: string
    /** Line under the name; empty hides it. */
    role?: string
    /** Seeds the colours. Defaults to the name, so each person keeps their own orb. */
    seed?: string
    /** `seed` (default) draws muted colours from the seed; `kerf` is the theme's red and warm neutrals. */
    palette?: ShaderAvatarPalette
    /** Diameter in px. */
    size?: number
    /** Show the name and role under the orb. */
    caption?: boolean
    class?: string
  }

  let {
    name = 'Your Name',
    role = 'Product designer, Lisbon',
    seed,
    palette = 'seed',
    size = 112,
    caption = true,
    class: className,
    ...rest
  }: Props = $props()

  let orb = $state<HTMLDivElement>()
  let avatar: ReturnType<typeof createShaderAvatar> | undefined
  const key = $derived(seed ?? name)
  const styles = shaderAvatarStyles()

  onMount(() => {
    avatar = createShaderAvatar(orb!, { seed: key, palette })
    return () => avatar?.destroy()
  })

  $effect(() => avatar?.update({ seed: key, palette }))
</script>

<div data-slot="shader-avatar" class={styles.root({ class: className })} {...rest}>
  <div
    bind:this={orb}
    role="img"
    aria-label={name}
    class={styles.orb()}
    style:width="{size}px"
    style:height="{size}px"
  >
    <span
      aria-hidden="true"
      class={styles.initials()}
      style:font-size="{Math.round(size * 0.32)}px"
    >
      {initials(name)}
    </span>
  </div>
  {#if caption}
    <div class={styles.name()}>
      {name}
      {#if role}<span class={styles.role()}>{role}</span>{/if}
    </div>
  {/if}
</div>

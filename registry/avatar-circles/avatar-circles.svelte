<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    avatarCirclesStyles,
    initialsOf,
    toneFor,
    type AvatarCircle,
    type AvatarCirclesSize,
  } from './avatar-circles.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** The people to show, in order. */
    avatars: AvatarCircle[]
    /** How many more people there are. Shown as a "+N" circle at the end. */
    extra?: number
    size?: AvatarCirclesSize
    class?: string
  }

  let { avatars, extra = 0, size = 'md', class: className, ...rest }: Props = $props()

  const styles = $derived(avatarCirclesStyles({ size }))
</script>

{#snippet face(person: AvatarCircle, i: number)}
  <span
    class={styles.avatar({ tone: toneFor(i) })}
    role={person.href ? undefined : 'img'}
    aria-label={person.href ? undefined : person.name}
  >
    {#if person.src}
      <img
        class={styles.image()}
        src={person.src}
        alt={person.name}
        loading="lazy"
        decoding="async"
      />
    {:else}
      <span aria-hidden="true">{initialsOf(person.name)}</span>
    {/if}
  </span>
{/snippet}

<div class={styles.root({ class: className })} role="group" {...rest}>
  {#each avatars as person, i (`${person.name}-${i}`)}
    {#if person.href}
      <a class={styles.link()} href={person.href} aria-label={person.name}>
        {@render face(person, i)}
      </a>
    {:else}
      <span>{@render face(person, i)}</span>
    {/if}
  {/each}
  {#if extra > 0}
    <span class={styles.avatar({ class: styles.more() })} role="img" aria-label="{extra} more">
      <span aria-hidden="true">+{extra}</span>
    </span>
  {/if}
</div>

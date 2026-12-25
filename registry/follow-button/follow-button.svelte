<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createFollowButton, type FollowButtonOptions } from './follow-button.core'
  import { followButtonStyles, stylesheet } from './follow-button.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children' | 'onchange'> &
    Partial<FollowButtonOptions> & {
      /** A picture for the small avatar at the start. */
      avatar?: string
      /** Initials shown when there is no picture. */
      initials?: string
      size?: 'md' | 'sm'
      class?: string
    }

  let {
    following,
    defaultFollowing = false,
    onFollowingChange,
    label = 'Follow',
    followingLabel = 'Following',
    unfollowLabel = 'Unfollow',
    name,
    count,
    avatar,
    initials,
    size = 'md',
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let engine: ReturnType<typeof createFollowButton> | undefined
  const options = $derived({
    following,
    defaultFollowing,
    onFollowingChange,
    label,
    followingLabel,
    unfollowLabel,
    name,
    count,
  })
  // why: only the first paint is rendered here; the engine owns the rest afterwards.
  const first = untrack(() => following ?? defaultFollowing)
  const hasAvatar = $derived(Boolean(avatar || initials))
  const total = untrack(() => (count ?? 0) + (first ? 1 : 0))
  const who = untrack(() => (name ? ` ${name}` : ''))

  onMount(() => {
    engine = createFollowButton(root!, options)
    return () => engine?.destroy()
  })

  $effect(() => engine?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div bind:this={root} class={followButtonStyles({ class: className })} data-size={size} {...rest}>
  <button
    type="button"
    class="kerf-fb-btn"
    data-look={first ? 'following' : 'idle'}
    data-avatar={hasAvatar ? '' : undefined}
    aria-label={first ? `${followingLabel}${who}` : `${label}${who}`}
  >
    {#if hasAvatar}
      <span class="kerf-fb-av" aria-hidden="true">
        {#if avatar}<img src={avatar} alt="" />{:else}{initials}{/if}
        <i class="kerf-fb-badge">
          <svg viewBox="0 0 12 12">
            <path d="m2.6 6.3 2.3 2.3 4.5-5" pathLength="1" />
          </svg>
        </i>
      </span>
    {/if}
    <span class="kerf-fb-ico" aria-hidden="true">
      <svg viewBox="0 0 20 20">
        <g class="kerf-fb-spin">
          <circle cx="10" cy="10" r="7.5" pathLength="100" class="kerf-fb-ring" />
        </g>
        <g class="kerf-fb-plus">
          <path d="M10 4.5v11M4.5 10h11" />
        </g>
        <path d="m5 10.4 3.2 3.2 6.8-7.2" pathLength="1" class="kerf-fb-check" />
        <path d="M6 6l8 8M14 6l-8 8" pathLength="1" class="kerf-fb-x" />
        <path d="M14.4 7.4A5 5 0 1 0 15 11" pathLength="1" class="kerf-fb-retry" />
        <path d="M15.2 4.6v3.2H12" pathLength="1" class="kerf-fb-retry kerf-fb-retry-h" />
      </svg>
    </span>
    <span class="kerf-fb-text">{first ? followingLabel : label}</span>
  </button>
  {#if count !== undefined}
    <p class="kerf-fb-hint" aria-hidden="true">
      <span class="kerf-fb-roll">
        <span class="kerf-fb-num">{total.toLocaleString('en')}</span>
      </span>
      <span class="kerf-fb-unit">{total === 1 ? 'follower' : 'followers'}</span>
    </p>
  {/if}
  <span class="kerf-fb-sr" aria-live="polite"></span>
</div>

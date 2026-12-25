<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { initials, splitPost, type TweetImage, type TweetPreview } from './tweet-card.core'
  import { tweetCardStyles } from './tweet-card.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> & {
    /** Display name of the author. */
    name: string
    /** Handle, with or without the leading @. */
    handle: string
    /** Picture of the author. Initials are shown when left out. */
    avatar?: string
    /** Picture of the author under a dark theme (the `dark:` variant), when it differs. */
    avatarDark?: string
    /** Shows the verified badge next to the name. */
    verified?: boolean
    /** The post. @mentions, #tags and links are highlighted. */
    text: string
    /** Already formatted, like `10:24 AM · Mar 4, 2026`. */
    date?: string
    /** Up to four pictures. */
    images?: TweetImage[]
    /** A card for a linked page, shown under the text. */
    preview?: TweetPreview
    /** Link to the post. It sits on the logo. */
    href?: string
    class?: string
  }

  let {
    name,
    handle,
    avatar,
    avatarDark,
    verified = false,
    text,
    date,
    images = [],
    preview,
    href,
    class: className,
    ...rest
  }: Props = $props()

  const s = tweetCardStyles()
  const pictures = $derived(images.slice(0, 4))
  const count = $derived(pictures.length as 1 | 2 | 3 | 4)
  const at = $derived(handle.startsWith('@') ? handle : `@${handle}`)
  const parts = $derived(splitPost(text))
</script>

{#snippet logo()}
  <svg viewBox="0 0 24 24" aria-hidden="true" class="size-5 fill-current">
    <path
      d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"
    />
  </svg>
{/snippet}

<article class={s.root({ class: className })} {...rest}>
  <header class={s.header()}>
    <div class={s.author()}>
      <span class={s.avatar()}>
        {#if avatar}
          <img
            src={avatar}
            alt=""
            decoding="async"
            class={['size-full object-cover', avatarDark && 'dark:hidden']}
          />
          {#if avatarDark}
            <img
              src={avatarDark}
              alt=""
              decoding="async"
              class="hidden size-full object-cover dark:block"
            />
          {/if}
        {:else}
          <span aria-hidden="true">{initials(name)}</span>
        {/if}
      </span>
      <div class="flex min-w-0 flex-col">
        <span class={s.name()}>
          <span class="truncate">{name}</span>
          {#if verified}
            <svg viewBox="0 0 24 24" role="img" aria-label="Verified account" class={s.verified()}>
              <path
                fill="currentColor"
                d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484zm-6.616-3.334l-4.334 6.5c-.145.217-.382.334-.625.334-.143 0-.288-.04-.416-.126l-.115-.094-2.415-2.415c-.293-.293-.293-.768 0-1.06s.768-.294 1.06 0l1.77 1.767 3.825-5.74c.23-.345.696-.436 1.04-.207.346.23.44.696.21 1.04z"
              />
            </svg>
          {/if}
        </span>
        <span class={s.handle()}>{at}</span>
      </div>
    </div>
    {#if href}
      <a class={s.logo()} {href} target="_blank" rel="noreferrer">
        <span class="sr-only">Open the post</span>
        {@render logo()}
      </a>
    {:else}
      <span class="text-muted-foreground p-0.5">{@render logo()}</span>
    {/if}
  </header>

  <p class={s.body()}>
    {#each parts as part, i (i)}
      {#if part.kind === 'text'}{part.text}{:else}<span
          class={part.kind === 'url' ? s.accent() : s.tag()}
        >
          {part.text}
        </span>{/if}
    {/each}
  </p>

  {#if pictures.length > 0}
    <div class={tweetCardStyles({ count }).media()}>
      {#each pictures as image, i (image.src)}
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          decoding="async"
          class={tweetCardStyles({ count, first: i === 0 }).image()}
        />
      {/each}
    </div>
  {/if}

  {#if preview}
    <a class={s.preview()} href={preview.url} target="_blank" rel="noreferrer">
      {#if preview.image}
        <img src={preview.image} alt="" loading="lazy" decoding="async" class={s.previewImage()} />
      {/if}
      <span class={s.previewText()}>
        <span class={s.previewDomain()}>{preview.domain}</span>
        <span class={s.previewTitle()}>{preview.title}</span>
        {#if preview.description}
          <span class={s.previewDescription()}>{preview.description}</span>
        {/if}
      </span>
    </a>
  {/if}

  {#if date}
    <p class={s.date()}>{date}</p>
  {/if}
</article>

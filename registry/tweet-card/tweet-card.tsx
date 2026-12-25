// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps } from 'react'
import { initials, splitPost, type TweetImage, type TweetPreview } from './tweet-card.core'
import { tweetCardStyles } from './tweet-card.styles'

export type { TweetImage, TweetPreview } from './tweet-card.core'

export type TweetCardProps = Omit<ComponentProps<'article'>, 'children'> & {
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
}

const Logo = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-current">
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
  </svg>
)

const Verified = ({ className }: { className: string }) => (
  <svg viewBox="0 0 24 24" role="img" aria-label="Verified account" className={className}>
    <path
      fill="currentColor"
      d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484zm-6.616-3.334l-4.334 6.5c-.145.217-.382.334-.625.334-.143 0-.288-.04-.416-.126l-.115-.094-2.415-2.415c-.293-.293-.293-.768 0-1.06s.768-.294 1.06 0l1.77 1.767 3.825-5.74c.23-.345.696-.436 1.04-.207.346.23.44.696.21 1.04z"
    />
  </svg>
)

/** A post, drawn from props: no network and no embed. Text, pictures or a link preview. */
export function TweetCard({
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
  className,
  ...props
}: TweetCardProps) {
  const pictures = images.slice(0, 4)
  const count = pictures.length as 1 | 2 | 3 | 4
  const s = tweetCardStyles()
  const at = handle.startsWith('@') ? handle : `@${handle}`

  return (
    <article className={s.root({ className })} {...props}>
      <header className={s.header()}>
        <div className={s.author()}>
          <span className={s.avatar()}>
            {avatar ? (
              <>
                <img
                  src={avatar}
                  alt=""
                  decoding="async"
                  className={
                    avatarDark ? 'size-full object-cover dark:hidden' : 'size-full object-cover'
                  }
                />
                {avatarDark && (
                  <img
                    src={avatarDark}
                    alt=""
                    decoding="async"
                    className="hidden size-full object-cover dark:block"
                  />
                )}
              </>
            ) : (
              <span aria-hidden="true">{initials(name)}</span>
            )}
          </span>
          <div className="flex min-w-0 flex-col">
            <span className={s.name()}>
              <span className="truncate">{name}</span>
              {verified ? <Verified className={s.verified()} /> : null}
            </span>
            <span className={s.handle()}>{at}</span>
          </div>
        </div>
        {href ? (
          <a className={s.logo()} href={href} target="_blank" rel="noreferrer">
            <span className="sr-only">Open the post</span>
            <Logo />
          </a>
        ) : (
          <span className="text-muted-foreground p-0.5">
            <Logo />
          </span>
        )}
      </header>

      <p className={s.body()}>
        {splitPost(text).map((part, i) =>
          part.kind === 'text' ? (
            part.text
          ) : (
            <span key={i} className={part.kind === 'url' ? s.accent() : s.tag()}>
              {part.text}
            </span>
          ),
        )}
      </p>

      {pictures.length > 0 ? (
        <div className={tweetCardStyles({ count }).media()}>
          {pictures.map((image, i) => (
            <img
              key={image.src}
              src={image.src}
              alt={image.alt}
              loading="lazy"
              decoding="async"
              className={tweetCardStyles({ count, first: i === 0 }).image()}
            />
          ))}
        </div>
      ) : null}

      {preview ? (
        <a className={s.preview()} href={preview.url} target="_blank" rel="noreferrer">
          {preview.image ? (
            <img
              src={preview.image}
              alt=""
              loading="lazy"
              decoding="async"
              className={s.previewImage()}
            />
          ) : null}
          <span className={s.previewText()}>
            <span className={s.previewDomain()}>{preview.domain}</span>
            <span className={s.previewTitle()}>{preview.title}</span>
            {preview.description ? (
              <span className={s.previewDescription()}>{preview.description}</span>
            ) : null}
          </span>
        </a>
      ) : null}

      {date ? <p className={s.date()}>{date}</p> : null}
    </article>
  )
}

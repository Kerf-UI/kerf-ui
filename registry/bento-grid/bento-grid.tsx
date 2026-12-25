// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, ReactNode } from 'react'
import { bentoStyles } from './bento-grid.styles'

/** A three-column grid of `BentoCard`s. Give each card its span with a `col-span-*` class. */
export function BentoGrid({ className, ...props }: ComponentProps<'div'>) {
  return <div className={bentoStyles().grid({ className })} {...props} />
}

export type BentoCardProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The card's title. */
  name: string
  /** One line under the title. */
  description: string
  /** Where the call to action leads. */
  href: string
  /** Text of the call to action. */
  cta: string
  /** An icon, usually an inline `<svg>`. It fills a 3rem square. */
  icon?: ReactNode
  /** Fills the card behind the text: a pattern, a marquee, anything. Position it yourself. */
  background?: ReactNode
}

/** A card with a title, a description and a background. The call to action slides in on hover and focus. */
export function BentoCard({
  name,
  description,
  href,
  cta,
  icon,
  background,
  className,
  ...props
}: BentoCardProps) {
  const s = bentoStyles()

  return (
    <div className={s.card({ className })} {...props}>
      <div>{background}</div>
      <div className={s.body()}>
        <div className={s.text()}>
          {icon && (
            <div aria-hidden="true" className={s.icon()}>
              {icon}
            </div>
          )}
          <h3 className={s.title()}>{name}</h3>
          <p className={s.description()}>{description}</p>
        </div>
        <div className={s.action()}>
          <a href={href} className={s.link()}>
            {cta}
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={s.arrow()}
            >
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </a>
        </div>
      </div>
      <div className={s.veil()} />
    </div>
  )
}

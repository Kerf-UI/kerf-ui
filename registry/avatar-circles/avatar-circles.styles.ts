// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
export const avatarCirclesStyles = tv({
  slots: {
    root: 'flex items-center rtl:space-x-reverse',
    avatar:
      'ring-background hover:ring-primary focus-visible:ring-primary relative flex shrink-0 items-center justify-center overflow-hidden rounded-full font-medium ring-2 transition-transform duration-300 ease-[cubic-bezier(.3,1.5,.4,1)] select-none hover:z-10 hover:-translate-y-1 focus-visible:z-10 focus-visible:-translate-y-1 motion-reduce:transition-none',
    link: 'focus-visible:outline-ring rounded-full outline-offset-2 focus-visible:outline-2 [&:active>span]:scale-[.94]',
    image: 'size-full object-cover',
    more: 'bg-foreground text-background font-mono',
  },
  variants: {
    size: {
      sm: { root: '-space-x-1.5', avatar: 'size-8 text-xs', more: 'text-[11px]' },
      md: { root: '-space-x-2', avatar: 'size-10 text-sm', more: 'text-xs' },
      lg: { root: '-space-x-3', avatar: 'size-14 text-base', more: 'text-sm' },
    },
    tone: {
      // Warm neutrals only: the red is saved for the avatar under the pointer.
      ink: { avatar: 'bg-foreground/15 text-foreground' },
      stone: { avatar: 'bg-secondary text-secondary-foreground' },
      clay: { avatar: 'bg-accent text-accent-foreground' },
      mist: { avatar: 'bg-foreground/[.08] text-muted-foreground' },
    },
  },
  defaultVariants: { size: 'md', tone: 'ink' },
})

export type AvatarCirclesSize = 'sm' | 'md' | 'lg'

export type AvatarCircle = {
  /** Used for the initials and the accessible name. */
  name: string
  /** Picture. Initials on a theme colour are shown when left out. */
  src?: string
  /** Turns the avatar into a link. */
  href?: string
}

const tones = ['ink', 'stone', 'clay', 'mist'] as const

/** The tone an avatar takes, so neighbours differ and a name keeps its colour. */
export function toneFor(index: number) {
  return tones[index % tones.length]!
}

/** Up to two capital letters: "Ada Lovelace" gives "AL". */
export function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const letters = words.length > 1 ? [words[0]!, words[words.length - 1]!] : [words[0] ?? '?']
  return letters.map((word) => word[0]!.toUpperCase()).join('')
}

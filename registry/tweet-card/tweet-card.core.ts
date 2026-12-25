// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// Text handling shared by the React and Svelte versions: no framework code.

export type TweetImage = { src: string; alt: string }

export type TweetPreview = {
  title: string
  description?: string
  /** Where the card leads. */
  url: string
  /** Shown above the title, like `kerfui.com`. */
  domain: string
  image?: string
}

export type TextPart = { text: string; kind: 'text' | 'mention' | 'hashtag' | 'url' }

/** Splits a post into plain text and the pieces that get a highlight: @mentions, #tags and links. */
export function splitPost(text: string): TextPart[] {
  const parts: TextPart[] = []
  for (const piece of text.split(/(https?:\/\/\S+|@\w+|#\w+)/g)) {
    if (!piece) continue
    const kind = piece.startsWith('@')
      ? 'mention'
      : piece.startsWith('#')
        ? 'hashtag'
        : piece.startsWith('http')
          ? 'url'
          : 'text'
    parts.push({ text: piece, kind })
  }
  return parts
}

/** Up to two capital letters, for the avatar when there is no picture. */
export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  return words
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join('')
}

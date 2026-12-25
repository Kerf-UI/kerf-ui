import { TweetCard } from '../tweet-card'

export default function TweetCardText() {
  return (
    <TweetCard
      name="Kerf"
      handle="kerf_ui"
      avatar="/kerf-mark-black.svg"
      avatarDark="/kerf-mark-white.svg"
      verified
      href="https://kerfui.com"
      text={
        'One component library, two frameworks. Every Kerf component ships for React 19 and Svelte 5, with the same behaviour on both sides.\n\nThemes are plain tokens, so light and dark are one #theme away.'
      }
      date="9:41 AM · Dec 12, 2026"
    />
  )
}

import { TweetCard } from '../tweet-card'

export default function TweetCardImages() {
  return (
    <TweetCard
      name="Kerf"
      handle="kerf_ui"
      avatar="/kerf-mark-black.svg"
      avatarDark="/kerf-mark-white.svg"
      verified
      href="https://kerfui.com"
      text="One theme, two modes, one set of tokens. Turn on dark mode and every component follows."
      images={[
        {
          src: '/examples/tweet-card/ui-kit.svg',
          alt: 'A dark settings screen built with Kerf components',
        },
        {
          src: '/examples/tweet-card/themes.svg',
          alt: 'The same card in light and in dark',
        },
      ]}
      date="2:07 PM · Dec 14, 2026"
    />
  )
}

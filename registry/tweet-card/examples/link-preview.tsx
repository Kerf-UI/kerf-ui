import { TweetCard } from '../tweet-card'

export default function TweetCardLinkPreview() {
  return (
    <TweetCard
      name="Marius"
      handle="marius_dev"
      text="Moved our docs to the Kerf registry this week. Copy the code, own it, no runtime dependency. Notes from the migration: https://kerfui.com/docs"
      preview={{
        url: 'https://kerfui.com',
        domain: 'kerfui.com',
        title: 'Kerf UI',
        description: 'Components for React 19 and Svelte 5, copied into your project.',
        image: '/examples/tweet-card/link-preview.svg',
      }}
      date="6:18 PM · Dec 15, 2026"
    />
  )
}

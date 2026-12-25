import { useState } from 'react'
import { TextMorph } from '../text-morph'

export default function TextMorphButton() {
  const [following, setFollowing] = useState(false)

  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <button
        type="button"
        aria-pressed={following}
        className="bg-primary text-primary-foreground focus-visible:ring-ring hover:bg-primary/90 inline-flex h-11 min-w-36 items-center justify-center rounded-md px-5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        onClick={() => setFollowing((f) => !f)}
      >
        <TextMorph as="span">{following ? 'Following' : 'Follow'}</TextMorph>
      </button>
    </div>
  )
}

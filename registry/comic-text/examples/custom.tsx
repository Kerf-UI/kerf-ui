import { ComicText } from '../comic-text'

export default function ComicTextCustom() {
  return (
    <div className="bg-background flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border px-6">
      <ComicText
        fontSize={4.5}
        fill="var(--destructive)"
        dots="var(--primary)"
        outline="var(--ring)"
      >
        Pow!
      </ComicText>
    </div>
  )
}

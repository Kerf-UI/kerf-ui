import { ComicText } from '../comic-text'

export default function ComicTextDefault() {
  return (
    <div className="bg-background flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border px-6">
      <ComicText fontSize={5}>Boom!</ComicText>
    </div>
  )
}

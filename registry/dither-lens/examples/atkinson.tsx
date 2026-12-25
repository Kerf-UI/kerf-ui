import { DitherLens } from '../dither-lens'

export default function DitherLensAtkinson() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <DitherLens algorithm="atkinson" />
    </div>
  )
}
